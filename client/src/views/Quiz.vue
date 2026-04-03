<template>
  <div class="page-wrap">
    <div class="quiz-page">
      <!-- Header -->
      <div class="quiz-header">
        <div class="quiz-back" @click="router.push('/my-courses')">← 退出测验</div>
        <div class="quiz-timer" v-if="mode === 'exam'">
          ⏱️ {{ formatTime(timeLeft) }}
        </div>
        <div class="quiz-title">{{ mode === 'exam' ? '模拟考试' : '章节练习' }}</div>
      </div>

      <!-- Quiz Content -->
      <div class="quiz-content" v-if="questions.length">
        <!-- Progress -->
        <div class="quiz-progress">
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
          </div>
          <span class="progress-text">{{ answeredCount }}/{{ questions.length }}</span>
        </div>

        <!-- Question Card -->
        <div class="question-card">
          <div class="q-header">
            <span class="q-number">第 {{ currentIndex + 1 }} 题</span>
            <span class="q-type">{{ typeText }}</span>
            <span class="q-score">{{ question.score }}分</span>
          </div>

          <div class="q-body">{{ question.content }}</div>

          <!-- Options -->
          <div class="q-options" v-if="question.type === 'CHOICE' || question.type === 'TRUE_FALSE'">
            <div 
              class="option" 
              v-for="opt in options" 
              :key="opt.key"
              :class="{ selected: answers[question.id] === opt.key }"
              @click="selectAnswer(opt.key)"
            >
              <span class="opt-marker">{{ opt.key }}</span>
              <span class="opt-text">{{ opt.text }}</span>
            </div>
          </div>

          <!-- Essay Input -->
          <div class="q-essay" v-if="question.type === 'ESSAY'">
            <textarea 
              v-model="essayAnswers[question.id]" 
              class="essay-input" 
              placeholder="请输入你的答案..."
              @input="autoResize"
            ></textarea>
          </div>
        </div>

        <!-- Navigation -->
        <div class="quiz-nav">
          <button class="btn btn-o" @click="prevQuestion" :disabled="currentIndex === 0">
            上一题
          </button>
          
          <div class="question-dots">
            <span 
              class="dot" 
              v-for="(q, idx) in questions" 
              :key="q.id"
              :class="{ active: idx === currentIndex, answered: answers[q.id] || essayAnswers[q.id] }"
              @click="goToQuestion(idx)"
            ></span>
          </div>

          <button class="btn btn-p" v-if="currentIndex < questions.length - 1" @click="nextQuestion">
            下一题
          </button>
          <button class="btn btn-p" v-else @click="submitQuiz">
            提交测验
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div class="quiz-loading" v-else>
        <div class="spinner"></div>
        <p>正在加载题目...</p>
      </div>

      <!-- Result Modal -->
      <div class="result-modal" v-if="showResult">
        <div class="modal-content">
          <div class="result-icon">{{ score >= 60 ? '🎉' : '📚' }}</div>
          <h2>{{ score >= 60 ? '测验通过!' : '再接再厉' }}</h2>
          
          <div class="result-stats">
            <div class="stat-item">
              <span class="stat-value">{{ score }}</span>
              <span class="stat-label">得分</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ correctCount }}</span>
              <span class="stat-label">正确题数</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ questions.length }}</span>
              <span class="stat-label">总题数</span>
            </div>
          </div>

          <div class="result-actions">
            <button class="btn btn-o" @click="retryQuiz">重新测验</button>
            <button class="btn btn-p" @click="goBack">返回课程</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/index'
import { useAuthStore } from '@/stores/index'

const route = useRoute()
const router = useRouter()
const questionStore = useQuestionStore()
const authStore = useAuthStore()

const courseId = route.params.courseId as string
const mode = route.query.mode as string || 'practice'

// State
const questions = ref<any[]>([])
const currentIndex = ref(0)
const answers = ref<Record<string, string>>({})
const essayAnswers = ref<Record<string, string>>({})
const showResult = ref(false)
const score = ref(0)
const correctCount = ref(0)
const timeLeft = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

// Load questions
async function loadQuestions() {
  try {
    if (mode === 'exam') {
      // Exam mode: random questions
      await questionStore.getRandomQuestions(courseId, 10)
    } else {
      // Practice mode: all questions
      await questionStore.fetchQuestions(courseId)
    }
    questions.value = questionStore.questions
    
    if (mode === 'exam' && questions.value.length) {
      timeLeft.value = 30 * 60 // 30 minutes
      startTimer()
    }
  } catch (e: any) {
    if (e.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    }
  }
}

