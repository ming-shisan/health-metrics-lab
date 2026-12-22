import { computed, ref } from 'vue'

const STORAGE_KEY = 'hml.records.v1'
const MAX_RECORDS = 200

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (err) {
    console.warn('[records] 读取本地记录失败，已重置：', err)
    return []
  }
}

function persist(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (err) {
    console.warn('[records] 保存本地记录失败：', err)
  }
}

// 模块级状态：多个页面共享同一份记录
const records = ref(load())

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `r_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`
}

export function useRecords() {
  const sorted = computed(() =>
    [...records.value].sort((a, b) => new Date(b.ts) - new Date(a.ts))
  )

  const latest = computed(() => sorted.value[0] || null)

  function addRecord(payload) {
    const record = { id: makeId(), ts: new Date().toISOString(), ...payload }
    const next = [record, ...records.value].slice(0, MAX_RECORDS)
    records.value = next
    persist(next)
    return record
  }

  function removeRecord(id) {
    const next = records.value.filter((r) => r.id !== id)
    records.value = next
    persist(next)
  }

  function clearRecords() {
    records.value = []
    persist([])
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(sorted.value, null, 2)], {
      type: 'application/json;charset=utf-8'
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `health-records-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return { records, sorted, latest, addRecord, removeRecord, clearRecords, exportJson }
}
