<script setup lang="ts">
const base = import.meta.env.BASE_URL
import { computed, ref } from 'vue'

type Movie = {
  id: number
  title: string
  year: number
  watched: boolean
}

// 问题 3：一次渲染 2000 行，主线程被占满
const list = ref<Movie[]>(
  Array.from({ length: 2000 }, (_, i) => ({
    id: i + 1,
    title: `影片 ${i + 1}`,
    year: 1990 + (i % 35),
    watched: i % 3 === 0,
  })),
)

const keyword = ref('')
const filtered = computed(() =>
  list.value.filter((m) => m.title.includes(keyword.value)),
)
</script>

<template>
  <main>
    <!-- 问题 2：首屏大图，体积大、无 lazy、无宽高 -->
    <img class="hero" :src="`${base}hero-large.jpg`" alt="首屏大图" />
    <h1>观影清单 · 问题版</h1>
    <p>这张图没有设置宽高，加载时会把下面的内容顶下去，造成布局抖动。</p>
    <input v-model="keyword" placeholder="搜索片名" />
    <p>共 {{ filtered.length }} 条</p>
    <ul>
      <li v-for="m in filtered" :key="m.id">
        {{ m.title }}（{{ m.year }}）<span v-if="m.watched">已看</span>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.hero {
  width: 100%;
  display: block;
}
ul {
  margin: 0;
  padding-left: 20px;
}
</style>
