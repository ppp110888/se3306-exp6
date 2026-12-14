import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 两个页面：slow.html 是问题版，fast.html 是优化版
export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        slow: 'slow.html',
        fast: 'fast.html',
      },
    },
  },
})
