<script setup>
import { computed, reactive, ref, onUnmounted } from 'vue'
import {
  ACTIVITY_LEVELS,
  calcTdee,
  macroPlan,
  mifflinStJeor,
  round,
  toKj
} from '../utils/health'
import { useRecords } from '../composables/useRecords'

const { addRecord } = useRecords()

const form = reactive({
  sex: 'female',
  age: 19,
  height: 165,
  weight: 55,
  activity: 'light'
})

const activeLevel = computed(
  () => ACTIVITY_LEVELS.find((l) => l.key === form.activity) || ACTIVITY_LEVELS[1]
)

const error = computed(() => {
  if (!(form.age >= 10 && form.age <= 99)) return '年龄请填 10–99 岁'
  if (!(form.height >= 100 && form.height <= 250)) return '身高请填 100–250 cm'
  if (!(form.weight >= 25 && form.weight <= 300)) return '体重请填 25–300 kg'
  return ''
})

const valid = computed(() => !error.value)

const bmr = computed(() =>
  valid.value ? mifflinStJeor({ ...form, weightKg: form.weight, heightCm: form.height }) : null
)
const tdee = computed(() =>
  bmr.value ? calcTdee(bmr.value, activeLevel.value.factor) : null
)

const targets = computed(() => {
  if (!tdee.value) return []
  return [
    { key: 'cut', label: '减脂', delta: -400, note: '每周约减 0.3–0.4 kg' },
    { key: 'keep', label: '维持', delta: 0, note: '体重基本不变' },
    { key: 'gain', label: '增肌', delta: 300, note: '配合力量训练' }
  ].map((t) => ({ ...t, kcal: Math.round(tdee.value + t.delta) }))
})

const macros = computed(() =>
  targets.value.length ? macroPlan(targets.value[1].kcal) : []
)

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
  addRecord({
    type: 'metabolism',
    title: `${form.sex === 'male' ? '男' : '女'} ${form.age} 岁 · ${activeLevel.value.label}`,
    value: Math.round(tdee.value),
    unit: 'kcal/天',
    level: `BMR ${Math.round(bmr.value)} kcal`
  })
  flash('已保存到「我的记录」')
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <span class="eyebrow">BMR · TDEE</span>
      <h1 class="page-title">基础代谢与每日热量</h1>
      <p class="page-desc">
        基础代谢（BMR）是躺着不动一天也要消耗的热量。乘上活动系数就是每日总消耗（TDEE），
        它决定了你减脂该吃多少、增肌该怎么加餐。
      </p>
    </header>

    <div class="split">
      <section class="card card-pad">
        <h2 class="block-title">身体参数</h2>

        <div class="field">
          <span class="label">性别</span>
          <div class="segmented">
            <button
              class="seg-btn"
              :class="{ on: form.sex === 'female' }"
              @click="form.sex = 'female'"
            >女</button>
            <button
              class="seg-btn"
              :class="{ on: form.sex === 'male' }"
              @click="form.sex = 'male'"
            >男</button>
          </div>
        </div>

        <div class="field-row">
          <label class="field">
            <span class="label">年龄</span>
            <div class="input-wrap">
              <input v-model.number="form.age" class="input" type="number" min="10" max="99" />
              <span class="input-unit">岁</span>
            </div>
          </label>
          <label class="field">
            <span class="label">身高</span>
            <div class="input-wrap">
              <input v-model.number="form.height" class="input" type="number" min="100" max="250" step="0.5" />
              <span class="input-unit">cm</span>
            </div>
          </label>
        </div>

        <label class="field">
          <span class="label">体重</span>
          <div class="input-wrap">
            <input v-model.number="form.weight" class="input" type="number" min="25" max="300" step="0.1" />
            <span class="input-unit">kg</span>
          </div>
        </label>

        <label class="field">
          <span class="label">日常活动量</span>
          <select v-model="form.activity" class="input">
            <option v-for="l in ACTIVITY_LEVELS" :key="l.key" :value="l.key">
              {{ l.label }}
            </option>
          </select>
          <p class="hint">活动系数 {{ activeLevel.factor }} —— 学生日常上课、每周两三次运动，选「轻度」最合适。</p>
        </label>

        <p v-if="error" class="error-text">{{ error }}</p>

        <div class="btn-row">
          <button class="btn btn-primary" :disabled="!valid" @click="save">保存这次结果</button>
          <span v-if="flashMsg" class="flash">{{ flashMsg }}</span>
        </div>
      </section>

      <section class="card card-pad result">
        <template v-if="valid">
          <div class="duo">
            <div>
              <p class="metric-label">基础代谢 BMR</p>
              <div class="metric">
                <span class="metric-value">{{ Math.round(bmr) }}</span>
                <span class="metric-unit">kcal</span>
              </div>
            </div>
            <div>
              <p class="metric-label">每日总消耗 TDEE</p>
              <div class="metric">
                <span class="metric-value" style="color: #1f6fa8">{{ Math.round(tdee) }}</span>
                <span class="metric-unit">kcal</span>
              </div>
            </div>
          </div>

          <p class="kj">≈ {{ toKj(tdee) }} kJ（食品营养标签上的单位）</p>

          <h3 class="sub-title">三种目标下的每日摄入</h3>
          <div class="targets">
            <div v-for="t in targets" :key="t.key" class="target" :class="t.key">
              <span class="target-label">{{ t.label }}</span>
              <strong>{{ t.kcal }}</strong>
              <span class="target-note">kcal · {{ t.note }}</span>
            </div>
          </div>

          <h3 class="sub-title">维持期的三大营养素分配</h3>
          <div class="macro-bar">
            <span
              v-for="m in macros"
              :key="m.name"
              class="macro-seg"
              :style="{ width: (m.kcal / targets[1].kcal) * 100 + '%', background: m.color }"
            ></span>
          </div>
          <div class="macro-list">
            <div v-for="m in macros" :key="m.name" class="macro-item">
              <i :style="{ background: m.color }"></i>
              <span class="macro-name">{{ m.name }}</span>
              <span class="macro-gram">{{ round(m.grams, 0) }} g</span>
              <span class="macro-kcal">{{ Math.round(m.kcal) }} kcal</span>
            </div>
          </div>
        </template>

        <div v-else class="empty">请检查输入参数</div>
      </section>
    </div>

    <section class="note note-warn" style="margin-top: 22px">
      <svg class="note-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
        <path d="M10 3 2.5 16h15L10 3Z" stroke-linejoin="round" />
        <path d="M10 8v3.5M10 13.6v.1" stroke-linecap="round" />
      </svg>
      <span>
        每日摄入不建议长期低于 BMR。减脂期热量缺口控制在 300–500 kcal 就够，
        缺口过大容易掉肌肉、掉基础代谢，也更容易反弹。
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
  min-height: 340px;
}

