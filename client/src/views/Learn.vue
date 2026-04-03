<template>
  <div class="page-wrap">
    <div class="vid-page">
      <div class="vid-main">
        <div class="vid-top-bar">
          <div class="vid-back" @click="router.push('/my-courses')">← 返回我的课程</div>
          <div class="vid-subtitle">{{ currentLesson?.title || '加载中...' }}</div>
        </div>
        <div class="vid-player">
          <div class="overlay">
            <div class="play-btn">▶</div>
          </div>
        </div>
        <div class="vid-actions">
          <button class="btn btn-o btn-sm">📝 笔记</button>
          <button class="btn btn-o btn-sm">💬 提问</button>
          <button class="btn btn-o btn-sm">📎 资料下载</button>
          <button class="btn btn-p btn-sm" style="margin-left:auto" @click="markComplete" :disabled="completed">
            {{ completed ? '✓ 已完成' : '标记完成' }}
          </button>
        </div>
        <div class="note-area">
          <h3>📝 学习笔记</h3>
          <textarea v-model="noteContent" placeholder="在这里记录你的学习笔记..."></textarea>
          <div class="note-footer">
            <button class="btn btn-p btn-sm" @click="saveNote">保存笔记</button>
          </div>
        </div>
      </div>
      <div class="chap-sidebar">
        <div class="chap-sb-hd">课程目录</div>
        <div class="sb-chap" v-for="(ch, ci) in chapters" :key="ci">
          <div class="sb-chap-hd">{{ ch.title }}</div>
          <div class="sb-lesson"
            v-for="(ls, li) in ch.lessons" :key="li"
            :class="{active: isCurrent(ls), done: isDone(ls)}"
            @click="switchLesson(ls)">
            <span><span class="dot"></span>{{ ls.title }}</span>
            <span class="tm">{{ formatDur(ls.duration) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProgressStore } from '@/stores/course'

const route = useRoute()
const router = useRouter()
const progressStore = useProgressStore()

const chapters = ref([
  { title: '第一章 TESOL教学法入门', lessons: [
    { id: 'l1', title: '1.1 什么是TESOL', duration: 750 },
    { id: 'l2', title: '1.2 第二语言习得理论', duration: 920 },
    { id: 'l3', title: '1.3 TTT教学法基础', duration: 1125 },
    { id: 'l4', title: '1.4 教学实践概述', duration: 370 },
  ]},
  { title: '第二章 少儿英语教学法', lessons: [
    { id: 'l5', title: '2.1 少儿心理与行为管理', duration: 860 },
    { id: 'l6', title: '2.2 游戏化教学设计', duration: 770 },
    { id: 'l7', title: '2.3 全身反应法TPR', duration: 690 },
  ]},
])

const allLessons = computed(() => chapters.value.flatMap(ch => ch.lessons))
const currentLessonId = ref(route.params.lessonId as string || 'l1')
const currentLesson = computed(() => allLessons.value.find(l => l.id === currentLessonId.value))
const completedLessons = ref<string[]>(['l1'])
const noteContent = ref('')

function isCurrent(ls: any) { return ls.id === currentLessonId.value }
function isDone(ls: any) { return completedLessons.value.includes(ls.id) }
const completed = computed(() => completedLessons.value.includes(currentLessonId.value))

function formatDur(s?: number) {
  if (!s) return '--:--'
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

function switchLesson(ls: any) { currentLessonId.value = ls.id }

async function markComplete() {
  if (!currentLesson.value) return
  if (!completedLessons.value.includes(currentLessonId.value)) {
    completedLessons.value.push(currentLessonId.value)
  }
  try {
    await progressStore.updateLessonProgress(currentLessonId.value, 0, 'COMPLETED')
  } catch {}
}

function saveNote() { alert('笔记已保存') }
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.vid-page { display: grid; grid-template-columns: 1fr 300px; gap: 24px; max-width: 1400px; margin: 0 auto; padding: 24px; }
.vid-main { min-width: 0; }
.vid-top-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vid-back { color: #1E3A5F; font-size: 14px; font-weight: 500; cursor: pointer; }
.vid-subtitle { font-size: 14px; color: #A0AEC0; }
.vid-player { background: #000; border-radius: 16px; aspect-ratio: 16/9; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 60px; position: relative; overflow: hidden; }
.overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.3); cursor: pointer; }
.play-btn { width: 72px; height: 72px; background: rgba(255,255,255,.95); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #1E3A5F; box-shadow: 0 4px 20px rgba(0,0,0,.2); }
.vid-actions { display: flex; gap: 10px; margin-top: 12px; }
.note-area { background: #fff; border-radius: 10px; padding: 24px; margin-top: 16px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.note-area h3 { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 12px; }
.note-area textarea { width: 100%; height: 100px; padding: 12px; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 14px; resize: vertical; transition: all .3s; background: #F7F9FC; box-sizing: border-box; font-family: inherit; }
.note-area textarea:focus { border-color: #1E3A5F; background: #fff; outline: none; }
.note-footer { text-align: right; margin-top: 8px; }
.chap-sidebar { background: #fff; border-radius: 16px; max-height: calc(100vh - 120px); overflow-y: auto; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
.chap-sb-hd { padding: 16px 20px; font-size: 15px; font-weight: 600; color: #1A202C; border-bottom: 1px solid #EDF2F7; position: sticky; top: 0; background: #fff; }
.sb-chap { border-bottom: 1px solid #EDF2F7; }
.sb-chap:last-child { border: none; }
.sb-chap-hd { padding: 12px 20px; font-size: 13px; font-weight: 600; color: #718096; background: #F7F9FC; }
.sb-lesson { padding: 10px 20px 10px 32px; font-size: 13px; color: #718096; display: flex; align-items: center; justify-content: space-between; cursor: pointer; transition: all .3s; }
.sb-lesson:hover { background: #F7F9FC; }
.sb-lesson.active { color: #1E3A5F; background: rgba(30,58,95,.05); font-weight: 500; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: #CBD5E0; flex-shrink: 0; display: inline-block; margin-right: 8px; }
.sb-lesson.active .dot { background: #1E3A5F; }
.sb-lesson.done .dot { background: #22A06B; }
.tm { font-size: 11px; color: #A0AEC0; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn:disabled { opacity: .7; cursor: default; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
