<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { historyLoadouts, getLoadout, evaluateLoadout, deleteLoadout } from '@/api/loadout'
import type { LoadoutResult } from '@/api/loadout'
import type { EquipItem } from '@/api/equipment'

type SlotKey = 'operator' | 'map' | 'weapon' | 'helmet' | 'armor' | 'rig' | 'backpack'
const slots: { key: SlotKey; label: string }[] = [
  { key: 'operator', label: '干员' },
  { key: 'map', label: '地图' },
  { key: 'weapon', label: '枪械' },
  { key: 'helmet', label: '头盔' },
  { key: 'armor', label: '护甲' },
  { key: 'rig', label: '胸挂' },
  { key: 'backpack', label: '背包' }
]

const list = ref<LoadoutResult[]>([])
const expandedId = ref<number | null>(null)
const detail = ref<LoadoutResult | null>(null)
const loading = ref(false)
const errorMsg = ref('')
let pollTimer: number | undefined

function imgOf(item: EquipItem | null): string {
  return item?.img || item?.imageUrl || ''
}
function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
function fmtPrice(v: number | null | undefined): string {
  return v == null ? '—' : '¥' + Number(v).toLocaleString('zh-CN')
}
function sourceLabel(s?: string): string {
  return s === 'random' ? '随机' : s === 'build' ? '自选' : ''
}
function aiText(r: LoadoutResult): string {
  if (r.aiStatus === 0) return 'AI 评价生成中...'
  if (r.aiStatus === 2) return '评价失败'
  return r.aiComment || '暂无评价'
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const rows = await historyLoadouts()
    list.value = [...rows].sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  } catch (e) {
    errorMsg.value = (e as Error).message
    list.value = []
  } finally {
    loading.value = false
  }
}

function stopPoll() {
  if (pollTimer) window.clearInterval(pollTimer)
  pollTimer = undefined
}

async function refreshDetail(id: number) {
  const r = await getLoadout(id)
  detail.value = r
  const row = list.value.find(x => x.id === id)
  if (row) {
    row.aiComment = r.aiComment
    row.aiStatus = r.aiStatus
  }
  if (r.aiStatus === 0) startPoll(id)
}

function startPoll(id: number) {
  stopPoll()
  let times = 0
  pollTimer = window.setInterval(async () => {
    if (++times > 15) { stopPoll(); return }
    try {
      await refreshDetail(id)
      if (detail.value?.aiStatus !== 0) stopPoll()
    } catch {
      stopPoll()
    }
  }, 2000)
}

async function toggle(id: number) {
  stopPoll()
  if (expandedId.value === id) {
    expandedId.value = null
    detail.value = null
    return
  }
  expandedId.value = id
  detail.value = list.value.find(x => x.id === id) ?? null
  try {
    await refreshDetail(id)
  } catch (e) {
    errorMsg.value = (e as Error).message
  }
}

async function reEvaluate() {
  const id = detail.value?.id
  if (id == null) return
  errorMsg.value = ''
  try {
    await evaluateLoadout(id, true)
    await refreshDetail(id)
  } catch (e) {
    errorMsg.value = (e as Error).message
  }
}

async function remove() {
  const id = detail.value?.id
  if (id == null) return
  if (!window.confirm('确定删除这条记录？')) return
  stopPoll()
  try {
    await deleteLoadout(id)
    list.value = list.value.filter(x => x.id !== id)
    expandedId.value = null
    detail.value = null
  } catch (e) {
    errorMsg.value = (e as Error).message
  }
}

onMounted(load)
onUnmounted(stopPoll)
</script>

<template>
  <div class="history">
    <p v-if="loading" class="hint">加载中...</p>
    <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>
    <p v-else-if="list.length === 0" class="hint">还没有历史记录，去配装台生成一套吧</p>

    <div v-else class="list">
      <article v-for="r in list" :key="r.id" class="row">
        <div class="summary">
          <div class="meta">
            <span class="idx">#{{ r.id }}</span>
            <span v-if="sourceLabel(r.source)" class="tag">{{ sourceLabel(r.source) }}</span>
            <span class="names">
              {{ slots.map(s => r[s.key]?.name).filter(Boolean).join(' · ') || '（空配装）' }}
            </span>
          </div>
          <div class="ops">
            <strong class="price">{{ fmtPrice(r.totalPrice) }}</strong>
            <button class="btn" @click="toggle(r.id!)">
              {{ expandedId === r.id ? '收起' : '查看详情' }}
            </button>
          </div>
        </div>

        <section v-if="expandedId === r.id && detail" class="detail">
          <div class="gear-grid">
            <div v-for="s in slots" :key="s.key" class="gear">
              <div class="thumb">
                <img v-if="imgOf(detail[s.key])" :src="imgOf(detail[s.key])" @error="onImgError" />
                <span v-else class="ph">无图</span>
              </div>
              <p class="label">{{ s.label }}</p>
              <p class="name">{{ detail[s.key]?.name || '—' }}</p>
              <p class="price2">{{ fmtPrice(detail[s.key]?.price) }}</p>
            </div>
          </div>

          <div class="ai">
            <p class="ai-title">AI 评价</p>
            <p class="ai-text" :class="{ pending: detail.aiStatus === 0, fail: detail.aiStatus === 2 }">
              {{ aiText(detail) }}
            </p>
          </div>

          <div class="actions">
            <button class="btn" @click="reEvaluate">重新评价</button>
            <button class="btn danger" @click="remove">删除</button>
          </div>
        </section>
      </article>
    </div>
  </div>
</template>

<style scoped>
.history {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.hint {
  padding: 32px;
  color: #9aa0a8;
  font-size: 14px;
  text-align: center;
}
.error {
  padding: 12px;
  border-radius: 8px;
  background: rgba(240, 153, 123, 0.1);
  color: #f0997b;
  font-size: 13px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.row {
  padding: 14px 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: #171a21;
}
.summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}
.idx {
  color: #9aa0a8;
  font-size: 13px;
}
.tag {
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(232, 179, 57, 0.12);
  color: #e8b339;
  font-size: 12px;
}
.names {
  overflow: hidden;
  color: #e6e8eb;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ops {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}
.price {
  color: #e8b339;
  font-size: 15px;
}
.btn {
  padding: 7px 16px;
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 6px;
  background: transparent;
  color: #e6e8eb;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}
.btn:hover {
  border-color: #e8b339;
  color: #e8b339;
}
.btn.danger {
  border-color: rgba(240, 153, 123, 0.35);
  color: #f0997b;
}
.detail {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
.gear-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}
.gear {
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  background: #0f1115;
  text-align: center;
}
.thumb {
  display: grid;
  place-items: center;
  height: 140px;
  margin-bottom: 8px;
  background: #171a21;
}
.thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.ph {
  color: #5c636d;
  font-size: 12px;
}
.label {
  color: #9aa0a8;
  font-size: 12px;
}
.name {
  margin-top: 4px;
  color: #e6e8eb;
  font-size: 13px;
}
.price2 {
  margin-top: 4px;
  color: #e8b339;
  font-size: 13px;
}
.ai {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
.ai-title {
  color: #e8b339;
  font-size: 13px;
}
.ai-text {
  margin-top: 6px;
  color: #e6e8eb;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.ai-text.pending {
  color: #9aa0a8;
}
.ai-text.fail {
  color: #f0997b;
}
.actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
@media (max-width: 720px) {
  .gear-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .summary {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
e>