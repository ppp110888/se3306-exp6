<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { getFans } from '../api/request'
import { useDemo } from '../demoState'

const route = useRoute()
const demo = useDemo()
const id = computed(() => Number(route.params.id))
const { data, error, isPending } = useQuery({
  queryKey: computed(() => ['fans', id.value] as const),
  queryFn: ({ queryKey: [, userId] }) => getFans(userId),
  retry: false,
})
const fans = computed(() => data.value ?? [])
const scrollTop = ref(0)
const scroll = ref<HTMLElement>()
const ROW = 32
const start = computed(() => Math.floor(scrollTop.value / ROW))
const visible = computed(() => fans.value.slice(start.value, start.value + 16))
watch(id, () => {
  scrollTop.value = 0
  if (scroll.value) scroll.value.scrollTop = 0
})
</script>
<template>
  <h1>粉丝列表（{{ fans.length }} 人）</h1>
  <RouterLink to="/user/42/fans">李雷的粉丝</RouterLink> ·
  <RouterLink to="/user/43/fans">韩梅梅的粉丝</RouterLink>
  <p v-if="isPending">加载中…</p>
  <p v-else-if="error" class="err" role="alert">接口失败：{{ error.message }}</p>
  <template v-else>
    <p>当前渲染 {{ demo.virtual ? visible.length : fans.length }} 行</p>
    <div ref="scroll" class="scroll" @scroll="scrollTop = ($event.target as HTMLElement).scrollTop">
      <template v-if="!demo.virtual">
        <div v-for="f in fans" :key="f.id" class="row">{{ f.id }} · {{ f.name }}</div>
      </template>
      <div v-else :style="{ height: fans.length * ROW + 'px', position: 'relative' }">
        <div :style="{ transform: 'translateY(' + start * ROW + 'px)' }">
          <div v-for="f in visible" :key="f.id" class="row">{{ f.id }} · {{ f.name }}</div>
        </div>
      </div>
    </div>
  </template>
</template>
