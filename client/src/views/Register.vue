<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-brand">
        <RouterLink to="/" class="brand-link">
          <div class="brand-logo">T</div>
          <span class="brand-name">TESOL Academy</span>
        </RouterLink>
        <p class="brand-slogan">开启你的TESOL教学之路</p>
      </div>

      <div class="register-card">
        <h2 class="card-title">创建账号</h2>

        <!-- 账号类型切换 -->
        <div class="type-tabs">
          <button class="tab" :class="{ active: accountType === 'email' }" @click="accountType = 'email'">邮箱注册</button>
          <button class="tab" :class="{ active: accountType === 'phone' }" @click="accountType = 'phone'">手机注册</button>
        </div>

        <div class="form-group">
          <label>{{ accountType === 'email' ? '邮箱地址' : '手机号' }}</label>
          <input
            v-model="form.email"
            :type="accountType === 'email' ? 'email' : 'tel'"
            :placeholder="accountType === 'email' ? '请输入邮箱地址' : '请输入手机号'"
          />
        </div>

        <div class="form-row">
          <div class="form-group" style="flex:1">
            <label>验证码</label>
            <input v-model="form.code" type="text" placeholder="请输入验证码" />
          </div>
          <button class="btn btn-o btn-send" :disabled="countdown > 0" @click="sendCode">
            {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
          </button>
        </div>

        <div class="form-group">
          <label>设置密码</label>
          <input v-model="form.password" type="password" placeholder="请设置密码（8-20位）" />
        </div>

        <div class="form-group">
          <label>确认密码</label>
          <input v-model="form.confirmPassword" type="password" placeholder="请再次输入密码" />
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="form.agreeTerms" />
            <span>我已阅读并同意 <a href="#" @click.prevent>《用户协议》</a> 和 <a href="#" @click.prevent>《隐私政策》</a></span>
          </label>
        </div>

        <div class="form-error" v-if="error">{{ error }}</div>

        <button class="btn btn-p btn-block btn-lg" :disabled="loading" @click="doRegister">
          {{ loading ? '注册中...' : '立即注册' }}
        </button>

        <div class="divider">其他注册方式</div>

        <div class="social-row">
          <button class="btn btn-o">💬 微信</button>
          <button class="btn btn-o">🐧 QQ</button>
        </div>

        <div class="card-ft">已有账号？<RouterLink to="/login">立即登录</RouterLink></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores'

const router = useRouter()
const auth = useAuthStore()

const accountType = ref<'email' | 'phone'>('email')
const loading = ref(false)
const error = ref('')
const countdown = ref(0)

const form = ref({
  email: '',
  code: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false
})

function sendCode() {
  if (!form.value.email) { error.value = '请先输入账号'; return }
  countdown.value = 60
  const t = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(t)
  }, 1000)
}

async function doRegister() {
  error.value = ''
  if (!form.value.email || !form.value.password) { error.value = '请填写完整信息'; return }
  if (form.value.password !== form.value.confirmPassword) { error.value = '两次密码不一致'; return }
  if (form.value.password.length < 8) { error.value = '密码至少8位'; return }
  if (!form.value.agreeTerms) { error.value = '请先同意用户协议'; return }

  loading.value = true
  try {
    await auth.register({ email: form.value.email, password: form.value.password })
    router.push('/')
  } catch (e: any) {
    error.value = e.response?.data?.message || '注册失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0F1923 0%, #1A2942 50%, #1E3A5F 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}
.register-container { width: 100%; max-width: 440px; }
.register-brand { text-align: center; margin-bottom: 32px; }
.brand-link { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
.brand-logo {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, #FF9800, #F57C00);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 700; font-size: 18px;
}
.brand-name { color: #fff; font-size: 20px; font-weight: 700; }
.brand-slogan { color: rgba(255,255,255,.6); font-size: 14px; margin-top: 8px; }
.register-card {
  background: #fff; border-radius: 20px; padding: 36px 32px;
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
}
.card-title { font-size: 22px; font-weight: 700; color: #1A202C; text-align: center; margin-bottom: 24px; }
.type-tabs { display: flex; gap: 0; margin-bottom: 24px; background: #F7F9FC; border-radius: 10px; padding: 4px; }
.type-tabs .tab {
  flex: 1; padding: 10px; font-size: 14px; font-weight: 500;
  border: none; background: none; cursor: pointer; border-radius: 8px;
  color: #718096; transition: all .2s;
}
.type-tabs .tab.active { background: #fff; color: #1E3A5F; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 500; color: #2D3748; margin-bottom: 6px; }
.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="tel"],
.form-group input[type="password"] {
  width: 100%; padding: 12px 14px; border: 2px solid #E2E8F0;
  border-radius: 10px; font-size: 14px; transition: all .3s; background: #F7F9FC; outline: none;
  box-sizing: border-box;
}
.form-group input:focus { border-color: #1E3A5F; background: #fff; box-shadow: 0 0 0 3px rgba(30,58,95,.08); }
.checkbox-label { display: flex !important; align-items: flex-start; gap: 6px; font-weight: 400 !important; color: #718096 !important; cursor: pointer; }
.checkbox-label input { margin-top: 2px; }
.checkbox-label a { color: #1E3A5F; text-decoration: none; }
.checkbox-label a:hover { text-decoration: underline; }
.form-row { display: flex; gap: 12px; align-items: flex-end; margin-bottom: 16px; }
.btn-send { height: 44px; padding: 0 14px; white-space: nowrap; }
.form-error { color: #DE350B; font-size: 13px; margin-bottom: 12px; padding: 8px 12px; background: rgba(222,53,11,.06); border-radius: 6px; }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px;
  transition: all .3s; white-space: nowrap; cursor: pointer; border: none;
}
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; box-shadow: 0 3px 12px rgba(30,58,95,.35); }
.btn-p:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(30,58,95,.45); }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-o:hover:not(:disabled) { border-color: #1E3A5F; color: #1E3A5F; }
.btn-block { width: 100%; }
.btn-lg { padding: 14px 30px; font-size: 16px; }
.divider { display: flex; align-items: center; gap: 14px; margin: 22px 0; color: #A0AEC0; font-size: 12px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: #E2E8F0; }
.social-row { display: flex; gap: 10px; }
.social-row .btn { flex: 1; justify-content: center; gap: 6px; font-size: 13px; padding: 10px; }
.card-ft { text-align: center; margin-top: 20px; font-size: 13px; color: #718096; }
.card-ft a { color: #1E3A5F; font-weight: 500; text-decoration: none; }
.card-ft a:hover { text-decoration: underline; }
</style>
