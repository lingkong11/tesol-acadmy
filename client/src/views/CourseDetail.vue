<template>
  <div class="page-wrap">
    <div class="pg-hd">
      <div class="pg-inner">
        <div class="bread"><RouterLink to="/courses">课程中心</RouterLink> / {{ course?.title || '加载中...' }}</div>
        <div class="crs-pg">
          <div class="crs-l">
            <h1>{{ course?.title || '课程详情' }}</h1>
            <div class="crs-pg-meta">
              <span>📖 {{ course?.chapterCount || 0 }} 课时</span>
              <span>⭐ {{ course?.rating?.toFixed(1) || '5.0' }} 评分</span>
              <span>👥 {{ course?.students || 0 }} 人学习</span>
              <span>👨‍🏫 TESOL持证教师</span>
            </div>
          </div>
          <div class="buy-card">
            <div class="buy-price">
              <span class="cur">{{ course?.isFree ? '免费' : `¥${course?.price}` }}</span>
              <span class="old" v-if="course?.oldPrice">{{ course.oldPrice }}</span>
            </div>
            <div class="buy-acts">
              <button class="btn btn-a btn-block btn-lg" :disabled="loading" @click="handleBuy">
                {{ loading ? '处理中...' : '立即购买' }}
              </button>
              <div class="study-btns">
                <button class="btn btn-p btn-sm" @click="router.push(`/practice/${course?.id}`)">
                  📝 章节练习
                </button>
                <button class="btn btn-o btn-sm" @click="router.push(`/quiz/${course?.id}?mode=exam`)">
                  📋 模拟考试
                </button>
              </div>
            </div>
            <div class="crs-include">
              <h4>课程包含</h4>
              <ul>
                <li><span class="ck">✓</span> {{ course?.chapterCount || 0 }} 节高清视频课</li>
                <li><span class="ck">✓</span> 配套教材电子版</li>
                <li><span class="ck">✓</span> 3次模拟考试</li>
                <li><span class="ck">✓</span> 专属学习社群</li>
                <li><span class="ck">✓</span> 学习有效期永久</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="tabs-content">
      <div class="tabs-nav">
        <button :class="{on: tab==='intro'}" @click="tab='intro'">课程介绍</button>
        <button :class="{on: tab==='catalog'}" @click="tab='catalog'">课程目录</button>
        <button :class="{on: tab==='reviews'}" @click="tab='reviews'">学员评价</button>
      </div>

      <div class="tabs-panel" :class="{on: tab==='intro'}">
        <div class="intro-content">
          <h3>课程简介</h3>
          <p>{{ course?.description || '本课程是专为希望考取TESOL教师资格认证的学员设计的系统培训课程。课程涵盖二语习得理论基础、教学方法论、课堂管理、教学实操等核心模块。' }}</p>
          <h3>适合人群</h3>
          <ul>
            <li>想转行成为英语教师的职场人士</li>
            <li>培训机构在职教师，需考取TESOL证书</li>
            <li>英语专业学生，希望提升就业竞争力</li>
            <li>对英语教育事业感兴趣的学习者</li>
          </ul>
          <h3>学习收获</h3>
          <div class="收获-grid">
            <div class="收获项"><span class="ck">✓</span> 掌握二语习得核心理论</div>
            <div class="收获项"><span class="ck">✓</span> 熟练运用主流教学方法</div>
            <div class="收获项"><span class="ck">✓</span> 具备独立课程设计能力</div>
            <div class="收获项"><span class="ck">✓</span> 通过TESOL认证考试</div>
          </div>
        </div>
      </div>

      <div class="tabs-panel" :class="{on: tab==='catalog'}">
        <ul class="chap-list" v-if="course?.chapters">
          <li class="chap-item" v-for="(ch, i) in course.chapters" :key="ch.id" :class="{open: openChap===i}" @click="openChap = openChap===i ? -1 : i">
            <div class="chap-hd">
              <h3>{{ ch.title }}</h3>
              <div class="chap-right">
                <span class="time">{{ ch.lessons?.length || 0 }}课时</span>
                <span class="arr">▶</span>
              </div>
            </div>
            <div class="chap-body">
              <div class="lesson" v-for="(ls, j) in ch.lessons" :key="ls.id" :class="{free: ls.isFree}">
                <span>{{ ls.title }}</span>
                <span class="dur">{{ formatDuration(ls.duration) }} <span v-if="ls.isFree" class="try">【试看】</span></span>
              </div>
            </div>
          </li>
        </ul>
        <ul class="chap-list" v-else>
          <li class="chap-item open" v-for="(ch, i) in mockChapters" :key="ch.title" :class="{open: openChap===i}" @click="openChap = openChap===i ? -1 : i">
            <div class="chap-hd">
              <h3>{{ ch.title }}</h3>
              <div class="chap-right"><span class="time">{{ ch.lessons.length }}课时</span><span class="arr">▶</span></div>
            </div>
            <div class="chap-body">
              <div class="lesson" v-for="(ls, j) in ch.lessons" :key="ls.title" :class="{free: j===0}">
                <span>{{ ls.title }}</span>
                <span class="dur">{{ ls.dur }} <span v-if="j===0" class="try">【试看】</span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <div class="tabs-panel" :class="{on: tab==='reviews'}">
        <div class="review-item" v-for="r in reviews" :key="r.name">
          <div class="review-hd">
            <div class="rev-av">{{ r.name[0] }}</div>
            <div><div class="rev-name">{{ r.name }}</div><div class="rev-date">{{ r.date }}</div></div>
            <div class="rev-stars">{{ r.stars }}</div>
          </div>
          <p>{{ r.text }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { useAuthStore } from '@/stores/auth'
import { useOrderStore } from '@/stores/order'

const route = useRoute()
const router = useRouter()
const courseStore = useCourseStore()
const authStore = useAuthStore()
const orderStore = useOrderStore()

const tab = ref('intro')
const openChap = ref(0)
const loading = ref(false)
const course = ref<any>(null)

const mockChapters = [
  { title: '第一章 TESOL教学法入门', lessons: [{ title: '1.1 什么是TESOL', dur: '12:30' }, { title: '1.2 第二语言习得理论', dur: '15:20' }, { title: '1.3 TTT教学法基础', dur: '18:45' }, { title: '1.4 教学实践概述', dur: '06:10' }] },
  { title: '第二章 少儿英语教学法', lessons: [{ title: '2.1 少儿心理与行为管理', dur: '14:20' }, { title: '2.2 游戏化教学设计', dur: '12:50' }, { title: '2.3 全身反应法TPR', dur: '11:30' }, { title: '2.4 任务型教学法', dur: '13:40' }, { title: '2.5 课堂管理技巧', dur: '10:20' }, { title: '2.6 教案编写实训', dur: '15:30' }] },
  { title: '第三章 自然拼读法', lessons: [{ title: '3.1 Phonics基础原理', dur: '13:10' }, { title: '3.2 字母音与字母名', dur: '11:45' }, { title: '3.3 CVC单词拼读', dur: '12:30' }, { title: '3.4 元音字母组合', dur: '14:20' }, { title: '3.5 拼读教学实操', dur: '13:15' }] },
]

const reviews = [
  { name: '李雪梅', date: '2026-03-15', stars: '⭐⭐⭐⭐⭐', text: '课程体系非常完整，从理论到实操都有覆盖。老师讲解清晰，案例丰富。特别是自然拼读法和绘本教学的课程，让我在教学中可以直接应用。' },
  { name: '张伟', date: '2026-02-28', stars: '⭐⭐⭐⭐⭐', text: '商务英语方向的课程质量很高，案例教学法非常实用。老师有丰富的外企培训经验，讲解深入浅出。强烈推荐！' },
  { name: '王芳', date: '2026-03-05', stars: '⭐⭐⭐⭐', text: '作为在职老师，利用业余时间学习，3个月拿到了证书。课程内容专业，社群里的学习氛围也很好。' },
]

function formatDuration(s?: number) {
  if (!s) return '--:--'
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

async function handleBuy() {
  if (!authStore.isLoggedIn) {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    return
  }
  loading.value = true
  try {
    await orderStore.createOrder(course.value.id)
    // 直接标记为已支付（MVP阶段简化）
    router.push('/orders')
  } catch (e: any) {
    alert(e.response?.data?.message || '购买失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    const data = await courseStore.fetchCourse(route.params.id as string)
    course.value = data
  } catch {
    // mock
    course.value = { id: route.params.id, title: '少儿英语全程班', chapterCount: 80, students: 2341, price: 3999, rating: 4.9, isFree: false, description: 'TESOL-C认证课程，专为希望成为少儿英语教师的学员设计。' }
  }
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.pg-hd { padding: 50px 24px 40px; background: linear-gradient(135deg, #0F1F33, #1E3A5F); position: relative; }
.pg-hd::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 80% 20%, rgba(232,119,34,.1) 0%, transparent 50%); }
.pg-inner { max-width: 1400px; margin: 0 auto; position: relative; z-index: 1; }
.bread { font-size: 13px; color: rgba(255,255,255,.7); display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.bread a { color: rgba(255,255,255,.6); }
.crs-pg { display: grid; grid-template-columns: 1fr 360px; gap: 40px; }
.crs-l h1 { font-size: 34px; font-weight: 700; color: #fff; margin-bottom: 14px; line-height: 1.3; }
.crs-pg-meta { display: flex; flex-wrap: wrap; gap: 20px; font-size: 14px; color: rgba(255,255,255,.85); }
.crs-pg-meta span { display: flex; align-items: center; gap: 6px; }
.buy-card { background: #fff; border-radius: 24px; padding: 28px; box-shadow: 0 12px 32px rgba(0,0,0,.12); position: sticky; top: 88px; }
.buy-price { margin-bottom: 20px; }
.cur { font-size: 36px; font-weight: 700; color: #1E3A5F; }
.old { font-size: 16px; color: #A0AEC0; text-decoration: line-through; margin-left: 8px; }
.buy-acts { display: flex; flex-direction: column; gap: 10px; }
.crs-include { margin-top: 20px; padding-top: 20px; border-top: 1px solid #EDF2F7; }
.crs-include h4 { font-size: 13px; font-weight: 600; color: #2D3748; margin-bottom: 12px; }
.crs-include ul { list-style: none; }
.crs-include li { font-size: 13px; color: #4A5568; padding: 4px 0; display: flex; align-items: center; gap: 8px; }
.ck { color: #22A06B; }
.tabs-content { padding: 40px 24px; max-width: 1400px; margin: 0 auto; }
.tabs-nav { display: flex; gap: 0; border-bottom: 2px solid #EDF2F7; margin-bottom: 32px; }
.tabs-nav button { padding: 12px 24px; font-size: 15px; font-weight: 500; color: #718096; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all .3s; cursor: pointer; background: none; border-top: none; border-left: none; border-right: none; }
.tabs-nav button.on { color: #1E3A5F; border-bottom-color: #1E3A5F; font-weight: 600; }
.tabs-panel { display: none; }
.tabs-panel.on { display: block; }
.intro-content { max-width: 800px; }
.intro-content h3 { font-size: 20px; font-weight: 600; color: #1A202C; margin-bottom: 16px; margin-top: 28px; }
.intro-content h3:first-child { margin-top: 0; }
.intro-content p { color: #4A5568; line-height: 1.8; margin-bottom: 20px; }
.intro-content ul { color: #4A5568; line-height: 2; padding-left: 20px; margin-bottom: 20px; }
.收获-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.收获项 { display: flex; align-items: center; gap: 8px; padding: 12px 16px; background: #F7F9FC; border-radius: 10px; font-size: 14px; color: #2D3748; }
.chap-list { list-style: none; }
.chap-item { border: 1px solid #EDF2F7; border-radius: 10px; margin-bottom: 12px; overflow: hidden; }
.chap-hd { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; cursor: pointer; transition: all .3s; background: #fff; }
.chap-hd:hover { background: #F7F9FC; }
.chap-hd h3 { font-size: 15px; font-weight: 600; color: #1A202C; }
.chap-right { display: flex; align-items: center; gap: 10px; }
.time { font-size: 13px; color: #A0AEC0; }
.arr { color: #A0AEC0; font-size: 10px; transition: all .3s; }
.chap-item.open .arr { transform: rotate(90deg); }
.chap-body { display: none; border-top: 1px solid #EDF2F7; }
.chap-item.open .chap-body { display: block; }
.lesson { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; padding-left: 48px; background: #fff; transition: all .3s; font-size: 14px; color: #4A5568; }
.lesson:hover { background: #F7F9FC; }
.lesson.free { color: #E87722; font-weight: 500; }
.dur { font-size: 12px; color: #A0AEC0; }
.try { color: #E87722; }
.review-item { background: #F7F9FC; border-radius: 10px; padding: 20px; margin-bottom: 14px; }
.review-hd { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.rev-av { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #1E3A5F, #2D5A8A); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 600; font-size: 16px; }
.rev-name { font-weight: 600; color: #1A202C; font-size: 15px; }
.rev-date { font-size: 12px; color: #A0AEC0; }
.rev-stars { color: #F5A623; font-size: 14px; margin-left: auto; }
.review-item p { font-size: 14px; color: #4A5568; line-height: 1.7; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-a { background: linear-gradient(135deg, #E87722, #F5A54D); color: #fff; box-shadow: 0 3px 12px rgba(232,119,34,.35); }
.btn-a:hover:not(:disabled) { transform: translateY(-1px); }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-block { width: 100%; }
.btn-lg { padding: 14px 30px; font-size: 16px; }
.study-btns { display: flex; gap: 10px; margin-top: 10px; }
.study-btns .btn { flex: 1; }
</style>
