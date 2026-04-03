<template>
  <Teleport to="body">
    <div class="modal-overlay" :class="{ active: visible }" @click.self="close">
      <div class="modal" role="dialog">
        <button class="modal-close" @click="close">×</button>

        <!-- 注册 -->
        <div v-if="mode === 'register'">
          <div class="modal-hd">
            <div class="modal-logo">
              <div class="logo-i">T</div>
            </div>
            <h2>创建账号</h2>
          </div>
          <div class="form-group">
            <label>手机号 / 邮箱</label>
            <input v-model="form.email" type="text" placeholder="请输入手机号或邮箱" />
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
          <div class="form-error" v-if="error">{{ error }}</div>
          <button class="btn btn-p btn-block btn-lg" :disabled="loading" @click="doRegister">
            {{ loading ? '注册中...' : '立即注册' }}
          </button>
          <div class="divider">其他注册方式</div>
          <div class="social-row">
            <button class="btn btn-o">💬 微信</button>
            <button class="btn btn-o">🐧 QQ</button>
          </div>
          <div class="modal-ft">已有账号？<a @click="mode = 'login'">立即登录</a></div>
        </div>

        <!-- 登录 -->
        <div v-if="mode === 'login'">
          <div class="modal-hd">
            <div class="modal-logo"><div class="logo-i">T</div></div>
            <h2>欢迎回来</h2>
          </div>
          <div class="form-group">
            <label>手机号 / 邮箱</label>
            <input v-model="form.email" type="text" placeholder="请输入手机号或邮箱" />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input v-model="form.password" type="password" placeholder="请输入密码" @keyup.enter="doLogin" />
          </div>
          <div class="rem-row">
            <label><input type="checkbox" v-model="form.remember"> 记住我</label>
            <a class="forgot" @click="mode = 'reset'">忘记密码？</a>
          </div>
          <div class="form-error" v-if="error">{{ error }}</div>
          <button class="btn btn-p btn-block btn-lg" :disabled="loading" @click="doLogin">
            {{ loading ? '登录中...' : '立即登录' }}
          </button>
          <div class="divider">其他登录方式</div>
          <div class="social-row">
            <button class="btn btn-o">💬 微信</button>
            <button class="btn btn-o">🐧 QQ</button>
          </div>
          <div class="modal-ft">还没有账号？<a @click="mode = 'register'">立即注册</a></div>
        </div>

        <!-- 找回密码 -->
        <div v-if="mode === 'reset'">
          <div class="modal-hd">
            <div class="modal-logo"><div class="logo-i">T</div></div>
            <h2>重置密码</h2>
          </div>
          <div class="form-group">
            <label>手机号 / 邮箱</label>
            <input v-model="form.email" type="text" placeholder="请输入注册时的手机号或邮箱" />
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
            <label>新密码</label>
            <input v-model="form.password" type="password" placeholder="请设置新密码（8-20位）" />
          </div>
          <div class="form-error" v-if="error">{{ error }}</div>
          <button class="btn btn-p btn-block btn-lg">重置密码</button>
          <div class="modal-ft"><a @click="mode = 'login'">← 返回登录</a></div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/index'

const auth = useAuthStore()

const visible = ref(false)
const mode = ref<'login' | 'register' | 'reset'>('login')
const loading = ref(false)
const error = ref('')
const countdown = ref(0)

const form = ref({
  email: '',
  password: '',
  confirmPassword: '',
  code: '',
  remember: true
})

watch(() => visible.value, (v) => {
  if (!v) {
    error.value = ''
    form.value = { email: '', password: '', confirmPassword: '', code: '', remember: true }
  }
})

function open(e: Event) {
  mode.value = (e as any).detail || 'login'
  visible.value = true
}
function close() { visible.value = false }

function sendCode() {
  countdown.value = 60
  const t = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(t)
  }, 1000)
}

async function doLogin() {
  error.value = ''
  if (!form.value.email || !form.value.password) {
    error.value = '请输入账号和密码'; return
  }
  loading.value = true
  try {
    await auth.login(form.value.email, form.value.password)
    close()
  } catch (e: any) {
    error.value = e.response?.data?.message || '登录失败，请检查账号密码'
  } finally {
    loading.value = false
  }
}

async function doRegister() {
  error.value = ''
  if (!form.value.email || !form.value.password) { error.value = '请填写完整信息'; return }
  if (form.value.password !== form.value.confirmPassword) { error.value = '两次密码不一致'; return }
  if (form.value.password.length < 8) { error.value = '密码至少8位'; return }
  loading.value = true
  try {
    await auth.register({ email: form.value.email, password: form.value.password })
    close()
  } catch (e: any) {
    error.value = e.response?.data?.message || '注册失败'
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.45); backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  z-index: 2000; opacity: 0; visibility: hidden; transition: all .3s;
}
.modal-overlay.active { opacity: 1; visibility: visible; }
.modal {
  background: #fff; border-radius: 24px; width: 100%; max-width: 420px;
  padding: 40px; transform: translateY(16px); transition: all .3s;
  position: relative;
}
.modal-overlay.active .modal { transform: translateY(0); }
.modal-close {
  position: absolute; top: 16px; right: 16px; width: 32px; height: 32px;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  background: #EDF2F7; color: #718096; font-size: 18px; cursor: pointer; border: none;
}
.modal-close:hover { background: #E2E8F0; }
.modal-hd { text-align: center; margin-bottom: 28px; }
.modal-logo { display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
.logo-i {
  width: 38px; height: 38px;
  background: linear-gradient(135deg, #1E3A5F, #2D5A8A);
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 700; font-size: 16px;
}
.modal-hd h2 { font-size: 22px; font-weight: 700; color: #1A202C; }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 500; color: #2D3748; margin-bottom: 6px; }
.form-group input {
  width: 100%; padding: 12px 14px; border: 2px solid #E2E8F0;
  border-radius: 10px; font-size: 14px; transition: all .3s; background: #F7F9FC; outline: none;
  box-sizing: border-box;
}
.form-group input:focus { border-color: #1E3A5F; background: #fff; box-shadow: 0 0 0 3px rgba(30,58,95,.08); }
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
.rem-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-size: 13px; color: #718096; }
.rem-row input { margin-right: 4px; }
.rem-row label { display: flex; align-items: center; gap: 6px; }
.forgot { color: #1E3A5F; cursor: pointer; }
.forgot:hover { text-decoration: underline; }
.modal-ft { text-align: center; margin-top: 20px; font-size: 13px; color: #718096; }
.modal-ft a { color: #1E3A5F; font-weight: 500; cursor: pointer; }
.modal-ft a:hover { text-decoration: underline; }
</style>