.duo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.kj {
  margin-top: 12px;
  font-size: 12.5px;
  color: var(--muted);
}

.sub-title {
  margin: 24px 0 10px;
  font-size: 14px;
  color: var(--ink-soft);
  letter-spacing: 0.02em;
}

.targets {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.target {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: #fbfdfd;
}

.target strong {
  font-family: var(--mono);
  font-size: 21px;
  color: var(--teal-900);
}

.target-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.target-note {
  font-size: 11.5px;
  color: var(--muted);
}

.target.cut { border-color: #cfe3f5; background: #f6fbff; }
.target.keep { border-color: #c9e9de; background: #f4fcf9; }
.target.gain { border-color: #f6e2bb; background: #fffcf4; }

.macro-bar {
  display: flex;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  background: #eef4f3;
}

.macro-seg {
  height: 100%;
}

.macro-list {
  display: grid;
  gap: 7px;
  margin-top: 12px;
}

.macro-item {
  display: grid;
  grid-template-columns: 12px 1fr auto auto;
  align-items: center;
  gap: 9px;
  font-size: 13.5px;
}

.macro-item i {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.macro-name {
  color: var(--ink-soft);
}

.macro-gram {
  font-family: var(--mono);
  font-weight: 700;
  color: var(--teal-900);
}

.macro-kcal {
  font-size: 12px;
  color: var(--muted);
  min-width: 66px;
  text-align: right;
}

.segmented {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #f7fbfa;
}

.seg-btn {
  padding: 6px 22px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font-weight: 650;
  color: var(--ink-soft);
  cursor: pointer;
  transition: all 0.18s;
}

.seg-btn.on {
  background: var(--teal-700);
  color: #fff;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.24);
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

@media (max-width: 560px) {
  .duo,
  .targets {
    grid-template-columns: 1fr;
  }
}
</style>
