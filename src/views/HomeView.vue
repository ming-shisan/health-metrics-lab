<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecords } from '../composables/useRecords'
import { formatDateTime, RECORD_TYPES } from '../utils/format'

const { sorted, latest } = useRecords()

const counts = computed(() => {
  const map = { bmi: 0, metabolism: 0, heart: 0 }
  sorted.value.forEach((r) => {
    if (map[r.type] !== undefined) map[r.type] += 1
  })
  return map
})

const features = [
  {
    to: '/bmi',
    tag: '01',
    title: 'BMI 体质指数',
    desc: '按中国成人标准分级，同时给出 WHO 对照、正常体重区间和位置刻度。',
    accent: '#14b8a6'
  },
  {
    to: '/metabolism',
    tag: '02',
    title: '基础代谢与热量',
    desc: 'Mifflin-St Jeor 公式算 BMR，乘活动系数得 TDEE，再拆三大营养素克数。',
    accent: '#3f8ecc'
  },
  {
    to: '/heart',
    tag: '03',
    title: '心率训练区间',
    desc: '用 Karvonen 心率储备法，把你的 Z1–Z5 五个强度区间算成具体 bpm。',
    accent: '#ef6f5c'
  }
]
</script>

<template>
  <div class="page">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">个人健康数据 · 本地计算</span>
        <h1 class="hero-title">
          把自己当成一台<br />
          <span class="grad">可以量化的机器</span>
        </h1>
        <p class="hero-desc">
          输入身高、体重、年龄和静息心率，这里会算出你的体质指数、每日热量消耗与五档训练心率区间。
          所有运算都在浏览器里完成，不联网、不上传。
        </p>
        <div class="btn-row">
          <RouterLink to="/bmi" class="btn btn-primary">从 BMI 开始 →</RouterLink>
          <RouterLink to="/records" class="btn btn-ghost">查看我的记录</RouterLink>
        </div>
        <dl class="hero-stats">
          <div>
            <dt>已保存记录</dt>
            <dd>{{ sorted.length }}</dd>
          </div>
          <div>
            <dt>BMI 记录</dt>
            <dd>{{ counts.bmi }}</dd>
          </div>
          <div>
            <dt>热量记录</dt>
            <dd>{{ counts.metabolism }}</dd>
          </div>
          <div>
            <dt>心率记录</dt>
            <dd>{{ counts.heart }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <div class="pulse-card">
          <div class="pulse-head">
            <span class="dot"></span>
            <span>实时指标预览</span>
          </div>
          <svg class="pulse-line" viewBox="0 0 320 90" preserveAspectRatio="none">
            <path
              d="M0 62 H52 l12-30 10 46 11-58 12 42 h38 l9-14 10 22 h40 l10-26 12 40 10-22 h84"
              fill="none" stroke="#7ff0dc" stroke-width="2.6"
              stroke-linecap="round" stroke-linejoin="round"
            />
          </svg>
          <div class="pulse-grid">
            <div class="pulse-item">
              <span>BMI</span>
              <strong>{{ latest && latest.type === 'bmi' ? latest.value : '——' }}</strong>
            </div>
            <div class="pulse-item">
              <span>TDEE</span>
              <strong>{{ latest && latest.type === 'metabolism' ? latest.value : '——' }}</strong>
            </div>
          </div>
        </div>
        <div class="chip chip-a">Karvonen 心率储备法</div>
        <div class="chip chip-b">Mifflin-St Jeor</div>
      </div>
    </section>

    <!-- 功能入口 -->
    <section class="features">
      <RouterLink v-for="f in features" :key="f.to" :to="f.to" class="feature card">
        <span class="feature-tag" :style="{ background: f.accent }">{{ f.tag }}</span>
        <h3>{{ f.title }}</h3>
        <p>{{ f.desc }}</p>
        <span class="feature-go" :style="{ color: f.accent }">进入计算 →</span>
      </RouterLink>
    </section>

    <!-- 最近一次 -->
    <section class="recent card card-pad" v-if="latest">
      <div class="recent-head">
        <div>
          <p class="metric-label">最近一条记录</p>
          <h3>{{ latest.title }}</h3>
        </div>
        <span
          class="tag"
          :style="{ color: RECORD_TYPES[latest.type].color, background: RECORD_TYPES[latest.type].bg }"
        >
          {{ RECORD_TYPES[latest.type].label }}
        </span>
      </div>
      <div class="rows">
        <div class="row">
          <span class="row-key">数值</span>
          <span class="row-val">{{ latest.value }} {{ latest.unit }}</span>
        </div>
        <div class="row">
          <span class="row-key">结论</span>
          <span class="row-val">{{ latest.level }}</span>
        </div>
        <div class="row">
          <span class="row-key">记录时间</span>
          <span class="row-val">{{ formatDateTime(latest.ts) }}</span>
        </div>
      </div>
      <div class="btn-row">
        <RouterLink to="/records" class="btn btn-ghost btn-sm">全部记录</RouterLink>
      </div>
    </section>

    <section class="note" style="margin-top: 22px">
      <svg class="note-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 9v5M10 6.2v.1" stroke-linecap="round" />
      </svg>
      <span>
        本项目的公式来源于公开的公共卫生指南与运动生理学文献，结果只用于日常自我参考。
        任何指标的异常都不等于疾病诊断，请以医院检查为准。
      </span>
    </section>
  </div>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 34px;
  align-items: center;
  padding: 26px 0 44px;
}

