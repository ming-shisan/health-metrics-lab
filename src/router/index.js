import { createRouter, createWebHashHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'

// 使用 hash 路由：打包后 dist 目录可以直接被 python -m http.server、
// Electron 的 file:// 协议加载，刷新子页面不会出现 404。
const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
  {
    path: '/bmi',
    name: 'bmi',
    component: () => import('../views/BmiView.vue'),
    meta: { title: 'BMI 体质指数' }
  },
  {
    path: '/metabolism',
    name: 'metabolism',
    component: () => import('../views/MetabolismView.vue'),
    meta: { title: '基础代谢与热量' }
  },
  {
    path: '/heart',
    name: 'heart',
    component: () => import('../views/HeartView.vue'),
    meta: { title: '心率训练区间' }
  },
  {
    path: '/records',
    name: 'records',
    component: () => import('../views/RecordsView.vue'),
    meta: { title: '我的记录' }
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('../views/AboutView.vue'),
    meta: { title: '关于项目' }
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · 健康指标实验室`
    : '健康指标实验室 · Health Metrics Lab'
})

export default router
