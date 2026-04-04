<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">T</div>
        <div class="sidebar-title">管理后台</div>
      </div>
      <nav class="sidebar-nav">
        <a class="nav-item" :class="{ active: activeMenu === 'dashboard' }" @click="activeMenu = 'dashboard'">
          <span class="nav-icon">📊</span><span>数据概览</span>
        </a>
        <a class="nav-item" :class="{ active: activeMenu === 'users' }" @click="activeMenu = 'users'">
          <span class="nav-icon">👥</span><span>用户管理</span>
        </a>
        <a class="nav-item" :class="{ active: activeMenu === 'courses' }" @click="activeMenu = 'courses'">
          <span class="nav-icon">📚</span><span>课程管理</span>
        </a>
        <a class="nav-item" :class="{ active: activeMenu === 'orders' }" @click="activeMenu = 'orders'">
          <span class="nav-icon">💰</span><span>订单管理</span>
        </a>
        <a class="nav-item" :class="{ active: activeMenu === 'questions' }" @click="activeMenu = 'questions'">
          <span class="nav-icon">📝</span><span>题库管理</span>
        </a>
      </nav>
      <div class="sidebar-footer">
        <a class="nav-item" @click="router.push('/')">
          <span class="nav-icon">🏠</span><span>返回前台</span>
        </a>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="admin-main">
      <header class="admin-topbar">
        <h1 class="topbar-title">{{ menuTitle }}</h1>
        <div class="topbar-right">
          <span class="admin-name">{{ authStore.user?.nickname || '管理员' }}</span>
          <button class="btn btn-sm btn-o" @click="authStore.logout()">退出</button>
        </div>
      </header>

      <!-- ====== Dashboard ====== -->
      <div v-if="activeMenu === 'dashboard'" class="admin-content">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-info"><div class="stat-value">{{ stats.totalUsers }}</div><div class="stat-label">注册用户</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-info"><div class="stat-value">{{ stats.totalCourses }}</div><div class="stat-label">课程数量</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-info"><div class="stat-value">{{ stats.totalOrders }}</div><div class="stat-label">订单总数</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📈</div>
            <div class="stat-info"><div class="stat-value">¥{{ (stats.totalRevenue || 0).toLocaleString() }}</div><div class="stat-label">总收入</div></div>
          </div>
        </div>
        <div class="section-card">
          <h3 class="section-title">最近订单</h3>
          <table class="data-table" v-if="stats.recentOrders?.length">
            <thead><tr><th>订单号</th><th>用户</th><th>课程</th><th>金额</th><th>时间</th></tr></thead>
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

      <!-- ====== 用户管理 ====== -->
      <div v-if="activeMenu === 'users'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">用户列表</h3>
            <input v-model="userSearch" class="search-input" placeholder="搜索用户..." @keyup.enter="loadUsers" />
          </div>
          <table class="data-table" v-if="users.length">
            <thead><tr><th>ID</th><th>昵称</th><th>邮箱</th><th>类型</th><th>方向</th><th>注册时间</th></tr></thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td class="mono">{{ u.id?.slice(0, 8) }}</td>
                <td>{{ u.nickname || '-' }}</td>
                <td>{{ u.email }}</td>
                <td><span class="tag tag-user">{{ u.userType }}</span></td>
                <td>{{ u.direction === 'children' ? '少儿' : u.direction === 'business' ? '商务' : '-' }}</td>
                <td>{{ formatDate(u.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无用户</div>
        </div>
      </div>

      <!-- ====== 课程管理 ====== -->
      <div v-if="activeMenu === 'courses'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">课程列表 ({{ courses.length }})</h3>
            <button class="btn btn-sm btn-p" @click="openCourseForm()">+ 新增课程</button>
          </div>
          <table class="data-table" v-if="courses.length">
            <thead><tr><th>课程名</th><th>方向</th><th>价格</th><th>原价</th><th>课时</th><th>学员</th><th>评分</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              <tr v-for="c in courses" :key="c.id">
                <td class="td-name">{{ c.title }}</td>
                <td>{{ c.direction === 'children' ? '少儿' : '商务' }}</td>
                <td>¥{{ c.price }}</td>
                <td class="old-price">¥{{ c.oldPrice }}</td>
                <td>{{ c.chapterCount }}</td>
                <td>{{ c.students }}</td>
                <td>⭐ {{ c.rating }}</td>
                <td><span class="tag" :class="c.status === 'PUBLISHED' ? 'tag-success' : 'tag-pending'">{{ c.status }}</span></td>
                <td class="td-actions">
                  <button class="btn-xs btn-edit" @click="openCourseForm(c)">编辑</button>
                  <button class="btn-xs btn-del" @click="deleteCourse(c.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无课程</div>
        </div>
      </div>

      <!-- ====== 订单管理 ====== -->
      <div v-if="activeMenu === 'orders'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">订单列表 ({{ orders.length }})</h3>
            <div class="filter-tabs">
              <button class="filter-btn" :class="{ active: orderFilter === '' }" @click="orderFilter = ''; loadOrders()">全部</button>
              <button class="filter-btn" :class="{ active: orderFilter === 'PAID' }" @click="orderFilter = 'PAID'; loadOrders()">已支付</button>
              <button class="filter-btn" :class="{ active: orderFilter === 'PENDING' }" @click="orderFilter = 'PENDING'; loadOrders()">待支付</button>
              <button class="filter-btn" :class="{ active: orderFilter === 'CANCELLED' }" @click="orderFilter = 'CANCELLED'; loadOrders()">已取消</button>
            </div>
          </div>
          <table class="data-table" v-if="orders.length">
            <thead><tr><th>订单号</th><th>用户</th><th>课程</th><th>金额</th><th>状态</th><th>时间</th></tr></thead>
            <tbody>
              <tr v-for="o in orders" :key="o.id">
                <td class="mono">{{ o.id?.slice(0, 8) }}...</td>
                <td>{{ o.user?.nickname || o.user?.email }}</td>
                <td>{{ o.course?.title }}</td>
                <td>¥{{ o.amount }}</td>
                <td><span class="tag" :class="statusClass(o.status)">{{ statusLabel(o.status) }}</span></td>
                <td>{{ formatDate(o.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无订单</div>
        </div>
      </div>

      <!-- ====== 题库管理 ====== -->
      <div v-if="activeMenu === 'questions'" class="admin-content">
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">题目列表 ({{ questions.length }})</h3>
            <button class="btn btn-sm btn-p" @click="openQuestionForm()">+ 新增题目</button>
          </div>
          <table class="data-table" v-if="questions.length">
            <thead><tr><th>题型</th><th>课程</th><th>内容</th><th>选项A</th><th>正确答案</th><th>操作</th></tr></thead>
            <tbody>
              <tr v-for="q in questions" :key="q.id">
                <td><span class="tag tag-type">{{ q.type }}</span></td>
                <td class="mono">{{ q.courseId?.slice(-5) }}</td>
                <td class="td-content">{{ q.content }}</td>
                <td>{{ q.optionA?.slice(0, 15) }}...</td>
                <td class="correct">{{ q.correctAnswer }}</td>
                <td class="td-actions">
                  <button class="btn-xs btn-del" @click="deleteQuestion(q.id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty-state">暂无题目</div>
        </div>
      </div>
    </main>

    <!-- ====== 课程表单弹窗 ====== -->
    <Teleport to="body">
      <div class="modal-mask" v-if="showCourseModal" @click.self="showCourseModal = false">
        <div class="modal-box">
          <div class="modal-header">
            <h3>{{ courseForm.id ? '编辑课程' : '新增课程' }}</h3>
            <button class="modal-close" @click="showCourseModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="form-row-2">
              <div class="fg">
                <label>课程名称 *</label>
                <input v-model="courseForm.title" placeholder="例：少儿英语全程班" />
              </div>
              <div class="fg">
                <label>学习方向 *</label>
                <select v-model="courseForm.direction">
                  <option value="children">少儿英语</option>
                  <option value="business">商务英语</option>
                </select>
              </div>
            </div>
            <div class="form-row-2">
              <div class="fg">
                <label>价格 (元) *</label>
                <input v-model.number="courseForm.price" type="number" placeholder="0" />
              </div>
              <div class="fg">
                <label>原价 (元)</label>
                <input v-model.number="courseForm.oldPrice" type="number" placeholder="0" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="fg">
                <label>课时数</label>
                <input v-model.number="courseForm.chapterCount" type="number" placeholder="0" />
              </div>
              <div class="fg">
                <label>标签</label>
                <input v-model="courseForm.tag" placeholder="热门/新课/推荐" />
              </div>
            </div>
            <div class="fg">
              <label>课程描述</label>
              <textarea v-model="courseForm.description" rows="3" placeholder="课程简介..."></textarea>
            </div>
            <div class="fg">
              <label>
                <input type="checkbox" v-model="courseForm.isFree" /> 免费课程
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-o" @click="showCourseModal = false">取消</button>
            <button class="btn btn-p" @click="saveCourse" :disabled="saving">
              {{ saving ? '保存中...' : '保存' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ====== 题目表单弹窗 ====== -->
    <Teleport to="body">
      <div class="modal-mask" v-if="showQuestionModal" @click.self="showQuestionModal = false">
        <div class="modal-box">
          <div class="modal-header">
            <h3>新增题目</h3>
            <button class="modal-close" @click="showQuestionModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="form-row-2">
              <div class="fg">
                <label>课程ID *</label>
                <select v-model="questionForm.courseId">
                  <option value="" disabled>选择课程</option>
                  <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option>
                </select>
              </div>
              <div class="fg">
                <label>题型 *</label>
                <select v-model="questionForm.type">
                  <option value="SINGLE">单选题</option>
                  <option value="MULTIPLE">多选题</option>
                  <option value="JUDGE">判断题</option>
                </select>
              </div>
            </div>
            <div class="fg">
              <label>题目内容 *</label>
              <textarea v-model="questionForm.content" rows="2" placeholder="题目内容..."></textarea>
            </div>
            <div class="fg">
              <label>选项A</label>
              <input v-model="questionForm.optionA" placeholder="选项A" />
            </div>
            <div class="fg">
              <label>选项B</label>
              <input v-model="questionForm.optionB" placeholder="选项B" />
            </div>
            <div class="fg">
              <label>选项C</label>
              <input v-model="questionForm.optionC" placeholder="选项C" />
            </div>
            <div class="fg">
              <label>选项D</label>
              <input v-model="questionForm.optionD" placeholder="选项D" />
            </div>
            <div class="form-row-2">
              <div class="fg">
                <label>正确答案 *</label>
                <input v-model="questionForm.correctAnswer" placeholder="A / AB / true" />
              </div>
              <div class="fg">
                <label>解析</label>
                <input v-model="questionForm.explanation" placeholder="答案解析..." />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-o" @click="showQuestionModal = false">取消</button>
            <button class="btn btn-p" @click="saveQuestion" :disabled="saving">
              {{ saving ? '保存中...' : '保存' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores'

const router = useRouter()
const authStore = useAuthStore()

const activeMenu = ref('dashboard')
const userSearch = ref('')
const orderFilter = ref('')
const saving = ref(false)

const showCourseModal = ref(false)
const showQuestionModal = ref(false)

const stats = ref<any>({ totalUsers: 0, totalCourses: 0, totalOrders: 0, totalRevenue: 0, recentOrders: [] })
const users = ref<any[]>([])
const courses = ref<any[]>([])
const orders = ref<any[]>([])
const questions = ref<any[]>([])

const courseForm = reactive({
  id: '', title: '', description: '', direction: 'children' as string,
  price: 0, oldPrice: 0, chapterCount: 0, tag: '', isFree: false
})

const questionForm = reactive({
  courseId: '', type: 'SINGLE', content: '',
  optionA: '', optionB: '', optionC: '', optionD: '',
  correctAnswer: '', explanation: ''
})

const menuTitle = computed(() => {
  const m: Record<string, string> = { dashboard: '数据概览', users: '用户管理', courses: '课程管理', orders: '订单管理', questions: '题库管理' }
  return m[activeMenu.value] || '管理后台'
})

function formatDate(d: string) {
  return new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function statusClass(s: string) {
  if (s === 'PAID') return 'tag-success'
  if (s === 'PENDING') return 'tag-pending'
  if (s === 'CANCELLED') return 'tag-cancel'
  return 'tag-user'
}

function statusLabel(s: string) {
  const m: Record<string, string> = { PAID: '已支付', PENDING: '待支付', CANCELLED: '已取消', REFUNDED: '已退款' }
  return m[s] || s
}

async function apiGet(path: string) {
  const res = await fetch(`http://localhost:3001/api/${path}`, {
    headers: { Authorization: `Bearer ${authStore.token}` }
  })
  return res.json()
}

async function apiPost(path: string, body: any) {
  const res = await fetch(`http://localhost:3001/api/${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authStore.token}` },
    body: JSON.stringify(body)
  })
  return res.json()
}

async function apiPut(path: string, body: any) {
  const res = await fetch(`http://localhost:3001/api/${path}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authStore.token}` },
    body: JSON.stringify(body)
  })
  return res.json()
}

async function apiDelete(path: string) {
  const res = await fetch(`http://localhost:3001/api/${path}`, {
    method: 'DELETE', headers: { Authorization: `Bearer ${authStore.token}` }
  })
  return res.json()
}

async function loadDashboard() { try { stats.value = await apiGet('admin/dashboard') } catch {} }
async function loadUsers() { try { users.value = (await apiGet(`admin/users?limit=50${userSearch.value ? '&search=' + userSearch.value : ''}`)).users || [] } catch {} }
async function loadCourses() { try { courses.value = (await apiGet('admin/courses?limit=50')).courses || [] } catch {} }
async function loadOrders() { try { orders.value = (await apiGet(`admin/orders?limit=50${orderFilter.value ? '&status=' + orderFilter.value : ''}`)).orders || [] } catch {} }
async function loadQuestions() { try { questions.value = (await apiGet('admin/questions?limit=50')).questions || [] } catch {} }

// Course CRUD
function openCourseForm(c?: any) {
  if (c) {
    Object.assign(courseForm, { id: c.id, title: c.title, description: c.description || '', direction: c.direction, price: c.price, oldPrice: c.oldPrice || 0, chapterCount: c.chapterCount || 0, tag: c.tag || '', isFree: c.isFree || false })
  } else {
    Object.assign(courseForm, { id: '', title: '', description: '', direction: 'children', price: 0, oldPrice: 0, chapterCount: 0, tag: '', isFree: false })
  }
  showCourseModal.value = true
}

async function saveCourse() {
  if (!courseForm.title) { alert('请输入课程名称'); return }
  saving.value = true
  try {
    if (courseForm.id) {
      await apiPut(`admin/courses/${courseForm.id}`, courseForm)
    } else {
      await apiPost('admin/courses', courseForm)
    }
    showCourseModal.value = false
    loadCourses()
    loadDashboard()
  } catch (e: any) { alert(e.message || '保存失败') }
  finally { saving.value = false }
}

async function deleteCourse(id: string) {
  if (!confirm('确定删除此课程？')) return
  try { await apiDelete(`admin/courses/${id}`); loadCourses(); loadDashboard() } catch (e: any) { alert(e.message) }
}

// Question CRUD
function openQuestionForm() {
  Object.assign(questionForm, { courseId: '', type: 'SINGLE', content: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: '', explanation: '' })
  showQuestionModal.value = true
}

async function saveQuestion() {
  if (!questionForm.courseId || !questionForm.content || !questionForm.correctAnswer) { alert('请填写必填项'); return }
  saving.value = true
  try {
    await apiPost('admin/questions', questionForm)
    showQuestionModal.value = false
    loadQuestions()
  } catch (e: any) { alert(e.message || '保存失败') }
  finally { saving.value = false }
}

async function deleteQuestion(id: string) {
  if (!confirm('确定删除此题目？')) return
  try { await apiDelete(`admin/questions/${id}`); loadQuestions() } catch (e: any) { alert(e.message) }
}

watch(activeMenu, (m) => {
  if (m === 'dashboard') loadDashboard()
  if (m === 'users') loadUsers()
  if (m === 'courses') loadCourses()
  if (m === 'orders') loadOrders()
  if (m === 'questions') loadQuestions()
})

onMounted(() => {
  if (!authStore.isLoggedIn) { router.push('/'); return }
  loadDashboard()
})
</script>

<style scoped>
/* Layout */
.admin-layout { display: flex; min-height: 100vh; background: #F5F7FA; }
.admin-sidebar { width: 220px; background: linear-gradient(180deg, #0F1923, #1A2942); display: flex; flex-direction: column; flex-shrink: 0; }
.sidebar-header { padding: 24px 20px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid rgba(255,255,255,.1); }
.sidebar-logo { width: 36px; height: 36px; background: linear-gradient(135deg, #FF9800, #F57C00); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 16px; }
.sidebar-title { color: #fff; font-size: 16px; font-weight: 600; }
.sidebar-nav { flex: 1; padding: 12px 0; }
.nav-item { display: flex; align-items: center; gap: 10px; padding: 12px 20px; color: rgba(255,255,255,.6); font-size: 14px; cursor: pointer; transition: all .2s; text-decoration: none; }
.nav-item:hover { color: #fff; background: rgba(255,255,255,.05); }
.nav-item.active { color: #FF9800; background: rgba(255,152,0,.08); }
.nav-icon { font-size: 18px; }
.sidebar-footer { padding: 12px 0; border-top: 1px solid rgba(255,255,255,.1); }

.admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.admin-topbar { background: #fff; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.topbar-title { font-size: 18px; font-weight: 600; color: #1A202C; }
.topbar-right { display: flex; align-items: center; gap: 12px; }
.admin-name { font-size: 14px; color: #718096; }
.admin-content { padding: 24px; flex: 1; }

/* Buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 8px 16px; font-size: 13px; font-weight: 600; border-radius: 8px; cursor: pointer; transition: all .2s; border: none; }
.btn:disabled { opacity: .5; }
.btn-sm { padding: 6px 12px; font-size: 12px; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }
.btn-p:hover { box-shadow: 0 3px 12px rgba(30,58,95,.35); }
.btn-o { border: 1px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-o:hover { border-color: #1E3A5F; color: #1E3A5F; }
.btn-xs { padding: 4px 10px; font-size: 11px; border-radius: 6px; cursor: pointer; border: none; font-weight: 500; }
.btn-edit { background: #EBF4FF; color: #2B6CB0; }
.btn-edit:hover { background: #BEE3F8; }
.btn-del { background: #FFF5F5; color: #C53030; }
.btn-del:hover { background: #FED7D7; }

/* Stats */
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.stat-card { background: #fff; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 16px; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
.stat-icon { font-size: 32px; }
.stat-value { font-size: 28px; font-weight: 700; color: #1A202C; }
.stat-label { font-size: 13px; color: #718096; margin-top: 2px; }

/* Cards & Tables */
.section-card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
.section-title { font-size: 16px; font-weight: 600; color: #1A202C; margin: 0; }
.search-input { padding: 8px 14px; border: 1.5px solid #E2E8F0; border-radius: 8px; font-size: 13px; outline: none; width: 200px; box-sizing: border-box; }
.search-input:focus { border-color: #1E3A5F; }
.filter-tabs { display: flex; gap: 6px; }
.filter-btn { padding: 5px 12px; font-size: 12px; border-radius: 6px; border: 1px solid #E2E8F0; background: #fff; color: #718096; cursor: pointer; transition: all .2s; }
.filter-btn.active { background: #1E3A5F; color: #fff; border-color: #1E3A5F; }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 12px; font-size: 12px; font-weight: 600; color: #718096; background: #F7F9FC; border-bottom: 1px solid #E2E8F0; white-space: nowrap; }
.data-table td { padding: 12px; font-size: 13px; color: #2D3748; border-bottom: 1px solid #F0F2F5; vertical-align: middle; }
.data-table tr:hover td { background: #FAFBFC; }
.mono { font-family: monospace; font-size: 12px; }
.td-name { max-width: 200px; font-weight: 500; }
.td-content { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.td-actions { white-space: nowrap; }
.old-price { color: #A0AEC0; text-decoration: line-through; }
.correct { color: #38A169; font-weight: 600; }

/* Tags */
.tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; white-space: nowrap; }
.tag-success { background: #C6F6D5; color: #22543D; }
.tag-pending { background: #FEFCBF; color: #744210; }
.tag-cancel { background: #EDF2F7; color: #A0AEC0; }
.tag-user { background: #EDF2F7; color: #4A5568; }
.tag-type { background: #EBF4FF; color: #2B6CB0; }

.empty-state { text-align: center; padding: 40px; color: #A0AEC0; font-size: 14px; }

/* Modal */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,.45); backdrop-filter: blur(4px); z-index: 2000; display: flex; align-items: center; justify-content: center; }
.modal-box { background: #fff; border-radius: 16px; width: 90%; max-width: 580px; max-height: 85vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #E2E8F0; }
.modal-header h3 { font-size: 17px; font-weight: 600; color: #1A202C; margin: 0; }
.modal-close { width: 32px; height: 32px; border-radius: 50%; border: none; background: #EDF2F7; color: #718096; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.modal-close:hover { background: #E2E8F0; }
.modal-body { padding: 20px 24px; }
.modal-footer { padding: 16px 24px; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px; }

/* Form */
.fg { margin-bottom: 14px; }
.fg label { display: block; font-size: 13px; font-weight: 500; color: #2D3748; margin-bottom: 6px; }
.fg input, .fg textarea, .fg select {
  width: 100%; padding: 10px 12px; border: 1.5px solid #E2E8F0; border-radius: 8px;
  font-size: 13px; outline: none; background: #F7F9FC; transition: all .2s; box-sizing: border-box;
}
.fg input:focus, .fg textarea:focus, .fg select:focus { border-color: #1E3A5F; background: #fff; }
.fg textarea { resize: vertical; font-family: inherit; }
.form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
</style>
