<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">T</div>
        <div class="sidebar-title">管理后台</div>
      </div>
      <nav class="sidebar-nav">
        <a class="nav-item active" @click="activeMenu = 'dashboard'">
          <span class="nav-icon">📊</span>
          <span>数据概览</span>
        </a>
        <a class="nav-item" @click="activeMenu = 'users'">
          <span class="nav-icon">👥</span>
          <span>用户管理</span>
        </a>
        <a class="nav-item" @click="activeMenu = 'courses'">
          <span class="nav-icon">📚</span>
          <span>课程管理</span>
        </a>
        <a class="nav-item" @click="activeMenu = 'orders'">
          <span class="nav-icon">💰</span>
          <span>订单管理</span>
        </a>
        <a class="nav-item" @click="activeMenu = 'questions'">
          <span class="nav-icon">📝</span>
          <span>题库管理</span>
        </a>
      </nav>
      <div class="sidebar-footer">
        <a class="nav-item" @click="router.push('/')">
          <span class="nav-icon">🏠</span>
          <span>返回前台</span>
        </a>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="admin-main">
      <!-- 顶部栏 -->
      <header class="admin-topbar">
        <h1 class="topbar-title">{{ menuTitle }}</h1>
        <div class="topbar-right">
          <span class="admin-name">{{ authStore.user?.nickname || '管理员' }}</span>
          <button class="btn btn-sm btn-o" @click="authStore.logout()">退出</button>
        </div>
      </header>

      <!-- Dashboard -->
      <div v-if="activeMenu === 'dashboard'" class="admin-content">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon users-icon">👥</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalUsers }}</div>
              <div class="stat-label">注册用户</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon courses-icon">📚</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalCourses }}</div>
              <div class="stat-label">课程数量</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon orders-icon">💰</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalOrders }}</div>
              <div class="stat-label">订单总数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon revenue-icon">📈</div>
            <div class="stat-info">
              <div class="stat-value">¥{{ (stats.totalRevenue || 0).toLocaleString() }}</div>
              <div class="stat-label">总收入</div>
            </div>
          </div>
        </div>

        <!-- 最近订单 -->
        <div class="section-card">
          <h3 class="section-title">最近订单</h3>
          <table class="data-table" v-if="stats.recentOrders?.length">
            <thead>
              <tr>
                <th>订单号</th>
                <th>用户</th>
                <th>课程</th>
                <th>金额</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in stats.recentOrders" :key="order.id">
                <td class="mono">{{ order.id?.slice(0, 8) }}...</td>
                <td>{{ order.user?.nickname || order.user?.email }}</td>
                <td>{{ order.course?.title }}</td>
                <td>¥{{ order.amount }}</td>
                <td>{{ formatDate(order.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无订单数据</div>
        </div>
      </div>

      <!-- 用户管理 -->
      <div v-if="activeMenu === 'users'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">用户列表</h3>
            <input v-model="userSearch" class="search-input" placeholder="搜索用户..." @keyup.enter="loadUsers" />
          </div>
          <table class="data-table" v-if="users.length">
            <thead>
              <tr><th>ID</th><th>昵称</th><th>邮箱</th><th>角色</th><th>注册时间</th></tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td class="mono">{{ u.id?.slice(0, 8) }}</td>
                <td>{{ u.nickname }}</td>
                <td>{{ u.email }}</td>
                <td><span class="tag" :class="u.role === 'ADMIN' ? 'tag-admin' : 'tag-user'">{{ u.role }}</span></td>
                <td>{{ formatDate(u.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无用户</div>
        </div>
      </div>

      <!-- 课程管理 -->
      <div v-if="activeMenu === 'courses'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">课程列表</h3>
            <button class="btn btn-sm btn-p" @click="showCourseForm = true">+ 新增课程</button>
          </div>
          <table class="data-table" v-if="courses.length">
            <thead>
              <tr><th>ID</th><th>课程名</th><th>方向</th><th>价格</th><th>学员</th><th>状态</th></tr>
            </thead>
            <tbody>
              <tr v-for="c in courses" :key="c.id">
                <td class="mono">{{ c.id?.slice(0, 8) }}</td>
                <td>{{ c.title }}</td>
                <td>{{ c.direction === 'children' ? '少儿' : '商务' }}</td>
                <td>¥{{ c.price }}</td>
                <td>{{ c.students }}</td>
                <td><span class="tag" :class="c.status === 'PUBLISHED' ? 'tag-success' : 'tag-pending'">{{ c.status }}</span></td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无课程</div>
        </div>
      </div>

      <!-- 订单管理 -->
      <div v-if="activeMenu === 'orders'" class="admin-content">
        <div class="section-card">
          <h3 class="section-title">订单列表</h3>
          <table class="data-table" v-if="orders.length">
            <thead>
              <tr><th>订单号</th><th>用户</th><th>课程</th><th>金额</th><th>状态</th><th>时间</th></tr>
            </thead>
            <tbody>
              <tr v-for="o in orders" :key="o.id">
                <td class="mono">{{ o.id?.slice(0, 8) }}...</td>
                <td>{{ o.user?.nickname }}</td>
                <td>{{ o.course?.title }}</td>
                <td>¥{{ o.amount }}</td>
                <td><span class="tag" :class="statusClass(o.status)">{{ o.status }}</span></td>
                <td>{{ formatDate(o.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无订单</div>
        </div>
      </div>

      <!-- 题库管理 -->
      <div v-if="activeMenu === 'questions'" class="admin-content">
        <div class="section-card">
          <h3 class="section-title">题目列表</h3>
          <table class="data-table" v-if="questions.length">
            <thead>
              <tr><th>ID</th><th>课程</th><th>题型</th><th>内容</th></tr>
            </thead>
            <tbody>
              <tr v-for="q in questions" :key="q.id">
                <td class="mono">{{ q.id?.slice(0, 8) }}</td>
                <td>{{ q.courseId?.slice(0, 8) }}</td>
                <td>{{ q.type }}</td>
                <td>{{ q.content?.slice(0, 50) }}...</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无题目</div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores'

const router = useRouter()
const authStore = useAuthStore()

const activeMenu = ref('dashboard')
const showCourseForm = ref(false)
const userSearch = ref('')

const stats = ref<any>({ totalUsers: 0, totalCourses: 0, totalOrders: 0, totalRevenue: 0, recentOrders: [] })
const users = ref<any[]>([])
const courses = ref<any[]>([])
const orders = ref<any[]>([])
const questions = ref<any[]>([])

const menuTitle = computed(() => {
  const map: Record<string, string> = { dashboard: '数据概览', users: '用户管理', courses: '课程管理', orders: '订单管理', questions: '题库管理' }
  return map[activeMenu.value] || '管理后台'
})

function formatDate(d: string) {
  return new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function statusClass(status: string) {
  if (status === 'PAID') return 'tag-success'
  if (status === 'PENDING') return 'tag-pending'
  return 'tag-user'
}

async function api(path: string) {
  const token = authStore.token
  const res = await fetch(`http://localhost:3001/api/${path}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  return res.json()
}

async function loadDashboard() {
  try { stats.value = await api('admin/dashboard') } catch (e) { console.error(e) }
}

async function loadUsers() {
  try {
    const data = await api(`admin/users?limit=50${userSearch.value ? `&search=${userSearch.value}` : ''}`)
    users.value = data.users || []
  } catch (e) { console.error(e) }
}

async function loadCourses() {
  try {
    const data = await api('admin/courses?limit=50')
    courses.value = data.courses || []
  } catch (e) { console.error(e) }
}

async function loadOrders() {
  try {
    const data = await api('admin/orders?limit=50')
    orders.value = data.orders || []
  } catch (e) { console.error(e) }
}

async function loadQuestions() {
  try {
    const data = await api('admin/questions?limit=50')
    questions.value = data.questions || []
  } catch (e) { console.error(e) }
}

watch(activeMenu, (menu) => {
  if (menu === 'dashboard') loadDashboard()
  if (menu === 'users') loadUsers()
  if (menu === 'courses') loadCourses()
  if (menu === 'orders') loadOrders()
  if (menu === 'questions') loadQuestions()
})

onMounted(() => {
  if (!authStore.isLoggedIn) { router.push('/'); return }
  loadDashboard()
})
</script>

<style scoped>
.admin-layout { display: flex; min-height: 100vh; background: #F5F7FA; }
.admin-sidebar {
  width: 220px; background: linear-gradient(180deg, #0F1923, #1A2942);
  display: flex; flex-direction: column; flex-shrink: 0;
}
.sidebar-header { padding: 24px 20px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid rgba(255,255,255,.1); }
.sidebar-logo {
  width: 36px; height: 36px;
  background: linear-gradient(135deg, #FF9800, #F57C00);
  border-radius: 8px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 700; font-size: 16px;
}
.sidebar-title { color: #fff; font-size: 16px; font-weight: 600; }
.sidebar-nav { flex: 1; padding: 12px 0; }
.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 12px 20px;
  color: rgba(255,255,255,.6); font-size: 14px; cursor: pointer; transition: all .2s;
}
.nav-item:hover { color: #fff; background: rgba(255,255,255,.05); }
.nav-item.active { color: #FF9800; background: rgba(255,152,0,.08); }
.nav-icon { font-size: 18px; }
.sidebar-footer { padding: 12px 0; border-top: 1px solid rgba(255,255,255,.1); }

.admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.admin-topbar {
  background: #fff; padding: 16px 24px; display: flex; justify-content: space-between;
  align-items: center; border-bottom: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.topbar-title { font-size: 18px; font-weight: 600; color: #1A202C; }
.topbar-right { display: flex; align-items: center; gap: 12px; }
.admin-name { font-size: 14px; color: #718096; }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 8px 16px; font-size: 13px; font-weight: 600; border-radius: 8px;
  cursor: pointer; transition: all .2s; border: none;
}
.btn-sm { padding: 6px 12px; font-size: 12px; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }
.btn-o { border: 1px solid #E2E8F0; color: #4A5568; background: #fff; }

.admin-content { padding: 24px; flex: 1; }

.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.stat-card {
  background: #fff; border-radius: 12px; padding: 20px;
  display: flex; align-items: center; gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.stat-icon { font-size: 32px; }
.stat-value { font-size: 28px; font-weight: 700; color: #1A202C; }
.stat-label { font-size: 13px; color: #718096; margin-top: 2px; }

.section-card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.section-title { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 16px; }
.search-input {
  padding: 8px 14px; border: 1.5px solid #E2E8F0; border-radius: 8px; font-size: 13px;
  outline: none; width: 200px;
}
.search-input:focus { border-color: #1E3A5F; }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  text-align: left; padding: 12px; font-size: 12px; font-weight: 600;
  color: #718096; background: #F7F9FC; border-bottom: 1px solid #E2E8F0;
}
.data-table td { padding: 12px; font-size: 13px; color: #2D3748; border-bottom: 1px solid #F0F2F5; }
.data-table tr:hover td { background: #FAFBFC; }
.mono { font-family: monospace; font-size: 12px; }

.tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
.tag-success { background: #C6F6D5; color: #22543D; }
.tag-pending { background: #FEFCBF; color: #744210; }
.tag-admin { background: #BEE3F8; color: #2A4365; }
.tag-user { background: #EDF2F7; color: #4A5568; }

.empty-state { text-align: center; padding: 40px; color: #A0AEC0; font-size: 14px; }
</style>
