import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import router from './router'
import { useDemo } from './demoState'

const app = createApp(App)
const pinia = createPinia()
app.config.errorHandler = (err, _instance, info) => {
  console.error('组件错误', info, err)
  useDemo(pinia).runtimeError = '组件渲染失败。关闭“不判空”开关后可恢复。'
}
app.use(pinia).use(VueQueryPlugin).use(router).mount('#app')
