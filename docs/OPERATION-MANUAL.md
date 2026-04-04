# TESOL Academy - 系统操作手册

**文档版本**: v1.0  
**适用对象**: 平台管理员、运营人员  
**最后更新**: 2026-04-04

---

## 目录

1. [系统登录](#一系统登录)
2. [Dashboard仪表盘](#二dashboard仪表盘)
3. [用户管理](#三用户管理)
4. [课程管理](#四课程管理)
5. [订单管理](#五订单管理)
6. [题库管理](#六题库管理)
7. [常见问题](#七常见问题)

---

## 一、系统登录

### 1.1 访问地址
- 前端用户端: http://localhost:3000
- 后端API: http://localhost:3001

### 1.2 测试账号
```
邮箱: test@tesol.com
密码: 123456
```

### 1.3 登录流程
1. 打开前端页面
2. 点击右上角"登录"按钮
3. 输入邮箱和密码
4. 点击"立即登录"

---

## 二、Dashboard仪表盘

### 2.1 访问方式
通过API直接访问统计数据：
```
GET http://localhost:3001/api/admin/dashboard
Authorization: Bearer {token}
```

### 2.2 数据指标

| 指标 | 说明 |
|------|------|
| 总用户数 | 平台注册用户数 |
| 总课程数 | 上架课程数量 |
| 总订单数 | 历史订单总数 |
| 总收入 | 累计成交金额 |
| 最近订单 | 最近10笔订单 |

### 2.3 示例响应
```json
{
  "totalUsers": 2,
  "totalCourses": 6,
  "totalOrders": 4,
  "totalRevenue": 3999,
  "recentOrders": [...]
}
```

---

## 三、用户管理

### 3.1 获取用户列表
```
GET /api/admin/users?page=1&limit=20&search=关键词
```

### 3.2 用户类型
| 类型 | 说明 |
|------|------|
| FREE | 免费用户 |
| PREMIUM | 付费用户 |
| VIP | VIP用户 |

### 3.3 用户字段
- id: 用户ID
- email: 邮箱
- phone: 手机号
- nickname: 昵称
- userType: 用户类型
- direction: 学习方向(children/business)
- createdAt: 注册时间

---

## 四、课程管理

### 4.1 课程列表
```
GET /api/admin/courses?page=1&limit=20&direction=children
```

### 4.2 创建课程
```
POST /api/admin/courses
Content-Type: application/json

{
  "title": "课程名称",
  "description": "课程描述",
  "direction": "children",
  "price": 3999,
  "oldPrice": 5999,
  "chapterCount": 80,
  "tag": "热门",
  "isFree": false
}
```

### 4.3 更新课程
```
PUT /api/admin/courses/{courseId}
Content-Type: application/json

{
  "title": "新名称",
  "price": 2999
}
```

### 4.4 删除课程
```
DELETE /api/admin/courses/{courseId}
```

### 4.5 课程方向
| 方向 | 说明 |
|------|------|
| children | 少儿英语 |
| business | 商务英语 |

### 4.6 课程状态
| 状态 | 说明 |
|------|------|
| PUBLISHED | 已发布 |
| DRAFT | 草稿 |
| ARCHIVED | 已归档 |

---

## 五、订单管理

### 5.1 订单列表
```
GET /api/admin/orders?page=1&limit=20&status=PAID
```

### 5.2 订单状态
| 状态 | 说明 |
|------|------|
| PENDING | 待支付 |
| PAID | 已支付 |
| CANCELLED | 已取消 |
| REFUNDED | 已退款 |

### 5.3 订单字段
- id: 订单ID
- userId: 用户ID
- courseId: 课程ID
- amount: 金额
- status: 状态
- paymentMethod: 支付方式
- paidAt: 支付时间
- createdAt: 创建时间

---

## 六、题库管理

### 6.1 题库列表
```
GET /api/admin/questions?courseId=course-children-full&page=1&limit=20
```

### 6.2 创建题目
```
POST /api/admin/questions
Content-Type: application/json

{
  "courseId": "course-children-full",
  "type": "CHOICE",
  "question": "题目内容",
  "options": ["选项A", "选项B", "选项C", "选项D"],
  "answer": "A",
  "explanation": "答案解析",
  "difficulty": 2
}
```

### 6.3 题目类型
| 类型 | 说明 |
|------|------|
| CHOICE | 选择题 |
| TRUE_FALSE | 判断题 |
| ESSAY | 简答题 |

### 6.4 难度等级
| 等级 | 说明 |
|------|------|
| 1 | 简单 |
| 2 | 中等 |
| 3 | 困难 |
| 4-5 | 挑战 |

---

## 七、常见问题

### Q1: 如何重置测试数据？
```bash
cd server
npx prisma migrate reset --force
npx prisma db seed
```

### Q2: 如何查看后端日志？
```bash
# 在server目录下
type backend.log
type backend-err.log
```

### Q3: 如何重启服务？
```bash
# 停止所有Node进程
Get-Process node | Stop-Process -Force

# 重新启动
cd server && node dist/index.js
cd client && npm run dev
```

### Q4: API返回401怎么办？
- 检查Token是否过期
- 重新登录获取新Token
- 确保请求头包含 `Authorization: Bearer {token}`

### Q5: 如何修改管理员密码？
目前需要通过数据库直接修改，或调用用户更新API。

---

**技术支持**: 请联系开发团队  
**文档维护**: TESOL Academy Team