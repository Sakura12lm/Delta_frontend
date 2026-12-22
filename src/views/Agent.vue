<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { chat } from '@/api/agent'
import type { ChatReply, AgentEquipment, AgentLoadout } from '@/api/agent'

interface Message {
  id: number
  role: 'user' | 'ai'
  text: string
  equipment?: AgentEquipment | null
  loadout?: AgentLoadout | null
  action?: string
}

const convId = ref(crypto.randomUUID())
const messages = ref<Message[]>([])
const input = ref('')
const sending = ref(false)
const errorMsg = ref('')
const listEl = ref<HTMLElement | null>(null)
let seq = 0

const quickQuestions = [
  '查一下 M7 的价格',
  '给我随机配一套装备',
  '推荐一把适合新手的枪',
]

function scrollBottom() {
  nextTick(() => {
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
  })
}

function newChat() {
  convId.value = crypto.randomUUID()
  messages.value = []
  input.value = ''
  errorMsg.value = ''
}

function imgOf(item: { img?: string } | null | undefined): string {
  return item?.img || ''
}
function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
function fmtPrice(v?: number): string {
  return v == null ? '—' : '¥' + Number(v).toLocaleString('zh-CN')
}

async function send(text?: string) {
  const content = (text ?? input.value).trim()
  if (!content || sending.value) return

  messages.value.push({ id: ++seq, role: 'user', text: content })
  input.value = ''
  errorMsg.value = ''
  sending.value = true
  scrollBottom()

  try {
    const r: ChatReply = await chat(convId.value, content)
    messages.value.push({
      id: ++seq,
      role: 'ai',
      text: r.text,
      action: r.action,
      equipment: r.equipment,
      loadout: r.loadout,
    })
  } catch (e) {
    errorMsg.value = (e as Error).message
  } finally {
    sending.value = false
    scrollBottom()
  }
}

function onEnter(e: KeyboardEvent) {
  if (e.shiftKey) return
  e.preventDefault()
  send()
}
</script>

