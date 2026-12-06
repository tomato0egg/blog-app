<script setup>
// 前台布局：博客的展示外壳（顶部导航 + 内容 + 页脚）。
// 只服务于 / 、/post/:id 、/about 这些前台路由，与后台完全隔离。
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <router-link to="/" class="logo">
          <span class="logo-mark">M</span>
          <span class="logo-text">My Blog</span>
        </router-link>
        <nav class="site-nav">
          <router-link to="/" exact-active-class="nav-active">首页</router-link>
          <router-link to="/about" active-class="nav-active">关于我</router-link>
        </nav>
      </div>
    </header>

    <main class="site-main">
      <router-view />
    </main>

    <footer class="site-footer">
      <p>© 2026 My Blog · 用 Vue 3 + Pinia + Express 搭建</p>
      <p class="footer-sub">记录学习，持续成长</p>
      <router-link to="/admin" class="footer-admin">管理后台 →</router-link>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--color-background-soft) 85%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 2rem;
  height: 64px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.logo-mark {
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

.logo-text {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--color-heading);
}

.site-nav {
  display: flex;
  gap: 0.5rem;
}

.site-nav a {
  padding: 6px 14px;
  border-radius: 999px;
  color: var(--color-text);
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.site-nav a:hover {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.nav-active {
  color: var(--color-primary) !important;
  background: var(--color-primary-soft);
  font-weight: 600;
}

.site-main {
  flex: 1;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem;
  animation: fade-in-up 0.4s ease;
}

.site-footer {
  padding: 2rem;
  text-align: center;
  color: var(--color-text-mute);
  border-top: 1px solid var(--color-border);
  font-size: 0.85rem;
}

.footer-sub {
  margin-top: 0.3rem;
  font-size: 0.78rem;
  opacity: 0.7;
}

.footer-admin {
  display: inline-block;
  margin-top: 0.8rem;
  font-size: 0.78rem;
  color: var(--color-text-mute);
  opacity: 0.5;
  transition: opacity 0.2s;
}

.footer-admin:hover {
  opacity: 1;
  color: var(--color-primary);
}
</style>