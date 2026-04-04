<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <div class="navbar-c">
      <RouterLink to="/" class="logo">
        <div class="logo-i">T</div>
        <span>TESOL Academy</span>
      </RouterLink>

      <div class="nav-links">
        <RouterLink to="/" class="nav-link" :class="{ active: route.path === '/' }">首页</RouterLink>
        <RouterLink to="/courses" class="nav-link" :class="{ active: route.path.startsWith('/courses') || route.path.startsWith('/course') }">课程中心</RouterLink>
        <RouterLink v-if="auth.isLoggedIn" to="/my-courses" class="nav-link" :class="{ active: route.path === '/my-courses' }">学习中心</RouterLink>
      </div>

      <div class="nav-actions">
        <template v-if="!auth.isLoggedIn">
          <button class="btn btn-o" @click="showModal('login')">登录</button>
          <button class="btn btn-p" @click="showModal('register')">注册</button>
        </template>
        <template v-else>
          <RouterLink to="/admin" class="nav-link admin-link" title="管理后台">⚙️</RouterLink>
          <RouterLink to="/profile" class="btn btn-g">{{ auth.user?.nickname || auth.user?.email }}</RouterLink>
          <button class="btn btn-o btn-sm" @click="logout">退出</button>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useAuthStore, useCourseStore } from '@/stores/index'

const route = useRoute()
const auth = useAuthStore()
const courseStore = useCourseStore()

const isScrolled = ref(false)

function onScroll() { isScrolled.value = window.scrollY > 10 }
onMounted(() => window.addEventListener('scroll', onScroll))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

function showModal(type: string) {
  courseStore.currentCourse // trigger import
  window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: type }))
}

function logout() {
  auth.logout()
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 1000;
  background: rgba(255,255,255,.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid #EDF2F7;
  transition: all .3s;
}
.navbar.scrolled { box-shadow: 0 4px 12px rgba(0,0,0,.08); }

.navbar-c {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
  color: #1E3A5F;
  text-decoration: none;
}
.logo-i {
  width: 38px; height: 38px;
  background: linear-gradient(135deg, #1E3A5F, #2D5A8A);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 700; font-size: 16px;
  box-shadow: 0 3px 10px rgba(30,58,95,.3);
}

.nav-links { display: flex; gap: 4px; }
.nav-link {
  padding: 9px 16px;
  color: #718096; font-size: 14px; font-weight: 500;
  border-radius: 10px; text-decoration: none;
  transition: all .3s;
}
.nav-link:hover { color: #1E3A5F; background: rgba(30,58,95,.06); }
.nav-link.active { color: #1E3A5F; background: rgba(30,58,95,.07); font-weight: 600; }
.admin-link { font-size: 18px; padding: 9px 10px; }

.nav-actions { display: flex; gap: 10px; align-items: center; }

.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 22px; font-size: 14px; font-weight: 600;
  border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer;
  text-decoration: none; border: none;
}
.btn-p {
  background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff;
  box-shadow: 0 3px 12px rgba(30,58,95,.35);
}
.btn-p:hover { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(30,58,95,.45); }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-o:hover { border-color: #1E3A5F; color: #1E3A5F; }
.btn-g { color: #718096; padding: 8px 14px; background: none; font-weight: 500; }
.btn-g:hover { color: #1E3A5F; background: #F7F9FC; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
