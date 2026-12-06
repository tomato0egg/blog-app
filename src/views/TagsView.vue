<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()

// 分类数据：从文章列表里聚合（分类是文章的一个字段）
const categoryStats = computed(() => {
  const map = {}
  for (const p of blog.posts) {
    const cat = p.category || '未分类'
    map[cat] = (map[cat] || 0) + 1
  }
  return Object.entries(map).map(([name, count]) => ({ name, count }))
})

// 重命名分类的输入状态
const renaming = ref({}) // { 旧分类名: 新分类名 }
function startRename(name) { renaming.value[name] = name }
async function confirmRename(oldName) {
  const newName = (renaming.value[oldName] || '').trim()
  if (!newName || newName === oldName) { delete renaming.value[oldName]; return }
  try {
    await blog.renameCategory(oldName, newName)
    delete renaming.value[oldName]
    await blog.fetchPosts() // 刷新文章，分类统计会重新计算
  } catch (e) {
    alert(e.message)
  }
}

// 删除标签
async function removeTag(name) {
  if (!confirm(`确定删除标签「${name}」吗？会从所有文章中移除该标签。`)) return
  try {
    await blog.deleteTag(name)
    await Promise.all([blog.fetchTags(), blog.fetchPosts()])
  } catch (e) {
    alert(e.message)
  }
}

onMounted(() => {
  blog.fetchPosts()
  blog.fetchTags()
})
</script>

<template>
  <div class="tags-page">
    <!-- 标签管理 -->
    <section class="panel">
      <h3 class="panel-title">🏷️ 标签管理（共 {{ blog.tags.length }} 个）</h3>
      <p class="tip">删除标签会把它从所有文章里移除，但不会删除文章本身。</p>
      <div class="tag-grid">
        <div v-for="t in blog.tags" :key="t.name" class="tag-card">
          <span class="tag-name">#{{ t.name }}</span>
          <span class="tag-count">{{ t.count }} 篇</span>
          <button class="tag-del" @click="removeTag(t.name)" title="删除标签">×</button>
        </div>
        <div v-if="!blog.tags.length" class="empty">暂无标签</div>
      </div>
    </section>

    <!-- 分类管理 -->
    <section class="panel">
      <h3 class="panel-title">📂 分类管理（共 {{ categoryStats.length }} 个）</h3>
      <p class="tip">重命名分类会批量更新该分类下的所有文章。</p>
      <div class="table-wrap">
        <table class="cat-table">
          <thead>
            <tr><th style="width:40%">分类名</th><th style="width:20%">文章数</th><th>操作</th></tr>
          </thead>
          <tbody>
            <tr v-for="c in categoryStats" :key="c.name">
              <td>
                <template v-if="renaming[c.name] !== undefined">
                  <input v-model="renaming[c.name]" class="rename-input" @keyup.enter="confirmRename(c.name)" />
                </template>
                <template v-else>{{ c.name }}</template>
              </td>
              <td>{{ c.count }}</td>
              <td>
                <template v-if="renaming[c.name] !== undefined">
                  <button class="btn-primary" @click="confirmRename(c.name)">确定</button>
                  <button class="btn-ghost" @click="delete renaming[c.name]">取消</button>
                </template>
                <button v-else class="btn-ghost" @click="startRename(c.name)">重命名</button>
              </td>
            </tr>
            <tr v-if="!categoryStats.length"><td colspan="3" class="empty">暂无分类</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.tags-page { display: flex; flex-direction: column; gap: 1.25rem; }
.panel { background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.25rem; }
.panel-title { font-size: 1rem; font-weight: 600; color: var(--color-heading); margin-bottom: 0.3rem; }
.tip { font-size: 0.78rem; color: var(--color-text-mute); margin-bottom: 1rem; }

/* 标签网格 */
.tag-grid { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.tag-card {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.4rem 0.5rem 0.4rem 0.8rem;
  background: var(--color-primary-soft); border-radius: 20px;
  position: relative;
}
.tag-name { color: var(--color-primary); font-weight: 600; font-size: 0.85rem; }
.tag-count { font-size: 0.72rem; color: var(--color-text-mute); }
.tag-del {
  width: 20px; height: 20px; border-radius: 50%; border: none;
  background: #ffccc7; color: #cf1322; cursor: pointer; font-size: 0.9rem; line-height: 1;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.tag-del:hover { background: #cf1322; color: #fff; }
.empty { color: var(--color-text-mute); padding: 1rem; }

/* 分类表格 */
.table-wrap { border: 1px solid var(--color-border); border-radius: var(--radius-sm); overflow: hidden; }
.cat-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
.cat-table th { text-align: left; padding: 0.7rem 1rem; background: #fafafa; border-bottom: 1px solid var(--color-border); color: var(--color-text-mute); font-weight: 600; font-size: 0.8rem; }
.cat-table td { padding: 0.7rem 1rem; border-bottom: 1px solid var(--color-border); color: var(--color-text); }
.cat-table tr:last-child td { border-bottom: none; }
.rename-input { padding: 0.3rem 0.5rem; border: 1px solid var(--color-primary); border-radius: 4px; font-size: 0.85rem; width: 180px; }

.btn-primary { padding: 0.3rem 0.8rem; background: var(--color-primary); color: #fff; border: none; border-radius: 4px; font-size: 0.78rem; cursor: pointer; margin-right: 0.4rem; }
.btn-primary:hover { opacity: 0.9; }
.btn-ghost { padding: 0.3rem 0.8rem; background: transparent; color: var(--color-text); border: 1px solid var(--color-border); border-radius: 4px; font-size: 0.78rem; cursor: pointer; }
.btn-ghost:hover { border-color: var(--color-primary); color: var(--color-primary); }
</style>
