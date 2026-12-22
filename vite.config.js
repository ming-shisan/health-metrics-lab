import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base: './' 让打包产物既能在 http 服务器下运行，也能被 Electron 以 file:// 方式加载
export default defineConfig({
  base: './',
  plugins: [vue()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  },
  server: {
    port: 5173,
    open: true
  }
})
