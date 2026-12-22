<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { fetchEquipment } from '@/api/equipment'
import type { Category, EquipItem } from '@/api/equipment'
import { buildLoadout, randomLoadout, getLoadout } from '@/api/loadout'
import type { LoadoutResult } from '@/api/loadout'

type SlotKey = 'operator' | 'map' | 'weapon' | 'helmet' | 'armor' | 'rig' | 'backpack'

interface Slot {
  key: SlotKey
  label: string
  category: Category
  idField: string
}

const slots: Slot[] = [
  { key: 'operator', label: '干员', category: 'operators', idField: 'operatorId' },
  { key: 'map', label: '地图', category: 'maps', idField: 'mapId' },
  { key: 'weapon', label: '枪械', category: 'weapons', idField: 'weaponId' },
  { key: 'helmet', label: '头盔', category: 'helmets', idField: 'helmetId' },
  { key: 'armor', label: '护甲', category: 'armors', idField: 'armorId' },
  { key: 'rig', label: '胸挂', category: 'rigs', idField: 'rigId' },
  { key: 'backpack', label: '背包', category: 'backpacks', idField: 'backpackId' }
]

const mode = ref<'manual' | 'random'>('manual')
const selections = ref<Record<SlotKey, EquipItem | null>>({
  operator: null, map: null, weapon: null, helmet: null,
  armor: null, rig: null, backpack: null
})
const pickerSlot = ref<SlotKey | null>(null)
const pickerList = ref<EquipItem[]>([])
const pickerLoading = ref(false)
const result = ref<LoadoutResult | null>(null)
const loading = ref(false)
const errorMsg = ref('')
let pollTimer: number | undefined

const pickerTitle = computed(() => {
  const s = slots.find(x => x.key === pickerSlot.value)
  return s ? s.label : ''
})

async function openPicker(key: SlotKey) {
  const slot = slots.find(x => x.key === key)!
  pickerSlot.value = key
  pickerList.value = []
  pickerLoading.value = true
  errorMsg.value = ''
  try {
    pickerList.value = await fetchEquipment(slot.category, {})
  } catch (e) {
    errorMsg.value = (e as Error).message
  } finally {
    pickerLoading.value = false
  }
}

function choose(item: EquipItem) {
  if (pickerSlot.value) selections.value[pickerSlot.value] = item
  pickerSlot.value = null
  result.value = null
}

function clearSlot(key: SlotKey) {
  selections.value[key] = null
}

function stopPoll() {
  if (pollTimer) window.clearInterval(pollTimer)
  pollTimer = undefined
}

function startPoll(id: number) {
  stopPoll()
  pollTimer = window.setInterval(async () => {
    try {
      const r = await getLoadout(id)
      result.value = r
      if (r.aiStatus !== 0) stopPoll()
    } catch {
      stopPoll()
    }
  }, 2000)
}

async function submit() {
  loading.value = true
  errorMsg.value = ''
  stopPoll()
  try {
    if (mode.value === 'random') {
      result.value = await randomLoadout()
    } else {
      const body: Record<string, number> = {}
      for (const s of slots) {
        const item = selections.value[s.key]
        if (item) body[s.idField] = item.id
      }
      result.value = await buildLoadout(body)
    }
    const id = result.value?.id
    if (id != null && result.value?.aiStatus === 0) startPoll(id)
  } catch (e) {
    errorMsg.value = (e as Error).message
    result.value = null
  } finally {
    loading.value = false
  }
}

function imgOf(item: EquipItem | null): string {
  return item?.img || item?.imageUrl || ''
}
function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}
onUnmounted(stopPoll)
</script>

