<template>
  <div class="page-wrap">
    <div class="pg-hd">
      <div class="pg-inner">
        <div class="bread"><RouterLink to="/">首页</RouterLink> / 课程中心</div>
        <div class="crs-hd-dark">
          <h2>课程中心</h2>
          <div class="tabs-dark">
            <div class="tab" :class="{on: tab==='all'}" @click="tab='all'">全部</div>
            <div class="tab" :class="{on: tab==='children'}" @click="tab='children'">少儿英语</div>
            <div class="tab" :class="{on: tab==='business'}" @click="tab='business'">商务英语</div>
          </div>
        </div>
      </div>
    </div>

    <div class="sec">
      <div class="crs-grid" v-if="courses.length">
        <div class="crs-card" v-for="c in filteredCourses" :key="c.id" @click="goDetail(c.id)">
          <div class="crs-cover" :class="'c' + ((c.id.charCodeAt(0) % 6) + 1)">{{ courseIcons[c.direction] || '📚' }}</div>
          <div class="crs-tag" v-if="c.tag">{{ c.tag }}</div>
          <div class="crs-info">
            <h3>{{ c.title }}</h3>
            <div class="crs-meta">
              <span>📖 {{ c.chapterCount || 0 }}课时</span>
              <span>👥 {{ c.students || 0 }}人</span>
            </div>
            <div class="crs-ft">
              <div class="price">{{ c.isFree ? '免费' : `¥${c.price}` }}</div>
              <div class="stu">⭐ {{ c.rating?.toFixed(1) || '5.0' }}</div>
            </div>
          </div>
        </div>
      </div>
      <!-- Mock fallback -->
      <div class="crs-grid" v-else>
        <div class="crs-card" v-for="c in mockCourses" :key="c.title" @click="goDetail(c.title)">
          <div class="crs-cover" :class="c.cls">{{ c.icon }}</div>
          <div class="crs-tag" v-if="c.tag">{{ c.tag }}</div>
          <div class="crs-info">
            <h3>{{ c.title }}</h3>
            <div class="crs-meta">
              <span>📖 {{ c.chapters }}课时</span>
              <span>👥 {{ c.students }}人</span>
            </div>
            <div class="crs-ft">
              <div class="price">{{ c.price }}</div>
              <div class="stu">⭐ {{ c.rating }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'

const router = useRouter()
const courseStore = useCourseStore()
const tab = ref('all')
const courses = ref<any[]>([])

const courseIcons: Record<string, string> = { children: '🧒', business: '💼' }

const mockCourses = [
  { title: '少儿英语全程班', icon: '🧒', cls: 'c1', chapters: 80, students: '2,341', price: '¥3,999', rating: '4.9', tag: '热门' },
  { title: '商务英语全程班', icon: '💼', cls: 'c2', chapters: 75, students: '1,856', price: '¥4,499', rating: '4.8', tag: '' },
  { title: '自然拼读法专项', icon: '🔤', cls: 'c3', chapters: 20, students: '3,420', price: '¥999', rating: '4.9', tag: '新课' },
  { title: '绘本教学实操课', icon: '📖', cls: 'c4', chapters: 15, students: '1,680', price: '¥799', rating: '4.8', tag: '' },
  { title: '商务演讲与谈判', icon: '🎤', cls: 'c5', chapters: 18, students: '980', price: '¥899', rating: '4.7', tag: '' },
  { title: '双证精品套餐', icon: '🏆', cls: 'c6', chapters: 155, students: '652', price: '¥6,999', rating: '4.9', tag: '推荐' },
]

const filteredCourses = computed(() => {
  if (tab.value === 'all') return courses.value
  return courses.value.filter(c => c.direction === tab.value)
})

onMounted(async () => {
  try {
    const data = await courseStore.fetchCourses()
    if (data?.length) courses.value = data
  } catch {}
})

function goDetail(id: string) { router.push(`/course/${id}`) }
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.pg-hd { padding: 50px 24px 40px; background: linear-gradient(135deg, #0F1F33, #1E3A5F); position: relative; }
.pg-hd::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 80% 20%, rgba(232,119,34,.1) 0%, transparent 50%); }
.pg-inner { max-width: 1400px; margin: 0 auto; position: relative; z-index: 1; }
.bread { font-size: 13px; color: rgba(255,255,255,.7); display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.bread a { color: rgba(255,255,255,.6); }
.crs-hd-dark { display: flex; align-items: center; justify-content: space-between; }
.crs-hd-dark h2 { color: #fff; font-size: 24px; font-weight: 700; }
.tabs-dark { display: flex; gap: 4px; background: rgba(255,255,255,.1); padding: 4px; border-radius: 10px; }
.tab { color: rgba(255,255,255,.7); padding: 8px 18px; border-radius: 6px; cursor: pointer; transition: all .3s; font-size: 14px; font-weight: 500; }
.tab:hover { color: #fff; }
.tab.on { background: #fff; color: #1E3A5F; font-weight: 600; }
.sec { padding: 48px 24px; }
.crs-grid { max-width: 1400px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.crs-card { background: #fff; border-radius: 16px; overflow: hidden; transition: all .3s; cursor: pointer; }
.crs-card:hover { transform: translateY(-5px); box-shadow: 0 14px 36px rgba(0,0,0,.1); }
.crs-cover { height: 160px; display: flex; align-items: center; justify-content: center; font-size: 52px; position: relative; }
.crs-cover.c1 { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); }
.crs-cover.c2 { background: linear-gradient(135deg, #E87722, #F5A54D); }
.crs-cover.c3 { background: linear-gradient(135deg, #6366F1, #818CF8); }
.crs-cover.c4 { background: linear-gradient(135deg, #22A06B, #34D399); }
.crs-cover.c5 { background: linear-gradient(135deg, #DB2777, #F472B6); }
.crs-cover.c6 { background: linear-gradient(135deg, #7C3AED, #A78BFA); }
.crs-tag { position: absolute; top: 12px; left: 12px; padding: 4px 10px; background: rgba(255,255,255,.9); border-radius: 6px; font-size: 11px; font-weight: 600; color: #1E3A5F; }
.crs-info { padding: 20px; }
.crs-info h3 { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 8px; line-height: 1.4; }
.crs-meta { display: flex; gap: 14px; font-size: 13px; color: #718096; margin-bottom: 14px; }
.crs-ft { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid #EDF2F7; }
.price { font-size: 22px; font-weight: 700; color: #1E3A5F; }
.stu { font-size: 12px; color: #A0AEC0; }
</style>
