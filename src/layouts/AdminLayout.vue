<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()
const router = useRouter()
const route = useRoute()

function handleLogout() {
  blog.logout()
  router.push('/admin/login')
}
</script>

<template>
  <div class="admin-layout">
    <!-- 左侧边栏 -->
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">A</span>
        <span class="brand-text">博客后台</span>
      </div>
      <nav class="menu">
        <router-link to="/admin" class="menu-item" active-class="menu-active">
          <span class="menu-icon">📊</span> 仪表盘
        </router-link>
        <router-link to="/admin/articles" class="menu-item" active-class="menu-active">
          <span class="menu-icon">📝</span> 文章管理
        </router-link>
        <router-link to="/admin/comments" class="menu-item" active-class="menu-active">
          <span class="menu-icon">💬</span> 评论管理
        </router-link>
        <router-link to="/admin/tags" class="menu-item" active-class="menu-active">
          <span class="menu-icon">🏷️</span> 标签分类
        </router-link>
        <router-link to="/admin/profile" class="menu-item" active-class="menu-active">
          <span class="menu-icon">👤</span> 资料设置
        </router-link>
        <router-link to="/admin/password" class="menu-item" active-class="menu-active">
          <span class="menu-icon">🔒</span> 修改密码
        </router-link>
        <a href="/" class="menu-item">
          <span class="menu-icon">🏠</span> 返回前台
        </a>
      </nav>
      <div class="sidebar-footer">
        <p>Blog Admin v1.0</p>
      </div>
    </aside>

    <!-- 右侧主区 -->
    <div class="main-area">
      <header class="topbar">
        <h1 class="topbar-title">{{ route.meta.title || '后台管理' }}</h1>
        <div class="topbar-right">
          <span class="welcome">你好，{{ blog.adminUser }}</span>
          <button class="logout-btn" @click="handleLogout">退出登录</button>
        </div>
      </header>
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-background);
}

/* ===== 侧边栏 ===== */
.sidebar {
  width: 220px;
  flex-shrink: 0;
  background: var(--color-background-soft);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 1.25rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: #fff;
  font-weight: 700;
  font-size: 1rem;
}

.brand-text {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--color-heading);
}

.menu {
  flex: 1;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  text-decoration: none;
  font-size: 0.92rem;
  transition: all 0.2s;
}

.menu-item:hover {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.menu-active {
  background: var(--color-primary-soft);
  color: var(--color-primary) !important;
  font-weight: 600;
}

.menu-icon {
  font-size: 1rem;
}

.sidebar-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--color-border);
  font-size: 0.75rem;
  color: var(--color-text-mute);
}

/* ===== 主区 ===== */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 1.5rem;
  background: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 5;
}

.topbar-title {
  font-size: 1.1rem;
  color: var(--color-heading);
  font-weight: 600;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.welcome {
  font-size: 0.85rem;
  color: var(--color-text-mute);
}

.logout-btn {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text);
  font-size: 0.85rem;
  transition: all 0.2s;
}

.logout-btn:hover {
  border-color: #e05050;
  color: #e05050;
}

.admin-content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  animation: fade-in-up 0.3s ease;
}
</style>