<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useBlogStore } from '../stores/blog'

// useRoute() 拿到当前路由信息，route.params.id 就是地址 /post/3 里的「3」
const route = useRoute()
const blog = useBlogStore()

// 滚动超过一定距离才显示「返回顶部」
const showBackTop = ref(false)
function handleScroll() {
  showBackTop.value = window.scrollY > 400
}
function backToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

// 当前文章：从后端按 id 拉取
const post = ref(null)
const loading = ref(false)

// 评论相关状态
const comments = ref([])
const commentAuthor = ref('')
const commentContent = ref('')
const commentError = ref('')
const submitting = ref(false)

// 相关文章
const related = ref([])

async function loadPost() {
  loading.value = true
  post.value = await blog.fetchPostById(route.params.id)
  loading.value = false
  if (post.value) {
    // 进入页面时阅读量 +1
    const views = await blog.addView(route.params.id)
    if (views !== null) post.value.views = views
    // 加载评论
    comments.value = await blog.fetchComments(route.params.id)
    // 加载相关文章
    related.value = await blog.fetchRelated(route.params.id)
  }
}

// 点赞：同一个人点过就不能再点（toggleLike 内部已防重复 + 防连点）
async function handleLike() {
  if (blog.isLiked(route.params.id)) return
  const result = await blog.toggleLike(route.params.id)
  if (result.justLiked && result.likes !== undefined) {
    post.value.likes = result.likes
  }
}

// 发表评论
async function submitComment() {
  const content = commentContent.value.trim()
  if (!content) {
    commentError.value = '评论内容不能为空'
    return
  }
  commentError.value = ''
  submitting.value = true
  try {
    const newComment = await blog.addComment(route.params.id, commentAuthor.value, content)
    comments.value.unshift(newComment)
    commentContent.value = ''
    commentAuthor.value = ''
  } catch (err) {
    commentError.value = err.message || '发表失败，请重试'
  } finally {
    submitting.value = false
  }
}

// 进入页面时加载；路由参数变化（跳转到另一篇）时重新加载
loadPost()
watch(() => route.params.id, loadPost)
</script>

<template>
  <section class="post-view">
    <div v-if="loading" class="not-found">
      <p>加载中...</p>
    </div>

    <div v-else-if="post" class="post">
      <h1 class="post-title">{{ post.title }}</h1>

      <div class="post-meta">
        <span class="post-category">{{ post.category }}</span>
        <span class="post-date">{{ post.date }}</span>
        <span class="post-stat">👁 {{ post.views }}</span>
        <button
          class="like-btn"
          :class="{ liked: blog.isLiked(post.id) }"
          :disabled="blog.isLiked(post.id)"
          @click="handleLike"
        >{{ blog.isLiked(post.id) ? `❤️ ${post.likes}` : `👍 ${post.likes}` }}</button>
      </div>

      <!-- 正文：CSS 的 pre-line 会把 \n 渲染成换行 -->
      <div class="post-content">{{ post.content }}</div>

      <div class="post-tags">
        <span v-for="tag in post.tags" :key="tag" class="tag">#{{ tag }}</span>
      </div>

      <router-link to="/" class="back-link">← 返回首页</router-link>

      <!-- 相关文章 -->
      <section v-if="related.length" class="related">
        <h2 class="related-title">相关文章</h2>
        <div class="related-list">
          <router-link
            v-for="r in related"
            :key="r.id"
            :to="`/post/${r.id}`"
            class="related-item"
          >
            <span class="related-item-title">{{ r.title }}</span>
            <span class="related-item-meta">👁 {{ r.views }}</span>
          </router-link>
        </div>
      </section>

      <!-- 评论列表 -->
      <section class="comments">
        <h2 class="comments-title">评论（{{ comments.length }}）</h2>

        <ul v-if="comments.length" class="comment-list">
          <li v-for="c in comments" :key="c.id" class="comment-item">
            <div class="comment-head">
              <span class="comment-author">{{ c.author }}</span>
              <span class="comment-date">{{ c.date }}</span>
            </div>
            <p class="comment-content">{{ c.content }}</p>
          </li>
        </ul>
        <p v-else class="comment-empty">还没有评论，来抢沙发吧～</p>

        <!-- 发表评论 -->
        <form class="comment-form" @submit.prevent="submitComment">
          <input
            v-model="commentAuthor"
            class="comment-input"
            type="text"
            placeholder="昵称（选填）"
          />
          <textarea
            v-model="commentContent"
            class="comment-textarea"
            rows="3"
            placeholder="写下你的评论..."
          ></textarea>
          <p v-if="commentError" class="comment-error">{{ commentError }}</p>
          <button type="submit" class="comment-submit" :disabled="submitting">
            {{ submitting ? '提交中...' : '发表评论' }}
          </button>
        </form>
      </section>
    </div>

    <div v-else class="not-found">
      <p>文章不存在或已被删除</p>
      <router-link to="/" class="back-link">← 返回首页</router-link>
    </div>

    <!-- 返回顶部 -->
    <button v-if="showBackTop" class="back-top" @click="backToTop">↑</button>
  </section>
