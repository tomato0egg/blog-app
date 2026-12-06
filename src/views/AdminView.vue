<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()

// 进入管理页时确保文章列表是最新的
onMounted(() => {
  if (!blog.posts.length) blog.fetchPosts()
})

// ============ 文章编辑表单 ============
// tags 在表单里用逗号分隔的字符串，提交时再拆成数组
const emptyForm = () => ({
  id: null,
  title: '',
  summary: '',
  category: '',
  tags: '',
  date: new Date().toISOString().slice(0, 10),
  content: ''
})
const form = ref(emptyForm())
const submitting = ref(false)
const formMsg = ref('')
const editing = computed(() => form.value.id !== null)

function resetForm() {
  form.value = emptyForm()
  formMsg.value = ''
}

// 点「编辑」：把文章数据填进表单
function startEdit(post) {
  form.value = {
    id: post.id,
    title: post.title,
    summary: post.summary || '',
    category: post.category,
    tags: (post.tags || []).join(', '),
    date: post.date,
    content: post.content || ''
  }
  formMsg.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function handleSubmit() {
  formMsg.value = ''
  const payload = {
    title: form.value.title,
    summary: form.value.summary,
    content: form.value.content,
    category: form.value.category,
    date: form.value.date,
    tags: form.value.tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
  }
  submitting.value = true
  try {
    if (editing.value) {
      await blog.updateArticle(form.value.id, payload)
      formMsg.value = '✅ 更新成功'
    } else {
      await blog.createArticle(payload)
      formMsg.value = '✅ 发布成功'
      resetForm()
    }
  } catch (e) {
    formMsg.value = '❌ ' + e.message
  } finally {
    submitting.value = false
  }
}

async function handleDelete(post) {
  if (!confirm(`确定删除「${post.title}」吗？此操作不可撤销。`)) return
  try {
    await blog.deleteArticle(post.id)
    if (form.value.id === post.id) resetForm()
  } catch (e) {
    alert('删除失败：' + e.message)
  }
}
</script>

<template>
  <div class="admin-page">
    <!-- 发布/编辑表单 -->
    <div class="editor-card">
      <h2 class="card-title">{{ editing ? '编辑文章' : '发布新文章' }}</h2>

      <div class="form-grid">
        <label class="field">
          <span>标题</span>
          <input v-model="form.title" type="text" placeholder="文章标题" />
        </label>
        <label class="field">
          <span>分类</span>
          <input v-model="form.category" type="text" placeholder="如：前端" />
        </label>
        <label class="field">
          <span>日期</span>
          <input v-model="form.date" type="date" />
        </label>
        <label class="field">
          <span>标签（逗号分隔）</span>
          <input v-model="form.tags" type="text" placeholder="Vue, Pinia" />
        </label>
      </div>

      <label class="field">
        <span>摘要</span>
        <textarea v-model="form.summary" rows="2" placeholder="一句话描述文章"></textarea>
      </label>

      <label class="field">
        <span>正文</span>
        <textarea v-model="form.content" rows="10" placeholder="文章正文内容..."></textarea>
      </label>

      <p v-if="formMsg" class="form-msg">{{ formMsg }}</p>

      <div class="form-actions">
        <button class="btn-primary" @click="handleSubmit" :disabled="submitting">
          {{ submitting ? '保存中...' : (editing ? '保存修改' : '发布') }}
        </button>
        <button v-if="editing" class="btn-ghost" @click="resetForm">取消编辑</button>
      </div>
    </div>

    <!-- 文章列表 -->
    <div class="list-card">
      <h2 class="card-title">所有文章（{{ blog.posts.length }}）</h2>
      <div v-if="blog.loading" class="list-loading">加载中...</div>
      <table v-else class="article-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>标题</th>
            <th>分类</th>
            <th>日期</th>
            <th>阅读</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="post in blog.posts" :key="post.id">
            <td>{{ post.id }}</td>
            <td class="cell-title">{{ post.title }}</td>
            <td>{{ post.category }}</td>
            <td>{{ post.date }}</td>
            <td>{{ post.views }}</td>
            <td class="cell-actions">
              <button class="btn-link" @click="startEdit(post)">编辑</button>
              <button class="btn-link danger" @click="handleDelete(post)">删除</button>
            </td>
          </tr>
          <tr v-if="!blog.posts.length">
            <td colspan="6" class="empty-row">暂无文章</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.admin-page {
  max-width: 1000px;
  margin: 0 auto;
}

.editor-card,
.list-card {
  background: var(--color-card-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.card-title {
  font-size: 1.1rem;
  color: var(--color-heading);
  margin-bottom: 1.25rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--color-border);
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-text);
}

.field input,
.field textarea {
  padding: 0.6rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background-soft);
  color: var(--color-text);
  font-size: 0.95rem;
  font-family: inherit;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s;
}

.field input:focus,
.field textarea:focus {
  border-color: var(--color-primary);
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.btn-primary {
  padding: 0.6rem 1.4rem;
  border: none;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: #fff;
  font-size: 0.95rem;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: var(--color-primary-dark);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-ghost {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text);
  font-size: 0.9rem;
  transition: all 0.2s;
}

.btn-ghost:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.btn-link {
  background: none;
  border: none;
  color: var(--color-primary);
  font-size: 0.85rem;
  padding: 0 0.4rem;
}

.btn-link:hover {
  text-decoration: underline;
}

.btn-link.danger {
  color: #e05050;
}

.form-msg {
  margin-top: 0.75rem;
  font-size: 0.9rem;
}

.article-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.article-table th,
.article-table td {
  padding: 0.7rem 0.6rem;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}

.article-table th {
  color: var(--color-text-mute);
  font-weight: 600;
  font-size: 0.8rem;
}

.cell-title {
  max-width: 360px;
  color: var(--color-heading);
}

.cell-actions {
  white-space: nowrap;
}

.empty-row {
  text-align: center;
  color: var(--color-text-mute);
  padding: 2rem;
}

.list-loading {
  color: var(--color-text-mute);
  padding: 1rem;
  text-align: center;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>