<template>
  <div class="loadout">
    <div class="mode-switch">
      <button class="btn" :class="{ on: mode === 'manual' }" @click="mode = 'manual'">自选</button>
      <button class="btn" :class="{ on: mode === 'random' }" @click="mode = 'random'">随机</button>
    </div>

    <section v-if="mode === 'manual'" class="slots">
      <button
          v-for="s in slots"
          :key="s.key"
          class="slot"
          :class="{ filled: selections[s.key] }"
          @click="openPicker(s.key)"
      >
        <span class="slot-label">{{ s.label }}</span>
        <img v-if="imgOf(selections[s.key])" :src="imgOf(selections[s.key])" @error="onImgError" />
        <span class="slot-name">{{ selections[s.key]?.name || '点击选择' }}</span>
        <span
            v-if="selections[s.key]"
            class="slot-clear"
            @click.stop="clearSlot(s.key)"
        >×</span>
      </button>
      <button class="btn primary submit" :disabled="loading" @click="submit">
        {{ loading ? '生成中...' : '生成配装' }}
      </button>
    </section>

    <section v-else class="random-panel">
      <p class="hint">一键抽取全部 7 个槽位（含配件）</p>
      <button class="btn primary" :disabled="loading" @click="submit">
        {{ loading ? '抽取中...' : '随机抽取' }}
      </button>
    </section>

    <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

    <section v-if="result" class="result">
      <h2 class="result-title">配装结果</h2>
      <div class="result-grid">
        <div v-for="s in slots" :key="s.key" class="result-item">
          <div class="result-thumb">
            <img v-if="imgOf(result[s.key])" :src="imgOf(result[s.key])" @error="onImgError" />
            <span v-else class="ph">无图</span>
          </div>
          <p class="result-label">{{ s.label }}</p>
          <p class="result-name">{{ result[s.key]?.name || '—' }}</p>
          <p v-if="result[s.key]?.price != null" class="result-price">
            ¥{{ Number(result[s.key]?.price).toLocaleString('zh-CN') }}
          </p>
        </div>
      </div>
      <div v-if="result.attachments?.length" class="attachments">
        配件：{{ result.attachments.map(a => a.name).join('、') }}
      </div>
      <div class="total">
        总价：<strong>¥{{ Number(result.totalPrice).toLocaleString('zh-CN') }}</strong>
      </div>
      <div class="ai">
        <p class="ai-title">AI 评价</p>
        <p v-if="result.aiStatus === 0" class="ai-wait">生成中...</p>
        <p v-else-if="result.aiStatus === 2" class="ai-fail">评价失败</p>
        <p v-else class="ai-text">{{ result.aiComment || '暂无评价' }}</p>
      </div>
    </section>

    <div v-if="pickerSlot" class="mask" @click.self="pickerSlot = null">
      <div class="dialog">
        <div class="dialog-head">
          <h3>选择{{ pickerTitle }}</h3>
          <button class="btn-close" @click="pickerSlot = null">×</button>
        </div>
        <p v-if="pickerLoading" class="hint">加载中...</p>
        <div v-else class="picker-grid">
          <button
              v-for="item in pickerList"
              :key="item.id"
              class="picker-item"
              @click="choose(item)"
          >
            <img v-if="imgOf(item)" :src="imgOf(item)" @error="onImgError" />
            <span class="picker-name">{{ item.name }}</span>
            <span v-if="item.price != null" class="picker-price">
              ¥{{ Number(item.price).toLocaleString('zh-CN') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loadout {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.mode-switch {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 8px 22px;
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 8px;
  background: #171a21;
  color: #9aa0a8;
  cursor: pointer;
  font-size: 14px;
}

.btn.on {
  border-color: #e8b339;
  background: rgba(232, 179, 57, 0.12);
  color: #e8b339;
}

.primary {
  border-color: #e8b339;
  background: #e8b339;
  color: #14161c;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.slots {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.slot {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-height: 150px;
  padding: 16px;
  border: 1px dashed rgba(232, 179, 57, 0.3);
  border-radius: 10px;
  background: #171a21;
  color: #e6e8eb;
  cursor: pointer;
}

.slot.filled {
  border-style: solid;
  border-color: #e8b339;
}

.slot img {
  width: 90px;
  height: 90px;
  object-fit: contain;
}

.slot-label {
  color: #9aa0a8;
  font-size: 12px;
}

.slot-name {
  font-size: 13px;
}

.slot-clear {
  position: absolute;
  top: 6px;
  right: 8px;
  color: #f0997b;
  font-size: 18px;
}

.submit {
  grid-column: 1 / -1;
  padding: 12px;
}

.random-panel {
  padding: 32px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: #171a21;
  text-align: center;
}

.hint {
  margin-bottom: 16px;
  color: #9aa0a8;
  font-size: 13px;
}

.error {
  padding: 12px;
  border-radius: 8px;
  background: rgba(240, 153, 123, 0.1);
  color: #f0997b;
  font-size: 13px;
}

.result {
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: #171a21;
}

.result-title {
  margin-bottom: 16px;
  color: #e8b339;
  font-size: 17px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 12px;
}

.result-item {
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  text-align: center;
}

.result-thumb {
  display: grid;
  place-items: center;
  height: 120px;
  margin-bottom: 8px;
  background: #0f1115;
}

.result-thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.ph {
  color: #5c636d;
  font-size: 12px;
}

.result-label {
  color: #9aa0a8;
  font-size: 12px;
}

.result-name {
  margin-top: 4px;
  color: #e6e8eb;
  font-size: 13px;
}

.result-price {
  margin-top: 4px;
  color: #e8b339;
  font-size: 13px;
}

.attachments,
.total,
.ai {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  color: #9aa0a8;
  font-size: 13px;
}

.total strong {
  color: #e8b339;
  font-size: 18px;
}

.ai-title {
  margin-bottom: 6px;
  color: #e8b339;
}

.ai-wait {
  color: #9aa0a8;
}

.ai-fail {
  color: #f0997b;
}

.ai-text {
  line-height: 1.6;
  white-space: pre-wrap;
}

.mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.7);
}

.dialog {
  width: 100%;
  max-width: 760px;
  max-height: 80vh;
  overflow: auto;
  padding: 20px;
  border: 1px solid rgba(232, 179, 57, 0.3);
  border-radius: 12px;
  background: #171a21;
}

.dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.dialog-head h3 {
  color: #e8b339;
  font-size: 16px;
}

.btn-close {
  border: none;
  background: transparent;
  color: #9aa0a8;
  cursor: pointer;
  font-size: 24px;
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.picker-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  background: #0f1115;
  color: #e6e8eb;
  cursor: pointer;
}

.picker-item:hover {
  border-color: #e8b339;
}

.picker-item img {
  width: 80px;
  height: 80px;
  object-fit: contain;
}

.picker-name {
  font-size: 12px;
}

.picker-price {
  color: #e8b339;
  font-size: 12px;
}

@media (max-width: 720px) {
  .slots {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
