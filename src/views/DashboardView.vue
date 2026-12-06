<script setup>
import { ref, onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()

// 仪表盘数据：统计 / 热门文章 / 最新评论
const recentComments = ref([])
const loading = ref(true)

onMounted(async () => {
  loading.value = true
  try {
    // 并行拉取：统计、热门、评论
    await Promise.all([
      blog.fetchStats(),
      blog.fetchHot(5),
      blog.fetchAllComments().then(list => { recentComments.value = list.slice(0, 5) })
    ])
  } finally {
    loading.value = false
  }
})

// 统计卡配置：图标 / 标题 / 取值 / 主题色
const statCards = [
  { icon: '📝', label: '文章总数', key: 'articles', color: '#4f8cff' },
  { icon: '💬', label: '评论总数', key: 'comments', color: '#52c41a' },
  { icon: '👁️', label: '总阅读量', key: 'views', color: '#faad14' },
  { icon: '❤️', label: '总点赞数', key: 'likes', color: '#eb2f96' }
]
</script>

<template>
  <div class="dashboard">
    <div v-if="loading" class="loading">加载中…</div>

    <template v-else>
      <!-- 统计卡片 -->
      <div class="stat-grid">
        <div v-for="card in statCards" :key="card.key" class="stat-card" :style="{ borderTopColor: card.color }">
          <div class="stat-icon" :style="{ background: card.color + '22', color: card.color }">{{ card.icon }}</div>
          <div class="stat-info">
            <div class="stat-value">{{ blog.stats[card.key] ?? 0 }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </div>
      </div>

      <!-- 下方两栏：热门文章 + 最新评论 -->
      <div class="dash-row">
        <section class="panel">
          <h3 class="panel-title">🔥 热门文章 TOP 5</h3>
          <ul class="hot-list">
            <li v-for="(p, i) in blog.hotPosts" :key="p.id">
              <span class="rank" :class="{ top: i < 3 }">{{ i + 1 }}</span>
              <span class="hot-title">{{ p.title }}</span>
              <span class="hot-meta">👁 {{ p.views }} · ❤️ {{ p.likes }}</span>
            </li>
            <li v-if="!blog.hotPosts.length" class="empty">暂无数据</li>
          </ul>
        </section>

        <section class="panel">
          <h3 class="panel-title">💬 最新评论</h3>
          <ul class="comment-list">
            <li v-for="c in recentComments" :key="c.id">
              <div class="cm-head">
                <span class="cm-author">{{ c.author }}</span>
                <span class="cm-date">{{ c.date }}</span>
              </div>
              <div class="cm-content">{{ c.content }}</div>
              <div class="cm-article">来自：《{{ c.article_title || '未知文章' }}》</div>
            </li>
            <li v-if="!recentComments.length" class="empty">暂无评论</li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 1.25rem; }
.loading { color: var(--color-text-mute); padding: 2rem; text-align: center; }

/* 统计卡 */
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
.stat-card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-top: 3px solid #4f8cff;
  border-radius: var(--radius);
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(0,0,0,0.08); }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
.stat-value { font-size: 1.7rem; font-weight: 700; color: var(--color-heading); line-height: 1.1; }
.stat-label { font-size: 0.82rem; color: var(--color-text-mute); margin-top: 2px; }

/* 下方两栏 */
.dash-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
@media (max-width: 900px) { .dash-row { grid-template-columns: 1fr; } }

.panel {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1.25rem;
}
.panel-title { font-size: 1rem; font-weight: 600; color: var(--color-heading); margin-bottom: 1rem; }

.hot-list, .comment-list { list-style: none; padding: 0; margin: 0; }
.hot-list li {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.6rem 0; border-bottom: 1px dashed var(--color-border);
}
.hot-list li:last-child { border-bottom: none; }
.rank { width: 24px; height: 24px; border-radius: 6px; background: #f0f0f0; color: #999; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.rank.top { background: linear-gradient(135deg, var(--color-primary), var(--color-accent)); color: #fff; }
.hot-title { flex: 1; color: var(--color-text); font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hot-meta { font-size: 0.78rem; color: var(--color-text-mute); flex-shrink: 0; }

.comment-list li { padding: 0.7rem 0; border-bottom: 1px dashed var(--color-border); }
.comment-list li:last-child { border-bottom: none; }
.cm-head { display: flex; justify-content: space-between; margin-bottom: 3px; }
.cm-author { font-weight: 600; color: var(--color-heading); font-size: 0.85rem; }
.cm-date { font-size: 0.75rem; color: var(--color-text-mute); }
.cm-content { font-size: 0.88rem; color: var(--color-text); margin-bottom: 3px; }
.cm-article { font-size: 0.75rem; color: var(--color-text-mute); }
.empty { text-align: center; color: var(--color-text-mute); padding: 1rem !important; border: none !important; }
</style>