.hero-title {
  margin-top: 14px;
  font-size: clamp(32px, 5.2vw, 50px);
  letter-spacing: -0.025em;
}

.grad {
  background: linear-gradient(100deg, var(--teal-700), #2ec4b6 60%, #3f8ecc);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-desc {
  margin-top: 16px;
  max-width: 46ch;
  font-size: 15.5px;
  color: var(--ink-soft);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin: 30px 0 0;
  padding-top: 20px;
  border-top: 1px dashed var(--line);
}

.hero-stats dt {
  font-size: 11.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.hero-stats dd {
  margin: 2px 0 0;
  font-family: var(--mono);
  font-size: 22px;
  font-weight: 700;
  color: var(--teal-900);
}

/* 视觉卡 */
.hero-visual {
  position: relative;
  min-height: 300px;
}

.pulse-card {
  position: relative;
  padding: 20px;
  border-radius: 24px;
  color: #eafcf8;
  background: linear-gradient(155deg, #0b3f3b, #0f766e 62%, #14958a);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.pulse-card::after {
  content: "";
  position: absolute;
  inset: -40% -30% auto auto;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(127, 240, 220, 0.4), transparent 70%);
  filter: blur(6px);
}

.pulse-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(234, 252, 248, 0.72);
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 0 rgba(127, 240, 220, 0.7);
  animation: beat 1.8s infinite;
}

@keyframes beat {
  0% { box-shadow: 0 0 0 0 rgba(127, 240, 220, 0.6); }
  70% { box-shadow: 0 0 0 12px rgba(127, 240, 220, 0); }
  100% { box-shadow: 0 0 0 0 rgba(127, 240, 220, 0); }
}

.pulse-line {
  display: block;
  width: 100%;
  height: 90px;
  margin: 14px 0 6px;
  opacity: 0.95;
}

.pulse-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  position: relative;
  z-index: 1;
}

.pulse-item {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.pulse-item span {
  font-size: 11px;
  letter-spacing: 0.1em;
  color: rgba(234, 252, 248, 0.7);
}

.pulse-item strong {
  font-family: var(--mono);
  font-size: 20px;
}

.chip {
  position: absolute;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--teal-900);
  background: #fff;
  box-shadow: var(--shadow-md);
}

.chip-a {
  left: -14px;
  bottom: 46px;
}

.chip-b {
  right: 6px;
  bottom: -12px;
  background: #fffdf6;
  color: #8a5a05;
}

/* 功能卡 */
.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.feature {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px;
  color: var(--ink);
  text-decoration: none;
  transition: transform 0.22s, box-shadow 0.22s, border-color 0.22s;
}

.feature:hover {
  transform: translateY(-4px);
  border-color: #c3e2dc;
  box-shadow: var(--shadow-md);
  text-decoration: none;
}

.feature-tag {
  align-self: flex-start;
  padding: 3px 9px;
  border-radius: 7px;
  color: #fff;
  font-family: var(--mono);
  font-size: 11.5px;
  font-weight: 700;
}

.feature h3 {
  font-size: 17.5px;
}

.feature p {
  font-size: 13.5px;
  color: var(--ink-soft);
  flex: 1;
}

.feature-go {
  margin-top: 6px;
  font-size: 13px;
  font-weight: 700;
}

/* 最近记录 */
.recent {
  margin-top: 26px;
}

.recent-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 16px;
}

.recent-head h3 {
  margin-top: 4px;
  font-size: 18px;
}

@media (max-width: 940px) {
  .hero {
    grid-template-columns: 1fr;
    padding-top: 6px;
  }

  .features {
    grid-template-columns: 1fr;
  }

  .hero-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .chip-a { left: 6px; }
  .chip-b { right: 0; bottom: -10px; }
}
</style>
