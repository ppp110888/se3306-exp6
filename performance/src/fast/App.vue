<script setup lang="ts">
const base = import.meta.env.BASE_URL
import { computed, onMounted, ref } from 'vue'

type Movie = {
  id: number
  title: string
  year: number
  watched: boolean
}

const PAGE = 30
const all: Movie[] = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  title: `影片 ${i + 1}`,
  year: 1990 + (i % 35),
  watched: i % 3 === 0,
}))

// 优化 1：只渲染当前页，避免一次 2000 行
const visible = ref<Movie[]>(all.slice(0, PAGE))
const keyword = ref('')
const filtered = computed(() =>
  (keyword.value ? all : visible.value).filter((m) => m.title.includes(keyword.value)),
)

// 优化 2：列表滚动到底再追加，主线程分段忙
function loadMore() {
  const next = all.slice(visible.value.length, visible.value.length + PAGE)
  visible.value = visible.value.concat(next)
}

onMounted(() => {
  // 优化 3：非关键逻辑放到空闲时段
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void })
    .requestIdleCallback
  const warm = () => {
    // 预取下一页数据，仅示意
  }
  if (idle) idle(warm)
  else setTimeout(warm, 200)
})
</script>

<template>
  <main>
    <!-- 优化 4：占位骨架 + 宽高 + lazy + 小图 -->
    <div class="hero">
      <img
        class="hero-img"
        :src="`${base}hero-small.jpg`"
        width="960"
        height="540"
        loading="lazy"
        decoding="async"
        alt="首屏大图"
      />
    </div>
    <h1>观影清单 · 优化版</h1>
    <p>首屏只渲染 30 条，滚动到底再加载；大图换成小图并预留宽高。</p>
    <input v-model="keyword" placeholder="搜索片名" />
    <p>当前显示 {{ filtered.length }} 条</p>
    <ul>
      <li v-for="m in filtered" :key="m.id">
        {{ m.title }}（{{ m.year }}）<span v-if="m.watched">已看</span>
      </li>
    </ul>
    <button v-if="!keyword" @click="loadMore">加载更多</button>
  </main>
</template>

<style scoped>
.hero {
  aspect-ratio: 16 / 9;
  background: #e9ecef;
}
.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
ul {
  margin: 0;
  padding-left: 20px;
}
button {
  margin-top: 16px;
  padding: 10px 16px;
  font-size: 15px;
  border: 0;
  border-radius: 8px;
  background: #0b5ed7;
  color: #fff;
  cursor: pointer;
}
</style>
