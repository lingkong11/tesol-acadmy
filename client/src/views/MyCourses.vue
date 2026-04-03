<template>
  <div class="page-wrap">
    <div class="my-crs">
      <div class="my-top">
        <h2>我的课程</h2>
        <div class="my-tabs">
          <div class="my-tab" :class="{on: tab==='doing'}" @click="tab='doing'">进行中</div>
          <div class="my-tab" :class="{on: tab==='done'}" @click="tab='done'">已完成</div>
        </div>
      </div>

      <!-- 有数据 -->
      <div class="my-list" v-if="courses.length">
        <div class="my-card" v-for="c in courses" :key="c.id">
          <div class="my-cover" :class="'c' + ((c.id.charCodeAt(0) % 3) + 1)" @click="router.push(`/learn/${c.id}`)">{{ c.direction === 'children' ? '🧒' : '💼' }}</div>
          <div class="my-body" @click="router.push(`/learn/${c.id}`)">
            <h3>{{ c.title }}</h3>
            <div class="last">学习进度：{{ c.progress }}%</div>
            <div class="pbar-sm"><div class="pfill-sm" :style="{width: c.progress + '%'}"></div></div>
            <div class="pbar-sm-info">
              <span>进度 {{ c.progress }}%</span>
              <span>{{ c.done || 0 }}/{{ c.total || 0 }}课时</span>
            </div>
          </div>
          <div class="my-act">
            <button class="btn btn-p" @click="router.push(`/learn/${c.id}`)">继续学习</button>
            <button class="btn btn-o" @click="router.push(`/quiz/${c.id}?title=${encodeURIComponent(c.title)}`)">📝 章节练习</button>
          </div>
        </div>
      </div>

      <!-- Mock -->
      <div class="my-list" v-else>
        <div class="my-card">
          <div class="my-cover c1" @click="router.push('/learn/mock1')">🧒</div>
          <div class="my-body" @click="router.push('/learn/mock1')">
            <h3>少儿英语全程班</h3>
            <div class="last">上次学习：1.2 第二语言习得理论 (23:45)</div>
            <div class="pbar-sm"><div class="pfill-sm" style="width:68%"></div></div>
            <div class="pbar-sm-info"><span>进度 68%</span><span>54/80课时</span></div>
          </div>
          <div class="my-act">
            <button class="btn btn-p" @click="router.push('/learn/mock1')">继续学习</button>
            <button class="btn btn-o" @click="router.push('/quiz/course-children-full?title=少儿英语全程班')">📝 章节练习</button>
          </div>
        </div>
        <div class="my-card">
          <div class="my-cover c2" @click="router.push('/learn/mock2')">💼</div>
          <div class="my-body" @click="router.push('/learn/mock2')">
            <h3>商务英语全程班</h3>
            <div class="last">上次学习：2.1 商务邮件写作 (05:30)</div>
            <div class="pbar-sm"><div class="pfill-sm" style="width:35%"></div></div>
            <div class="pbar-sm-info"><span>进度 35%</span><span>26/75课时</span></div>
          </div>
          <div class="my-act">
            <button class="btn btn-p" @click="router.push('/learn/mock2')">继续学习</button>
            <button class="btn btn-o" @click="router.push('/quiz/course-business-full?title=商务英语全程班')">📝 章节练习</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProgressStore, useAuthStore } from '@/stores/index'

const router = useRouter()
const progressStore = useProgressStore()
const authStore = useAuthStore()
const tab = ref('doing')
const courses = ref<any[]>([])

onMounted(async () => {
  if (!authStore.isLoggedIn) return
  try {
    const data = await progressStore.fetchMyCourses()
    if (data?.length) courses.value = data
  } catch {}
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; min-height: 100vh; background: #F7F9FC; }
.my-crs { padding: 40px 24px; max-width: 1200px; margin: 0 auto; }
.my-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
.my-top h2 { font-size: 24px; font-weight: 700; color: #171923; }
.my-tabs { display: flex; gap: 4px; background: #fff; padding: 4px; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,.05); }
.my-tab { padding: 8px 18px; font-size: 14px; font-weight: 500; color: #718096; border-radius: 6px; transition: all .3s; cursor: pointer; }
.my-tab.on { background: #1E3A5F; color: #fff; }
.my-list { display: flex; flex-direction: column; gap: 16px; }
.my-card { background: #fff; border-radius: 16px; padding: 24px; display: flex; gap: 20px; transition: all .3s; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.my-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,.08); }
.my-cover { width: 200px; height: 120px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 40px; flex-shrink: 0; }
.my-cover.c1 { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); }
.my-cover.c2 { background: linear-gradient(135deg, #E87722, #F5A54D); }
.my-cover.c3 { background: linear-gradient(135deg, #6366F1, #818CF8); }
.my-body { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.my-body h3 { font-size: 17px; font-weight: 600; color: #1A202C; margin-bottom: 6px; }
.last { font-size: 13px; color: #718096; margin-bottom: 12px; }
.pbar-sm { height: 6px; background: #EDF2F7; border-radius: 6px; overflow: hidden; }
.pfill-sm { height: 100%; background: linear-gradient(90deg, #1E3A5F, #E87722); border-radius: 6px; }
.pbar-sm-info { display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; color: #A0AEC0; }
.my-act { display: flex; flex-direction: column; justify-content: center; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; box-shadow: 0 3px 12px rgba(30,58,95,.35); }
.btn-p:hover { transform: translateY(-1px); }
.btn-o { border: 2px solid #E2E8F0; color: #4A5568; background: #fff; margin-top: 8px; font-size: 13px; padding: 8px 16px; }
.btn-o:hover { border-color: #1E3A5F; color: #1E3A5F; }
</style>
