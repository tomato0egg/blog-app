<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()

// 本地表单副本：深拷贝，避免编辑过程中直接污染 store 里的 profile
const form = reactive({
  name: '',
  avatar: '',
  bio: '',
  skills: [],
  contacts: []
})
const loading = ref(true)
const saving = ref(false)
const msg = ref('')

onMounted(async () => {
  loading.value = true
  try {
    await blog.fetchProfile()
    // 深拷贝到本地表单
    const p = blog.profile
    form.name = p.name || ''
    form.avatar = p.avatar || ''
    form.bio = p.bio || ''
    form.skills = (p.skills || []).map(s => ({ ...s }))
    form.contacts = (p.contacts || []).map(c => ({ ...c }))
  } finally {
    loading.value = false
  }
})

// 技能：增删行
function addSkill() { form.skills.push({ name: '', level: 60 }) }
function removeSkill(i) { form.skills.splice(i, 1) }
// 联系方式：增删行
function addContact() { form.contacts.push({ icon: '📧', text: '' }) }
function removeContact(i) { form.contacts.splice(i, 1) }

async function save() {
  saving.value = true
  msg.value = ''
  try {
    // 清洗掉空行
    const skills = form.skills.filter(s => s.name && s.name.trim())
    const contacts = form.contacts.filter(c => c.text && c.text.trim())
    await blog.updateProfile({
      name: form.name,
      avatar: form.avatar,
      bio: form.bio,
      skills,
      contacts
    })
    msg.value = '✅ 保存成功，前台「关于我」已同步更新'
  } catch (e) {
    msg.value = '❌ ' + e.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="profile-page">
    <div v-if="loading" class="loading">加载中…</div>

    <form v-else class="form-panel" @submit.prevent="save">
      <!-- 基本信息 -->
      <h3 class="section-title">基本信息</h3>
      <div class="form-row">
        <div class="form-group">
          <label>博主名称</label>
          <input v-model="form.name" placeholder="你的名字" />
        </div>
        <div class="form-group">
          <label>头像（emoji 或文字）</label>
          <input v-model="form.avatar" placeholder="🧑‍💻" />
        </div>
      </div>
      <div class="form-group">
        <label>个人简介</label>
        <textarea v-model="form.bio" rows="4" placeholder="介绍一下你自己…"></textarea>
      </div>

      <!-- 技能列表 -->
      <h3 class="section-title">技能熟练度</h3>
      <div class="list-editor">
        <div v-for="(s, i) in form.skills" :key="i" class="list-row">
          <input v-model="s.name" placeholder="技能名，如 Vue" class="w-name" />
          <div class="level-box">
            <input v-model.number="s.level" type="number" min="0" max="100" class="w-level" />
            <span class="level-tip">{{ s.level }}%</span>
          </div>
          <button type="button" class="row-del" @click="removeSkill(i)">删除</button>
        </div>
        <button type="button" class="row-add" @click="addSkill">+ 添加技能</button>
      </div>

      <!-- 联系方式 -->
      <h3 class="section-title">联系方式</h3>
      <div class="list-editor">
        <div v-for="(c, i) in form.contacts" :key="i" class="list-row">
          <input v-model="c.icon" placeholder="📧" class="w-icon" />
          <input v-model="c.text" placeholder="email@example.com" class="flex-1" />
          <button type="button" class="row-del" @click="removeContact(i)">删除</button>
        </div>
        <button type="button" class="row-add" @click="addContact">+ 添加联系方式</button>
      </div>

      <div class="actions">
        <button type="submit" class="btn-save" :disabled="saving">{{ saving ? '保存中…' : '保存资料' }}</button>
        <span v-if="msg" class="msg">{{ msg }}</span>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* 不再限死 760px 靠左，让表单卡片在主区居中、大屏不超宽、小屏铺满 */
.profile-page { width: 100%; }
.loading { color: var(--color-text-mute); padding: 2rem; }

.form-panel { max-width: 960px; margin: 0 auto; background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.5rem; }
.section-title { font-size: 0.95rem; font-weight: 600; color: var(--color-heading); margin: 1.25rem 0 0.75rem; padding-bottom: 0.4rem; border-bottom: 1px solid var(--color-border); }
.section-title:first-child { margin-top: 0; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
@media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }

.form-group { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.9rem; }
.form-group label { font-size: 0.82rem; color: var(--color-text-mute); font-weight: 500; }
.form-group input, .form-group textarea {
  padding: 0.5rem 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);
  background: var(--color-background); color: var(--color-text); font-size: 0.88rem; font-family: inherit;
}
.form-group input:focus, .form-group textarea:focus { outline: none; border-color: var(--color-primary); }

/* 列表编辑器 */
.list-editor { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.5rem; }
.list-row { display: flex; align-items: center; gap: 0.5rem; }
.list-row input { padding: 0.4rem 0.6rem; border: 1px solid var(--color-border); border-radius: 4px; font-size: 0.85rem; background: var(--color-background); color: var(--color-text); }
.list-row input:focus { outline: none; border-color: var(--color-primary); }
.w-name { width: 160px; }
.w-level { width: 80px; }
.w-icon { width: 70px; text-align: center; }
.flex-1 { flex: 1; }
.level-box { display: flex; align-items: center; gap: 0.4rem; }
.level-tip { font-size: 0.75rem; color: var(--color-text-mute); white-space: nowrap; }

.row-del { padding: 0.35rem 0.7rem; border: 1px solid #ffccc7; background: #fff1f0; color: #cf1322; border-radius: 4px; font-size: 0.78rem; cursor: pointer; }
.row-del:hover { background: #cf1322; color: #fff; }
.row-add { align-self: flex-start; padding: 0.4rem 0.9rem; border: 1px dashed var(--color-primary); background: transparent; color: var(--color-primary); border-radius: 4px; font-size: 0.82rem; cursor: pointer; }
.row-add:hover { background: var(--color-primary-soft); }

.actions { display: flex; align-items: center; gap: 1rem; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--color-border); }
.btn-save { padding: 0.55rem 1.5rem; background: var(--color-primary); color: #fff; border: none; border-radius: var(--radius-sm); font-size: 0.9rem; cursor: pointer; }
.btn-save:hover:not(:disabled) { opacity: 0.9; }
.btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
.msg { font-size: 0.82rem; color: #52c41a; }
</style>
