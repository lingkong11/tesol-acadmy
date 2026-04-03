# TESOL Academy — API 测试报告

**测试时间**：2026-04-03
**测试环境**：Windows + Node.js v22 + PostgreSQL
**后端地址**：http://localhost:3001/api
**前端地址**：http://localhost:3000

---

## 一、API 接口测试结果

| # | 接口 | 方法 | 状态 | 说明 |
|---|------|------|------|------|
| 1 | `/auth/register`（已有账号） | POST | ✅ 400 | 正确返回「用户已存在」 |
| 2 | `/auth/register`（新用户） | POST | ✅ 201 | 注册成功，返回token |
| 3 | `/auth/login`（正确密码） | POST | ✅ 200/201 | 登录成功，返回JWT |
| 4 | `/auth/login`（错误密码） | POST | ✅ 401 | 正确拒绝 |
| 5 | `/auth/login`（不存在账号） | POST | ✅ 401 | 正确拒绝 |
| 6 | `/user/profile`（已登录） | GET | ✅ 200 | 返回用户完整信息 |
| 7 | `/user/profile`（未登录） | GET | ✅ 401 | 未授权正确拦截 |
| 8 | `/courses` | GET | ✅ 200 | 返回6门课程 |
| 9 | `/courses?direction=children` | GET | ✅ 200 | 筛选返回4门少儿课程 |
| 10 | `/courses/:id` | GET | ✅ 200 | 课程详情，含章节和课时 |
| 11 | `/orders`（已登录） | GET | ✅ 200 | 返回1个已支付订单 |
| 12 | `/progress/my-courses`（已登录） | GET | ✅ 200 | 返回学习进度 |
| 13 | `/progress/lesson/:id` | POST | ✅ 201 | 进度更新成功 |

---

## 二、端到端联调测试

| # | 测试项 | 结果 |
|---|--------|------|
| 1 | 后端登录 → 获取token | ✅ |
| 2 | Token携带 → 访问受保护接口 | ✅ |
| 3 | 前端页面 → 课程列表数据 | ✅ |
| 4 | 前端代理 `/api` → 后端 | ✅ |
| 5 | Vite开发服务器启动 | ✅ |
| 6 | 跨域CORS配置 | ✅ |

---

## 三、测试账号

```
Email:    test@tesol.com
Password: 123456
用户:     张三（PREMIUM）
方向:     children（少儿英语）
在学课程: 少儿英语全程班（进度5%）
订单:     少儿英语全程班 ¥3999 [PAID]
```

---

## 四、发现的Bug及修复记录

| # | Bug描述 | 根因 | 修复方案 |
|---|---------|------|---------|
| 1 | Auth接口全部500 | `auth.service.ts`中`where`条件`phone: undefined`被Prisma拒绝 | 删除phone查询分支 |
| 2 | bcryptjs导入失败 | ESM导入`* as bcrypt`在NestJS CommonJS环境不兼容 | 改为`import bcrypt`（不带*） |
| 3 | TypeScript编译失败 | `ts-node-dev`在ESM/CommonJS混用下emitDecoratorMetadata异常 | 改用`tsc`编译+`node`运行 |
| 4 | DTO类属性未初始化报错 | `strictPropertyInitialization`检查class DTO字段 | 关闭`strictPropertyInitialization` |
| 5 | 登录请求body被剥离 | ValidationPipe的`whitelist:true`在无@Is装饰器时剥离所有字段 | 设置`whitelist:false` |
| 6 | Progress upsert唯一键找不到 | Prisma约束名`userId_lessonId`vs代码中的`userId_lessonId`名称不一致 | 指定完整名称`Progress_userId_lessonId` |
| 7 | @Get('me')无需认证 | AuthGuard未配置 | 添加`@UseGuards(AuthGuard('jwt'))` |
| 8 | Prisma schema字段名冲突 | `Course.chapters`同时作为Int和关联字段 | 改名`Course.chapterCount` |

---

## 五、技术配置记录

### 运行时
```
Node.js:  v22.21.1
npm:      10.9.0
TypeScript: 5.9.3
```

### 数据库
```
PostgreSQL: localhost:5432
Database:   tesol_academy
Prisma:     v5.12.1
```

### 启动命令
```bash
# 后端
cd server && npx tsc && node dist/index.js

# 前端
cd client && npm run dev
```