</template>

<style scoped>
.post {
  max-width: 720px;
  margin: 0 auto;
}

.post-title {
  font-size: 2rem;
  margin-bottom: 1rem;
  color: var(--color-heading);
  line-height: 1.3;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
  color: var(--color-text-mute);
  flex-wrap: wrap;
}

.post-category {
  padding: 2px 10px;
  background: rgba(66, 184, 131, 0.12);
  color: var(--color-primary);
  border-radius: 999px;
}

.post-stat {
  color: var(--color-text-mute);
}

.like-btn {
  border: 1px solid var(--color-border);
  background: var(--color-background-soft);
  color: var(--color-text);
  padding: 2px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.like-btn:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

/* 已赞状态：实心 + 不可再点 */
.like-btn.liked {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  cursor: default;
}

.like-btn:disabled {
  cursor: default;
}

.like-btn.liked:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.post-content {
  font-size: 1.05rem;
  line-height: 1.9;
  color: var(--color-text);
  white-space: pre-line;
  margin-bottom: 2rem;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 2rem;
}

.tag {
  font-size: 0.85rem;
  color: var(--color-text-mute);
}

.back-link {
  display: inline-block;
  font-size: 0.95rem;
  margin-bottom: 2rem;
}

.related {
  margin-bottom: 3rem;
}

.related-title {
  font-size: 1.15rem;
  color: var(--color-heading);
  margin-bottom: 1rem;
}

.related-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}

.related-item {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.9rem 1rem;
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: all 0.2s;
}

.related-item:hover {
  border-color: var(--color-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.related-item-title {
  font-size: 0.9rem;
  color: var(--color-text);
  line-height: 1.4;
}

.related-item:hover .related-item-title {
  color: var(--color-primary);
}

.related-item-meta {
  font-size: 0.75rem;
  color: var(--color-text-mute);
}

.back-top {
  position: fixed;
  right: 2rem;
  bottom: 2rem;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  background: var(--color-card-bg);
  color: var(--color-primary);
  font-size: 1.1rem;
  box-shadow: var(--shadow-md);
  transition: all 0.2s;
  z-index: 20;
}

.back-top:hover {
  background: var(--color-primary);
  color: #fff;
  transform: translateY(-3px);
}

.comments {
  border-top: 1px solid var(--color-border);
  padding-top: 2rem;
}

.comments-title {
  font-size: 1.25rem;
  color: var(--color-heading);
  margin-bottom: 1.25rem;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 0 0 2rem;
}

.comment-item {
  padding: 1rem 0;
  border-bottom: 1px solid var(--color-border);
}

.comment-head {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.comment-author {
  font-weight: 600;
  color: var(--color-heading);
  font-size: 0.9rem;
}

.comment-date {
  font-size: 0.8rem;
  color: var(--color-text-mute);
}

.comment-content {
  color: var(--color-text);
  line-height: 1.7;
  font-size: 0.95rem;
}

.comment-empty {
  color: var(--color-text-mute);
  margin-bottom: 2rem;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.comment-input,
.comment-textarea {
  padding: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-card-bg);
  font-family: inherit;
  font-size: 0.95rem;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s;
}

.comment-input:focus,
.comment-textarea:focus {
  border-color: var(--color-primary);
}

.comment-error {
  color: #e74c3c;
  font-size: 0.85rem;
}

.comment-submit {
  align-self: flex-start;
  padding: 0.6rem 1.5rem;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: 0.95rem;
  transition: opacity 0.2s;
}

.comment-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.not-found {
  padding: 4rem 0;
  text-align: center;
  color: var(--color-text-mute);
}

.not-found p {
  margin-bottom: 1rem;
}
</style>
