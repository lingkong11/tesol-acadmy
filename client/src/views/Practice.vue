<template>
  <div class="page-wrap">
    <div class="practice-page">
      <!-- 顶部导航 -->
      <div class="pp-header">
        <div class="pp-back" @click="router.push('/my-courses')">← 返回</div>
        <div class="pp-title">{{ currentCourse?.title || '练习中心' }}</div>
        <div class="pp-progress-text">{{ currentIndex + 1 }} / {{ questions.length }}</div>
      </div>

      <!-- 题目区域 -->
      <div class="pp-content" v-if="questions.length">
        <!-- 进度条 -->
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>

        <!-- 当前题目 -->
        <div class="question-card">
          <div class="q-meta">
            <span class="q-type">{{ typeText }}</span>
            <span class="q-difficulty">难度: {{ '★'.repeat(question.difficulty) }}</span>
          </div>

          <div class="q-text">{{ question.question }}</div>

          <!-- 选择题选项 -->
          <div class="q-options" v-if="question.type === 'CHOICE'">
            <div 
              class="option-item" 
              v-for="(opt, idx) in options" 
              :key="idx"
              :class="{ selected: selectedAnswer === opt.key, correct: showResult && opt.key === question.answer, wrong: showResult && selectedAnswer === opt.key && selectedAnswer !== question.answer }"
              @click="selectAnswer(opt.key)"
            >
              <span class="opt-key">{{ opt.key }}</span>
              <span class="opt-text">{{ opt.text }}</span>
              <span class="opt-icon" v-if="showResult && opt.key === question.answer">✓</span>
              <span class="opt-icon" v-if="showResult && selectedAnswer === opt.key && selectedAnswer !== question.answer">✗</span>
            </div>
          </div>

          <!-- 判断题选项 -->
          <div class="q-options" v-if="question.type === 'TRUE_FALSE'">
            <div class="option-item" :class="{ selected: selectedAnswer === 'TRUE', correct: showResult && question.answer === 'TRUE', wrong: showResult && selectedAnswer === 'TRUE' && selectedAnswer !== question.answer }" @click="selectAnswer('TRUE')">
              <span class="opt-key">✓</span>
              <span class="opt-text">正确 (True)</span>
            </div>
            <div class="option-item" :class="{ selected: selectedAnswer === 'FALSE', correct: showResult && question.answer === 'FALSE', wrong: showResult && selectedAnswer === 'FALSE' && selectedAnswer !== question.answer }" @click="selectAnswer('FALSE')">
              <span class="opt-key">✗</span>
              <span class="opt-text">错误 (False)</span>
            </div>
          </div>

          <!-- 简答题 -->
          <div class="q-essay" v-if="question.type === 'ESSAY'">
            <textarea v-model="essayAnswer" class="essay-input" placeholder="请输入你的答案..." :disabled="showResult"></textarea>
          </div>

          <!-- 答案解析 -->
          <div class="q-explanation" v-if="showResult">
            <div class="exp-title">{{ result?.isCorrect ? '✅ 回答正确!' : '❌ 回答错误' }}</div>
            <div class="exp-content">{{ question.explanation }}</div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="pp-actions">
          <button class="btn btn-o" @click="prevQuestion" :disabled="currentIndex === 0">上一题</button>
          
          <button class="btn btn-p" v-if="!showResult" @click="submitAnswer" :disabled="!selectedAnswer && question.type !== 'ESSAY'">
            提交答案
          </button>
          
          <button class="btn btn-p" v-else @click="nextQuestion">
            {{ currentIndex < questions.length - 1 ? '下一题' : '完成练习' }}
          </button>
        </div>
      </div>

      <!-- 空状态 -->
      <div class="pp-empty" v-else>
        <div class="empty-icon">📚</div>
        <p>暂无练习题</p>
        <button class="btn btn-p" @click="loadQuestions">加载题目</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/index'
import { useAuthStore } from '@/stores/index'

const route = useRoute()
const router = useRouter()
const questionStore = useQuestionStore()
const authStore = useAuthStore()

const courseId = route.params.courseId as string

// 题目数据
const questions = ref<any[]>([])
const currentIndex = ref(0)
const selectedAnswer = ref('')
const essayAnswer = ref('')
const showResult = ref(false)
const result = ref<any>(null)

// 加载题目
async function loadQuestions() {
  try {
    await questionStore.fetchQuestions(courseId)
    questions.value = questionStore.questions
  } catch (e: any) {
    if (e.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    }
  }
}

