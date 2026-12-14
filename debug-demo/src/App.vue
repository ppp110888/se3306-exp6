<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useQueryClient } from '@tanstack/vue-query'
import { createSession, getUser } from './api/request'
import { useDemo } from './demoState'

const route = useRoute()
const router = useRouter()
const cache = useQueryClient()
const demo = useDemo()
const message = ref('')
const comment = ref('<strong>评论示例</strong>')
const staticMode = import.meta.env.VITE_STATIC === '1'
const loginPage = computed(() => route.meta.login)
watch(() => demo.unsafe, () => { demo.runtimeError = '' })
watch(() => route.path, () => { demo.runtimeError = '' })

async function login() {
  try {
    const { token } = await createSession()
    localStorage.setItem('token', token)
    cache.clear()
    message.value = ''
    const target = route.query.redirect
    await router.replace(typeof target === 'string' && /^\/user\/\d+(\/fans)?$/.test(target) ? target : '/user/42')
  } catch (e) { message.value = (e as Error).message }
}
async function logout() {
  const redirect = loginPage.value ? '/user/42' : route.fullPath
  localStorage.removeItem('token')
  await router.replace({ path: '/login', query: { redirect } })
  cache.clear()
  message.value = ''
}
async function checkUnauthorized() {
  try { await getUser(42) }
  catch (e) { message.value = (e as Error).message }
}
</script>

<template>
  <header class="bar">
    <strong class="brand">实验六 · 调试工作台</strong>
    <RouterLink to="/user/42">用户主页</RouterLink>
    <RouterLink to="/user/42/fans">粉丝列表</RouterLink>
    <button class="ok" @click="login">登录</button>
    <button class="warn" @click="logout">退出</button>
    <label class="sw"><input type="checkbox" v-model="demo.unsafe" /> 不判空</label>
    <label class="sw"><input type="checkbox" v-model="demo.virtual" /> 虚拟滚动</label>
    <label class="sw"><input type="checkbox" v-model="demo.fail" /> 模拟 500</label>
  </header>
  <main class="main">
    <p v-if="staticMode">GitHub Pages 静态演示。真实 HTTP 状态码请使用本地 Node 接口验证。</p>
    <p v-if="demo.runtimeError" class="err" role="alert">{{ demo.runtimeError }}</p>
    <section v-if="loginPage">
      <h1>请先登录</h1>
      <p>目标页面：{{ route.query.redirect ?? '/user/42' }}</p>
      <button @click="checkUnauthorized">验证未授权请求</button>
      <p v-if="message" class="err" role="alert">{{ message }}</p>
    </section>
    <RouterView v-else />
    <details>
      <summary>安全写法 · 评论转义</summary>
      <label>评论 <input v-model="comment" /></label>
      <!-- Vue 插值把用户输入当文本，尖括号不会创建元素。 -->
      <p data-comment>{{ comment }}</p>
    </details>
  </main>
</template>
<style>
* { box-sizing: border-box; }
body {
  margin: 0;
  font: 14px/1.6 -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1e293b;
  background: #fff;
}
.bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-bottom: 1px solid #d6dce8;
  background: #f8fafc;
}
.brand { color: #1e3c72; margin-right: 6px; }
.bar button {
  padding: 6px 12px;
  border: 1px solid #c9d2e3;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}
.bar button.ok { border-color: #167850; color: #167850; }
.bar button.warn { border-color: #c0392b; color: #c0392b; }
.sw { font-size: 13px; color: #6b7284; display: inline-flex; align-items: center; gap: 4px; }
.main { padding: 20px 24px; }
h1 { font-size: 22px; color: #1e3c72; margin: 0 0 12px; }
.err { color: #c0392b; }
.row { height: 32px; line-height: 32px; border-bottom: 1px solid #eef2f7; }
.scroll { height: 320px; overflow-y: auto; border: 1px solid #d6dce8; border-radius: 8px; }
</style>
