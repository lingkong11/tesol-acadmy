<template>
  <div class="result-page">
    <div class="result-container">
      <!-- 成功 -->
      <div v-if="status === 'success'" class="result-card success">
        <div class="result-icon">
          <div class="icon-circle success-circle">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M10 20L17 27L30 13" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
        <h2 class="result-title">支付成功</h2>
        <p class="result-desc">恭喜你！课程已成功解锁，快去开始学习吧</p>

        <div class="result-info" v-if="orderInfo">
          <div class="info-row">
            <span class="info-label">课程名称</span>
            <span class="info-value">{{ orderInfo.courseTitle }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">订单号</span>
            <span class="info-value">{{ orderInfo.orderId }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">支付金额</span>
            <span class="info-value price">¥{{ orderInfo.amount }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">支付方式</span>
            <span class="info-value">{{ paymentMethodLabel }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">支付时间</span>
            <span class="info-value">{{ orderInfo.payTime }}</span>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn btn-p btn-lg" @click="goToCourse">立即学习</button>
          <button class="btn btn-o btn-lg" @click="router.push('/my-courses')">查看我的课程</button>
        </div>
      </div>

      <!-- 失败 -->
      <div v-else-if="status === 'fail'" class="result-card fail">
        <div class="result-icon">
          <div class="icon-circle fail-circle">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M13 13L27 27M27 13L13 27" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
            </svg>
          </div>
        </div>
        <h2 class="result-title">支付失败</h2>
        <p class="result-desc">很抱歉，支付未能完成，请重试</p>

        <div class="result-actions">
          <button class="btn btn-p btn-lg" @click="retryPay">重新支付</button>
          <button class="btn btn-o btn-lg" @click="router.push('/orders')">查看订单</button>
        </div>
      </div>

      <!-- 等待中 -->
      <div v-else class="result-card pending">
        <div class="result-icon">
          <div class="icon-circle pending-circle">
            <div class="spinner"></div>
          </div>
        </div>
        <h2 class="result-title">支付处理中</h2>
        <p class="result-desc">正在确认支付结果，请稍候...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const status = ref<'success' | 'fail' | 'pending'>('pending')
const orderInfo = ref<any>(null)
const courseId = ref('')
const orderId = ref('')
const paymentMethod = ref('')

const paymentMethodLabel = computed(() => {
  const map: Record<string, string> = { wechat: '微信支付', alipay: '支付宝' }
  return map[paymentMethod.value] || paymentMethod.value
})

function goToCourse() {
  if (courseId.value) router.push(`/learn/${courseId.value}`)
  else router.push('/my-courses')
}

function retryPay() {
  if (courseId.value) router.push(`/checkout/${courseId.value}`)
  else router.push('/courses')
}

onMounted(async () => {
  courseId.value = (route.query.courseId as string) || ''
  orderId.value = (route.query.orderId as string) || ''
  paymentMethod.value = (route.query.method as string) || 'wechat'

  const resultStatus = (route.query.status as string) || 'success'
  const amount = (route.query.amount as string) || '0'

  // 模拟支付结果确认
  await new Promise(r => setTimeout(r, 1500))

  if (resultStatus === 'success') {
    status.value = 'success'
    orderInfo.value = {
      courseTitle: (route.query.title as string) || '课程',
      orderId: orderId.value || 'N/A',
      amount: amount,
      payTime: new Date().toLocaleString('zh-CN')
    }
  } else {
    status.value = 'fail'
  }
})
</script>

<style scoped>
.result-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0F1923 0%, #1A2942 50%, #1E3A5F 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}
.result-container { width: 100%; max-width: 480px; }
.result-card {
  background: #fff; border-radius: 20px; padding: 40px 32px;
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
  text-align: center;
}
.result-icon { margin-bottom: 24px; }
.icon-circle {
  width: 72px; height: 72px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
}
.success-circle { background: linear-gradient(135deg, #48BB78, #38A169); box-shadow: 0 4px 20px rgba(72,187,120,.4); }
.fail-circle { background: linear-gradient(135deg, #FC8181, #E53E3E); box-shadow: 0 4px 20px rgba(229,62,62,.4); }
.pending-circle { background: linear-gradient(135deg, #63B3ED, #3182CE); box-shadow: 0 4px 20px rgba(49,130,206,.4); }

.spinner {
  width: 32px; height: 32px; border: 3px solid rgba(255,255,255,.3);
  border-top-color: #fff; border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.result-title { font-size: 24px; font-weight: 700; color: #1A202C; margin-bottom: 8px; }
.result-desc { font-size: 14px; color: #718096; margin-bottom: 24px; }
.result-info { text-align: left; background: #F7F9FC; border-radius: 12px; padding: 16px; margin-bottom: 24px; }
.info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #E2E8F0; }
.info-row:last-child { border-bottom: none; }
.info-label { font-size: 13px; color: #718096; }
.info-value { font-size: 13px; color: #2D3748; font-weight: 500; }
.info-value.price { color: #E87722; font-size: 16px; font-weight: 700; }
.result-actions { display: flex; gap: 12px; }
.result-actions .btn { flex: 1; }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px;
  transition: all .3s; white-space: nowrap; cursor: pointer; border: none;
}
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; box-shadow: 0 3px 12px rgba(30,58,95,.35); }
.btn-p:hover { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(30,58,95,.45); }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-o:hover { border-color: #1E3A5F; color: #1E3A5F; }
.btn-lg { padding: 14px 30px; font-size: 16px; }
</style>
