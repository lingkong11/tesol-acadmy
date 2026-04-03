import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Token 拦截器
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isLoggedIn = computed(() => !!token.value)

  async function login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password })
    token.value = data.accessToken
    user.value = data.user
    localStorage.setItem('token', data.accessToken)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  }

  async function register(payload: { email: string; password: string; nickname?: string; phone?: string }) {
    const { data } = await api.post('/auth/register', payload)
    token.value = data.accessToken
    user.value = data.user
    localStorage.setItem('token', data.accessToken)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isLoggedIn, login, register, logout, api }
})

export const useCourseStore = defineStore('course', () => {
  const courses = ref<any[]>([])
  const currentCourse = ref<any>(null)

  async function fetchCourses(direction?: string) {
    const params = direction ? { params: { direction } } : {}
    const res = await api.get('/courses', params)
    courses.value = res.data
    return res.data
  }

  async function fetchCourse(id: string) {
    const res = await api.get(`/courses/${id}`)
    currentCourse.value = res.data
    return res.data
  }

  return { courses, currentCourse, fetchCourses, fetchCourse }
})

export const useOrderStore = defineStore('order', () => {
  const orders = ref<any[]>([])

  async function fetchOrders() {
    const res = await api.get('/orders')
    orders.value = res.data
    return res.data
  }

  async function createOrder(courseId: string) {
    const res = await api.post('/orders', { courseId })
    return res.data
  }

  async function payOrder(orderId: string, paymentMethod: string) {
    const res = await api.post(`/orders/${orderId}/pay`, { paymentMethod })
    return res.data
  }

  return { orders, fetchOrders, createOrder, payOrder }
})

export const useProgressStore = defineStore('progress', () => {
  const myCourses = ref<any[]>([])

  async function fetchMyCourses() {
    const res = await api.get('/progress/my-courses')
    myCourses.value = res.data
    return res.data
  }

  async function updateLessonProgress(lessonId: string, watchedSeconds: number, status: string) {
    const res = await api.post(`/progress/lesson/${lessonId}`, { watchedSeconds, status })
    return res.data
  }

  return { myCourses, fetchMyCourses, updateLessonProgress }
})

export const useNoteStore = defineStore('note', () => {
  const notes = ref<any[]>([])

  async function fetchNotes(courseId?: string) {
    const params = courseId ? { params: { courseId } } : {}
    const res = await api.get('/notes', params)
    notes.value = res.data
    return res.data
  }

  async function createNote(data: { courseId?: string; lessonId?: string; content: string }) {
    const res = await api.post('/notes', data)
    notes.value.unshift(res.data)
    return res.data
  }

  async function updateNote(id: string, content: string) {
    const res = await api.put(`/notes/${id}`, { content })
    const idx = notes.value.findIndex(n => n.id === id)
    if (idx !== -1) notes.value[idx] = res.data
    return res.data
  }

  async function deleteNote(id: string) {
    await api.delete(`/notes/${id}`)
    notes.value = notes.value.filter(n => n.id !== id)
  }

  return { notes, fetchNotes, createNote, updateNote, deleteNote }
})

export const useQuestionStore = defineStore('question', () => {
  const questions = ref<any[]>([])
  const currentQuestion = ref<any>(null)
  const result = ref<any>(null)

  async function fetchQuestions(courseId: string, chapterId?: string) {
    const params: any = {}
    if (chapterId) params.chapterId = chapterId
    const res = await api.get(`/questions/course/${courseId}`, { params })
    questions.value = res.data
    return res.data
  }

  async function submitAnswer(questionId: string, userAnswer: string) {
    const res = await api.post(`/questions/submit/${questionId}`, { userAnswer })
    result.value = res.data
    return res.data
  }

  async function getRandomQuestions(courseId: string, count: number = 10) {
    const res = await api.get(`/questions/random/${courseId}`, { params: { count } })
    questions.value = res.data
    return res.data
  }

  return { questions, currentQuestion, result, fetchQuestions, submitAnswer, getRandomQuestions }
})