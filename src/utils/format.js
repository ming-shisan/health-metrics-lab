export function formatDateTime(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 记录类型 -> 展示信息 */
export const RECORD_TYPES = {
  bmi: { label: 'BMI', color: '#14b8a6', bg: '#def5ea' },
  metabolism: { label: '代谢热量', color: '#3f8ecc', bg: '#e4f2fb' },
  heart: { label: '心率区间', color: '#ef6f5c', bg: '#fde6e1' }
}
