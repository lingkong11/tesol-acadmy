<template>
  <div class="page-wrap">
    <div class="quiz-container">
      <!-- Header -->
      <div class="quiz-header">
        <div class="quiz-back" @click="router.push('/my-courses')">← 返回我的课程</div>
        <div class="quiz-title">{{ courseTitle }}</div>
        <div class="quiz-stats">
          <span class="stat-item">已答: {{ questionStore.totalAnswered }}</span>
          <span class="stat-item correct">正确: {{ questionStore.correctCount }}</span>
          <span class="stat-item">正确率: {{ questionStore.correctRate }}%</span>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="quiz-loading">
        <div class="spinner"></div>
        <p>加载题目中...</p>
      </div>

      <!-- No Questions -->
      <div v-else-if="questionStore.questions.length === 0" class="quiz-empty">
        <p>暂无练习题</p>
        <button class="btn btn-p" @click="router.push('/my-courses')">返回课程</button>
      </div>

      <!-- Question Card -->
      <div v-else class="question-card">
        <div class="q-meta">
          <span class="q-type">{{ currentQuestion?.type === 'CHOICE' ? '选择题' : currentQuestion?.type === 'TRUE_FALSE' ? '判断题' : '简答题' }}</span>
          <span class="q-difficulty">难度: {{ '★'.repeat(currentQuestion?.difficulty || 1) }}</span>
        </div>

        <div class="q-content">{{ currentQuestion?.question }}</div>

        <!-- 选择题/判断题选项 -->
        <div v-if="currentQuestion?.type !== 'ESSAY'" class="q-options">
          <div 
            v-for="(opt, idx) in currentQuestion?.options" 
            :key="idx"
            class="option-item"
            :class="{ 
              selected: selectedAnswer === opt,
              correct: showResult && opt === currentQuestion?.answer,
              wrong: showResult && selectedAnswer === opt && selectedAnswer !== currentQuestion?.answer
            }"
            @click="selectOption(opt)"
          >
            <span class="opt-letter">{{ String.fromCharCode(65 + idx) }}</span>
            <span class="opt-text">{{ opt }}</span>
            <span v-if="showResult && opt === currentQuestion?.answer" class="opt-icon">✓</span>
            <span v-if="showResult && selectedAnswer === opt && selectedAnswer !== currentQuestion?.answer" class="opt-icon">✗</span>
          </div>
        </div>

        <!-- 简答题输入 -->
        <div v-else class="q-essay">
          <textarea 
            v-model="essayAnswer" 
            class="essay-input" 
            placeholder="请输入你的答案..."
            :disabled="showResult"
          ></textarea>
        </div>

        <!-- 操作按钮 -->
        <div class="q-actions">
          <button 
            class="btn btn-o" 
            :disabled="!selectedAnswer && !essayAnswer"
            @click="submitAnswer"
          >
            {{ showResult ? '下一题' : '提交答案' }}
          </button>
        </div>

        <!-- 结果解释 -->
        <div v-if="showResult" class="q-result" :class="{ correct: lastResult?.isCorrect }">
          <div class="result-header">
            <span v-if="lastResult?.isCorrect" class="result-badge correct">回答正确 ✓</span>
            <span v-else class="result-badge wrong">回答错误 ✗</span>
          </div>
          <div class="result-explain">
            <strong>正确答案:</strong> {{ lastResult?.correctAnswer }}
          </div>
          <div v-if="lastResult?.explanation" class="result-explanation">
            <strong>解析:</strong> {{ lastResult?.explanation }}
          </div>
        </div>
      </div>

      <!-- 题目进度 -->
      <div class="quiz-progress">
        <div 
          v-for="(q, idx) in questionStore.questions" 
          :key="q.id"
          class="progress-dot"
          :class="{ 
            current: idx === currentIndex,
            answered: questionStore.answers[q.id],
            correct: questionStore.answers[q.id]?.isCorrect
          }"
          @click="goToQuestion(idx)"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/index'

const route = useRoute()
const router = useRouter()
const questionStore = useQuestionStore()

const courseId = computed(() => route.params.courseId as string)
const courseTitle = computed(() => route.query.title as string || '练习题')

const loading = ref(false)
const currentIndex = ref(0)
const selectedAnswer = ref('')
const essayAnswer = ref('')
const showResult = ref(false)
const lastResult = ref<any>(null)

const currentQuestion = computed(() => questionStore.questions[currentIndex.value])

async function loadQuestions() {
  loading.value = true
  try {
    await questionStore.fetchQuestions(courseId.value)
  } catch (e) {
    console.error('Failed to load questions:', e)
  } finally {
    loading.value = false
  }
}

async function submitAnswer() {
  if (showResult.value) {
    // 下一题
    if (currentIndex.value < questionStore.questions.length - 1) {
      currentIndex.value++
      selectedAnswer.value = ''
      essayAnswer.value = ''
      showResult.value = false
      lastResult.value = null
    } else {
      // 已完成所有题目
      router.push('/my-courses')
    }
    return
  }

  const answer = currentQuestion.value.type === 'ESSAY' ? essayAnswer.value : selectedAnswer.value
  if (!answer) return

  const result = await questionStore.submitAnswer(currentQuestion.value.id, answer)
  lastResult.value = result
  showResult.value = true
}

