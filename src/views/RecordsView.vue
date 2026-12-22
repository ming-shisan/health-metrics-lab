<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecords } from '../composables/useRecords'
import { formatDateTime, RECORD_TYPES } from '../utils/format'

const { sorted, removeRecord, clearRecords, exportJson } = useRecords()

const filter = ref('all')
const confirmClear = ref(false)

const filters = [
  { key: 'all', label: '全部' },
  { key: 'bmi', label: 'BMI' },
  { key: 'metabolism', label: '代谢热量' },
  { key: 'heart', label: '心率区间' }
]

const visible = computed(() =>
  filter.value === 'all' ? sorted.value : sorted.value.filter((r) => r.type === filter.value)
)

function askClear() {
  if (confirmClear.value) {
    clearRecords()
    confirmClear.value = false
  } else {
    confirmClear.value = true
    setTimeout(() => (confirmClear.value = false), 4000)
  }
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <span class="eyebrow">Local Storage</span>
      <h1 class="page-title">我的记录</h1>
      <p class="page-desc">
        每次点击“保存”都会往浏览器 localStorage 写一条记录，最多保留 200 条。
        换设备或清理浏览器数据后会丢失，重要数据建议导出 JSON 备份。
      </p>
    </header>

    <div class="toolbar card">
      <div class="filters">
        <button
          v-for="f in filters"
          :key="f.key"
          class="chip-btn"
          :class="{ on: filter === f.key }"
          @click="filter = f.key"
        >
          {{ f.label }}
          <em v-if="f.key === 'all'">{{ sorted.length }}</em>
        </button>
      </div>
      <div class="actions">
        <button class="btn btn-ghost btn-sm" :disabled="!sorted.length" @click="exportJson">
          导出 JSON
        </button>
        <button
          class="btn btn-sm"
          :class="confirmClear ? 'btn-primary' : 'btn-danger'"
          :disabled="!sorted.length"
          @click="askClear"
        >
          {{ confirmClear ? '再点一次确认清空' : '清空记录' }}
        </button>
      </div>
    </div>

    <div v-if="!sorted.length" class="empty card">
      <div class="empty-icon">∅</div>
      <p>还没有任何记录</p>
      <div class="btn-row" style="justify-content: center">
        <RouterLink to="/bmi" class="btn btn-primary btn-sm">去算一次 BMI</RouterLink>
        <RouterLink to="/metabolism" class="btn btn-ghost btn-sm">去算代谢</RouterLink>
      </div>
    </div>

    <div v-else-if="!visible.length" class="empty card">
      <p>这个分类下还没有记录</p>
    </div>

    <ul v-else class="list">
      <li v-for="r in visible" :key="r.id" class="item card">
        <span
          class="type-badge"
          :style="{ color: RECORD_TYPES[r.type].color, background: RECORD_TYPES[r.type].bg }"
        >
          {{ RECORD_TYPES[r.type].label }}
        </span>
        <div class="item-main">
          <p class="item-title">{{ r.title }}</p>
          <p class="item-meta">{{ formatDateTime(r.ts) }}</p>
        </div>
        <div class="item-value">
          <strong>{{ r.value }}</strong>
          <span>{{ r.unit }}</span>
        </div>
        <div class="item-level">{{ r.level }}</div>
        <button class="del" title="删除这条" @click="removeRecord(r.id)">✕</button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  margin-bottom: 16px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #fff;
  font-size: 13px;
  font-weight: 650;
  color: var(--ink-soft);
  cursor: pointer;
  transition: all 0.18s;
}

.chip-btn:hover {
  border-color: #bfe0d9;
  color: var(--teal-700);
}

.chip-btn.on {
  background: var(--teal-700);
  border-color: var(--teal-700);
  color: #fff;
}

.chip-btn em {
  font-style: normal;
  font-family: var(--mono);
  font-size: 11px;
  opacity: 0.75;
}

.actions {
  display: flex;
  gap: 8px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 0.7fr) auto;
  align-items: center;
  gap: 14px;
  padding: 13px 16px;
  transition: box-shadow 0.2s, transform 0.2s;
}

.item:hover {
  box-shadow: var(--shadow-md);
}

.type-badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
}

.item-title {
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-meta {
  font-size: 11.5px;
  color: var(--muted);
}

.item-value {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.item-value strong {
  font-family: var(--mono);
  font-size: 18px;
  color: var(--teal-900);
}

.item-value span {
  font-size: 11px;
  color: var(--muted);
}

.item-level {
  font-size: 12.5px;
  color: var(--ink-soft);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.del {
  width: 26px;
  height: 26px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--muted);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.18s;
}

.del:hover {
  border-color: #f6cfc9;
  background: #fdf2f0;
  color: var(--coral);
}

.empty {
  display: grid;
  place-items: center;
  gap: 12px;
  padding: 56px 20px;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

.empty-icon {
  font-family: var(--mono);
  font-size: 30px;
  color: #c3d6d4;
}

@media (max-width: 780px) {
  .item {
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      "badge main del"
      "badge value del";
    row-gap: 4px;
  }

  .type-badge { grid-area: badge; }
  .item-main { grid-area: main; }
  .item-value { grid-area: value; }
  .del { grid-area: del; }
  .item-level { display: none; }
}
</style>
