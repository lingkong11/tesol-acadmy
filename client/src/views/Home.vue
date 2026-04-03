<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-c">
        <div class="hero-text">
          <div class="hero-badge">
            <span class="dot"></span>
            TESOL 国际认证备考平台
          </div>
          <h1>成为<span class="hl">国际认证</span><br>英语教师</h1>
          <p class="hero-desc">
            面向少儿英语与商务英语的TESOL认证备考平台。系统化课程体系，AI辅助学习，助你高效取证，开启教学新事业。
          </p>
          <div class="hero-cta">
            <RouterLink to="/courses" class="btn btn-a btn-lg">开始学习</RouterLink>
            <button class="btn btn-o btn-lg" style="border-color:rgba(255,255,255,.3);color:#fff">免费体验课</button>
          </div>
          <div class="hero-sts">
            <div><div class="v">10,000+</div><div class="l">注册学员</div></div>
            <div><div class="v">95%</div><div class="l">考试通过率</div></div>
            <div><div class="v">80+</div><div class="l">精品课时</div></div>
            <div><div class="v">200+</div><div class="l">合作机构</div></div>
          </div>
        </div>
        <div class="hero-card">
          <div class="hero-card-top">
            <div class="hero-card-ic">📚</div>
            <div>
              <div class="hero-card-t">少儿英语全程班</div>
              <div class="hero-card-s">TESOL-C 认证课程</div>
            </div>
          </div>
          <p class="hero-card-hint">正在学习：1.2 第二语言习得理论</p>
          <div class="pbar"><div class="pfill"></div></div>
          <div class="pbar-info">
            <span>学习进度 68%</span>
            <span>54/80 课时</span>
          </div>
          <div style="margin-top:16px">
            <RouterLink to="/courses" class="btn btn-p btn-sm" style="display:inline-flex">继续学习 →</RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 方向选择 -->
    <section class="sec" style="background:#fff">
      <div class="sec-hd">
        <div class="sec-tag">选择方向</div>
        <h2 class="sec-t">哪条赛道适合你？</h2>
        <p class="sec-d">我们提供少儿英语和商务英语两条TESOL认证路径，匹配不同职业发展方向</p>
      </div>
      <div class="dir-grid">
        <div class="dir-card" @click="goCourses('children')">
          <div class="dir-ic">🧒</div>
          <div class="dir-badge">TESOL-C</div>
          <h3>少儿英语方向</h3>
          <p class="desc">面向3-12岁儿童的英语教学能力认证，掌握自然拼读、绘本教学、游戏化教学等核心技能</p>
          <div class="dir-feats">
            <span class="feat"><span class="ck">✓</span> 自然拼读法</span>
            <span class="feat"><span class="ck">✓</span> 绘本教学</span>
            <span class="feat"><span class="ck">✓</span> 游戏化教学</span>
            <span class="feat"><span class="ck">✓</span> TTT教学法</span>
          </div>
          <div class="dir-price">¥3,999 <s>¥5,999</s></div>
          <br>
          <button class="btn btn-p">了解详情 →</button>
        </div>
        <div class="dir-card" @click="goCourses('business')">
          <div class="dir-ic">💼</div>
          <div class="dir-badge">TESOL-B</div>
          <h3>商务英语方向</h3>
          <p class="desc">面向职场商务场景的英语教学能力认证，涵盖商务写作、演讲谈判、跨文化沟通等实用技能</p>
          <div class="dir-feats">
            <span class="feat"><span class="ck">✓</span> 商务写作</span>
            <span class="feat"><span class="ck">✓</span> 演讲技巧</span>
            <span class="feat"><span class="ck">✓</span> 案例教学</span>
            <span class="feat"><span class="ck">✓</span> 跨文化沟通</span>
          </div>
          <div class="dir-price">¥4,499 <s>¥6,499</s></div>
          <br>
          <button class="btn btn-a">了解详情 →</button>
        </div>
      </div>
    </section>

    <!-- 热门课程 -->
    <section class="sec crs-bg">
      <div class="crs-hd">
        <h2>热门课程</h2>
        <div class="tabs">
          <div class="tab" :class="{on: tab==='all'}" @click="tab='all'">全部</div>
          <div class="tab" :class="{on: tab==='children'}" @click="tab='children'">少儿英语</div>
          <div class="tab" :class="{on: tab==='business'}" @click="tab='business'">商务英语</div>
        </div>
      </div>
      <div class="crs-grid" v-if="courses.length">
        <div class="crs-card" v-for="c in filteredCourses" :key="c.id" @click="goDetail(c.id)">
          <div class="crs-cover" :class="'c' + ((c.id.charCodeAt(0) % 6) + 1)">{{ courseIcons[c.direction] || '📚' }}</div>
          <div class="crs-tag" v-if="c.tag">{{ c.tag }}</div>
          <div class="crs-info">
            <h3>{{ c.title }}</h3>
            <div class="crs-meta">
              <span>📖 {{ c.chapterCount || 0 }}课时</span>
              <span>👥 {{ c.students || 0 }}人学习</span>
            </div>
            <div class="crs-ft">
              <div class="price">{{ c.isFree ? '免费' : `¥${c.price}` }}</div>
              <div class="stu">⭐ {{ c.rating?.toFixed(1) || '5.0' }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="crs-grid" v-else>
        <div class="crs-card" v-for="c in mockCourses" :key="c.title" @click="goDetail(c.title)">
          <div class="crs-cover" :class="c.cls">{{ c.icon }}</div>
          <div class="crs-tag" v-if="c.tag">{{ c.tag }}</div>
          <div class="crs-info">
            <h3>{{ c.title }}</h3>
            <div class="crs-meta">
              <span>📖 {{ c.chapters }}课时</span>
              <span>👥 {{ c.students }}人学习</span>
            </div>
            <div class="crs-ft">
              <div class="price">{{ c.price }}</div>
              <div class="stu">⭐ {{ c.rating }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 学员评价 -->
    <section class="sec test-sec">
      <div class="sec-hd" style="position:relative;z-index:1">
        <div class="sec-tag">学员故事</div>
        <h2 class="sec-t" style="color:#fff">他们的成功，你的未来</h2>
        <p class="sec-d" style="color:rgba(255,255,255,.65)">来自全国各地学员的真实反馈</p>
      </div>
      <div class="test-grid">
        <div class="test-card" v-for="r in reviews" :key="r.name">
          <div class="test-av">{{ r.name[0] }}</div>
          <p class="test-content">"{{ r.text }}"</p>
          <div class="test-name">{{ r.name }}</div>
          <div class="test-role">{{ r.role }}</div>
          <div class="test-cert">✓ {{ r.cert }}</div>
        </div>
      </div>
    </section>

    <!-- 品牌优势 -->
    <section class="sec" style="background:#fff">
      <div class="sec-hd">
        <div class="sec-tag">平台优势</div>
        <h2 class="sec-t">为什么选择我们？</h2>
      </div>
      <div class="feat-grid">
        <div class="feat-card" v-for="f in features" :key="f.title">
          <div class="feat-ic">{{ f.icon }}</div>
          <h4>{{ f.title }}</h4>
          <p>{{ f.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-c">
        <div class="footer-brand">
          <h3><div class="logo-i">T</div>TESOL Academy</h3>
          <p>面向少儿英语与商务英语的TESOL认证备考平台，帮助每一位有教学梦想的人实现职业转型。</p>
        </div>
        <div>
          <h4>课程方向</h4>
          <ul>
            <li><RouterLink to="/courses">少儿英语</RouterLink></li>
            <li><RouterLink to="/courses">商务英语</RouterLink></li>
            <li><a href="#">双证套餐</a></li>
          </ul>
        </div>
        <div>
          <h4>关于我们</h4>
          <ul>
            <li><a href="#">平台介绍</a></li>
            <li><a href="#">合作机构</a></li>
            <li><a href="#">师资团队</a></li>
          </ul>
        </div>
        <div>
          <h4>帮助支持</h4>
          <ul>
            <li><a href="#">常见问题</a></li>
            <li><a href="#">联系客服</a></li>
            <li><a href="#">用户协议</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-b">
        <span>© 2026 TESOL Academy. All rights reserved.</span>
        <span>ICP备案号：京ICP备2026XXXXXX号</span>
      </div>
    </footer>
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
const courseIcons: Record<string, string> = {
  children: '🧒',
  business: '💼'
}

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

const reviews = [
  { name: '李雪梅', role: '原银行职员 → 少儿英语教师', cert: 'TESOL-C 少儿英语认证', text: '从零基础到拿到TESOL少儿英语证书，只用了3个月。课程体系非常系统，老师讲解清晰，模拟考试帮了大忙。' },
  { name: '张伟', role: '原IT工程师 → 商务英语培训师', cert: 'TESOL-B 商务英语认证', text: '商务英语方向的课程帮我成功转型为外企培训师。案例教学法非常实用，现在月薪翻了一倍。' },
  { name: '王芳', role: '培训机构教师 → 教学主管', cert: 'TESOL-C + TESOL-B 双认证', text: '培训机构在职老师，考取TESOL证书后获得了更好的职位机会和薪资待遇。平台课程质量在线。' },
]

const features = [
  { icon: '🏅', title: '国际认证', desc: '对接权威TESOL发证机构，证书全球认可' },
  { icon: '👨‍🏫', title: '名师授课', desc: 'TESOL持证教师团队，平均8年以上教学经验' },
  { icon: '📱', title: '灵活学习', desc: '在线学习不受时空限制，随时随地提升' },
  { icon: '📊', title: '通过保障', desc: '95%以上考试通过率，未通过免费重修' },
]

onMounted(async () => {
  try {
    const data = await courseStore.fetchCourses()
    if (data?.length) courses.value = data
  } catch (e) {
    // 使用 mock 数据
  }
})

function goCourses(dir?: string) {
  if (dir) tab.value = dir
  router.push('/courses')
}

function goDetail(id: string) {
  router.push(`/course/${id}`)
}
</script>

<style scoped>
.home { padding-top: 68px; }

/* Hero */
.hero {
  padding: 140px 24px 90px;
  background: linear-gradient(135deg, #0F1F33, #1E3A5F 50%, #2D5A8A);
  position: relative; overflow: hidden;
}
.hero::before {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(circle at 20% 80%, rgba(232,119,34,.12) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(45,90,138,.15) 0%, transparent 50%);
}
.hero::after {
  content: ''; position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px);
  background-size: 60px 60px;
}
.hero-c {
  max-width: 1400px; margin: 0 auto;
  display: grid; grid-template-columns: 1fr 1fr; gap: 60px;
  align-items: center; position: relative; z-index: 1;
}
.hero-text h1 { font-size: 48px; font-weight: 700; line-height: 1.2; color: #fff; margin-bottom: 20px; letter-spacing: -1.5px; }
.hl { background: linear-gradient(135deg, #E87722, #F5A54D); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.hero-desc { font-size: 18px; color: rgba(255,255,255,.85); line-height: 1.7; margin-bottom: 36px; max-width: 480px; }
.hero-cta { display: flex; gap: 14px; flex-wrap: wrap; }
.hero-sts { display: flex; gap: 40px; margin-top: 48px; padding-top: 36px; border-top: 1px solid rgba(255,255,255,.12); }
.hero-sts div { text-align: left }
.hero-sts .v { font-size: 32px; font-weight: 700; color: #fff; }
.hero-sts .l { font-size: 13px; color: rgba(255,255,255,.6); margin-top: 4px; }
.hero-badge {
  display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
  background: rgba(255,255,255,.1); border-radius: 50px; font-size: 14px; font-weight: 500;
  margin-bottom: 24px; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.1);
}
.dot { width: 8px; height: 8px; background: #E87722; border-radius: 50%; animation: pulse 2s infinite; }
@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(1.2)} }

.hero-card {
  background: #fff; border-radius: 24px; padding: 28px;
  box-shadow: 0 20px 50px rgba(0,0,0,.2);
  transform: perspective(800px) rotateY(-4deg) rotateX(4deg);
  transition: all .3s;
}
.hero-card:hover { transform: perspective(800px) rotateY(0) rotateX(0); }
.hero-card-top { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.hero-card-ic { width: 50px; height: 50px; background: linear-gradient(135deg, #E87722, #F5A54D); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
.hero-card-t { font-size: 16px; font-weight: 600; color: #1A202C; }
.hero-card-s { font-size: 13px; color: #A0AEC0; }
.hero-card-hint { font-size: 14px; color: #718096; margin-bottom: 4px; }
.pbar { height: 8px; background: #EDF2F7; border-radius: 8px; overflow: hidden; margin: 12px 0; }
.pfill { height: 100%; background: linear-gradient(90deg, #1E3A5F, #E87722); border-radius: 8px; width: 68%; }
.pbar-info { display: flex; justify-content: space-between; font-size: 12px; color: #A0AEC0; }

/* Section */
.sec { padding: 90px 24px; }
.sec-hd { text-align: center; max-width: 640px; margin: 0 auto 56px; }
.sec-tag { display: inline-block; padding: 6px 14px; background: rgba(30,58,95,.07); color: #1E3A5F; font-size: 13px; font-weight: 600; border-radius: 50px; margin-bottom: 16px; }
.sec-t { font-size: 36px; font-weight: 700; color: #171923; margin-bottom: 14px; letter-spacing: -.5px; }
.sec-d { font-size: 16px; color: #718096; line-height: 1.7; }

/* Direction */
.dir-grid { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.dir-card { background: #fff; border-radius: 24px; padding: 40px; position: relative; overflow: hidden; transition: all .3s; border: 2px solid transparent; cursor: pointer; }
.dir-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(0,0,0,.1); border-color: #1E3A5F; }
.dir-ic { width: 72px; height: 72px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 36px; margin-bottom: 20px; }
.dir-card:first-child .dir-ic { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); box-shadow: 0 6px 20px rgba(30,58,95,.25); }
.dir-card:last-child .dir-ic { background: linear-gradient(135deg, #E87722, #F5A54D); box-shadow: 0 6px 20px rgba(232,119,34,.25); }
.dir-badge { display: inline-block; padding: 5px 10px; background: #EDF2F7; color: #718096; font-size: 12px; font-weight: 600; border-radius: 6px; margin-bottom: 12px; }
.dir-card h3 { font-size: 28px; font-weight: 700; color: #171923; margin-bottom: 10px; }
.desc { font-size: 15px; color: #718096; line-height: 1.7; margin-bottom: 20px; }
.dir-feats { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
.feat { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: #F7F9FC; border-radius: 6px; font-size: 13px; color: #4A5568; }
.ck { color: #22A06B; font-weight: 700; }
.dir-price { font-size: 32px; font-weight: 700; color: #171923; }
.dir-price s { font-size: 16px; color: #A0AEC0; margin-left: 8px; font-weight: 400; }

/* Courses */
.crs-bg { background: #F7F9FC; }
.crs-hd { max-width: 1400px; margin: 0 auto 32px; display: flex; align-items: center; justify-content: space-between; }
.crs-hd h2 { font-size: 24px; font-weight: 700; color: #171923; }
.tabs { display: flex; gap: 4px; background: #fff; padding: 4px; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
.tab { padding: 8px 18px; font-size: 14px; font-weight: 500; color: #718096; border-radius: 6px; transition: all .3s; cursor: pointer; }
.tab.on { background: #1E3A5F; color: #fff; }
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

/* Testimonials */
.test-sec { background: #1E3A5F; position: relative; overflow: hidden; }
.test-sec::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 10% 90%, rgba(232,119,34,.15) 0%, transparent 50%); }
.test-grid { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; position: relative; z-index: 1; }
.test-card { background: rgba(255,255,255,.07); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,.08); border-radius: 16px; padding: 28px; transition: all .3s; }
.test-card:hover { background: rgba(255,255,255,.11); transform: translateY(-3px); }
.test-av { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 16px; }
.test-card:nth-child(1) .test-av { background: linear-gradient(135deg, #E87722, #F5A54D); }
.test-card:nth-child(2) .test-av { background: linear-gradient(135deg, #6366F1, #818CF8); }
.test-card:nth-child(3) .test-av { background: linear-gradient(135deg, #22A06B, #34D399); }
.test-content { color: rgba(255,255,255,.88); font-size: 15px; line-height: 1.7; margin-bottom: 16px; }
.test-name { color: #fff; font-weight: 600; font-size: 15px; }
.test-role { color: rgba(255,255,255,.5); font-size: 13px; margin-top: 3px; }
.test-cert { display: inline-flex; align-items: center; gap: 5px; margin-top: 10px; padding: 4px 10px; background: rgba(34,160,107,.2); border-radius: 6px; font-size: 12px; color: #4ADE80; }

/* Features */
.feat-grid { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px; }
.feat-card { text-align: center; padding: 32px 20px; }
.feat-ic { width: 64px; height: 64px; background: linear-gradient(135deg, rgba(30,58,95,.08), rgba(30,58,95,.03)); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 16px; }
.feat-card h4 { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 6px; }
.feat-card p { font-size: 13px; color: #718096; line-height: 1.6; }

/* Footer */
.footer { background: #171923; color: rgba(255,255,255,.65); padding: 70px 24px 32px; }
.footer-c { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 48px; margin-bottom: 48px; }
.footer-brand { max-width: 280px; }
.footer-brand h3 { display: flex; align-items: center; gap: 10px; color: #fff; font-size: 20px; font-weight: 700; }
.logo-i { width: 38px; height: 38px; background: linear-gradient(135deg, #1E3A5F, #2D5A8A); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; font-size: 15px; }
.footer-brand p { font-size: 13px; line-height: 1.7; margin-top: 16px; }
.footer h4 { color: #fff; font-size: 15px; font-weight: 600; margin-bottom: 16px; }
.footer ul { list-style: none; }
.footer li { margin-bottom: 10px; }
.footer li a { color: rgba(255,255,255,.55); font-size: 13px; transition: all .3s; }
.footer li a:hover { color: #E87722; }
.footer-b { max-width: 1100px; margin: 0 auto; padding-top: 32px; border-top: 1px solid rgba(255,255,255,.08); font-size: 13px; display: flex; justify-content: space-between; }

/* Buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; text-decoration: none; border: none; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; box-shadow: 0 3px 12px rgba(30,58,95,.35); }
.btn-p:hover { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(30,58,95,.45); }
.btn-a { background: linear-gradient(135deg, #E87722, #F5A54D); color: #fff; box-shadow: 0 3px 12px rgba(232,119,34,.35); }
.btn-a:hover { transform: translateY(-1px); }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-lg { padding: 14px 30px; font-size: 16px; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