// 当前题目
const question = computed(() => questions.value[currentIndex.value] || {})
const currentCourse = ref({ title: '练习中心' })

// 解析选项
const options = computed(() => {
  if (!question.value.options) return []
  try {
    return JSON.parse(question.value.options).map((text: string, idx: number) => ({
      key: String.fromCharCode(65 + idx),
      text
    }))
  } catch {
    return []
  }
})

const typeText = computed(() => {
  const map: Record<string, string> = { CHOICE: '选择题', TRUE_FALSE: '判断题', ESSAY: '简答题' }
  return map[question.value.type] || '练习题'
})

const progressPercent = computed(() => {
  if (!questions.value.length) return 0
  return ((currentIndex.value + 1) / questions.value.length) * 100
})

// 选择答案
function selectAnswer(key: string) {
  if (showResult.value) return
  selectedAnswer.value = key
}

// 提交答案
async function submitAnswer() {
  const answer = question.value.type === 'ESSAY' ? essayAnswer.value : selectedAnswer.value
  if (!answer && question.value.type !== 'ESSAY') return

  try {
    const res = await questionStore.submitAnswer(question.value.id, answer)
    result.value = res
    showResult.value = true
  } catch (e: any) {
    if (e.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    }
  }
}

// 下一题
function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    resetState()
  } else {
    router.push('/my-courses')
  }
}

// 上一题
function prevQuestion() {
  if (currentIndex.value > 0) {
    currentIndex.value--
    resetState()
  }
}

function resetState() {
  selectedAnswer.value = ''
  essayAnswer.value = ''
  showResult.value = false
  result.value = null
}

onMounted(() => {
  if (authStore.isLoggedIn) {
    loadQuestions()
  } else {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
  }
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.practice-page { max-width: 800px; margin: 0 auto; padding: 20px; }

.pp-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.pp-back { color: #1E3A5F; font-size: 14px; cursor: pointer; }
.pp-title { font-size: 18px; font-weight: 600; color: #1A202C; }
.pp-progress-text { font-size: 14px; color: #718096; }

.progress-bar { height: 4px; background: #E2E8F0; border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #1E3A5F, #E87722); transition: width .3s; }

.question-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }

.q-meta { display: flex; gap: 12px; margin-bottom: 16px; }
.q-type { font-size: 12px; color: #1E3A5F; background: rgba(30,58,95,.1); padding: 4px 12px; border-radius: 12px; }
.q-difficulty { font-size: 12px; color: #E87722; }

.q-text { font-size: 16px; color: #1A202C; line-height: 1.6; margin-bottom: 20px; }

.q-options { display: flex; flex-direction: column; gap: 12px; }
.option-item { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 2px solid #E2E8F0; border-radius: 10px; cursor: pointer; transition: all .2s; }
.option-item:hover { border-color: #1E3A5F; }
.option-item.selected { border-color: #1E3A5F; background: rgba(30,58,95,.05); }
.option-item.correct { border-color: #22A06B; background: rgba(34,160,107,.1); }
.option-item.wrong { border-color: #E53E3E; background: rgba(229,62,62,.1); }

.opt-key { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; background: #F7F9FC; border-radius: 6px; font-weight: 600; font-size: 14px; color: #718096; }
.option-item.selected .opt-key { background: #1E3A5F; color: #fff; }
.option-item.correct .opt-key { background: #22A06B; color: #fff; }
.option-item.wrong .opt-key { background: #E53E3E; color: #fff; }

.opt-text { flex: 1; font-size: 14px; color: #2D3748; }
.opt-icon { font-size: 18px; font-weight: 600; }
.option-item.correct .opt-icon { color: #22A06B; }
.option-item.wrong .opt-icon { color: #E53E3E; }

.essay-input { width: 100%; min-height: 120px; padding: 14px; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 14px; resize: none; font-family: inherit; }
.essay-input:focus { border-color: #1E3A5F; outline: none; }

.q-explanation { margin-top: 20px; padding: 16px; background: #F7F9FC; border-radius: 10px; }
.exp-title { font-weight: 600; margin-bottom: 8px; }
.exp-content { font-size: 14px; color: #718096; line-height: 1.6; }

.pp-actions { display: flex; gap: 12px; margin-top: 24px; justify-content: center; }

.btn { display: inline-flex; align-items: center; justify-content: center; padding: 12px 28px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }

.pp-empty { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 48px; margin-bottom: 16px; }
.pp-empty p { color: #718096; margin-bottom: 20px; }
</style>