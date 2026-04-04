<template>
  <div class="page-wrap">
    <div class="checkout-page">
      <!-- 订单确认 -->
      <div class="checkout-card">
        <div class="cc-title">确认订单</div>
        
        <!-- 课程信息 -->
        <div class="cc-course" v-if="course">
          <div class="cc-course-name">{{ course.title }}</div>
          <div class="cc-course-meta">{{ course.chapterCount }}课时 · {{ course.students }}人学习</div>
        </div>
        
        <!-- 价格 -->
        <div class="cc-price">
          <span class="cc-price-label">应付金额</span>
          <span class="cc-price-value">¥{{ course?.price || 0 }}</span>
        </div>
        
        <!-- 支付方式 -->
        <div class="cc-payment">
          <div class="cc-payment-title">选择支付方式</div>
          <div class="cc-payment-methods">
            <div class="pm-item" :class="{ active: paymentMethod === 'wechat' }" @click="paymentMethod = 'wechat'">
              <span class="pm-icon">💚</span>
              <span class="pm-name">微信支付</span>
            </div>
            <div class="pm-item" :class="{ active: paymentMethod === 'alipay' }" @click="paymentMethod = 'alipay'">
              <span class="pm-icon">🔵</span>
              <span class="pm-name">支付宝</span>
            </div>
          </div>
        </div>
        
        <!-- 确认按钮 -->
        <button class="cc-submit" @click="handlePay" :disabled="loading">
          {{ loading ? '处理中...' : '确认支付 ¥' + (course?.price || 0) }}
        </button>
        
        <!-- 支付结果 -->
        <div class="cc-result" v-if="payResult">
          <div class="cc-result-icon">{{ payResult.success ? '✅' : '❌' }}</div>
          <div class="cc-result-text">{{ payResult.success ? '支付成功' : '支付失败' }}</div>
          <div class="cc-result-order">订单号: {{ payResult.orderId }}</div>
          <button class="cc-result-btn" @click="goToMyCourses">查看我的课程</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const courseId = route.params.courseId as string
const course = ref<any>(null)
const paymentMethod = ref('wechat')
const loading = ref(false)
const payResult = ref<any>(null)

async function loadCourse() {
  try {
    const res = await authStore.api.get(`/courses/${courseId}`)
    course.value = res.data
  } catch (e) {
    console.error('加载课程失败', e)
  }
}

async function handlePay() {
  if (!authStore.isLoggedIn) {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
    return
  }
  
  loading.value = true
  try {
    const res = await authStore.api.post('/payment/create', {
      courseId,
      paymentMethod: paymentMethod.value
    })
    payResult.value = res.data.payment
    
    // 模拟支付成功（实际应该跳转第三方）
    if (payResult.value.success) {
      setTimeout(() => {
        router.push({
          path: '/payment/result',
          query: {
            status: 'success',
            courseId,
            orderId: payResult.value.orderId,
            amount: course.value?.price,
            method: paymentMethod.value,
            title: course.value?.title
          }
        })
      }, 2000)
    }
  } catch (e: any) {
    alert(e.response?.data?.message || '支付失败')
  } finally {
    loading.value = false
  }
}

function goToMyCourses() {
  router.push('/my-courses')
}

onMounted(() => {
  if (authStore.isLoggedIn) {
    loadCourse()
  } else {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: 'login' }))
  }
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; }
.checkout-page { max-width: 600px; margin: 40px auto; padding: 0 20px; }

.checkout-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,.08); }

.cc-title { font-size: 20px; font-weight: 600; margin-bottom: 20px; text-align: center; }

.cc-course { padding: 16px; background: #F7F9FC; border-radius: 12px; margin-bottom: 20px; }
.cc-course-name { font-size: 16px; font-weight: 600; margin-bottom: 8px; }
.cc-course-meta { font-size: 13px; color: #718096; }

.cc-price { display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-bottom: 1px solid #E2E8F0; margin-bottom: 20px; }
.cc-price-label { font-size: 14px; color: #718096; }
.cc-price-value { font-size: 24px; font-weight: 700; color: #E87722; }

.cc-payment-title { font-size: 14px; margin-bottom: 12px; }
.cc-payment-methods { display: flex; gap: 12px; }
.pm-item { flex: 1; display: flex; align-items: center; gap: 8px; padding: 14px; border: 2px solid #E2E8F0; border-radius: 10px; cursor: pointer; transition: all .2s; }
.pm-item:hover { border-color: #1E3A5F; }
.pm-item.active { border-color: #1E3A5F; background: rgba(30,58,95,.05); }
.pm-icon { font-size: 24px; }
.pm-name { font-size: 14px; }

.cc-submit { width: 100%; padding: 16px; font-size: 16px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #1E3A5F, #2D5A8A); border: none; border-radius: 12px; cursor: pointer; margin-top: 20px; }
.cc-submit:disabled { opacity: .6; }

.cc-result { margin-top: 24px; text-align: center; padding: 24px; background: #F7F9FC; border-radius: 12px; }
.cc-result-icon { font-size: 48px; margin-bottom: 12px; }
.cc-result-text { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
.cc-result-order { font-size: 13px; color: #718096; margin-bottom: 16px; }
.cc-result-btn { padding: 10px 24px; background: #1E3A5F; color: #fff; border: none; border-radius: 8px; cursor: pointer; }
</style>