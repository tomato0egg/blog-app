<script setup>
import { useRouter } from 'vue-router'

// 文章卡片组件：负责展示一篇文章的「标题 / 分类 / 日期 / 摘要 / 标签」。
// 通过 props 从父组件接收文章数据，实现复用。

// props 是组件对外暴露的「入参」，父组件用 :post="xxx" 传进来
const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

// TODO ⑤ 你来实现：格式化日期。
// 把 '2026-11-20' 这样的字符串，转成更友好的显示，比如 '2026年11月20日'。
// 提示：dateStr.split('-') 拆成数组再拼接，或用 new Date(dateStr) 提取年月日。
// 当前直接原样返回，实现后日期会显示得更像中文博客。
function formatDate(dateStr) {
  const [year,month,day] = dateStr.split('-')
  return `${year}年${month}月${day}日`
}

const router = useRouter()

// 点击整张卡片时，用编程式导航跳转到详情页
function tolink() {
  router.push(`/post/${props.post.id}`)
}
</script>

<template>
  <article class="post-card" @click = "tolink">
    <div class="post-title">{{ post.title }}</div>

    <div class="post-meta">
      <span class="post-category">{{ post.category }}</span>
      <span class="post-date">{{ formatDate(post.date) }}</span>
    </div>

    <p class="post-summary">{{ post.summary }}</p>

    <div class="post-tags">
      <span v-for="tag in post.tags" :key="tag" class="tag">#{{ tag }}</span>
    </div>

    <div class="post-stats">
      <span class="post-stat">👁 {{ post.views || 0 }}</span>
      <span class="post-stat">👍 {{ post.likes || 0 }}</span>
    </div>
  </article>
</template>

<style scoped>
.post-card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
}

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--color-primary);
  cursor: pointer;
}
.post-card:hover .post-title{
  color: var(--color-primary);
}

.post-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-heading);
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  font-size: 0.8rem;
  color: var(--color-text-mute);
}

.post-category {
  padding: 2px 10px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border-radius: 999px;
}

.post-summary {
  flex: 1;
  color: var(--color-text);
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.tag {
  font-size: 0.78rem;
  color: var(--color-text-mute);
}

.post-stats {
  display: flex;
  gap: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
}

.post-stat {
  font-size: 0.78rem;
  color: var(--color-text-mute);
}
</style>
