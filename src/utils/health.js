/**
 * 健康指标计算函数集合
 * 全部为纯函数，方便单独测试；公式来源写在各函数注释里。
 */

/** BMI = 体重(kg) / 身高(m)^2 */
export function calcBmi(weightKg, heightCm) {
  const h = heightCm / 100
  if (!h || !weightKg) return null
  return weightKg / (h * h)
}

/**
 * BMI 分级：采用《中国成人超重和肥胖症预防控制指南》标准
 * <18.5 偏瘦 ｜ 18.5–23.9 正常 ｜ 24–27.9 超重 ｜ ≥28 肥胖
 */
export function bmiCategory(bmi) {
  if (bmi == null) return null
  if (bmi < 18.5) {
    return {
      key: 'low',
      label: '偏瘦',
      tag: 'tag-low',
      color: '#3f8ecc',
      advice: '体重低于正常范围，可以适当增加优质蛋白和主食，配合力量训练增加肌肉量。'
    }
  }
  if (bmi < 24) {
    return {
      key: 'normal',
      label: '正常',
      tag: 'tag-ok',
      color: '#14b8a6',
      advice: '处在健康区间，保持规律饮食和每周 150 分钟中等强度运动即可。'
    }
  }
  if (bmi < 28) {
    return {
      key: 'over',
      label: '超重',
      tag: 'tag-warn',
      color: '#eeb03c',
      advice: '建议控制精制糖和油炸食品，把每日热量缺口控制在 300–500 kcal，避免极端节食。'
    }
  }
  return {
    key: 'obese',
    label: '肥胖',
    tag: 'tag-high',
    color: '#ef6f5c',
    advice: '建议在医生或营养师指导下减重，先从每天快走 30 分钟和减少含糖饮料开始。'
  }
}

/** 由身高反推正常 BMI 对应的体重区间 */
export function normalWeightRange(heightCm) {
  const h = heightCm / 100
  if (!h) return null
  return {
    min: 18.5 * h * h,
    max: 23.9 * h * h
  }
}

/** WHO 国际标准分级，用来和国内标准做对照 */
export function whoCategory(bmi) {
  if (bmi == null) return '—'
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

/**
 * 基础代谢率 BMR，Mifflin-St Jeor 公式（1990），目前临床与运动营养里误差较小的一版：
 * 男：10×体重 + 6.25×身高 − 5×年龄 + 5
 * 女：10×体重 + 6.25×身高 − 5×年龄 − 161
 */
export function mifflinStJeor({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

export const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: '久坐（几乎不运动）', factor: 1.2 },
  { key: 'light', label: '轻度（每周 1–3 次）', factor: 1.375 },
  { key: 'moderate', label: '中度（每周 3–5 次）', factor: 1.55 },
  { key: 'active', label: '高度（每周 6–7 次）', factor: 1.725 },
  { key: 'athlete', label: '极高（体力劳动 / 每天两练）', factor: 1.9 }
]

/** 每日总消耗 TDEE = BMR × 活动系数 */
export function calcTdee(bmr, factor) {
  return bmr * factor
}

/** 三大营养素建议分配：蛋白质 25%、碳水 50%、脂肪 25% */
export function macroPlan(kcal) {
  return [
    { name: '蛋白质', kcal: kcal * 0.25, grams: (kcal * 0.25) / 4, color: '#0f766e' },
    { name: '碳水化合物', kcal: kcal * 0.5, grams: (kcal * 0.5) / 4, color: '#14b8a6' },
    { name: '脂肪', kcal: kcal * 0.25, grams: (kcal * 0.25) / 9, color: '#eeb03c' }
  ]
}

/**
 * 最大心率估算
 * Tanaka（2001）：208 − 0.7×年龄，比 220−年龄 在 40 岁以上人群中更准
 */
export function maxHeartRate(age) {
  return {
    tanaka: 208 - 0.7 * age,
    classic: 220 - age
  }
}

/**
 * Karvonen 心率储备法：目标心率 = 静息心率 + 强度% ×（最大心率 − 静息心率）
 * 比单纯用最大心率百分比更能反映个人体能差异。
 */
export const HEART_ZONES = [
  { key: 'z1', name: 'Z1 热身恢复', low: 0.5, high: 0.6, color: '#9ad9d0', desc: '慢走、拉伸，训练前后的过渡强度。' },
  { key: 'z2', name: 'Z2 有氧基础', low: 0.6, high: 0.7, color: '#5cc9b9', desc: '能正常聊天，最适合打有氧底子和控脂。' },
  { key: 'z3', name: 'Z3 有氧耐力', low: 0.7, high: 0.8, color: '#14b8a6', desc: '呼吸变重，提高心肺耐力。' },
  { key: 'z4', name: 'Z4 无氧阈值', low: 0.8, high: 0.9, color: '#eeb03c', desc: '只能短句说话，提升速度和乳酸耐受。' },
  { key: 'z5', name: 'Z5 最大摄氧', low: 0.9, high: 1.0, color: '#ef6f5c', desc: '冲刺强度，每次 30 秒–3 分钟，注意安全。' }
]

export function zoneRange(zone, maxHr, restHr) {
  const hrr = maxHr - restHr
  return {
    low: Math.round(restHr + zone.low * hrr),
    high: Math.round(restHr + zone.high * hrr)
  }
}

/** 保留 n 位小数并返回数字 */
export function round(value, n = 1) {
  if (value == null || Number.isNaN(value)) return null
  const p = 10 ** n
  return Math.round(value * p) / p
}

/** 千焦换算（食品营养标签常用） */
export function toKj(kcal) {
  return Math.round(kcal * 4.184)
}
