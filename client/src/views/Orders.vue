<template>
  <div class="page-wrap">
    <div class="orders">
      <div class="orders-top">
        <span class="back-btn" @click="router.push('/profile')">←</span>
        <h2>我的订单</h2>
      </div>

      <div class="ord-card" v-for="o in orders" :key="o.id">
        <div class="ord-hd">
          <span class="ord-no">订单号：{{ o.id?.slice(0,8).toUpperCase() || o.orderNo }}</span>
          <span class="ord-status" :class="o.status">{{ o.statusText }}</span>
        </div>
        <div class="ord-body">
          <div class="ord-cover c1">{{ o.course?.direction === 'children' ? '🧒' : '💼' }}</div>
          <div>
            <div class="ord-name">{{ o.course?.title || o.name }}</div>
            <div class="ord-time">{{ formatDate(o.createdAt || o.time) }}</div>
          </div>
        </div>
        <div class="ord-ft">
          <div class="ord-amount">{{ o.course ? `¥${o.course.price}` : o.amount }}</div>
          <div class="ord-acts" v-if="o.status === 'paid'">
            <button class="btn btn-o btn-sm">再次购买</button>
            <button class="btn btn-o btn-sm">开发票</button>
          </div>
          <div class="ord-acts" v-else>
            <button class="btn btn-p btn-sm">去支付</button>
            <button class="btn btn-o btn-sm">取消订单</button>
          </div>
        </div>
      </div>

      <!-- Mock -->
      <div class="ord-card" v-if="!orders.length">
        <div class="ord-hd">
          <span class="ord-no">订单号：202604020001</span>
          <span class="ord-status paid">已支付</span>
        </div>
        <div class="ord-body">
          <div class="ord-cover c1">🧒</div>
          <div>
            <div class="ord-name">少儿英语全程班</div>
            <div class="ord-time">2026-04-02 18:30</div>
          </div>
        </div>
        <div class="ord-ft">
          <div class="ord-amount">¥3,999</div>
          <div class="ord-acts">
            <button class="btn btn-o btn-sm">再次购买</button>
            <button class="btn btn-o btn-sm">开发票</button>
          </div>
        </div>
      </div>
      <div class="ord-card" v-if="!orders.length">
        <div class="ord-hd">
          <span class="ord-no">订单号：202603250003</span>
          <span class="ord-status pending">待支付</span>
        </div>
        <div class="ord-body">
          <div class="ord-cover c2">💼</div>
          <div>
            <div class="ord-name">商务英语全程班</div>
            <div class="ord-time">2026-03-25 14:22</div>
          </div>
        </div>
        <div class="ord-ft">
          <div class="ord-amount">¥4,499</div>
          <div class="ord-acts">
            <button class="btn btn-p btn-sm">去支付</button>
            <button class="btn btn-o btn-sm">取消订单</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'

const router = useRouter()
const orderStore = useOrderStore()
const orders = ref<any[]>([])

function formatDate(d?: string) {
  if (!d) return ''
  return new Date(d).toLocaleString('zh-CN')
}

onMounted(async () => {
  try {
    const data = await orderStore.fetchOrders()
    if (data?.length) orders.value = data
  } catch {}
})
</script>

<style scoped>
.page-wrap { padding-top: 68px; min-height: 100vh; background: #F7F9FC; }
.orders { padding: 40px 24px; max-width: 1000px; margin: 0 auto; }
.orders-top { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
.back-btn { color: #A0AEC0; font-size: 20px; cursor: pointer; transition: all .3s; }
.back-btn:hover { color: #1E3A5F; }
.orders-top h2 { font-size: 24px; font-weight: 700; color: #171923; }
.ord-card { background: #fff; border-radius: 16px; padding: 24px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.ord-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.ord-no { font-size: 13px; color: #A0AEC0; }
.ord-status { padding: 4px 12px; border-radius: 50px; font-size: 12px; font-weight: 600; }
.ord-status.paid { background: rgba(34,160,107,.1); color: #22A06B; }
.ord-status.pending { background: rgba(245,166,35,.1); color: #F5A623; }
.ord-body { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-top: 1px solid #EDF2F7; border-bottom: 1px solid #EDF2F7; }
.ord-cover { width: 80px; height: 60px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }
.ord-cover.c1 { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); }
.ord-cover.c2 { background: linear-gradient(135deg, #E87722, #F5A54D); }
.ord-name { font-size: 15px; font-weight: 600; color: #1A202C; }
.ord-time { font-size: 12px; color: #A0AEC0; margin-top: 4px; }
.ord-ft { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; }
.ord-amount { font-size: 20px; font-weight: 700; color: #1E3A5F; }
.ord-acts { display: flex; gap: 8px; }
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; font-size: 14px; font-weight: 600; border-radius: 10px; transition: all .3s; white-space: nowrap; cursor: pointer; border: none; }
.btn-p { background: linear-gradient(135deg, #1E3A5F, #2D5A8A); color: #fff; }
.btn-o { border: 1.5px solid #E2E8F0; color: #4A5568; background: #fff; }
.btn-sm { padding: 8px 16px; font-size: 13px; }
</style>
