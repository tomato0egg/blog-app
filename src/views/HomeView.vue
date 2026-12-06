<script setup>
import { onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'
import PostCard from '../components/PostCard.vue'

// 博客数据都在 store 里，这里取出整个 store 实例使用
const blog = useBlogStore()

// 组件挂载时从后端拉取：文章列表、标签、统计、归档、热门
onMounted(() => {
  blog.fetchPosts()
  blog.fetchTags()
  blog.fetchStats()
  blog.fetchArchives()
  blog.fetchHot(5)
})

// 处理「分类标签」的点击：把该分类存入 blog.activeCategory
function setCategory(category) {
  blog.activeCategory = category
}

// 点击标签，用标签作为搜索关键词
function searchByTag(tag) {
  blog.searchKeyword = tag
}

// 点击归档：用年月作为搜索关键词
function searchByArchive(year, month) {
  blog.searchKeyword = `${year}-${month}`
}
</script>

<template>
  <div class="home">
    <!-- 品牌区 -->
    <section class="hero">
      <div class="hero-inner">
        <h1 class="hero-title">你好，欢迎来到 <span>My Blog</span></h1>
        <p class="hero-sub">
          一个用 Vue 3 + Pinia + Express 搭建的个人博客，记录前端学习与生活的点滴。
        </p>
      </div>
    </section>

    <!-- 两栏布局：主内容 + 侧边栏 -->
    <div class="layout">
      <main class="content">
        <div class="stats-row">
          <div class="stat-card">
            <span class="stat-num">{{ blog.stats.articles }}</span>
            <span class="stat-label">文章</span>
          </div>
          <div class="stat-card">
            <span class="stat-num">{{ blog.stats.comments }}</span>
            <span class="stat-label">评论</span>
          </div>
          <div class="stat-card">
            <span class="stat-num">{{ blog.stats.views }}</span>
            <span class="stat-label">总阅读</span>
          </div>
          <div class="stat-card">
            <span class="stat-num">{{ blog.stats.likes }}</span>
            <span class="stat-label">总点赞</span>
          </div>
        </div>

        <!-- 标签云 -->
        <div v-if="blog.tags.length" class="tag-cloud">
          <span
            v-for="tag in blog.tags"
            :key="tag.name"
            class="tag-cloud-item"
            :class="{ active: blog.searchKeyword === tag.name }"
            @click="searchByTag(tag.name)"
          >
            #{{ tag.name }} <em>{{ tag.count }}</em>
          </span>
        </div>

        <!-- 搜索框 -->
        <div class="search-wrap">
          <span class="search-icon">🔍</span>
          <input
            v-model="blog.searchKeyword"
            class="search-input"
            type="text"
            placeholder="搜索文章标题..."
          />
          <button
            v-if="blog.searchKeyword"
            class="search-clear"
            @click="blog.searchKeyword = ''"
          >✕</button>
        </div>

        <!-- 分类标签栏 -->
        <div class="category-bar">
          <button
            v-for="cat in blog.categories"
            :key="cat"
            class="category-btn"
            :class="{ active: blog.activeCategory === cat }"
            @click="setCategory(cat)"
          >
            {{ cat === 'all' ? '全部' : cat }}
          </button>
        </div>

        <!-- 加载骨架屏 -->
        <div v-if="blog.loading" class="post-list">
          <div v-for="i in 4" :key="i" class="skeleton-card">
            <div class="skeleton sk-line" style="width: 70%; height: 18px"></div>
            <div class="skeleton sk-line" style="width: 40%; height: 12px; margin-top: 12px"></div>
            <div class="skeleton sk-line" style="width: 100%; height: 12px; margin-top: 20px"></div>
            <div class="skeleton sk-line" style="width: 90%; height: 12px; margin-top: 8px"></div>
          </div>
        </div>

        <p v-else-if="blog.error" class="empty">{{ blog.error }}（请确认后端已启动）</p>

        <div v-else-if="blog.filteredPosts.length" class="post-list">
          <PostCard
            v-for="post in blog.filteredPosts"
            :key="post.id"
            :post="post"
          />
        </div>
        <p v-else class="empty">没有找到相关文章</p>
      </main>

      <!-- 侧边栏 -->
      <aside class="sidebar">
        <!-- 归档 -->
        <div v-if="blog.archives.length" class="side-card">
          <h3 class="side-title">归档</h3>
          <ul class="archive-list">
            <li
              v-for="arc in blog.archives"
              :key="arc.year + arc.month"
              class="archive-item"
              @click="searchByArchive(arc.year, arc.month)"
            >
              <span>{{ arc.year }} 年 {{ Number(arc.month) }} 月</span>
              <span class="archive-count">{{ arc.count }}</span>
            </li>
          </ul>
        </div>

        <!-- 热门文章 -->
        <div v-if="blog.hotPosts.length" class="side-card">
          <h3 class="side-title">🔥 热门文章</h3>
          <ul class="hot-list">
            <li v-for="post in blog.hotPosts" :key="post.id" class="hot-item">
              <router-link :to="`/post/${post.id}`" class="hot-link">
                <span class="hot-title">{{ post.title }}</span>
                <span class="hot-meta">👁 {{ post.views }}</span>
              </router-link>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* ===== 品牌区 ===== */
.hero {
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: var(--radius-lg);
  padding: 2.5rem 2rem;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-md);
}

