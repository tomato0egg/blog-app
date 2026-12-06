import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

// 后端接口地址：
//   开发环境 → 连本地后端 http://localhost:3000/api
//   生产环境 → 优先用 Vite 环境变量 VITE_API_BASE；没配则兜底连 Render 后端
const API_BASE = import.meta.env.DEV
  ? 'http://localhost:3000/api'
  : (import.meta.env.VITE_API_BASE || 'https://blog-api-63wl.onrender.com/api')

// 个人博客的数据中心：所有文章 + 搜索/筛选状态都放在这里
export const useBlogStore = defineStore('blog', () => {
  // ============ 文章数据（从后端拉取，不再是 mock） ============
  const posts = ref([])

  // ============ 加载状态 ============
  const loading = ref(false)
  const error = ref('')

  // ============ 标签云数据 ============
  const tags = ref([])

  // ============ 博客整体统计 ============
  const stats = ref({ articles: 0, comments: 0, views: 0, likes: 0, categories: 0 })

  // ============ 归档（按年月分组） ============
  const archives = ref([])

  // ============ 热门文章 ============
  const hotPosts = ref([])

  // ============ 博主个人资料 ============
  const profile = ref({ name: '', avatar: '', bio: '', skills: [], contacts: [] })

  // ============ 点赞：记录「这个浏览器」点过哪些文章（防重复） ============
  // 经验教训：不要把「已赞」布尔值塞进文章对象（会串扰不同读者），
  //          而是单独维护一个按「访客维度」的集合，用 localStorage 跨会话持久化。
  const LIKED_KEY = 'blog_liked_ids'
  const likedIds = ref(new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]')))
  // 正在请求中的文章 id（防连点：网络慢时连按多次只发一次请求）
  const likingIds = ref(new Set())

  // ============ 后台登录态 ============
  // token 存 localStorage，刷新不丢；登出时清掉。
  const TOKEN_KEY = 'blog_admin_token'
  const USER_KEY = 'blog_admin_user'
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const adminUser = ref(localStorage.getItem(USER_KEY) || '')
  const isLoggedIn = computed(() => !!token.value)

  // 给需要鉴权的请求统一加 Authorization 头
  function authHeaders(extra = {}) {
    return {
      'Content-Type': 'application/json',
      ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
      ...extra
    }
  }

  // ============ 状态：搜索关键词 ============
  const searchKeyword = ref('')

  // ============ 状态：当前选中的分类 ============
  const activeCategory = ref('all')

  // ============ Getter：所有分类列表 ============
  // TODO ① 你来实现：从 posts 里提取所有【不重复】的分类，
  //              并在最前面加上 'all'（代表「全部」）。
  //              提示：用 map 取出 category，再用 Set 去重，或 filter + indexOf。
  //              当前只返回 ['all']，实现后标签栏才会显示「前端/后端/随笔/生活」。
  const categories = computed(() => {
       return [...new Set(['all'].concat(posts.value.map(post => post.category)))]
  })

  // ============ Getter：过滤后的文章列表 ============
  // TODO ② 你来实现：这是本项目的核心逻辑。
  //              1) 先按 activeCategory 过滤：如果 activeCategory === 'all' 就不过滤分类；
  //              2) 再按 searchKeyword 过滤：标题 title 包含关键词（忽略大小写）。
  //              提示：用 filter 链式调用，或分两步过滤。
  //              当前直接返回全部，实现后搜索框和分类标签才会真正生效。
  const filteredPosts = computed(() => {
    
    return posts.value.filter(post => {
      if(activeCategory.value !== 'all' && post.category !== activeCategory.value) {
        return false
      }
      if(searchKeyword.value !== '' && !post.title.toLowerCase().includes(searchKeyword.value.toLowerCase())) {
        return false
      }
      return true
    })
  })

  // ============ Action：从后端拉取文章列表 ============
  async function fetchPosts() {
    loading.value = true
    error.value = ''
    try {
      const res = await fetch(`${API_BASE}/articles`)
      if (!res.ok) throw new Error(`请求失败：${res.status}`)
      posts.value = await res.json()
    } catch (err) {
      error.value = err.message || '加载文章失败'
    } finally {
      loading.value = false
    }
  }

  // ============ Action：根据 id 请求单篇文章详情 ============
  async function fetchPostById(id) {
    const res = await fetch(`${API_BASE}/articles/${id}`)
    if (!res.ok) return null
    return await res.json()
  }

  // ============ Action：加载标签云 ============
  async function fetchTags() {
    try {
      const res = await fetch(`${API_BASE}/tags`)
      if (res.ok) tags.value = await res.json()
    } catch (err) {
      // 标签加载失败不阻断页面，静默处理
    }
  }

  // ============ Action：加载博客统计 ============
  async function fetchStats() {
    try {
      const res = await fetch(`${API_BASE}/stats`)
      if (res.ok) stats.value = await res.json()
    } catch (err) {
      // 统计加载失败不阻断页面
    }
  }

  // ============ Action：加载归档 ============
  async function fetchArchives() {
    try {
      const res = await fetch(`${API_BASE}/archives`)
      if (res.ok) archives.value = await res.json()
    } catch (err) {}
  }

  // ============ Action：加载热门文章 ============
  async function fetchHot(limit = 5) {
    try {
      const res = await fetch(`${API_BASE}/hot?limit=${limit}`)
      if (res.ok) hotPosts.value = await res.json()
    } catch (err) {}
  }

  // ============ Action：加载相关文章 ============
  async function fetchRelated(id) {
    const res = await fetch(`${API_BASE}/articles/${id}/related`)
    if (!res.ok) return []
    return await res.json()
  }

  // ============ Action：加载博主资料 ============
  async function fetchProfile() {
    try {
      const res = await fetch(`${API_BASE}/profile`)
      if (res.ok) profile.value = await res.json()
    } catch (err) {}
  }

  // ============ Action：阅读量 +1 ============
  async function addView(id) {
    try {
      const res = await fetch(`${API_BASE}/articles/${id}/view`, { method: 'POST' })
      if (res.ok) {
        const { views } = await res.json()
        const post = posts.value.find(p => p.id === Number(id))
        if (post) post.views = views
        return views
      }
    } catch (err) {}
    return null
  }

  // ============ Action：点赞 +1 ============
  async function addLike(id) {
    try {
      const res = await fetch(`${API_BASE}/articles/${id}/like`, { method: 'POST' })
      if (res.ok) {
        const { likes } = await res.json()
        const post = posts.value.find(p => p.id === Number(id))
        if (post) post.likes = likes
        return likes
      }
    } catch (err) {}
    return null
  }

  // ============ Getter：这篇文章当前访客是否已赞过 ============
  function isLiked(id) {
    return likedIds.value.has(Number(id))
  }

  // ============ Action：点赞（带防重复 + 防连点） ============
  // 返回 { likes, justLiked }；如果已赞过，不再请求后端。
  async function toggleLike(id) {
    const nid = Number(id)

    // 1. 已赞过：直接返回，不发请求（同一个人不能反复点）
    if (likedIds.value.has(nid)) {
      return { justLiked: false }
    }
    // 2. 正在请求中：拦截连点
    if (likingIds.value.has(nid)) {
      return { justLiked: false }
    }

    likingIds.value.add(nid)
    try {
      const likes = await addLike(nid)
      if (likes !== null) {
        // 3. 成功后记录到「本浏览器已赞集合」，并持久化到 localStorage
        likedIds.value = new Set([...likedIds.value, nid])
        localStorage.setItem(LIKED_KEY, JSON.stringify([...likedIds.value]))
        return { likes, justLiked: true }
      }
      return { justLiked: false }
    } finally {
      // 4. 无论成功失败，都要释放锁
      likingIds.value.delete(nid)
    }
  }

  // ============ Action：获取某篇文章的评论 ============
  async function fetchComments(id) {
    const res = await fetch(`${API_BASE}/articles/${id}/comments`)
    if (!res.ok) return []
    return await res.json()
  }

  // ============ Action：发表评论 ============
  async function addComment(id, author, content) {
    const res = await fetch(`${API_BASE}/articles/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, content })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '发表失败')
    }
    return await res.json()
  }

  // ============ Action：管理员登录 ============
  // 成功后把 token 存进 ref + localStorage，返回 true；失败抛错。
  async function login(username, password) {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '登录失败')
    }
    const data = await res.json()
    token.value = data.token
    adminUser.value = data.username
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, data.username)
    return true
  }

  // ============ Action：登出 ============
  function logout() {
    // 通知后端销毁 token（失败也无所谓，本地先清掉）
    fetch(`${API_BASE}/logout`, {
      method: 'POST',
      headers: authHeaders()
    }).catch(() => {})
    token.value = ''
    adminUser.value = ''
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  // ============ Action：发布文章 ============
  async function createArticle(data) {
    const res = await fetch(`${API_BASE}/articles`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '发布失败')
    }
    const article = await res.json()
    posts.value.unshift(article) // 新文章插到列表最前面
    return article
  }

  // ============ Action：更新文章 ============
  async function updateArticle(id, data) {
    const res = await fetch(`${API_BASE}/articles/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '更新失败')
    }
    const article = await res.json()
    // 同步更新本地列表里的那一条
    const idx = posts.value.findIndex(p => p.id === Number(id))
    if (idx !== -1) posts.value[idx] = article
    return article
  }

  // ============ Action：删除文章 ============
  async function deleteArticle(id) {
    const res = await fetch(`${API_BASE}/articles/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '删除失败')
    }
    posts.value = posts.value.filter(p => p.id !== Number(id))
    return true
  }

  // ============ 后台：评论管理 ============
  // 拉取全部评论（带所属文章标题）
  async function fetchAllComments() {
    const res = await fetch(`${API_BASE}/admin/comments`, { headers: authHeaders() })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '加载评论失败')
    }
    return await res.json()
  }
  // 删除一条评论
  async function deleteComment(id) {
    const res = await fetch(`${API_BASE}/admin/comments/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '删除失败')
    }
    return true
  }

  // ============ 后台：更新博主资料 ============
  async function updateProfile(data) {
    const res = await fetch(`${API_BASE}/admin/profile`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '保存失败')
    }
    const result = await res.json()
    profile.value = result.profile // 同步本地，前台「关于我」立即生效
    return result.profile
  }

  // ============ 后台：标签 / 分类管理 ============
  // 删除某个标签（会从所有文章里移除该标签）
  async function deleteTag(name) {
    const res = await fetch(`${API_BASE}/admin/tags/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '删除失败')
    }
    return await res.json()
  }
  // 重命名分类（批量更新该分类下的文章）
  async function renameCategory(oldName, newName) {
    const res = await fetch(`${API_BASE}/admin/categories`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ oldName, newName })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '重命名失败')
    }
    return await res.json()
  }

  // ============ 后台：修改密码 ============
  async function changePassword(oldPassword, newPassword) {
    const res = await fetch(`${API_BASE}/admin/password`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ oldPassword, newPassword })
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || '修改失败')
    }
    return true
  }

  return {
    posts,
    loading,
    error,
    tags,
    stats,
    archives,
    hotPosts,
    profile,
    searchKeyword,
    activeCategory,
    categories,
    filteredPosts,
    fetchPosts,
    fetchPostById,
    fetchTags,
    fetchStats,
    fetchArchives,
    fetchHot,
    fetchRelated,
    fetchProfile,
    addView,
    addLike,
    isLiked,
    toggleLike,
    fetchComments,
    addComment,
    // 后台相关
    token,
    adminUser,
    isLoggedIn,
    login,
    logout,
    createArticle,
    updateArticle,
    deleteArticle,
    // 后台扩展模块
    fetchAllComments,
    deleteComment,
    updateProfile,
    deleteTag,
    renameCategory,
    changePassword
  }
})
