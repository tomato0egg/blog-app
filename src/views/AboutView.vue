<script setup>
import { onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

// 博主资料 + 博客统计都放 store 里，这里取出整个 store 实例使用
const blog = useBlogStore()

// 组件挂载时从后端拉取个人资料和统计
onMounted(() => {
  blog.fetchProfile()
  blog.fetchStats()
})
</script>

<template>
  <section class="about">
    <div class="avatar">{{ blog.profile.avatar }}</div>
    <h1 class="name">{{ blog.profile.name }}</h1>
    <p class="bio">{{ blog.profile.bio }}</p>

    <h2 class="section-title">技能</h2>
    <div class="skill-list">
      <div v-for="skill in blog.profile.skills" :key="skill.name" class="skill-item">
        <div class="skill-head">
          <span class="skill-name">{{ skill.name }}</span>
          <span class="skill-level">{{ skill.level }}%</span>
        </div>
        <div class="skill-bar">
          <div class="skill-fill" :style="{ width: skill.level + '%' }"></div>
        </div>
      </div>
    </div>

    <h2 class="section-title">我的博客</h2>
    <div class="blog-stats">
      <div class="blog-stat">
        <span class="blog-stat-num">{{ blog.stats.articles }}</span>
        <span class="blog-stat-label">篇文章</span>
      </div>
      <div class="blog-stat">
        <span class="blog-stat-num">{{ blog.stats.comments }}</span>
        <span class="blog-stat-label">条评论</span>
      </div>
      <div class="blog-stat">
        <span class="blog-stat-num">{{ blog.stats.views }}</span>
        <span class="blog-stat-label">次阅读</span>
      </div>
      <div class="blog-stat">
        <span class="blog-stat-num">{{ blog.stats.likes }}</span>
        <span class="blog-stat-label">个点赞</span>
      </div>
    </div>

    <h2 class="section-title">联系我</h2>
    <ul class="contact-list">
      <li v-for="c in blog.profile.contacts" :key="c.text">
        {{ c.icon }} {{ c.text }}
      </li>
    </ul>
  </section>
</template>

<style scoped>
.about {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}

.avatar {
  width: 96px;
  height: 96px;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  border-radius: 50%;
  box-shadow: var(--shadow-md);
}

.name {
  font-size: 1.75rem;
  color: var(--color-heading);
  margin-bottom: 0.75rem;
}

.bio {
  color: var(--color-text);
  line-height: 1.8;
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1.2rem;
  color: var(--color-heading);
  margin-bottom: 1rem;
  text-align: left;
}

.skill-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
  text-align: left;
}

.skill-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.skill-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.skill-name {
  color: var(--color-text);
}

.skill-level {
  color: var(--color-text-mute);
}

.skill-bar {
  height: 8px;
  background: var(--color-background-mute);
  border-radius: 999px;
  overflow: hidden;
}

.skill-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  border-radius: 999px;
  transition: width 0.6s ease;
}

.blog-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.blog-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-card-bg);
  box-shadow: var(--shadow-sm);
}

.blog-stat-num {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--color-primary);
}

.blog-stat-label {
  font-size: 0.8rem;
  color: var(--color-text-mute);
  margin-top: 0.25rem;
}

.contact-list {
  list-style: none;
  padding: 0;
  text-align: left;
  color: var(--color-text);
  line-height: 2;
}

.contact-list li {
  padding: 0.25rem 0;
}
</style>