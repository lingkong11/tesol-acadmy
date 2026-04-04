# TESOL Academy - 运维手册

**文档版本**: v1.0  
**适用对象**: 运维工程师、系统管理员  
**最后更新**: 2026-04-04

---

## 目录

1. [系统架构](#一系统架构)
2. [环境要求](#二环境要求)
3. [部署流程](#三部署流程)
4. [日常运维](#四日常运维)
5. [监控告警](#五监控告警)
6. [备份恢复](#六备份恢复)
7. [故障处理](#七故障处理)

---

## 一、系统架构

### 1.1 服务架构

```
前端 (Vue3) :3000  <--->  后端 (NestJS) :3001  <--->  PostgreSQL :5432
```

### 1.2 服务清单

| 服务 | 端口 | 说明 |
|------|------|------|
| 前端 | 3000 | Vue3应用 |
| 后端 | 3001 | NestJS API |
| 数据库 | 5432 | PostgreSQL |

---

## 二、环境要求

### 2.1 软件依赖

```
Node.js >= 18.0.0
PostgreSQL >= 15.0
npm >= 9.0.0
```

---

## 三、部署流程

### 3.1 后端部署

```bash
cd server
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start
```

### 3.2 前端部署

```bash
cd client
npm install
npm run build
# 部署dist目录
```

---

## 四、日常运维

### 4.1 服务管理

```powershell
# 查看服务状态
Get-Process node

# 重启后端
Stop-Process -Name node -Force
cd server && node dist/index.js
```

### 4.2 日志查看

```powershell
# 查看后端输出
type server/backend.log
```

---

## 五、备份恢复

### 5.1 数据库备份

```bash
pg_dump -U postgres tesol_academy > backup_$(date +%Y%m%d).sql
```

### 5.2 数据恢复

```bash
psql -U postgres tesol_academy < backup_20260404.sql
```

---

## 六、故障处理

### 6.1 端口被占用

```powershell
Get-NetTCPConnection -LocalPort 3001
Stop-Process -Id <PID> -Force
```

### 6.2 数据库连接失败

```powershell
# 检查PostgreSQL服务
Get-Service postgresql*
Restart-Service postgresql-x64-15
```

### 6.3 内存泄漏

```powershell
Get-Process node | Select-Object Name, WorkingSet64
Stop-Process -Name node -Force
```

---

**文档维护**: TESOL Academy Team