function selectOption(opt: string) {
  if (showResult.value) return
  selectedAnswer.value = opt
}

function goToQuestion(idx: number) {
  currentIndex.value = idx
  selectedAnswer.value = ''
  essayAnswer.value = ''
  showResult.value = false
  lastResult.value = null
}

onMounted(() => {
  loadQuestions()
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; min-height: 100vh; background: #F7F9FC; }
.quiz-container { max-width: 800px; margin: 0 auto; padding: 24px; }

.quiz-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
.quiz-back { color: #1E3A5F; font-size: 14px; cursor: pointer; }
.quiz-title { font-size: 18px; font-weight: 600; color: #1A202C; }
.quiz-stats { display: flex; gap: 16px; }
.stat-item { font-size: 13px; color: #718096; }
.stat-item.correct { color: #22A06B; }

.quiz-loading { text-align: center; padding: 60px; }
.spinner { width: 40px; height: 40px; border: 3px solid #E2E8F0; border-top-color: #1E3A5F; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 16px; }
@keyframes spin { to { transform: rotate(360deg); } }

.quiz-empty { text-align: center; padding: 60px; color: #718096; }
.quiz-empty .btn { margin-top: 16px; }

/* Question Card */
.question-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
.q-meta { display: flex; justify-content: space-between; margin-bottom: 16px; }
.q-type { font-size: 12px; color: #1E3A5F; background: rgba(30,58,95,.08); padding: 4px 12px; border-radius: 4px; }
.q-difficulty { font-size: 12px; color: #F6AD55; }

.q-content { font-size: 16px; color: #1A202C; line-height: 1.7; margin-bottom: 24px; font-weight: 500; }

/* Options */
.q-options { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; }
.option-item { display: flex; align-items: center; padding: 14px 16px; border: 2px solid #E2E8F0; border-radius: 12px; cursor: pointer; transition: all .2s; }
.option-item:hover:not(.correct):not(.wrong) { border-color: #1E3A5F; background: #F7F9FC; }
.option-item.selected { border-color: #1E3A5F; background: rgba(30,58,95,.05); }
.option-item.correct { border-color: #22A06B; background: rgba(34,160,107,.08); }
.option-item.wrong { border-color: #E53E3E; background: rgba(229,62,62,.08); }
.opt-letter { width: 28px; height: 28px; background: #F7F9FC; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; color: #718096; margin-right: 12px; }
.option-item.selected .opt-letter { background: #1E3A5F; color: #fff; }
.opt-text { flex: 1; font-size: 14px; color: #2D3748; }
.opt-icon { font-size: 16px; font-weight: 600; }
.option-item.correct .opt-icon { color: #22A06B; }
.option-item.wrong .opt-icon { color: #E53E3E; }

/* Essay */
.q-essay { margin-bottom: 24px; }
.essay-input { width: 100%; min-height: 120px; padding: 14px; border: 2px solid #E2E8F0; border-radius: 12px; font-size: 14px; resize: vertical; font-family: inherit; line-height: 1.6; }
.essay-input:focus { border-color: #1E3A5F; outline: none; }
.essay-input:disabled { background: #F7F9FC; color: #718096; }

/* Actions */
.q-actions { display: flex; justify-content: center; margin-bottom: 20px; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 12px 32px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; cursor: pointer; border: none; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-o { border: 2px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-o:hover:not(:disabled) { border-color: #1E3A5F; color: #1E3A5F; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }

/* Result */
.q-result { padding: 16px; border-radius: 12px; margin-top: 20px; }
.q-result.correct { background: rgba(34,160,107,.08); border: 1px solid rgba(34,160,107,.2); }
.q-result:not(.correct) { background: rgba(229,62,62,.08); border: 1px solid rgba(229,62,62,.2); }
.result-header { margin-bottom: 12px; }
.result-badge { font-size: 14px; font-weight: 600; padding: 4px 12px; border-radius: 6px; }
.result-badge.correct { background: #22A06B; color: #fff; }
.result-badge.wrong { background: #E53E3E; color: #fff; }
.result-explain, .result-explanation { font-size: 14px; color: #4A5568; line-height: 1.6; margin-bottom: 8px; }
.result-explanation { color: #718096; }

/* Progress */
.quiz-progress { display: flex; justify-content: center; gap: 8px; margin-top: 24px; flex-wrap: wrap; }
.progress-dot { width: 12px; height: 12px; border-radius: 50%; background: #E2E8F0; cursor: pointer; transition: all .2s; }
.progress-dot.current { transform: scale(1.3); border: 2px solid #1E3A5F; }
.progress-dot.answered { background: #718096; }
.progress-dot.correct { background: #22A06B; }
</style>