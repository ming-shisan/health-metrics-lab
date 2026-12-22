<script setup>
import { computed, reactive, ref, onUnmounted } from 'vue'
import GaugeBar from '../components/GaugeBar.vue'
import { calcBmi, bmiCategory, normalWeightRange, whoCategory, round } from '../utils/health'
import { useRecords } from '../composables/useRecords'

const { addRecord } = useRecords()

const form = reactive({
  height: 165,
  weight: 55
})

const heightError = computed(() =>
  form.height >= 100 && form.height <= 250 ? '' : '身高请填 100–250 cm'
)
const weightError = computed(() =>
  form.weight >= 25 && form.weight <= 300 ? '' : '体重请填 25–300 kg'
)

const valid = computed(() => !heightError.value && !weightError.value)

const bmiRaw = computed(() =>
  valid.value ? calcBmi(form.weight, form.height) : null
)
const bmi = computed(() => round(bmiRaw.value, 1))
const category = computed(() => bmiCategory(bmiRaw.value))
const range = computed(() => normalWeightRange(form.height))

const toIdeal = computed(() => {
  if (!bmiRaw.value || !range.value) return ''
  if (bmiRaw.value < 18.5) return `离正常下限还差 ${round(range.value.min - form.weight, 1)} kg`
  if (bmiRaw.value >= 24) return `超出正常上限 ${round(form.weight - range.value.max, 1)} kg`
  return `在正常区间内，距上限还有 ${round(range.value.max - form.weight, 1)} kg`
})

const segments = [
  { from: 14, to: 18.5, color: '#3f8ecc', label: '偏瘦' },
  { from: 18.5, to: 24, color: '#14b8a6', label: '正常' },
  { from: 24, to: 28, color: '#eeb03c', label: '超重' },
  { from: 28, to: 36, color: '#ef6f5c', label: '肥胖' }
]

const ticks = [14, 18.5, 24, 28, 36]

const flashMsg = ref('')
let timer = null

function flash(text) {
  flashMsg.value = text
  clearTimeout(timer)
  timer = setTimeout(() => (flashMsg.value = ''), 2200)
}

function save() {
  if (!valid.value) return
  addRecord({
    type: 'bmi',
    title: `身高 ${form.height} cm / 体重 ${form.weight} kg`,
    value: bmi.value,
    unit: '',
    level: category.value.label
  })
  flash('已保存到「我的记录」')
}

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="page">
    <header class="page-head">
      <span class="eyebrow">Body Mass Index</span>
      <h1 class="page-title">BMI 体质指数</h1>
      <p class="page-desc">
        BMI 用身高和体重粗略衡量胖瘦，是公共卫生里最常用的筛查指标。它不区分肌肉和脂肪，
        所以健身人群、青少年和孕期的结果要谨慎解读。
      </p>
    </header>

    <div class="split">
      <!-- 输入 -->
      <section class="card card-pad">
        <h2 class="block-title">输入你的数据</h2>

        <label class="field">
          <span class="label">身高</span>
          <div class="input-wrap">
            <input
              v-model.number="form.height"
              class="input"
              :class="{ 'is-error': heightError }"
              type="number"
              min="100"
              max="250"
              step="0.5"
              inputmode="decimal"
            />
            <span class="input-unit">cm</span>
          </div>
          <p v-if="heightError" class="error-text">{{ heightError }}</p>
        </label>

        <label class="field">
          <span class="label">体重</span>
          <div class="input-wrap">
            <input
              v-model.number="form.weight"
              class="input"
              :class="{ 'is-error': weightError }"
              type="number"
              min="25"
              max="300"
              step="0.1"
              inputmode="decimal"
            />
            <span class="input-unit">kg</span>
          </div>
          <p v-if="weightError" class="error-text">{{ weightError }}</p>
        </label>

        <div class="presets">
          <span class="presets-label">快速填充</span>
          <button class="preset" @click="form.height = 158; form.weight = 48">158/48</button>
          <button class="preset" @click="form.height = 165; form.weight = 55">165/55</button>
          <button class="preset" @click="form.height = 172; form.weight = 78">172/78</button>
        </div>

        <div class="btn-row">
          <button class="btn btn-primary" :disabled="!valid" @click="save">保存这次结果</button>
          <span v-if="flashMsg" class="flash">{{ flashMsg }}</span>
        </div>
      </section>

      <!-- 结果 -->
      <section class="card card-pad result">
        <template v-if="valid">
          <p class="metric-label">你的 BMI</p>
          <div class="metric">
            <span class="metric-value">{{ bmi }}</span>
            <span class="metric-unit">kg/m²</span>
            <span class="tag" :class="category.tag">{{ category.label }}</span>
          </div>

          <GaugeBar
            :min="14"
            :max="36"
            :value="bmi"
            :segments="segments"
            :ticks="ticks"
          />

          <div class="rows" style="margin-top: 22px">
            <div class="row">
              <span class="row-key">正常体重区间（BMI 18.5–23.9）</span>
              <span class="row-val">{{ round(range.min, 1) }} – {{ round(range.max, 1) }} kg</span>
            </div>
            <div class="row">
              <span class="row-key">与正常区间的距离</span>
              <span class="row-val">{{ toIdeal }}</span>
            </div>
            <div class="row">
              <span class="row-key">WHO 国际标准分级</span>
              <span class="row-val">{{ whoCategory(bmi) }}</span>
            </div>
          </div>

          <div class="advice" :style="{ borderLeftColor: category.color }">
            <strong>{{ category.label }}：</strong>{{ category.advice }}
          </div>
        </template>

        <div v-else class="empty">
          <p>请先填写合理的身高和体重，结果会自动出现。</p>
        </div>
      </section>
    </div>

    <section class="note" style="margin-top: 22px">
      <svg class="note-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 9v5M10 6.2v.1" stroke-linecap="round" />
      </svg>
      <span>
        中国成人标准（24 为超重线、28 为肥胖线）比 WHO 标准（25 / 30）更严格，
        因为东亚人群在相同 BMI 下体脂率和代谢风险更高。本项目默认使用国内标准。
      </span>
    </section>
  </div>
</template>

<style scoped>
.block-title {
  margin-bottom: 18px;
  font-size: 16px;
}

.result {
  min-height: 320px;
}

.advice {
  margin-top: 18px;
  padding: 13px 16px;
  border-left: 4px solid var(--teal-500);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: #f6fbfa;
  font-size: 13.8px;
  color: var(--ink-soft);
}

.empty {
  display: grid;
  place-items: center;
  min-height: 300px;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

.presets {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 4px 0 4px;
}

.presets-label {
  font-size: 12.5px;
  color: var(--muted);
}

.preset {
  padding: 5px 11px;
  border: 1px dashed #c9dcd9;
  border-radius: 999px;
  background: #fff;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--ink-soft);
  cursor: pointer;
  transition: all 0.18s;
}

.preset:hover {
  border-color: var(--teal-500);
  color: var(--teal-700);
  background: var(--surface-soft);
}

.flash {
  align-self: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--teal-700);
}
</style>
