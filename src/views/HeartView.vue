<script setup>
import { computed, reactive, ref, onUnmounted } from 'vue'
import { HEART_ZONES, maxHeartRate, zoneRange } from '../utils/health'
import { useRecords } from '../composables/useRecords'

const { addRecord } = useRecords()

const form = reactive({
  age: 19,
  rest: 68,
  formula: 'tanaka'
})

const error = computed(() => {
  if (!(form.age >= 10 && form.age <= 99)) return '年龄请填 10–99 岁'
  if (!(form.rest >= 35 && form.rest <= 120)) return '静息心率请填 35–120 次/分'
  return ''
})

const valid = computed(() => !error.value)

const maxHrSet = computed(() => maxHeartRate(form.age))
const maxHr = computed(() =>
  form.formula === 'tanaka' ? maxHrSet.value.tanaka : maxHrSet.value.classic
)

const zones = computed(() => {
  if (!valid.value) return []
  return HEART_ZONES.map((z) => ({
    ...z,
    range: zoneRange(z, maxHr.value, form.rest)
  }))
})

// 静息心率越低，通常代表有氧能力越好
const restLevel = computed(() => {
  const r = form.rest
  if (r < 50) return { label: '优秀', tag: 'tag-ok' }
  if (r < 60) return { label: '良好', tag: 'tag-ok' }
  if (r < 70) return { label: '一般', tag: 'tag-warn' }
  if (r < 80) return { label: '偏高', tag: 'tag-warn' }
  return { label: '明显偏高', tag: 'tag-high' }
})

const flashMsg = ref('')
let timer = null
function flash(text) {
  flashMsg.value = text
  clearTimeout(timer)
  timer = setTimeout(() => (flashMsg.value = ''), 2200)
}
onUnmounted(() => clearTimeout(timer))

