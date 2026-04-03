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

  // 5. 创建测试题目（扩展题库）
  const questions = [
    // ===== 少儿英语全程班 =====
    {
      id: 'q-001',
      courseId: 'course-children-full',
      type: 'CHOICE',
      question: '以下哪项不属于第二语言习得理论中的输入假设？',
      options: JSON.stringify(['i+1理论', '情感过滤假设', '输出假设', '硬件假设']),
      answer: 'D',
      explanation: '输入假设(i+1)、情感过滤假设和输出假设均属SLA理论，硬件假设不存在。',
      difficulty: 2,
    },
    {
      id: 'q-002',
      courseId: 'course-children-full',
      type: 'TRUE_FALSE',
      question: 'TPR（全身反应法）主要适用于成人学习者。',
      options: null,
      answer: 'FALSE',
      explanation: 'TPR由James Asher创立，通过身体动作辅助语言习得，最适合儿童和初学者。',
      difficulty: 1,
    },
    {
      id: 'q-003',
      courseId: 'course-children-full',
      type: 'CHOICE',
      question: '在自然拼读教学中，以下哪个字母组合发长元音/iː/？',
      options: JSON.stringify(['ee', 'ea', 'e', 'ed']),
      answer: 'A',
      explanation: 'ee 和 ea 都发长元音 /iː/，ee 是最典型的拼写形式。',
      difficulty: 2,
    },
    {
      id: 'q-004',
      courseId: 'course-children-full',
      type: 'CHOICE',
      question: '绘本教学中最重要的是？',
      options: JSON.stringify(['绘本价格', '图片精美度', '文字难度匹配', '出版社知名度']),
      answer: 'C',
      explanation: '选择绘本时应考虑学习者的阅读水平，难度匹配是最关键的。',
      difficulty: 2,
    },
    {
      id: 'q-005',
      courseId: 'course-children-full',
      type: 'ESSAY',
      question: '请简述游戏化教学在少儿英语课堂中的应用原则。',
      options: null,
      answer: '1) 与教学目标紧密结合 2) 适度竞争 3) 即时反馈 4) 年龄适配',
      explanation: '游戏化教学应服务于教学目标，不能为游戏而游戏。',
      difficulty: 3,
    },
    {
      id: 'q-006',
      courseId: 'course-children-full',
      type: 'CHOICE',
      question: 'TESOL 四个核心技能模块不包含以下哪项？',
      options: JSON.stringify(['听力教学', '烹饪技能', '口语教学', '阅读教学']),
      answer: 'B',
      explanation: 'TESOL核心技能：听力、口语、阅读、写作，不含烹饪技能。',
      difficulty: 1,
    },
    {
      id: 'q-007',
      courseId: 'course-children-full',
      type: 'TRUE_FALSE',
      question: 'Krashen 的监控假说认为学习者能够自主监控语言输出。',
      options: null,
      answer: 'TRUE',
      explanation: '监控假说认为学习者可以用已学规则监控和修正语言输出。',
      difficulty: 3,
    },
    {
      id: 'q-008',
      courseId: 'course-children-full',
      type: 'CHOICE',
      question: 'CLT（交际教学法）的核心原则是？',
      options: JSON.stringify(['语法翻译', '通过交际活动学习', '机械操练', '死记硬背']),
      answer: 'B',
      explanation: 'CLT强调通过真实交际活动培养语言运用能力，而非孤立的语法训练。',
      difficulty: 2,
    },
    // ===== 商务英语全程班 =====
    {
      id: 'q-b001',
      courseId: 'course-business-full',
      type: 'CHOICE',
      question: 'Business English 教学区别于普通英语教学的关键是？',
      options: JSON.stringify(['词汇量更大', '场景化与专业性', '语法更复杂', '发音更标准']),
      answer: 'B',
      explanation: '商务英语的核心是针对特定职场场景的专业语言能力培养。',
      difficulty: 1,
    },
    {
      id: 'q-b002',
      courseId: 'course-business-full',
      type: 'CHOICE',
      question: '在跨文化沟通中，以下哪种行为最容易产生误解？',
      options: JSON.stringify(['直接表达需求', '委婉表达需求', '非言语沟通差异', '书面沟通']),
      answer: 'C',
      explanation: '不同文化对肢体语言、空间距离、眼神接触等非言语行为的理解差异巨大。',
      difficulty: 2,
    },
    {
      id: 'q-b003',
      courseId: 'course-business-full',
      type: 'TRUE_FALSE',
      question: '商务谈判中，最先提出的报价通常具有锚定效应。',
      options: null,
      answer: 'TRUE',
      explanation: '锚定效应：最初报价会影后续谈判区间，即使对方知道也可能受影响。',
      difficulty: 2,
    },
    {
      id: 'q-b004',
      courseId: 'course-business-full',
      type: 'ESSAY',
      question: '请阐述ESP（专门用途英语）与General English的区别。',
      options: null,
      answer: 'ESP针对特定职业或学术目的，如商务英语、医学英语；General English培养综合语言能力，无特定目的。',
      explanation: 'ESP强调需求分析、真实性语料和目标导向教学。',
      difficulty: 3,
    },
    // ===== 自然拼读法专项 =====
    {
      id: 'q-p001',
      courseId: 'course-phonics',
      type: 'CHOICE',
      question: 'Phonics 教学中，"blending"（混合）指的是？',
      options: JSON.stringify(['拆分音素', '将音素合成单词', '朗读课文', '默写单词']),
      answer: 'B',
      explanation: 'Blending是将孤立的音素按顺序混合读出，形成完整单词。',
      difficulty: 1,
    },
    {
      id: 'q-p002',
      courseId: 'course-phonics',
      type: 'CHOICE',
      question: 'CVC结构指的是？',
      options: JSON.stringify(['辅元辅结构', '元音字母组合', '辅音字母组合', '元音辅音混合']),
      answer: 'A',
      explanation: 'CVC = Consonant-Vowel-Consonant，如cat, bed, sit。',
      difficulty: 1,
    },
    {
      id: 'q-p003',
      courseId: 'course-phonics',
      type: 'TRUE_FALSE',
      question: '自然拼读法适用于所有英语学习者，无年龄限制。',
      options: null,
      answer: 'FALSE',
      explanation: '研究表明Phonics对儿童学习效果最佳，成人可能需要配合其他方法。',
      difficulty: 2,
    },
    {
      id: 'q-p004',
      courseId: 'course-phonics',
      type: 'CHOICE',
      question: '字母 "c" 在元音 "e" 前发什么音？',
      options: JSON.stringify(['/k/', '/s/', '/ʃ/', '/tʃ/']),
      answer: 'B',
      explanation: 'ce 组合发 /s/ 音，如 face, nice, race。',
      difficulty: 2,
    },
    // ===== 绘本教学实操课 =====
    {
      id: 'q-pb001',
      courseId: 'course-picturebook',
      type: 'CHOICE',
      question: '选择绘本时最重要的考量因素是？',
      options: JSON.stringify(['价格', '作者知名度', '难度适配度', '出版社规模']),
      answer: 'C',
      explanation: '绘本难度需匹配学习者当前水平，过难或过易都会影响学习效果。',
      difficulty: 1,
    },
    {
      id: 'q-pb002',
      courseId: 'course-picturebook',
      type: 'CHOICE',
      question: '以下哪种不是绘本朗读的有效技巧？',
      options: JSON.stringify(['预演故事情节', '使用夸张语调', '频繁翻译', '停顿制造悬念']),
      answer: 'C',
      explanation: '沉浸式绘本教学应尽量减少翻译，增加目标语言的输入量。',
      difficulty: 2,
    },
    {
      id: 'q-pb003',
      courseId: 'course-picturebook',
      type: 'TRUE_FALSE',
      question: '绘本教学只能用于语言学习，不能用于培养批判性思维。',
      options: null,
      answer: 'FALSE',
      explanation: '通过讨论绘本情节、角色行为，可以有效培养批判性思维。',
      difficulty: 2,
    },
    // ===== 通用基础题 =====
    {
      id: 'q-gen01',
      courseId: 'course-combo',
      type: 'CHOICE',
      question: 'What does "TESOL" stand for?',
      options: JSON.stringify([
        'Teaching English to Speakers of Other Languages',
        'Teaching English as a Second Official Language',
        'Testing English for Special Occupations',
        'Teaching English to Students Overseas'
      ]),
      answer: 'A',
      explanation: 'TESOL = Teaching English to Speakers of Other Languages',
      difficulty: 1,
    },
    {
      id: 'q-gen02',
      courseId: 'course-combo',
      type: 'CHOICE',
      question: 'Which is NOT a key principle of CLT (Communicative Language Teaching)?',
      options: JSON.stringify([
        'Error correction is immediate',
        'Authentic communication is prioritized',
        'Learners negotiate meaning',
        'Accuracy and fluency both matter'
      ]),
      answer: 'A',
      explanation: 'CLT de-emphasizes immediate error correction; meaning communication takes priority.',
      difficulty: 3,
    },
  ]

  for (const q of questions) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: {},
      create: q,
    })
  }
  console.log('✅ Questions created: ' + questions.length)

  console.log('\n🎉 Seeding complete!')
  console.log('\n📋 Test Account:')
  console.log('   Email: test@tesol.com')
  console.log('   Password: 123456')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
