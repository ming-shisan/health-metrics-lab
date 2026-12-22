<script setup>
const stack = [
  { name: 'Vue 3', desc: 'Composition API + <script setup>，全部组件单文件' },
  { name: 'Vite 6', desc: '开发服务器与生产构建，产物为纯静态文件' },
  { name: 'Vue Router 4', desc: 'Hash 模式路由，6 个页面 + 懒加载' },
  { name: 'localStorage', desc: '记录持久化，无后端、无数据库、无账号' },
  { name: 'Python http.server', desc: '在 Windows 上托管 dist 目录' },
  { name: 'Electron', desc: '选做：打包成免安装的便携版 exe' }
]

const formulas = [
  { k: 'BMI', v: '体重(kg) ÷ 身高(m)²', src: '中国成人超重和肥胖症预防控制指南' },
  { k: 'BMR', v: '10W + 6.25H − 5A + (男 5 / 女 −161)', src: 'Mifflin-St Jeor, 1990' },
  { k: 'TDEE', v: 'BMR × 活动系数（1.2–1.9）', src: '常用运动营养估算' },
  { k: '最大心率', v: '208 − 0.7 × 年龄', src: 'Tanaka et al., 2001' },
  { k: '目标心率', v: '静息 + 强度% ×（最大 − 静息）', src: 'Karvonen 心率储备法' }
]
</script>

<template>
  <div class="page">
    <header class="page-head">
      <span class="eyebrow">About</span>
      <h1 class="page-title">关于这个项目</h1>
      <p class="page-desc">
        「健康指标实验室」是 Web 前端课程的课程项目，选题来自生物医学工程专业里最常见的一类问题：
        用公开的生理公式，把体检报告上的数字变成自己能看懂、能行动的结论。
      </p>
    </header>

    <div class="grid">
      <section class="card card-pad">
        <h2 class="h2">技术栈</h2>
        <ul class="stack">
          <li v-for="s in stack" :key="s.name">
            <strong>{{ s.name }}</strong>
            <span>{{ s.desc }}</span>
          </li>
        </ul>
      </section>

      <section class="card card-pad">
        <h2 class="h2">用到的公式</h2>
        <div class="rows">
          <div v-for="f in formulas" :key="f.k" class="row frow">
            <span class="fkey">{{ f.k }}</span>
            <span class="fval">{{ f.v }}</span>
            <span class="fsrc">{{ f.src }}</span>
          </div>
        </div>
      </section>
    </div>

    <section class="card card-pad" style="margin-top: 18px">
      <h2 class="h2">本地运行</h2>
      <pre class="code"><code># 1. 安装依赖
npm install

# 2. 开发调试（热更新）
npm run dev

# 3. 生产构建，产物在 dist/
npm run build

# 4. 用 Python 托管 dist，然后浏览器访问 http://localhost:8000
python serve.py</code></pre>
      <p class="hint">
        注意：开发服务器（npm run dev）只是调试用的，最终交付要跑构建产物。
      </p>
    </section>

    <section class="note note-warn" style="margin-top: 18px">
      <svg class="note-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
        <path d="M10 3 2.5 16h15L10 3Z" stroke-linejoin="round" />
        <path d="M10 8v3.5M10 13.6v.1" stroke-linecap="round" />
      </svg>
      <span>
        <strong>免责声明：</strong>本项目是课程作业，所有结果基于人群平均公式估算，
        不构成任何医疗诊断、治疗或营养处方建议。身体指标异常请及时就医。
      </span>
    </section>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 18px;
}

.h2 {
  margin-bottom: 14px;
  font-size: 16px;
}

.stack {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.stack li {
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--line);
  font-size: 13.5px;
}

.stack li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.stack strong {
  display: block;
  margin-bottom: 1px;
  color: var(--teal-900);
}

.stack span {
  color: var(--muted);
}

.frow {
  display: grid;
  grid-template-columns: 66px 1fr;
  gap: 4px 12px;
  align-items: baseline;
  font-size: 13px;
}

.fkey {
  font-weight: 700;
  color: var(--teal-700);
}

.fval {
  font-family: var(--mono);
  color: var(--ink);
}

.fsrc {
  grid-column: 2;
  font-size: 11.5px;
  color: var(--muted);
}

.code {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  border-radius: var(--radius-md);
  background: #0f262a;
  color: #cdf5ee;
  font-family: var(--mono);
  font-size: 12.5px;
  line-height: 1.85;
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
