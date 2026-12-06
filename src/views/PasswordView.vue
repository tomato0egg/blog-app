<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBlogStore } from '../stores/blog'

const blog = useBlogStore()
const router = useRouter()

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const saving = ref(false)
const msg = ref('')
const msgType = ref('') // success / error

async function submit() {
  msg.value = ''
  // 前端基本校验
  if (!oldPassword.value) { msg.value = '请输入旧密码'; msgType.value = 'error'; return }
  if (newPassword.value.length < 4) { msg.value = '新密码至少 4 位'; msgType.value = 'error'; return }
  if (newPassword.value !== confirmPassword.value) { msg.value = '两次输入的新密码不一致'; msgType.value = 'error'; return }

  saving.value = true
  try {
    await blog.changePassword(oldPassword.value, newPassword.value)
    msg.value = '✅ 密码修改成功！下次登录请使用新密码。'
    msgType.value = 'success'
    oldPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (e) {
    msg.value = '❌ ' + e.message
    msgType.value = 'error'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="pwd-page">
    <form class="pwd-card" @submit.prevent="submit">
      <h3 class="card-title">🔒 修改登录密码</h3>
      <p class="card-desc">修改后即时生效，当前登录状态不会被踢出。</p>

      <div class="form-group">
        <label>当前密码</label>
        <input v-model="oldPassword" type="password" placeholder="请输入当前密码" autocomplete="current-password" />
      </div>
      <div class="form-group">
        <label>新密码</label>
        <input v-model="newPassword" type="password" placeholder="至少 4 位" autocomplete="new-password" />
      </div>
      <div class="form-group">
        <label>确认新密码</label>
        <input v-model="confirmPassword" type="password" placeholder="再输入一次新密码" autocomplete="new-password" />
      </div>

      <button type="submit" class="btn-submit" :disabled="saving">{{ saving ? '提交中…' : '确认修改' }}</button>
      <p v-if="msg" class="msg" :class="msgType">{{ msg }}</p>
    </form>
  </div>
</template>

<style scoped>
/* 表单内容少，让卡片在主区水平居中，而不是靠左只占一小块 */
.pwd-page { width: 100%; display: flex; justify-content: center; }
.pwd-card { width: 100%; max-width: 440px; background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.75rem; }
.card-title { font-size: 1.05rem; font-weight: 600; color: var(--color-heading); margin-bottom: 0.3rem; }
.card-desc { font-size: 0.8rem; color: var(--color-text-mute); margin-bottom: 1.25rem; }

.form-group { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1rem; }
.form-group label { font-size: 0.82rem; color: var(--color-text-mute); font-weight: 500; }
.form-group input {
  padding: 0.55rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);
  background: var(--color-background); color: var(--color-text); font-size: 0.9rem;
}
.form-group input:focus { outline: none; border-color: var(--color-primary); }

.btn-submit { width: 100%; padding: 0.6rem; background: var(--color-primary); color: #fff; border: none; border-radius: var(--radius-sm); font-size: 0.9rem; cursor: pointer; margin-top: 0.5rem; }
.btn-submit:hover:not(:disabled) { opacity: 0.9; }
.btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

.msg { margin-top: 1rem; font-size: 0.85rem; text-align: center; }
.msg.success { color: #52c41a; }
.msg.error { color: #cf1322; }
</style>
