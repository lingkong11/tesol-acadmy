const BASE = 'http://localhost:3001/api'

const log = (msg, ok) => console.log(`${ok ? '✅' : '❌'} ${msg}`)
const hdr = () => ({ 'Content-Type': 'application/json' })

async function req(method, path, body, headers = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method, headers: { ...hdr(), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await res.json().catch(() => ({}))
    return { status: res.status, data }
  } catch (e) {
    return { status: 0, data: { message: e.message } }
  }
}

async function run() {
  console.log('\n🎯 Phase 1 + 2 功能测试报告\n')

  // 1. 公开API
  const [c1] = await Promise.all([req('GET', '/courses')])
  log(`课程列表: ${c1.data.length}门`, c1.status === 200 && c1.data.length > 0)

  const [c2] = await Promise.all([req('GET', '/courses/course-children-full')])
  log(`课程详情: ${c2.data.title}`, c2.status === 200 && c2.data.chapters)

  // 2. 注册（新用户）
  const ts = Date.now()
  const [reg] = await Promise.all([req('POST', '/auth/register', {
    email: `user${ts}@test.com`, password: '123456', nickname: '测试用户'
  })])
  log(`新用户注册: ${reg.status === 201 ? '成功' : '失败'}`, reg.status === 201)

  // 3. 登录
  const [login] = await Promise.all([req('POST', '/auth/login', { email: 'test@tesol.com', password: '123456' })])
  const token = login.data.accessToken
  log(`登录: ${token ? '成功' : '失败'}`, !!token)
  const authHdr = { Authorization: `Bearer ${token}` }

  // 4. 获取个人信息
  const [profile] = await Promise.all([req('GET', '/user/profile', null, authHdr)])
  log(`获取个人信息: ${profile.data.nickname}`, profile.status === 200)

  // 5. 获取订单列表
  const [orders] = await Promise.all([req('GET', '/orders', null, authHdr)])
  log(`订单列表: ${orders.data.length}个`, orders.status === 200)

  // 6. 获取我的课程
  const [myCourses] = await Promise.all([req('GET', '/progress/my-courses', null, authHdr)])
  log(`我的课程: ${myCourses.data.length}门`, myCourses.status === 200)

  // 7. 笔记功能
  const [noteCreate] = await Promise.all([req('POST', '/notes', {
    courseId: 'course-children-full', lessonId: 'l1', content: 'TESOL学习笔记：第二语言习得理论很重要'
  }, authHdr)])
  const noteId = noteCreate.data?.id
  log(`创建笔记: ${noteId ? '成功' : '失败'}`, !!noteId)

  const [noteList] = await Promise.all([req('GET', '/notes', null, authHdr)])
  log(`笔记列表: ${noteList.data.length}条`, noteList.status === 200)

  if (noteId) {
    const [noteUpd] = await Promise.all([req('PUT', `/notes/${noteId}`, { content: '已更新的笔记内容' }, authHdr)])
    log(`更新笔记: ${noteUpd.status === 200 ? '成功' : '失败'}`, noteUpd.status === 200)

    const [noteDel] = await Promise.all([req('DELETE', `/notes/${noteId}`, null, authHdr)])
    log(`删除笔记: ${noteDel.status === 200 ? '成功' : '失败'}`, noteDel.status === 200)
  }

  // 8. 学习进度
  const [prog] = await Promise.all([req('POST', '/progress/lesson/l2', {
    watchedSeconds: 500, status: 'COMPLETED'
  }, authHdr)])
  log(`更新课时进度: ${prog.status === 201 ? '成功' : '失败'}`, prog.status === 201)

  // 9. 未授权访问
  const [noAuth] = await Promise.all([req('GET', '/user/profile')])
  log(`未授权拦截: 401`, noAuth.status === 401)

  // 10. 前端代理
  try {
    const fe = await fetch('http://localhost:3000/api/courses')
    const d = await fe.json()
    log(`前端代理: ${d.length}门课程`, d.length > 0)
  } catch (e) {
    log(`前端代理: 失败 - ${e.message}`, false)
  }

  console.log('\n✅ 功能测试完成！\n')
}

run().catch(console.error)