// Computed
const question = computed(() => questions.value[currentIndex.value] || {})
const options = computed(() => {
  if (!question.value.options) return []
  try {
    return JSON.parse(question.value.options).map((text: string, idx: number) => ({
      key: String.fromCharCode(65 + idx),
      text
    }))
  } catch { return [] }
})
const typeText = computed(() => {
  const map: Record<string, string> = { CHOICE: '单选题', TRUE_FALSE: '判断题', ESSAY: '简答题' }
  return map[question.value.type] || '练习'
})
const progressPercent = computed(() => ((currentIndex.value + 1) / questions.value.length) * 100)
const answeredCount = computed(() => Object.keys(answers.value).length + Object.keys(essayAnswers.value).length)

// Actions
function selectAnswer(key: string) {
  answers.value[question.value.id] = key
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
  }
}

function prevQuestion() {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

function goToQuestion(idx: number) {
  currentIndex.value = idx
}

function autoResize(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function startTimer() {
  timer = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--
    } else {
      submitQuiz()
    }
  }, 1000)
}

async function submitQuiz() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }

  // Calculate score
  let correct = 0
  for (const q of questions.value) {
    const userAnswer = q.type === 'ESSAY' ? essayAnswers[q.id] : answers[q.id]
    if (userAnswer?.toUpperCase() === q.answer.toUpperCase()) {
      correct++
    }
  }
  
  correctCount.value = correct
  score.value = Math.round((correct / questions.value.length) * 100)
  showResult.value = true
}

function retryQuiz() {
  answers.value = {}
  essayAnswers.value = {}
  currentIndex.value = 0
  showResult.value = false
  score.value = 0
  correctCount.value = 0
  
  if (mode === 'exam') {
    loadQuestions()
  }
}

function goBack() {
  router.push('/my-courses')
}

onMounted(() => {
  if (authStore.isLoggedIn) {
    loadQuestions()
  } else {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.quiz-page { max-width: 800px; margin: 0 auto; padding: 20px; }

.quiz-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.quiz-back { color: #1E3A5F; font-size: 14px; cursor: pointer; }
.quiz-timer { font-size: 16px; font-weight: 600; color: #E87722; }
.quiz-title { font-size: 18px; font-weight: 600; }

.quiz-progress { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
.progress-track { flex: 1; height: 6px; background: #E2E8F0; border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #1E3A5F, #E87722); transition: width .3s; }
.progress-text { font-size: 14px; color: #718096; }

.question-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
.q-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.q-number { font-size: 14px; font-weight: 600; color: #1E3A5F; }
.q-type { font-size: 12px; color: #718096; background: #F7F9FC; padding: 4px 10px; border-radius: 12px; }
.q-score { font-size: 12px; color: #E87722; margin-left: auto; }
.q-body { font-size: 16px; color: #1A202C; line-height: 1.7; margin-bottom: 20px; }

.q-options { display: flex; flex-direction: column; gap: 10px; }
.option { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 2px solid #E2E8F0; border-radius: 10px; cursor: pointer; transition: all .2s; }
.option:hover { border-color: #1E3A5F; }
.option.selected { border-color: #1E3A5F; background: rgba(30,58,95,.05); }
.opt-marker { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; background: #F7F9FC; border-radius: 6px; font-weight: 600; font-size: 13px; color: #718096; }
.option.selected .opt-marker { background: #1E3A5F; color: #fff; }
.opt-text { flex: 1; font-size: 14px; color: #2D3748; }

.essay-input { width: 100%; min-height: 100px; padding: 14px; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 14px; resize: none; font-family: inherit; }
.essay-input:focus { border-color: #1E3A5F; outline: none; }

.quiz-nav { display: flex; align-items: center; justify-content: space-between; margin-top: 24px; }
.question-dots { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: #E2E8F0; cursor: pointer; transition: all .2s; }
.dot.active { background: #1E3A5F; transform: scale(1.2); }
.dot.answered { background: #22A06B; }

.btn { display: inline-flex; align-items: center; justify-content: center; padding: 12px 28px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }

.quiz-loading { text-align: center; padding: 60px 20px; }
.spinner { width: 40px; height: 40px; border: 3px solid #E2E8F0; border-top-color: #1E3A5F; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 16px; }
@keyframes spin { to { transform: rotate(360deg); } }

.result-modal { position: fixed; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
.modal-content { background: #fff; border-radius: 20px; padding: 32px; max-width: 400px; text-align: center; }
.result-icon { font-size: 64px; margin-bottom: 16px; }
.result-modal h2 { margin-bottom: 24px; color: #1A202C; }
.result-stats { display: flex; justify-content: space-around; margin-bottom: 24px; }
.stat-item { display: flex; flex-direction: column; gap: 4px; }
.stat-value { font-size: 24px; font-weight: 700; color: #1E3A5F; }
.stat-label { font-size: 12px; color: #718096; }
.result-actions { display: flex; gap: 12px; justify-content: center; }
</style>