function save() {
  if (!valid.value) return
  const z2 = zones.value.find((z) => z.key === 'z2')
  addRecord({
    type: 'heart',
    title: `${form.age} 岁 · 静息 ${form.rest} bpm`,
    value: `${z2.range.low}-${z2.range.high}`,
    unit: 'bpm（Z2）',
    level: `最大心率 ${Math.round(maxHr.value)} bpm`
  })
  flash('已保存到「我的记录」')
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <span class="eyebrow">Heart Rate Zones</span>
      <h1 class="page-title">心率训练区间</h1>
      <p class="page-desc">
        同样“跑步”，心率不同训练效果完全不同。这里用 Karvonen 心率储备法，
        把最大心率与静息心率的差值按百分比划成五档，落到你专属的 bpm 上。
      </p>
    </header>

    <div class="split">
      <section class="card card-pad">
        <h2 class="block-title">基础数据</h2>

        <label class="field">
          <span class="label">年龄</span>
          <div class="input-wrap">
            <input v-model.number="form.age" class="input" type="number" min="10" max="99" />
            <span class="input-unit">岁</span>
          </div>
        </label>

        <label class="field">
          <span class="label">静息心率</span>
          <div class="input-wrap">
            <input v-model.number="form.rest" class="input" type="number" min="35" max="120" />
            <span class="input-unit">bpm</span>
          </div>
          <p class="hint">早上醒来还没起身时测 1 分钟脉搏，最准。</p>
        </label>

        <div class="field">
          <span class="label">最大心率估算公式</span>
          <div class="radio-list">
            <label class="radio" :class="{ on: form.formula === 'tanaka' }">
              <input v-model="form.formula" type="radio" value="tanaka" />
              <span>
                <strong>Tanaka（推荐）</strong>
                <em>208 − 0.7 × 年龄 = {{ Math.round(maxHrSet.tanaka) }} bpm</em>
              </span>
            </label>
            <label class="radio" :class="{ on: form.formula === 'classic' }">
              <input v-model="form.formula" type="radio" value="classic" />
              <span>
                <strong>经典公式</strong>
                <em>220 − 年龄 = {{ Math.round(maxHrSet.classic) }} bpm</em>
              </span>
            </label>
          </div>
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>

        <div class="btn-row">
          <button class="btn btn-primary" :disabled="!valid" @click="save">保存这次结果</button>
          <span v-if="flashMsg" class="flash">{{ flashMsg }}</span>
        </div>
      </section>

      <section class="card card-pad result">
        <template v-if="valid">
          <div class="topline">
            <div>
              <p class="metric-label">最大心率</p>
              <div class="metric">
                <span class="metric-value">{{ Math.round(maxHr) }}</span>
                <span class="metric-unit">bpm</span>
              </div>
            </div>
            <div class="rest-box">
              <p class="metric-label">静息心率</p>
              <p class="rest-val">
                {{ form.rest }} <small>bpm</small>
                <span class="tag" :class="restLevel.tag">{{ restLevel.label }}</span>
              </p>
              <p class="rest-tip">心率储备 {{ Math.round(maxHr - form.rest) }} bpm</p>
            </div>
          </div>

          <h3 class="sub-title">五档训练区间（Karvonen）</h3>
          <div class="zones">
            <div v-for="z in zones" :key="z.key" class="zone">
              <div class="zone-head">
                <span class="zone-name">
                  <i :style="{ background: z.color }"></i>{{ z.name }}
                </span>
                <span class="zone-bpm">{{ z.range.low }}–{{ z.range.high }} bpm</span>
              </div>
              <div class="zone-track">
                <div
                  class="zone-block"
                  :style="{
                    left: z.low * 100 + '%',
                    width: (z.high - z.low) * 100 + '%',
                    background: z.color
                  }"
                ></div>
              </div>
              <p class="zone-desc">{{ z.desc }}</p>
            </div>
          </div>
        </template>

        <div v-else class="empty">请检查输入参数</div>
      </section>
    </div>

    <section class="note" style="margin-top: 22px">
      <svg class="note-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 9v5M10 6.2v.1" stroke-linecap="round" />
      </svg>
      <span>
        公式算出的最大心率只是估算值，个体误差可达 ±10 bpm。想更准确可以做两次 3 分钟爬坡测试实测，
        或者直接用运动手表的光学心率数据校准。
      </span>
    </section>
  </div>
</template>

<style scoped>
.block-title {
  margin-bottom: 18px;
  font-size: 16px;
}

.topline {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px dashed var(--line);
}

.rest-box {
  text-align: right;
}

.rest-val {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-family: var(--mono);
  font-size: 22px;
  font-weight: 700;
  color: var(--teal-900);
}

.rest-val small {
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
}

.rest-tip {
  font-size: 11.5px;
  color: var(--muted);
}

.sub-title {
  margin: 20px 0 12px;
  font-size: 14px;
  color: var(--ink-soft);
}

.zones {
  display: grid;
  gap: 14px;
}

.zone-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 5px;
}

.zone-name {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 650;
}

.zone-name i {
  width: 9px;
  height: 9px;
  border-radius: 3px;
}

.zone-bpm {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--teal-900);
}

.zone-track {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: #eef4f3;
}

.zone-block {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: 999px;
  transition: all 0.35s ease;
}

.zone-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
}

.radio-list {
  display: grid;
  gap: 8px;
}

.radio {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 13px;
  border: 1.5px solid var(--line);
  border-radius: var(--radius-sm);
  background: #fbfdfd;
  cursor: pointer;
  transition: all 0.18s;
}

.radio.on {
  border-color: var(--teal-500);
  background: #f2fbfa;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1);
}

.radio input {
  margin-top: 4px;
  accent-color: var(--teal-700);
}

.radio span {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.radio strong {
  font-size: 13.5px;
}

.radio em {
  font-style: normal;
  font-family: var(--mono);
  font-size: 11.5px;
  color: var(--muted);
}

.empty {
  display: grid;
  place-items: center;
  min-height: 300px;
  color: var(--muted);
  font-size: 14px;
}

.flash {
  align-self: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--teal-700);
}
</style>
