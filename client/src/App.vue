<template>
  <div id="app">
    <NavBar />
    <AuthModal ref="authModal" />
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import AuthModal from '@/components/AuthModal.vue'

const authModal = ref()

onMounted(() => {
  window.addEventListener('open-auth-modal', (e) => {
    authModal.value?.open(e)
  })
})
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  background-color: #F7F9FC;
  color: #1A202C;
  line-height: 1.6;
}
#app { min-height: 100vh; }
a { text-decoration: none; color: inherit; }
button { cursor: pointer; border: none; background: none; font: inherit; }
input, textarea, select { font: inherit; outline: none; }
</style>
