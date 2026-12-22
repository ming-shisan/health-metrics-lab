<template>
  <footer class="footer">
    <div class="shell footer-inner">
      <p>
        <strong>健康指标实验室</strong> · Vue 3 + Vite 课程项目
      </p>
      <p class="fine">
        所有计算都在浏览器本地完成，数据保存在 localStorage，不上传服务器。结果仅供自我参考，不构成医疗建议。
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 40px;
  padding: 26px 0 34px;
  border-top: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.6);
}

.footer-inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--ink-soft);
}

.fine {
  font-size: 12px;
  color: var(--muted);
}
</style>
