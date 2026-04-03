import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/Home.vue')
    },
    {
      path: '/courses',
      name: 'Courses',
      component: () => import('@/views/Courses.vue')
    },
    {
      path: '/course/:id',
      name: 'CourseDetail',
      component: () => import('@/views/CourseDetail.vue')
    },
    {
      path: '/learn/:courseId/:lessonId?',
      name: 'Learn',
      component: () => import('@/views/Learn.vue')
    },
    {
      path: '/my-courses',
      name: 'MyCourses',
      component: () => import('@/views/MyCourses.vue')
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/Profile.vue')
    },
    {
      path: '/orders',
      name: 'Orders',
      component: () => import('@/views/Orders.vue')
    }
  ]
})

export default router