<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()

const comments = ref([])
const loading = ref(true)
const keyword = ref('')

async function load() {
  loading.value = true
  try {
    comments.value = await blog.fetchAllComments()
  } finally {
    loading.value = false
  }
}
onMounted(load)

// 本地搜索过滤（按作者或内容）
const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return comments.value
  return comments.value.filter(c =>
    c.author.toLowerCase().includes(kw) || c.content.toLowerCase().includes(kw)
  )
})

async function removeComment(c) {
  if (!confirm(`确定删除「${c.author}」的这条评论吗？`)) return
  try {
    await blog.deleteComment(c.id)
    comments.value = comments.value.filter(x => x.id !== c.id)
  } catch (e) {
    alert(e.message)
  }
}
</script>

<template>
  <div class="comments-page">
    <div class="toolbar">
      <input v-model="keyword" class="search-input" placeholder="搜索作者或评论内容…" />
      <span class="count">共 {{ filtered.length }} 条</span>
    </div>

    <div v-if="loading" class="loading">加载中…</div>

    <div v-else class="table-wrap">
      <table class="cm-table">
        <thead>
          <tr>
            <th style="width:110px">作者</th>
            <th>评论内容</th>
            <th style="width:200px">所属文章</th>
            <th style="width:110px">日期</th>
            <th style="width:90px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filtered" :key="c.id">
            <td class="author">{{ c.author }}</td>
            <td class="content">{{ c.content }}</td>
            <td class="article">《{{ c.article_title || '未知文章' }}》</td>
            <td class="date">{{ c.date }}</td>
            <td>
              <button class="btn-danger" @click="removeComment(c)">删除</button>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="5" class="empty">暂无评论</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.comments-page { display: flex; flex-direction: column; gap: 1rem; }
.loading { color: var(--color-text-mute); padding: 2rem; text-align: center; }

.toolbar { display: flex; align-items: center; gap: 1rem; }
.search-input {
  flex: 1; max-width: 320px; padding: 0.5rem 0.8rem;
  border: 1px solid var(--color-border); border-radius: var(--radius-sm);
  background: var(--color-background-soft); color: var(--color-text); font-size: 0.88rem;
}
.search-input:focus { outline: none; border-color: var(--color-primary); }
.count { font-size: 0.82rem; color: var(--color-text-mute); }

.table-wrap { background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: var(--radius); overflow: hidden; }
.cm-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
.cm-table th { text-align: left; padding: 0.75rem 1rem; background: #fafafa; border-bottom: 1px solid var(--color-border); color: var(--color-text-mute); font-weight: 600; font-size: 0.8rem; }
.cm-table td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border); color: var(--color-text); vertical-align: top; }
.cm-table tr:last-child td { border-bottom: none; }
.cm-table tr:hover td { background: #fafbff; }
.author { font-weight: 600; color: var(--color-heading); }
.content { line-height: 1.5; }
.article { color: var(--color-text-mute); font-size: 0.82rem; }
.date { color: var(--color-text-mute); font-size: 0.8rem; white-space: nowrap; }
.empty { text-align: center; color: var(--color-text-mute); padding: 2rem !important; }

.btn-danger {
  padding: 0.3rem 0.7rem; border: 1px solid #ffccc7; background: #fff1f0;
  color: #cf1322; border-radius: var(--radius-sm); font-size: 0.78rem; cursor: pointer; transition: all 0.2s;
}
.btn-danger:hover { background: #cf1322; color: #fff; border-color: #cf1322; }
</style>