<template>
  <div class="agent">
    <header class="head">
      <div>
        <h2 class="title">AI 助手</h2>
        <p class="subtitle">查装备、看价格、配装推荐，尽管问</p>
      </div>
      <button class="btn-new" @click="newChat">新对话</button>
    </header>

    <div ref="listEl" class="messages">
      <p v-if="messages.length === 0" class="empty">
        还没有消息，试试下面的问题 👇
      </p>

      <div
          v-for="m in messages"
          :key="m.id"
          class="msg-row"
          :class="m.role"
      >
        <div class="bubble">{{ m.text }}</div>

        <!-- action=SHOW_EQUIPMENT：挂装备卡片 -->
        <div v-if="m.action === 'SHOW_EQUIPMENT' && m.equipment" class="equip-card">
          <div class="equip-thumb">
            <img v-if="imgOf(m.equipment)" :src="imgOf(m.equipment)" @error="onImgError" />
            <span v-else class="ph">无图</span>
          </div>
          <div class="equip-info">
            <p class="equip-name">{{ m.equipment.name }}</p>
            <p v-if="m.equipment.rarity" class="equip-rarity">{{ m.equipment.rarity }}</p>
            <p v-if="m.equipment.stats" class="equip-stats">{{ m.equipment.stats }}</p>
            <p v-if="m.equipment.description" class="equip-desc">{{ m.equipment.description }}</p>
            <p class="equip-price">{{ fmtPrice(m.equipment.price) }}</p>
          </div>
        </div>

        <!-- action=SHOW_LOADOUT：挂配装卡片（只读，7 个槽位） -->
        <div v-if="m.action === 'SHOW_LOADOUT' && m.loadout" class="loadout-card">
          <p class="loadout-title">推荐配装</p>
          <div class="loadout-grid">
            <div v-for="s in ['operator','map','weapon','helmet','armor','rig','backpack']" :key="s" class="loadout-cell">
              <span class="cell-label">{{ s }}</span>
              <span class="cell-name">{{ m.loadout[s as keyof AgentLoadout]?.name || '—' }}</span>
            </div>
          </div>
          <p class="loadout-total">总价：{{ fmtPrice(m.loadout.totalPrice) }}</p>
        </div>
      </div>

      <div v-if="sending" class="msg-row ai">
        <div class="bubble thinking">思考中...</div>
      </div>
      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
    </div>

    <footer class="composer">
      <div class="quick">
        <button
            v-for="q in quickQuestions"
            :key="q"
            class="quick-btn"
            :disabled="sending"
            @click="send(q)"
        >{{ q }}</button>
      </div>
      <div class="input-row">
        <input
            v-model="input"
            type="text"
            placeholder="问点什么...（Enter 发送，Shift+Enter 换行）"
            :disabled="sending"
            @keydown="onEnter"
        />
        <button class="btn-send" :disabled="sending || !input.trim()" @click="send()">
          {{ sending ? '发送中' : '发送' }}
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.agent {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px - 60px);
  min-height: 520px;
}
.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.title {
  color: #e8b339;
  font-size: 18px;
}
.subtitle {
  margin-top: 4px;
  color: #9aa0a8;
  font-size: 12px;
}
.btn-new {
  padding: 7px 16px;
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 6px;
  background: transparent;
  color: #e8b339;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}
.btn-new:hover {
  background: rgba(232, 179, 57, 0.12);
}
.messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px 4px;
}
.empty {
  margin: auto;
  color: #5c636d;
  font-size: 13px;
}
.msg-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 82%;
}
.msg-row.user {
  align-self: flex-end;
  align-items: flex-end;
}
.msg-row.ai {
  align-self: flex-start;
  align-items: flex-start;
}
.bubble {
  padding: 10px 14px;
  border-radius: 10px;
  background: #171a21;
  color: #e6e8eb;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.msg-row.user .bubble {
  border-bottom-right-radius: 2px;
  background: rgba(232, 179, 57, 0.15);
  color: #e8b339;
}
.msg-row.ai .bubble {
  border-bottom-left-radius: 2px;
}
.thinking {
  color: #9aa0a8;
}
.equip-card {
  display: flex;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(232, 179, 57, 0.25);
  border-radius: 10px;
  background: #171a21;
}
.equip-thumb {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 96px;
  height: 96px;
  border-radius: 8px;
  background: #0f1115;
}
.equip-thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.ph {
  color: #5c636d;
  font-size: 12px;
}
.equip-info {
  min-width: 0;
}
.equip-name {
  color: #e6e8eb;
  font-size: 14px;
}
.equip-rarity {
  margin-top: 4px;
  color: #e8b339;
  font-size: 12px;
}
.equip-stats {
  margin-top: 4px;
  color: #9aa0a8;
  font-size: 12px;
}
.equip-desc {
  margin-top: 4px;
  color: #9aa0a8;
  font-size: 12px;
  line-height: 1.5;
}
.equip-price {
  margin-top: 6px;
  color: #e8b339;
  font-size: 14px;
}
.loadout-card {
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(232, 179, 57, 0.25);
  border-radius: 10px;
  background: #171a21;
}
.loadout-title {
  margin-bottom: 10px;
  color: #e8b339;
  font-size: 13px;
}
.loadout-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.loadout-cell {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  background: #0f1115;
}
.cell-label {
  color: #9aa0a8;
  font-size: 12px;
}
.cell-name {
  overflow: hidden;
  color: #e6e8eb;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.loadout-total {
  margin-top: 10px;
  color: #e8b339;
  font-size: 14px;
}
.error {
  padding: 10px;
  border-radius: 8px;
  background: rgba(240, 153, 123, 0.1);
  color: #f0997b;
  font-size: 13px;
}
.composer {
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.quick-btn {
  padding: 6px 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: transparent;
  color: #9aa0a8;
  cursor: pointer;
  font-size: 12px;
}
.quick-btn:hover {
  border-color: #e8b339;
  color: #e8b339;
}
.quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.input-row {
  display: flex;
  gap: 10px;
}
.input-row input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  outline: none;
  background: #171a21;
  color: #e6e8eb;
  font-size: 14px;
}
.input-row input:focus {
  border-color: #e8b339;
}
.btn-send {
  padding: 10px 22px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: #e8b339;
  color: #14161c;
  cursor: pointer;
  font-size: 14px;
}
.btn-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 720px) {
  .agent {
    height: auto;
    min-height: calc(100vh - 120px);
  }
  .msg-row {
    max-width: 100%;
  }
}
</style>
