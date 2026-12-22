<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { fetchEquipment, fetchCalibers } from '@/api/equipment'
import type { Category, EquipItem, EquipQuery } from '@/api/equipment'

type Group = 'operator' | 'equip' | 'map'

const groups: { key: Group; label: string }[] = [
  { key: 'operator', label: '干员' },
  { key: 'equip', label: '装备' },
  { key: 'map', label: '地图' }
]

const categoriesByGroup: Record<Group, Category[]> = {
  operator: ['operators'],
  equip: ['weapons', 'melee', 'attachments', 'helmets', 'armors', 'rigs', 'backpacks'],
  map: ['maps']
}

const categoryLabels: Record<Category, string> = {
  operators: '全部干员', weapons: '枪械', melee: '近战', attachments: '配件',
  helmets: '头盔', armors: '护甲', rigs: '胸挂', backpacks: '背包', maps: '全部地图'
}

/** 每个类别显示哪些搜索框 */
const fieldsByCategory: Record<Category, string[]> = {
  operators: ['name', 'operatorClass'],
  weapons: ['name', 'rarity', 'caliber'],
  melee: ['name'],
  attachments: ['name', 'typeId'],
  helmets: ['rarity', 'name'],
  armors: ['rarity', 'name'],
  rigs: ['rarity', 'name'],
  backpacks: ['rarity', 'name'],
  maps: ['name']
}

const fieldMeta: Record<string, { label: string; placeholder: string }> = {
  name: { label: '名称', placeholder: '输入名称关键词' },
  rarity: { label: '稀有度', placeholder: '如 传说 / 4级' },
  caliber: { label: '口径', placeholder: '全部口径' },
  typeId: { label: '配件类别', placeholder: '如 1=枪口' },
  operatorClass: { label: '职业', placeholder: '全部职业' }
}

const activeGroup = ref<Group>('equip')
const activeCategory = ref<Category>('weapons')
const query = ref<Record<string, string | number | undefined>>({})
const list = ref<EquipItem[]>([])
const calibers = ref<string[]>([])
const loading = ref(false)
const errorMsg = ref('')

const currentCategories = computed(() => categoriesByGroup[activeGroup.value])
const fields = computed(() => fieldsByCategory[activeCategory.value])

function optionsFor(key: string): string[] | null {
  if (key === 'caliber') return calibers.value
  if (key === 'operatorClass') return ['突击', '支援', '工程', '侦察']
  return null
}

function switchGroup(g: Group) {
  activeGroup.value = g
  activeCategory.value = categoriesByGroup[g][0]!
  query.value = {}
  load()
}

function switchCategory(c: Category) {
  activeCategory.value = c
  query.value = {}
  load()
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    list.value = await fetchEquipment(activeCategory.value, query.value as EquipQuery)
  } catch (e) {
    errorMsg.value = (e as Error).message
    list.value = []
  } finally {
    loading.value = false
  }
}

function imgOf(item: EquipItem): string {
  return item.img || item.imageUrl || ''
}

function onImgError(e: Event) {
  ;(e.target as HTMLImageElement).style.display = 'none'
}

onMounted(async () => {
  calibers.value = await fetchCalibers().catch(() => [])
  load()
})
</script>

<template>
  <div class="equipment">
    <div class="tabs-level1">
      <button
          v-for="g in groups"
          :key="g.key"
          class="tab"
          :class="{ on: activeGroup === g.key }"
          @click="switchGroup(g.key)"
      >{{ g.label }}</button>
    </div>

    <div v-if="currentCategories.length > 1" class="tabs-level2">
      <button
          v-for="c in currentCategories"
          :key="c"
          class="subtab"
          :class="{ on: activeCategory === c }"
          @click="switchCategory(c)"
      >{{ categoryLabels[c] }}</button>
    </div>

    <div class="search-bar">
      <label v-for="key in fields" :key="key" class="field">
        <span class="label">{{ fieldMeta[key]?.label }}</span>
        <select
            v-if="optionsFor(key)"
            v-model="query[key]"
            @change="load"
        >
          <option value="">全部</option>
          <option v-for="opt in optionsFor(key)" :key="opt" :value="opt">{{ opt }}</option>
        </select>
        <input
            v-else
            v-model="query[key]"
            type="text"
            :placeholder="fieldMeta[key]?.placeholder"
            @keyup.enter="load"
        />
      </label>
      <button class="btn-query" @click="load">查询</button>
    </div>

    <p v-if="loading" class="hint">加载中...</p>
    <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>
    <p v-else-if="list.length === 0" class="hint">没有匹配的装备</p>

    <div class="grid">
      <article v-for="item in list" :key="item.id" class="card">
        <div class="thumb">
          <img
              v-if="imgOf(item)"
              :src="imgOf(item)"
              :alt="item.name"
              loading="lazy"
              @error="onImgError"
          />
          <span v-else class="thumb-ph">无图</span>
        </div>
        <div class="info">
          <h3 class="name">{{ item.name }}</h3>
          <p class="sub">
            {{ item.realName || item.operatorClass || item.rarity || item.caliber || '—' }}
          </p>
          <p v-if="item.price != null" class="price">¥{{ Number(item.price).toLocaleString('zh-CN') }}</p>
          <p class="desc">{{ item.description || '暂无介绍' }}</p>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.equipment {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tabs-level1 {
  display: flex;
  gap: 8px;
}

.tab {
  padding: 8px 20px;
  border: 1px solid rgba(232, 179, 57, 0.2);
  border-radius: 8px;
  background: #171a21;
  color: #9aa0a8;
  cursor: pointer;
  font-size: 14px;
}

.tab.on {
  border-color: #e8b339;
  background: rgba(232, 179, 57, 0.12);
  color: #e8b339;
}

.tabs-level2 {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.subtab {
  padding: 6px 12px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #9aa0a8;
  cursor: pointer;
  font-size: 13px;
}

.subtab.on {
  background: rgba(232, 179, 57, 0.15);
  color: #e8b339;
}

.search-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: #171a21;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 150px;
}

.label {
  color: #9aa0a8;
  font-size: 12px;
}

input,
select {
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  outline: none;
  background: #0f1115;
  color: #e6e8eb;
  font-size: 13px;
}

input:focus,
select:focus {
  border-color: #e8b339;
}

.btn-query {
  padding: 9px 20px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: #e8b339;
  color: #14161c;
  cursor: pointer;
  font-size: 13px;
}

.hint,
.error {
  padding: 24px;
  color: #9aa0a8;
  font-size: 14px;
  text-align: center;
}

.error {
  color: #f0997b;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}

.card {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: #171a21;
}

.thumb {
  display: grid;
  place-items: center;
  height: 190px;
  background: #0f1115;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.thumb-ph {
  color: #5c636d;
  font-size: 13px;
}

.info {
  padding: 12px;
}

.name {
  margin-bottom: 4px;
  color: #e6e8eb;
  font-size: 15px;
}

.sub {
  color: #e8b339;
  font-size: 12px;
}

.price {
  margin-top: 6px;
  color: #e6e8eb;
  font-size: 14px;
}

.desc {
  margin-top: 6px;
  color: #9aa0a8;
  font-size: 12px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 720px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