.hero-title {
  font-size: 1.9rem;
  color: #fff;
  margin-bottom: 0.5rem;
}

.hero-title span {
  font-weight: 700;
}

.hero-sub {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.7;
  max-width: 640px;
}

/* ===== 两栏布局 ===== */
.layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 2rem;
  align-items: start;
}

/* ===== 统计卡片 ===== */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-num {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--color-primary);
}

.stat-label {
  font-size: 0.8rem;
  color: var(--color-text-mute);
  margin-top: 0.2rem;
}

/* ===== 标签云 ===== */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.tag-cloud-item {
  padding: 0.3rem 0.75rem;
  font-size: 0.85rem;
  color: var(--color-text);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  transition: all 0.2s;
}

.tag-cloud-item:hover,
.tag-cloud-item.active {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background: var(--color-primary-soft);
}

.tag-cloud-item em {
  font-style: normal;
  color: var(--color-text-mute);
  font-size: 0.75rem;
  margin-left: 2px;
}

/* ===== 搜索框 ===== */
.search-wrap {
  position: relative;
  margin-bottom: 1.25rem;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.9rem;
  opacity: 0.6;
}

.search-input {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 2.4rem;
  font-size: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-card-bg);
  color: var(--color-text);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
}

.search-clear {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--color-text-mute);
  font-size: 1rem;
  padding: 0 4px;
}

/* ===== 分类栏 ===== */
.category-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.category-btn {
  padding: 0.4rem 1rem;
  font-size: 0.875rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: transparent;
  color: var(--color-text);
  transition: all 0.2s;
}

.category-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.category-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}

/* ===== 文章列表 ===== */
.post-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

/* ===== 骨架屏 ===== */
.skeleton-card {
  padding: 1.25rem;
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

.sk-line {
  border-radius: var(--radius-sm);
}

/* ===== 空状态 ===== */
.empty {
  padding: 3rem 0;
  text-align: center;
  color: var(--color-text-mute);
}

/* ===== 侧边栏 ===== */
.side-card {
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1.25rem;
  margin-bottom: 1.25rem;
  box-shadow: var(--shadow-sm);
}

.side-title {
  font-size: 1rem;
  color: var(--color-heading);
  margin-bottom: 0.9rem;
  font-weight: 600;
}

.archive-list,
.hot-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.archive-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.9rem;
  color: var(--color-text);
  transition: color 0.2s;
}

.archive-item:last-child {
  border-bottom: none;
}

.archive-item:hover {
  color: var(--color-primary);
}

.archive-count {
  color: var(--color-text-mute);
  font-size: 0.8rem;
}

.hot-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.hot-item:last-child {
  border-bottom: none;
}

.hot-link {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.hot-title {
  color: var(--color-text);
  font-size: 0.9rem;
  line-height: 1.4;
  transition: color 0.2s;
}

.hot-link:hover .hot-title {
  color: var(--color-primary);
}

.hot-meta {
  font-size: 0.75rem;
  color: var(--color-text-mute);
}

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>