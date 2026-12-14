<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useDemo } from '../demoState'
import { useQuery } from '@tanstack/vue-query'
import { getUser, sendChat } from '../api/request'

const demo = useDemo()
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data: user, error, isPending, refetch } = useQuery({
  queryKey: computed(() => ['user', id.value, demo.fail] as const),
  queryFn: ({ queryKey: [, userId, fail] }) => getUser(userId, fail),
  retry: false,
})
const notice = ref('')
function readNameForDemo() {
  // 仅用于复现空值渲染错误。真实模板使用下方可选链。
  return (null as unknown as { name: string }).name
}
async function chat() {
  try { notice.value = (await sendChat()).message }
  catch (e) { notice.value = (e as Error).message }
}
</script>
<template>
  <section v-if="demo.unsafe">{{ readNameForDemo() }}</section>
  <section v-else>
    <h1>用户主页 #{{ id }}</h1>
    <p v-if="isPending">加载中…</p>
    <p v-else-if="error" class="err" role="alert">接口失败：{{ error.message }}</p>
    <p>姓名：{{ user?.name ?? '（还没有数据）' }}</p>
    <p v-if="user">粉丝 {{ user.fans }} 人</p>
    <button v-if="user?.canEdit" @click="notice = '当前账号可以看到编辑入口。'">编辑</button>
    <button @click="refetch()">重新请求</button>
    <RouterLink :to="'/user/' + id + '/fans'">看粉丝列表</RouterLink>
    <hr>
    <button @click="chat">调用服务端聊天示例</button>
    <p v-if="notice">{{ notice }}</p>
  </section>
</template>
