<template>
  <div class="page-wrap">
    <div class="vid-page">
      <!-- 视频区域 -->
      <div class="vid-main">
        <div class="vid-top-bar">
          <div class="vid-back" @click="router.push('/my-courses')">← 返回我的课程</div>
          <div class="vid-subtitle">{{ currentLesson?.title || '加载中...' }}</div>
        </div>

        <!-- 视频播放器 -->
        <div class="vid-player">
          <div class="overlay" v-if="!playing" @click="playing = true">
            <div class="play-btn">▶</div>
          </div>
          <div class="vid-playing" v-else>
            <div class="vid-controls">
              <button class="ctrl-btn" @click="playing = false">⏸</button>
              <div class="progress-wrap">
                <div class="progress-track" @click="seek($event)">
                  <div class="progress-fill-vid" :style="{width: playProgress + '%'}"></div>
                </div>
                <span class="time-text">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
              </div>
              <div class="speed-sel" @click="cycleSpeed">{{ speed }}x</div>
              <button class="ctrl-btn" @click="fullscreen">⛶</button>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="vid-actions">
          <button class="btn btn-o btn-sm" :class="{active: activeTab==='note'}" @click="activeTab='note'">📝 笔记</button>
          <button class="btn btn-o btn-sm" :class="{active: activeTab==='qa'}" @click="activeTab='qa'">💬 提问</button>
          <button class="btn btn-o btn-sm">📎 资料下载</button>
          <button class="btn btn-p btn-sm" style="margin-left:auto" @click="markComplete" :disabled="isCompleted">
            {{ isCompleted ? '✓ 已完成' : '标记完成' }}
          </button>
        </div>

        <!-- 笔记面板 -->
        <div class="panel-area" v-if="activeTab==='note'">
          <div class="note-input-area">
            <textarea v-model="noteContent" class="note-textarea" placeholder="记录学习心得..." @input="autoResize"></textarea>
            <div class="note-actions">
              <span class="note-hint">字数：{{ noteContent.length }}</span>
              <button class="btn btn-p btn-sm" @click="saveNote" :disabled="!noteContent.trim()">
                {{ saving ? '保存中...' : '保存笔记' }}
              </button>
            </div>
          </div>

          <!-- 笔记列表 -->
          <div class="note-list" v-if="noteStore.notes.length">
            <div class="note-item" v-for="n in noteStore.notes" :key="n.id">
              <div class="note-meta">
                <span class="note-time">{{ formatDate(n.createdAt) }}</span>
                <span class="note-lesson">{{ n.lessonId || n.courseId }}</span>
                <div class="note-ops">
                  <button class="op-btn" @click="editNote(n)">✏️</button>
                  <button class="op-btn" @click="removeNote(n.id)">🗑️</button>
                </div>
              </div>
              <p class="note-content-text">{{ n.content }}</p>
            </div>
          </div>
          <div class="note-empty" v-else>
            <p>还没有笔记，赶快记录学习心得吧 ✨</p>
          </div>
        </div>

        <!-- 提问面板 -->
        <div class="panel-area" v-if="activeTab==='qa'">
          <div class="qa-placeholder">
            <p>💬 课程讨论区</p>
            <p class="qa-hint">在这里提问，讲师或同学会回复你</p>
            <div class="qa-form">
              <textarea class="qa-input" placeholder="请输入你的问题..."></textarea>
              <button class="btn btn-p btn-sm">提交问题</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 课程目录 -->
      <div class="chap-sidebar">
        <div class="chap-sb-hd">
          <span>{{ currentCourse?.title }}</span>
          <span class="sb-progress">{{ completedCount }}/{{ totalCount }} 已完成</span>
        </div>
        <div class="sb-chap" v-for="(ch, ci) in chapters" :key="ci">
          <div class="sb-chap-hd">
            <span>{{ ch.title }}</span>
            <span class="ch-done">{{ getChapterDone(ch) }}/{{ ch.lessons.length }}</span>
          </div>
          <div class="sb-lesson"
            v-for="(ls, li) in ch.lessons" :key="li"
            :class="{active: ls.id === currentLessonId, done: isDone(ls.id)}"
            @click="switchLesson(ls)">
            <span>
              <span class="dot"></span>
              {{ ls.title }}
            </span>
            <span class="tm">{{ formatDur(ls.duration) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProgressStore, useNoteStore } from '@/stores/index'
import { useAuthStore } from '@/stores/index'

const route = useRoute()
const router = useRouter()
const progressStore = useProgressStore()
const noteStore = useNoteStore()
const authStore = useAuthStore()

// 播放状态
const playing = ref(false)
const currentTime = ref(0)
const duration = ref(750)
const speed = ref(1.0)
const speeds = [0.75, 1.0, 1.25, 1.5, 2.0]
const playProgress = computed(() => duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0)

function cycleSpeed() {
  const idx = speeds.indexOf(speed.value)
  speed.value = speeds[(idx + 1) % speeds.length]
}
function seek(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const ratio = (e.clientX - rect.left) / rect.width
  currentTime.value = Math.floor(ratio * duration.value)
}
function fullscreen() { /* 暂不实现 */ }
function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

// 课程数据
const currentCourse = ref<any>(null)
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

const completedLessons = ref<string[]>([])
const isCompleted = computed(() => completedLessons.value.includes(currentLessonId.value))

const completedCount = computed(() => completedLessons.value.length)
const totalCount = computed(() => allLessons.value.length)

function isDone(id: string) { return completedLessons.value.includes(id) }
function getChapterDone(ch: any) {
  return ch.lessons.filter((l: any) => completedLessons.value.includes(l.id)).length
}

function switchLesson(ls: any) {
  currentLessonId.value = ls.id
  currentTime.value = 0
  playing.value = false
  noteStore.fetchNotes().catch(() => {})
}

async function markComplete() {
  if (!currentLesson.value || isCompleted.value) return
  completedLessons.value.push(currentLessonId.value)
  try {
    await progressStore.updateLessonProgress(currentLessonId.value, duration.value, 'COMPLETED')
  } catch {}
}

// 笔记
const activeTab = ref('note')
const noteContent = ref('')
const saving = ref(false)

function autoResize(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}

async function saveNote() {
  if (!noteContent.value.trim()) return
  saving.value = true
  try {
    await noteStore.createNote({
      courseId: currentCourse.value?.id,
      lessonId: currentLessonId.value,
      content: noteContent.value.trim()
    })
    noteContent.value = ''
  } catch (e: any) {
    if (e.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    }
  } finally {
    saving.value = false
  }
}

function editNote(n: any) { noteContent.value = n.content }
function removeNote(id: string) { noteStore.deleteNote(id) }
function formatDate(d?: string) {
  if (!d) return ''
  return new Date(d).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function formatDur(s?: number) {
  if (!s) return '--:--'
  return formatTime(s)
}

// 播放模拟
let playInterval: ReturnType<typeof setInterval>
onMounted(async () => {
  if (authStore.isLoggedIn) {
    noteStore.fetchNotes().catch(() => {})
  }
  playInterval = setInterval(() => {
    if (playing.value && currentTime.value < duration.value) {
      currentTime.value = Math.min(currentTime.value + 1, duration.value)
    }
  }, 1000)
})
onUnmounted(() => clearInterval(playInterval))
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.vid-page { display: grid; grid-template-columns: 1fr 300px; gap: 24px; max-width: 1400px; margin: 0 auto; padding: 24px; }
.vid-main { min-width: 0; }
.vid-top-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vid-back { color: #1E3A5F; font-size: 14px; font-weight: 500; cursor: pointer; }
.vid-subtitle { font-size: 14px; color: #A0AEC0; }

/* 播放器 */
.vid-player { background: #000; border-radius: 16px; aspect-ratio: 16/9; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; margin-bottom: 12px; }
.overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; cursor: pointer; background: rgba(0,0,0,.2); transition: background .3s; }
.overlay:hover { background: rgba(0,0,0,.15); }
.play-btn { width: 72px; height: 72px; background: rgba(255,255,255,.95); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #1E3A5F; box-shadow: 0 4px 20px rgba(0,0,0,.2); }
.vid-playing { width: 100%; height: 100%; background: #111; display: flex; flex-direction: column; justify-content: flex-end; padding: 16px; }
.vid-controls { display: flex; align-items: center; gap: 12px; }
.ctrl-btn { background: none; border: none; font-size: 20px; cursor: pointer; color: #fff; padding: 4px; }
.progress-wrap { flex: 1; display: flex; align-items: center; gap: 8px; }
.progress-track { flex: 1; height: 4px; background: rgba(255,255,255,.2); border-radius: 4px; cursor: pointer; position: relative; }
.progress-fill-vid { height: 100%; background: #E87722; border-radius: 4px; transition: width .5s linear; }
.time-text { font-size: 12px; color: rgba(255,255,255,.7); white-space: nowrap; }
.speed-sel { font-size: 13px; color: rgba(255,255,255,.7); cursor: pointer; padding: 4px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,.2); }

/* 操作按钮 */
.vid-actions { display: flex; gap: 8px; margin-bottom: 12px; }
.vid-actions .btn.active { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; border-color: #1E3A5F; }

/* 面板区域 */
.panel-area { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.note-input-area { margin-bottom: 20px; }
.note-textarea { width: 100%; min-height: 80px; max-height: 200px; padding: 14px; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 14px; resize: none; font-family: inherit; transition: all .3s; background: #F7F9FC; line-height: 1.6; box-sizing: border-box; }
.note-textarea:focus { border-color: #1E3A5F; background: #fff; outline: none; box-shadow: 0 0 0 3px rgba(30,58,95,.06); }
.note-actions { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
.note-hint { font-size: 12px; color: #A0AEC0; }
.note-list { display: flex; flex-direction: column; gap: 12px; }
.note-item { padding: 14px; background: #F7F9FC; border-radius: 10px; }
.note-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.note-time { font-size: 12px; color: #A0AEC0; }
.note-lesson { font-size: 12px; color: #1E3A5F; background: rgba(30,58,95,.08); padding: 2px 8px; border-radius: 4px; }
.note-ops { margin-left: auto; display: flex; gap: 4px; }
.op-btn { background: none; border: none; cursor: pointer; font-size: 13px; opacity: .5; transition: opacity .2s; }
.op-btn:hover { opacity: 1; }
.note-content-text { font-size: 14px; color: #2D3748; line-height: 1.7; white-space: pre-wrap; }
.note-empty { text-align: center; padding: 24px; color: #A0AEC0; font-size: 14px; }

/* Q&A */
.qa-placeholder { text-align: center; }
.qa-placeholder > p:first-child { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 4px; }
.qa-hint { font-size: 13px; color: #A0AEC0; margin-bottom: 16px; }
.qa-form { display: flex; flex-direction: column; gap: 8px; }
.qa-input { width: 100%; min-height: 80px; padding: 12px; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 14px; resize: none; font-family: inherit; }
.qa-input:focus { border-color: #1E3A5F; outline: none; }

/* 课程目录 */
.chap-sidebar { background: #fff; border-radius: 16px; max-height: calc(100vh - 120px); overflow-y: auto; box-shadow: 0 2px 8px rgba(0,0,0,.06); position: sticky; top: 88px; }
.chap-sb-hd { padding: 16px 20px; font-size: 14px; font-weight: 600; color: #1A202C; border-bottom: 1px solid #EDF2F7; position: sticky; top: 0; background: #fff; display: flex; align-items: center; justify-content: space-between; }
.sb-progress { font-size: 12px; color: #22A06B; font-weight: 500; background: rgba(34,160,107,.08); padding: 2px 8px; border-radius: 4px; }
.sb-chap { border-bottom: 1px solid #EDF2F7; }
.sb-chap:last-child { border: none; }
.sb-chap-hd { padding: 12px 20px; font-size: 13px; font-weight: 600; color: #718096; background: #F7F9FC; display: flex; align-items: center; justify-content: space-between; }
.ch-done { font-size: 11px; color: #22A06B; }
.sb-lesson { padding: 10px 20px 10px 32px; font-size: 13px; color: #718096; display: flex; align-items: center; justify-content: space-between; cursor: pointer; transition: all .2s; }
.sb-lesson:hover { background: #F7F9FC; }
.sb-lesson.active { color: #1E3A5F; background: rgba(30,58,95,.05); font-weight: 500; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: #CBD5E0; flex-shrink: 0; display: inline-block; margin-right: 8px; }
.sb-lesson.active .dot { background: #1E3A5F; }
.sb-lesson.done .dot { background: #22A06B; }
.tm { font-size: 11px; color: #A0AEC0; }

/* 按钮 */
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
