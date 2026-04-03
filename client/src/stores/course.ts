import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from './auth'

const api = () => {
  const auth = useAuthStore()
  return auth.api
}

export const useCourseStore = defineStore('course', () => {
  const courses = ref<any[]>([])
  const currentCourse = ref<any>(null)

  async function fetchCourses(direction?: string) {
    const params = direction ? { params: { direction } } : {}
    const res = await api().get('/courses', params)
    courses.value = res.data
    return res.data
  }

  async function fetchCourse(id: string) {
    const res = await api().get(`/courses/${id}`)
    currentCourse.value = res.data
    return res.data
  }

  return { courses, currentCourse, fetchCourses, fetchCourse }
})

export const useOrderStore = defineStore('order', () => {
  const orders = ref<any[]>([])

  async function fetchOrders() {
    const res = await api().get('/orders')
    orders.value = res.data
    return res.data
  }

  async function createOrder(courseId: string) {
    const res = await api().post('/orders', { courseId })
    return res.data
  }

  async function payOrder(orderId: string, paymentMethod: string) {
    const res = await api().post(`/orders/${orderId}/pay`, { paymentMethod })
    return res.data
  }

  return { orders, fetchOrders, createOrder, payOrder }
})

export const useProgressStore = defineStore('progress', () => {
  const myCourses = ref<any[]>([])

  async function fetchMyCourses() {
    const res = await api().get('/progress/my-courses')
    myCourses.value = res.data
    return res.data
  }

  async function updateLessonProgress(lessonId: string, watchedSeconds: number, status: string) {
    const res = await api().post(`/progress/lesson/${lessonId}`, { watchedSeconds, status })
    return res.data
  }

  return { myCourses, fetchMyCourses, updateLessonProgress }
})
