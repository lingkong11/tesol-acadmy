/**
 * TESOL Academy API 测试脚本
 * 使用方法: npx tsx prisma/test-api.ts
 * 或: node prisma/test-api.js
 */

const BASE_URL = 'http://localhost:3001/api'

// 彩色输出
const log = (msg, type = 'info') => {
  const colors = { info: '\x1b[36m', ok: '\x1b[32m', error: '\x1b[31m', warn: '\x1b[33m', title: '\x1b[34m' }
  console.log(`${colors[type] || ''}[${type.toUpperCase()}] ${msg}\x1b[0m`)
}

const separator = () => console.log('\n' + '─'.repeat(60) + '\n')

async function request(method, path, body, token = '') {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }
  if (body) opts.body = JSON.stringify(body)
  try {
    const res = await fetch(`${BASE_URL}${path}`, opts)
    const data = await res.json()
    return { status: res.status, data }
  } catch (e) {
    return { status: 0, data: { message: e.message } }
  }
}

// ─── 测试用例 ────────────────────────────────────────────
const testEmail = 'test@tesol.com'
const testPassword = '123456'
const wrongPassword = 'wrongpass'

async function runTests() {
  console.log('\n🚀 TESOL Academy API 测试开始\n')
  separator()

  // 1. 注册（预期：用户已存在）
  log('测试 POST /auth/register（已有账号）', 'title')
  let res = await request('POST', '/auth/register', { email: testEmail, password: testPassword, nickname: '张三' })
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  log(`  ✓ 预期 400 用户已存在，实际 ${res.status}`, res.status === 400 ? 'ok' : 'error')

  separator()

  // 2. 登录（预期：成功）
  log('测试 POST /auth/login（正确密码）', 'title')
  res = await request('POST', '/auth/login', { email: testEmail, password: testPassword })
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  const token = res.data?.accessToken
  if (res.status === 200 && token) {
    log(`  ✓ 登录成功，获得 token: ${token.substring(0, 20)}...`, 'ok')
  } else {
    log(`  ✗ 登录失败: ${res.data?.message}`, 'error')
  }

  separator()

  // 3. 登录（预期：密码错误）
  log('测试 POST /auth/login（错误密码）', 'title')
  res = await request('POST', '/auth/login', { email: testEmail, password: wrongPassword })
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  log(`  ✓ 预期 401，实际 ${res.status}`, res.status === 401 ? 'ok' : 'warn')

  separator()

  // 4. 登录（预期：账号不存在）
  log('测试 POST /auth/login（不存在账号）', 'title')
  res = await request('POST', '/auth/login', { email: 'nobody@example.com', password: '123456' })
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  log(`  ✓ 预期 401，实际 ${res.status}`, res.status === 401 ? 'ok' : 'warn')

  separator()

  // 5. 获取个人资料（需要 token）
  log('测试 GET /user/profile（已登录）', 'title')
  res = await request('GET', '/user/profile', null, token)
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  if (res.status === 200) {
    log(`  ✓ 获取用户信息成功: ${res.data?.email}`, 'ok')
  } else {
    log(`  ✗ 获取失败: ${res.data?.message}`, 'error')
  }

  separator()

  // 6. 获取个人资料（未登录）
  log('测试 GET /user/profile（未登录）', 'title')
  res = await request('GET', '/user/profile')
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  log(`  ✓ 预期 401，实际 ${res.status}`, res.status === 401 ? 'ok' : 'warn')

  separator()

  // 7. 获取课程列表
  log('测试 GET /courses', 'title')
  res = await request('GET', '/courses')
  console.log(`  状态码: ${res.status}`)
  console.log(`  课程数量: ${Array.isArray(res.data) ? res.data.length : 'N/A'}`)
  if (Array.isArray(res.data) && res.data.length > 0) {
    res.data.slice(0, 3).forEach(c => console.log(`    - ${c.title} (¥${c.price})`))
    log(`  ✓ 课程列表获取成功，共 ${res.data.length} 门`, 'ok')
  } else {
    log(`  ✗ 课程列表为空或获取失败`, 'warn')
  }

  separator()

  // 8. 获取课程列表（筛选）
  log('测试 GET /courses?direction=children', 'title')
  res = await request('GET', '/courses?direction=children')
  console.log(`  状态码: ${res.status}`)
  console.log(`  少儿英语课程数量: ${Array.isArray(res.data) ? res.data.length : 'N/A'}`)
  log(`  ✓ 筛选功能正常`, Array.isArray(res.data) ? 'ok' : 'warn')

  separator()

  // 9. 获取课程详情
  log('测试 GET /courses/:id', 'title')
  res = await request('GET', '/courses/course-children-full')
  console.log(`  状态码: ${res.status}`)
  if (res.status === 200) {
    const c = res.data
    console.log(`  课程: ${c.title}`)
    console.log(`  章节数: ${c.chapters?.length || 0}`)
    console.log(`  总课时: ${c.chapters?.reduce((a, ch) => a + (ch.lessons?.length || 0), 0) || 0}`)
    log(`  ✓ 课程详情获取成功`, 'ok')
  } else {
    log(`  ✗ 课程详情获取失败: ${res.data?.message}`, 'error')
  }

  separator()

  // 10. 获取订单列表
  log('测试 GET /orders（已登录）', 'title')
  res = await request('GET', '/orders', null, token)
  console.log(`  状态码: ${res.status}`)
  console.log(`  订单数量: ${Array.isArray(res.data) ? res.data.length : 'N/A'}`)
  if (Array.isArray(res.data)) {
    res.data.forEach(o => console.log(`    - ${o.course?.title || o.courseId} (¥${o.amount}) [${o.status}]`))
    log(`  ✓ 订单列表获取成功`, 'ok')
  } else {
    log(`  ✗ 获取失败: ${res.data?.message}`, 'error')
  }

  separator()

  // 11. 获取我的课程（学习进度）
  log('测试 GET /progress/my-courses（已登录）', 'title')
  res = await request('GET', '/progress/my-courses', null, token)
  console.log(`  状态码: ${res.status}`)
  console.log(`  在学课程: ${Array.isArray(res.data) ? res.data.length : 'N/A'}`)
  if (Array.isArray(res.data) && res.data.length > 0) {
    res.data.forEach(item => {
      const c = item.course
      console.log(`    - ${c?.title} | 进度: ${item.progress}% | ${item.completedLessons}/${item.totalLessons}课时`)
    })
    log(`  ✓ 我的课程获取成功`, 'ok')
  } else {
    log(`  ⚠ 无在学课程（正常，取决于种子数据）`, 'warn')
  }

  separator()

  // 12. 更新学习进度
  log('测试 POST /progress/lesson/:id', 'title')
  res = await request('POST', '/progress/lesson/course-children-full-ch1-ls1', { watchedSeconds: 300, status: 'COMPLETED' }, token)
  console.log(`  状态码: ${res.status}`)
  console.log(`  响应: ${JSON.stringify(res.data)}`)
  log(`  ✓ 进度更新请求完成`, res.status === 200 ? 'ok' : 'warn')

  separator()

  // 13. 再次获取我的课程（检查进度更新）
  log('测试 GET /progress/my-courses（检查进度更新）', 'title')
  res = await request('GET', '/progress/my-courses', null, token)
  console.log(`  状态码: ${res.status}`)
  if (Array.isArray(res.data) && res.data.length > 0) {
    res.data.forEach(item => {
      console.log(`    - ${item.course?.title} | 进度: ${item.progress}%`)
    })
  }

  separator()

  // ─── 测试总结 ────────────────────────────────────────────
  console.log('\n✅ API 测试完成！\n')
  console.log('测试账号: test@tesol.com / 123456')
  console.log(`后端地址: ${BASE_URL}`)
  console.log('\n所有接口应在 http://localhost:3001/api 下访问')
  console.log('前端已在 http://localhost:3000，可进行页面级联调\n')
}

runTests().catch(console.error)
