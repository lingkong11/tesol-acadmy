# TESOL Academy - 项目开发日志

## 2026-04-03 (Day 1)

### 上午 - 环境搭建
- [x] 检查开发环境配置
- [x] 创建项目目录结构 `D:\QClaw_workspace\code\tesol-acadmy`
- [x] 初始化前端 (Vue 3 + Vite)
- [x] 初始化后端 (NestJS + Prisma)

### 下午 - 核心开发
- [x] 完成数据库 schema 设计 (8张表)
- [x] 实现后端 API (13个接口)
  - /auth/register, /auth/login
  - /user/profile
  - /courses, /courses/:id
  - /orders, /orders/:id/pay
  - /progress/my-courses, /progress/lesson/:id
- [x] 实现前端页面 (7个视图 + 组件)
  - Home, Courses, CourseDetail
  - Learn, MyCourses
  - Profile, Orders
  - NavBar, AuthModal
- [x] 端到端联调测试
- [x] Bug修复 (8个问题)
- [x] 种子数据 (6门课程 + 测试用户)
- [x] Git 版本控制初始化

### 发现的问题与修复
| # | 问题 | 修复方案 |
|---|------|---------|
| 1 | bcryptjs ESM 导入失败 | 改用 `import bcrypt` |
| 2 | Prisma where 条件 undefined | 删除无效phone查询 |
| 3 | ValidationPipe 剥离body | 设置 whitelist:false |
| 4 | TS strictPropertyInitialization | 关闭该选项 |
| 5 | Progress 唯一键名称不匹配 | 指定完整名称 |
| 6 | AuthGuard 缺失 | 添加装饰器 |
| 7 | Course.chapters 字段冲突 | 重命名为 chapterCount |
| 8 | ts-node-dev ESM 编译异常 | 改用 tsc + node |

### 测试结果
- API 测试：13/13 通过 ✅
- 端到端联调：通过 ✅

---

## 2026-04-03 (Day 1 下午-晚上) - 前端优化 + Phase 2 开发

### 待完成任务

#### Phase 1 收尾
- [ ] 笔记功能完整实现（前端+后端）
- [ ] 购买流程优化

#### Phase 2 开发
- [ ] 题库系统
  - 章节练习题
  - 模拟考试
- [ ] 错题本
- [ ] 管理后台基础

### 进行中的任务
- [ ] ...