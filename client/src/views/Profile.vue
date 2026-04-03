<template>
  <div class="page-wrap">
    <div class="profile">
      <div class="prof-card">
        <div class="prof-hd">
          <div class="prof-av">{{ userInitial }}</div>
          <div class="prof-info">
            <h3>{{ auth.user?.nickname || auth.user?.email || '游客' }}</h3>
            <p>{{ auth.user?.email || '' }}</p>
          </div>
          <button class="btn btn-o btn-sm prof-edit">编辑资料</button>
        </div>
        <div class="prof-stats">
          <div class="prof-stat"><div class="v">{{ stats.courses }}</div><div class="l">在学课程</div></div>
          <div class="prof-stat"><div class="v">{{ stats.completed }}</div><div class="l">已完成</div></div>
          <div class="prof-stat"><div class="v">{{ stats.days }}</div><div class="l">学习天数</div></div>
          <div class="prof-stat"><div class="v">{{ stats.hours }}</div><div class="l">学习时长(h)</div></div>
        </div>
      </div>

      <div class="prof-menu">
        <div class="prof-item" @click="router.push('/my-courses')">
          <div class="left">
            <div class="ic" style="background:rgba(30,58,95,.08)">📚</div>
            <div class="t"><h4>我的课程</h4><p>查看已购课程和学习进度</p></div>
          </div>
          <span class="arr">›</span>
        </div>
        <div class="prof-item" @click="router.push('/orders')">
          <div class="left">
            <div class="ic" style="background:rgba(232,119,34,.08)">📋</div>
            <div class="t"><h4>我的订单</h4><p>查看购买记录和发票</p></div>
          </div>
          <span class="arr">›</span>
        </div>
        <div class="prof-item">
          <div class="left">
            <div class="ic" style="background:rgba(99,102,241,.08)">📝</div>
            <div class="t"><h4>学习笔记</h4><p>查看和整理学习笔记</p></div>
          </div>
          <span class="arr">›</span>
        </div>
        <div class="prof-item">
          <div class="left">
            <div class="ic" style="background:rgba(34,160,107,.08)">⚙️</div>
            <div class="t"><h4>设置</h4><p>账号安全、通知偏好</p></div>
          </div>
          <span class="arr">›</span>
        </div>
        <div class="prof-item">
          <div class="left">
            <div class="ic" style="background:rgba(245,166,35,.08)">💬</div>
            <div class="t"><h4>客服帮助</h4><p>常见问题和在线客服</p></div>
          </div>
          <span class="arr">›</span>
        </div>
        <div class="prof-item logout" @click="handleLogout">
          <div class="left">
            <div class="ic" style="background:rgba(222,53,11,.06)">🚪</div>
            <div class="t" style="color:#DE350B"><h4>退出登录</h4><p>退出当前账号</p></div>
          </div>
          <span class="arr">›</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const userInitial = computed(() => (auth.user?.nickname || auth.user?.email || '游')[0].toUpperCase())

const stats = computed(() => ({
  courses: 2,
  completed: 1,
  days: 47,
  hours: 32,
}))

function handleLogout() {
  auth.logout()
  router.push('/')
}
</script>

<style scoped>
.page-wrap { padding-top: 68px; min-height: 100vh; background: #F7F9FC; }
.profile { padding: 40px 24px; max-width: 1000px; margin: 0 auto; }
.prof-card { background: #fff; border-radius: 24px; padding: 32px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.prof-hd { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
.prof-av { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #1E3A5F, #2D5A8A); display: flex; align-items: center; justify-content: center; font-size: 28px; color: #fff; font-weight: 700; flex-shrink: 0; }
.prof-info h3 { font-size: 20px; font-weight: 600; color: #1A202C; }
.prof-info p { font-size: 14px; color: #718096; }
.prof-edit { margin-left: auto; }
.prof-stats { display: flex; gap: 32px; padding: 20px 0; border-top: 1px solid #EDF2F7; }
.prof-stat { text-align: center; }
.prof-stat .v { font-size: 24px; font-weight: 700; color: #171923; }
.prof-stat .l { font-size: 12px; color: #718096; margin-top: 2px; }
.prof-menu { display: flex; flex-direction: column; gap: 8px; }
.prof-item { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: #fff; border-radius: 10px; transition: all .3s; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
.prof-item:hover { background: #F7F9FC; }
.prof-item.logout:hover { background: rgba(222,53,11,.04); }
.prof-item .left { display: flex; align-items: center; gap: 14px; }
.ic { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.t h4 { font-size: 15px; font-weight: 500; color: #1A202C; }
.t p { font-size: 12px; color: #718096; }
.arr { color: #A0AEC0; font-size: 20px; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
