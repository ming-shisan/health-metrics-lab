<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const open = ref(false)

const links = [
  { to: '/', label: '首页' },
  { to: '/bmi', label: 'BMI' },
  { to: '/metabolism', label: '代谢热量' },
  { to: '/heart', label: '心率区间' },
  { to: '/records', label: '我的记录' },
  { to: '/about', label: '关于' }
]
</script>

<template>
  <header class="nav">
    <div class="shell nav-inner">
      <RouterLink to="/" class="brand" @click="open = false">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="18" height="18">
            <path d="M3 17h5l3-7 4 14 3-9 2 4h8" fill="none" stroke="currentColor"
              stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="brand-text">
          <strong>健康指标实验室</strong>
          <em>Health Metrics Lab</em>
        </span>
      </RouterLink>

      <button class="nav-toggle" :aria-expanded="open" aria-label="切换菜单" @click="open = !open">
        <span></span><span></span><span></span>
      </button>

      <nav class="nav-links" :class="{ open }">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="nav-link"
          :class="{ active: route.path === l.to }"
          @click="open = false"
        >
          {{ l.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(247, 251, 250, 0.82);
  backdrop-filter: blur(14px) saturate(140%);
  border-bottom: 1px solid rgba(219, 232, 230, 0.9);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  height: 66px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
}

.brand:hover {
  text-decoration: none;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  color: var(--mint);
  background: linear-gradient(140deg, var(--teal-900), var(--teal-500));
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.28);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 15.5px;
  letter-spacing: 0.01em;
}

.brand-text em {
  font-style: normal;
  font-size: 10.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-link {
  padding: 7px 13px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
  text-decoration: none;
  transition: color 0.18s, background 0.18s;
}

.nav-link:hover {
  color: var(--teal-700);
  background: rgba(20, 184, 166, 0.1);
  text-decoration: none;
}

.nav-link.active {
  color: #fff;
  background: var(--teal-700);
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.24);
}

.nav-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 42px;
  height: 38px;
  padding: 0 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 10px;
  cursor: pointer;
}

.nav-toggle span {
  display: block;
  height: 2px;
  border-radius: 2px;
  background: var(--ink-soft);
}

@media (max-width: 900px) {
  .nav-toggle {
    display: flex;
  }

  .nav-inner {
    flex-wrap: wrap;
    height: auto;
    padding: 11px 0;
  }

  .nav-links {
    display: none;
    flex-basis: 100%;
    flex-wrap: wrap;
    gap: 6px;
    padding-bottom: 6px;
  }

  .nav-links.open {
    display: flex;
  }
}
</style>
