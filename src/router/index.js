import { createRouter, createWebHistory } from 'vue-router'
import FrontendLayout from '../layouts/FrontendLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'

// 前后台物理隔离：
//   前台路由套 FrontendLayout（博客导航 + 页脚）
//   后台登录页独立全屏
//   后台管理套 AdminLayout（侧边栏 + 顶栏），且 requiresAuth 守卫拦截
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ========== 前台展示区 ==========
    {
      path: '/',
      component: FrontendLayout,
      children: [
        { path: '', name: 'home', component: () => import('../views/HomeView.vue') },
        { path: 'post/:id', name: 'post', component: () => import('../views/PostView.vue') },
        { path: 'about', name: 'about', component: () => import('../views/AboutView.vue') }
      ]
    },
    // ========== 后台登录页（独立全屏，不套任何布局） ==========
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/AdminLoginView.vue')
    },
    // ========== 后台管理区（需登录） ==========
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('../views/DashboardView.vue'),
          meta: { title: '仪表盘' }
        },
        {
          path: 'articles',
          name: 'admin-articles',
          component: () => import('../views/AdminView.vue'),
          meta: { title: '文章管理' }
        },
        {
          path: 'comments',
          name: 'admin-comments',
          component: () => import('../views/CommentsView.vue'),
          meta: { title: '评论管理' }
        },
        {
          path: 'tags',
          name: 'admin-tags',
          component: () => import('../views/TagsView.vue'),
          meta: { title: '标签分类' }
        },
        {
          path: 'profile',
          name: 'admin-profile',
          component: () => import('../views/ProfileView.vue'),
          meta: { title: '资料设置' }
        },
        {
          path: 'password',
          name: 'admin-password',
          component: () => import('../views/PasswordView.vue'),
          meta: { title: '修改密码' }
        }
      ]
    }
  ]
})

// 全局前置守卫：鉴权
router.beforeEach((to, from, next) => {
  const isLoggedIn = !!localStorage.getItem('blog_admin_token')

  // 访问需鉴权的页面但未登录 → 去登录页
  if (to.matched.some(record => record.meta.requiresAuth) && !isLoggedIn) {
    return next('/admin/login')
  }
  // 已登录还访问登录页 → 直接进后台仪表盘
  if (to.path === '/admin/login' && isLoggedIn) {
    return next('/admin/dashboard')
  }
  next()
})

export default router
