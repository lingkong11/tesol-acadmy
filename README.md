# TESOL Academy 在线课程平台

> 面向少儿英语与商务英语的TESOL认证备考平台，系统化课程体系，助你高效取证。

[![Vue](https://img.shields.io/badge/Vue-3-42b883)](https://vuejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-ea2845)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-blue)]()

## ✨ 功能特性

- 📚 **课程体系** - 少儿英语(TESOL-C) + 商务英语(TESOL-B) 双方向
- 🎥 **视频学习** - 在线播放 + 学习进度记录
- 📝 **学习笔记** - 视频时间戳关联笔记
- 🧪 **题库系统** - 章节练习 + 模拟考试 + 错题本
- 💰 **支付流程** - 订单管理 + 支付结果页
- ⚙️ **管理后台** - Dashboard + 用户/课程/订单/题库CRUD
- 🐳 **Docker部署** - 一键启动完整环境

## 🏗️ 架构

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Server    │────▶│  PostgreSQL │
│  Vue3 SPA   │ API │  NestJS     │ ORM │    16       │
│   :3000     │     │   :3001     │     │   :5432     │
└─────────────┘     └─────────────┘     └─────────────┘
```

## 🚀 快速开始

### Docker Compose（推荐）

```bash
# 一键部署
./deploy.sh

# 或 Windows
deploy.bat
```

访问 http://localhost

### 本地开发

**后端**
```bash
cd server
npm install
npm run dev
```

**前端**
```bash
cd client
npm install
npm run dev
```

## 📁 项目结构

```
tesol-acadmy/
├── client/              # Vue 3 前端
│   ├── src/
│   │   ├── views/       # 页面 (15个)
│   │   ├── components/  # 组件
│   │   ├── stores/      # Pinia状态
│   │   └── api/         # API封装
│   ├── Dockerfile
│   └── nginx.conf
├── server/              # NestJS 后端
│   ├── src/
│   │   ├── admin/       # 管理后台模块
│   │   ├── auth/        # 认证模块
│   │   ├── course/      # 课程模块
│   │   ├── order/       # 订单模块
│   │   ├── payment/     # 支付模块
│   │   ├── question/    # 题库模块
│   │   └── ...          # 其他模块
│   ├── prisma/          # 数据库Schema
│   ├── Dockerfile
│   └── .env.production
├── docker-compose.yml   # Docker编排
├── ecosystem.config.js  # PM2配置
└── deploy/              # 部署配置
    ├── nginx.conf
    └── DEPLOY.md
```

## 🔧 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + TypeScript + Vite + Element Plus |
| 后端 | NestJS + Prisma ORM + PostgreSQL |
| 认证 | JWT + Passport |
| 支付 | 微信支付/支付宝（预留接口）|
| 部署 | Docker + PM2 + Nginx |

## 📊 功能清单

| 模块 | 功能 | 状态 |
|------|------|------|
| 用户系统 | 注册/登录/找回密码 | ✅ |
| 首页 | 品牌展示+课程入口 | ✅ |
| 课程中心 | 列表/详情/章节 | ✅ |
| 学习中心 | 视频播放/进度/笔记 | ✅ |
| 题库系统 | 练习/考试/错题本 | ✅ |
| 支付流程 | 订单/支付/结果 | ✅ |
| 管理后台 | Dashboard/CRUD | ✅ |

## 🧪 测试

```bash
# 后端测试
cd server && npm test

# 功能测试（已集成）
# 16/16 通过 (100%)
```

## 📄 文档

- [部署文档](deploy/DEPLOY.md)
- [测试报告](TEST-REPORT-LATEST.md)
- [CHANGELOG](CHANGELOG.md)

## 🔗 访问地址

- 前端: http://localhost:3000
- 后端: http://localhost:3001
- 管理后台: http://localhost:3000/admin
- 测试账号: test@tesol.com / 123456

## 📜 License

MIT
