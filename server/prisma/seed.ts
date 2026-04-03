import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // 1. 创建测试用户
  const hashedPassword = await bcrypt.hash('123456', 10)

  const testUser = await prisma.user.upsert({
    where: { email: 'test@tesol.com' },
    update: {},
    create: {
      email: 'test@tesol.com',
      password: hashedPassword,
      nickname: '张三',
      userType: 'PREMIUM',
      direction: 'children',
    },
  })
  console.log('✅ User created:', testUser.email)

  // 2. 创建课程
  const courses = [
    {
      id: 'course-children-full',
      title: '少儿英语全程班',
      description: 'TESOL-C认证课程，专为希望成为少儿英语教师的学员设计。涵盖二语习得理论基础、少儿英语教学法、自然拼读、绘本教学、游戏化教学等核心模块。',
      direction: 'children',
      price: 3999,
      oldPrice: 5999,
      chapterCount: 80,
      students: 2341,
      rating: 4.9,
      tag: '热门',
      isFree: false,
      status: 'PUBLISHED',
    },
    {
      id: 'course-business-full',
      title: '商务英语全程班',
      description: 'TESOL-B认证课程，面向职场商务场景。涵盖商务写作、演讲谈判、跨文化沟通、案例教学等实用技能。',
      direction: 'business',
      price: 4499,
      oldPrice: 6499,
      chapterCount: 75,
      students: 1856,
      rating: 4.8,
      tag: '',
      isFree: false,
      status: 'PUBLISHED',
    },
    {
      id: 'course-phonics',
      title: '自然拼读法专项',
      description: 'Phonics教学法精讲，从字母音到复杂拼读规则，系统掌握自然拼读教学技能。',
      direction: 'children',
      price: 999,
      oldPrice: 1499,
      chapterCount: 20,
      students: 3420,
      rating: 4.9,
      tag: '新课',
      isFree: false,
      status: 'PUBLISHED',
    },
    {
      id: 'course-picturebook',
      title: '绘本教学实操课',
      description: '如何用绘本教英语？从选书到教学，全流程实操训练。',
      direction: 'children',
      price: 799,
      oldPrice: 1199,
      chapterCount: 15,
      students: 1680,
      rating: 4.8,
      tag: '',
      isFree: false,
      status: 'PUBLISHED',
    },
    {
      id: 'course-presentation',
      title: '商务演讲与谈判',
      description: '商务场景教学技能提升，演讲技巧与谈判策略实战训练。',
      direction: 'business',
      price: 899,
      oldPrice: 1299,
      chapterCount: 18,
      students: 980,
      rating: 4.7,
      tag: '',
      isFree: false,
      status: 'PUBLISHED',
    },
    {
      id: 'course-combo',
      title: '双证精品套餐',
      description: 'TESOL-C + TESOL-B 双证套餐，涵盖少儿英语和商务英语两个方向，性价比最高。',
      direction: 'children',
      price: 6999,
      oldPrice: 10498,
      chapterCount: 155,
      students: 652,
      rating: 4.9,
      tag: '推荐',
      isFree: false,
      status: 'PUBLISHED',
    },
  ]

  for (const c of courses) {
    await prisma.course.upsert({
      where: { id: c.id },
      update: c,
      create: c,
    })
    console.log(`✅ Course: ${c.title}`)
  }

  // 3. 创建章节和课时
  const chapterTemplates = [
    {
      courseId: 'course-children-full',
      chapters: [
        {
          title: '第一章 TESOL教学法入门',
          sortOrder: 1,
          isFree: true,
          lessons: [
            { title: '1.1 什么是TESOL', sortOrder: 1, duration: 750, isFree: true },
            { title: '1.2 第二语言习得理论', sortOrder: 2, duration: 920, isFree: false },
            { title: '1.3 TTT教学法基础', sortOrder: 3, duration: 1125, isFree: false },
            { title: '1.4 教学实践概述', sortOrder: 4, duration: 370, isFree: false },
          ],
        },
        {
          title: '第二章 少儿英语教学法',
          sortOrder: 2,
          isFree: false,
          lessons: [
            { title: '2.1 少儿心理与行为管理', sortOrder: 1, duration: 860, isFree: false },
            { title: '2.2 游戏化教学设计', sortOrder: 2, duration: 770, isFree: false },
            { title: '2.3 全身反应法TPR', sortOrder: 3, duration: 690, isFree: false },
            { title: '2.4 任务型教学法', sortOrder: 4, duration: 820, isFree: false },
            { title: '2.5 课堂管理技巧', sortOrder: 5, duration: 620, isFree: false },
            { title: '2.6 教案编写实训', sortOrder: 6, duration: 930, isFree: false },
          ],
        },
        {
          title: '第三章 自然拼读法',
          sortOrder: 3,
          isFree: false,
          lessons: [
            { title: '3.1 Phonics基础原理', sortOrder: 1, duration: 790, isFree: false },
            { title: '3.2 字母音与字母名', sortOrder: 2, duration: 705, isFree: false },
            { title: '3.3 CVC单词拼读', sortOrder: 3, duration: 750, isFree: false },
            { title: '3.4 元音字母组合', sortOrder: 4, duration: 860, isFree: false },
            { title: '3.5 拼读教学实操', sortOrder: 5, duration: 795, isFree: false },
          ],
        },
        {
          title: '第四章 绘本教学',
          sortOrder: 4,
          isFree: false,
          lessons: [
            { title: '4.1 绘本选书原则', sortOrder: 1, duration: 720, isFree: false },
            { title: '4.2 绘本朗读技巧', sortOrder: 2, duration: 870, isFree: false },
            { title: '4.3 延伸活动设计', sortOrder: 3, duration: 790, isFree: false },
            { title: '4.4 主题绘本实操', sortOrder: 4, duration: 740, isFree: false },
          ],
        },
      ],
    },
  ]

  for (const ct of chapterTemplates) {
    for (const ch of ct.chapters) {
      const chapter = await prisma.chapter.upsert({
        where: { id: `${ct.courseId}-ch${ch.sortOrder}` },
        update: { title: ch.title, sortOrder: ch.sortOrder, isFree: ch.isFree },
        create: {
          id: `${ct.courseId}-ch${ch.sortOrder}`,
          courseId: ct.courseId,
          title: ch.title,
          sortOrder: ch.sortOrder,
          isFree: ch.isFree,
        },
      })

      for (const ls of ch.lessons) {
        await prisma.lesson.upsert({
          where: { id: `${chapter.id}-ls${ls.sortOrder}` },
          update: { title: ls.title, sortOrder: ls.sortOrder, duration: ls.duration, isFree: ls.isFree },
          create: {
            id: `${chapter.id}-ls${ls.sortOrder}`,
            chapterId: chapter.id,
            title: ls.title,
            sortOrder: ls.sortOrder,
            duration: ls.duration,
            isFree: ls.isFree,
          },
        })
      }
    }
    console.log(`✅ Chapters created for: ${ct.courseId}`)
  }

  // 4. 创建测试订单
  const order = await prisma.order.upsert({
    where: { id: 'order-test-001' },
    update: { status: 'PAID', paidAt: new Date() },
    create: {
      id: 'order-test-001',
      userId: testUser.id,
      courseId: 'course-children-full',
      amount: 3999,
      status: 'PAID',
      paymentMethod: 'wechat',
      paidAt: new Date(),
    },
  })
  console.log('✅ Order created')

  console.log('\n🎉 Seeding complete!')
  console.log('\n📋 Test Account:')
  console.log('   Email: test@tesol.com')
  console.log('   Password: 123456')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
