import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('@/views/Home.vue') },
    { path: '/courses', name: 'Courses', component: () => import('@/views/Courses.vue') },
    { path: '/course/:id', name: 'CourseDetail', component: () => import('@/views/CourseDetail.vue') },
    { path: '/checkout/:courseId', name: 'Checkout', component: () => import('@/views/Checkout.vue') },
    { path: '/learn/:courseId/:lessonId?', name: 'Learn', component: () => import('@/views/Learn.vue') },
    { path: '/my-courses', name: 'MyCourses', component: () => import('@/views/MyCourses.vue') },
    { path: '/practice/:courseId', name: 'Practice', component: () => import('@/views/Practice.vue') },
    { path: '/profile', name: 'Profile', component: () => import('@/views/Profile.vue') },
    { path: '/orders', name: 'Orders', component: () => import('@/views/Orders.vue') },
    { path: '/quiz/:courseId', name: 'Quiz', component: () => import('@/views/Quiz.vue') },
    { path: '/register', name: 'Register', component: () => import('@/views/Register.vue') },
    { path: '/payment/result', name: 'PaymentResult', component: () => import('@/views/PaymentResult.vue') },
    { path: '/admin', name: 'AdminDashboard', component: () => import('@/views/AdminDashboard.vue') }
  ]
})

export default router