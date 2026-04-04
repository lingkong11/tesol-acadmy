# TESOL Academy - 代码维护与二开手册

**文档版本**: v1.0  
**适用对象**: 开发人员、二次开发团队  
**最后更新**: 2026-04-04

---

## 目录

1. [项目结构](#一项目结构)
2. [开发规范](#二开发规范)
3. [模块开发指南](#三模块开发指南)
4. [数据库变更](#四数据库变更)
5. [测试规范](#五测试规范)
6. [Git工作流](#六git工作流)

---

## 一、项目结构

```
tesol-acadmy/
├── client/                    # 前端项目
│   ├── src/
│   │   ├── components/        # 公共组件
│   │   ├── views/             # 页面视图
│   │   ├── stores/            # Pinia状态管理
│   │   ├── router/            # 路由配置
│   │   ├── api/               # API封装
│   │   └── utils/             # 工具函数
│   ├── public/                # 静态资源
│   └── vite.config.ts         # Vite配置
│
├── server/                    # 后端项目
│   ├── src/
│   │   ├── auth/              # 认证模块
│   │   ├── user/              # 用户模块
│   │   ├── course/            # 课程模块
│   │   ├── order/             # 订单模块
│   │   ├── progress/          # 进度模块
│   │   ├── note/              # 笔记模块
│   │   ├── question/          # 题库模块
│   │   ├── wrong-question/    # 错题本模块
│   │   ├── payment/           # 支付模块
│   │   ├── admin/             # 管理后台模块
│   │   ├── prisma/            # Prisma配置
│   │   └── app.module.ts      # 根模块
│   ├── prisma/
│   │   └── schema.prisma      # 数据库模型
│   └── package.json
│
├── docs/                      # 文档目录
│   ├── PROJECT-DELIVERY.md    # 项目交付文档
│   ├── OPERATION-MANUAL.md    # 操作手册
│   ├── OPS-MANUAL.md          # 运维手册
│   ├── TECH-DESIGN.md         # 技术方案
│   └── MAINTENANCE.md         # 本文件
│
└── README.md                  # 项目说明
```

---

## 二、开发规范

### 2.1 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件 | 大驼峰 | `UserController.ts` |
| 类 | 大驼峰 | `class UserService` |
| 方法 | 小驼峰 | `getUserById()` |
| 变量 | 小驼峰 | `userName` |
| 常量 | 全大写 | `MAX_PAGE_SIZE` |
| 接口 | I前缀 | `interface IUser` |

### 2.2 代码风格

- 使用ESLint + Prettier
- 缩进: 2空格
- 行尾分号: 必须
- 引号: 单引号
- 最大行宽: 100字符

### 2.3 注释规范

```typescript
/**
 * 获取用户信息
 * @param id 用户ID
 * @returns 用户对象
 * @throws NotFoundException 用户不存在
 */
async getUserById(id: string): Promise<User> {
  // 实现代码
}
```

---

## 三、模块开发指南

### 3.1 创建新模块步骤

以创建`CommentModule`(评论模块)为例:

#### 1. 创建模块文件

```bash
# 在server/src下创建目录
mkdir server/src/comment

# 创建文件
touch server/src/comment/comment.module.ts
touch server/src/comment/comment.service.ts
touch server/src/comment/comment.controller.ts
```

#### 2. 编写Service

```typescript
// comment.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.comment.create({ data });
  }

  async findAll(courseId: string) {
    return this.prisma.comment.findMany({
      where: { courseId },
      orderBy: { createdAt: 'desc' }
    });
  }
}
```

#### 3. 编写Controller

```typescript
// comment.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { CommentService } from './comment.service';

@Controller('comments')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Post()
  create(@Body() data: any) {
    return this.commentService.create(data);
  }

  @Get('course/:courseId')
  findAll(@Param('courseId') courseId: string) {
    return this.commentService.findAll(courseId);
  }
}
```

#### 4. 编写Module

```typescript
// comment.module.ts
import { Module } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentController } from './comment.controller';

@Module({
  providers: [CommentService],
  controllers: [CommentController],
  exports: [CommentService],
})
export class CommentModule {}
```

#### 5. 注册到AppModule

```typescript
// app.module.ts
import { CommentModule } from './comment/comment.module';

@Module({
  imports: [
    // ...其他模块
    CommentModule,  // 添加这一行
  ],
})
export class AppModule {}
```

#### 6. 更新数据库模型

```prisma
// schema.prisma
model Comment {
  id        String   @id @default(uuid())
  userId    String
  courseId  String
  content   String
  rating    Int?
  createdAt DateTime @default(now())
  
  user   User   @relation(fields: [userId], references: [id])
  course Course @relation(fields: [courseId], references: [id])
}
```

#### 7. 执行迁移

```bash
cd server
npx prisma migrate dev --name add_comment
npx prisma generate
```

#### 8. 编译测试

```bash
npm run build
npm run start
```

---

## 四、数据库变更

### 4.1 修改流程

1. 修改 `prisma/schema.prisma`
2. 执行 `npx prisma migrate dev --name 描述`
3. 执行 `npx prisma generate`
4. 更新相关代码
5. 测试验证

### 4.2 回滚操作

```bash
# 查看迁移历史
npx prisma migrate status

# 回滚到指定版本
npx prisma migrate resolve --rolled-back 迁移名
```

### 4.3 种子数据

```typescript
// prisma/seed.ts
async function main() {
  await prisma.course.create({
    data: {
      title: '新课程',
      price: 999,
    }
  });
}
```

执行: `npx prisma db seed`

---

## 五、测试规范

### 5.1 单元测试

```typescript
// comment.service.spec.ts
describe('CommentService', () => {
  it('should create a comment', async () => {
    const result = await service.create({ content: '测试' });
    expect(result.content).toBe('测试');
  });
});
```

### 5.2 API测试

```bash
# 使用curl测试
curl -X POST http://localhost:3001/api/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"测试评论"}'
```

---

## 六、Git工作流

### 6.1 分支策略

- `main`: 生产分支
- `develop`: 开发分支
- `feature/*`: 功能分支
- `hotfix/*`: 紧急修复

### 6.2 提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式
test: 测试相关
chore: 构建/工具
```

### 6.3 提交流程

```bash
# 1. 创建功能分支
git checkout -b feature/comment-module

# 2. 开发并提交
git add .
git commit -m "feat: 添加评论模块"

# 3. 推送到远程
git push origin feature/comment-module

# 4. 创建Pull Request
# 5. Code Review
# 6. 合并到develop
```

---

## 七、常见问题

### Q1: 如何添加新的API接口？
在对应模块的Controller中添加方法，使用装饰器标记路由。

### Q2: 如何修改现有功能？
1. 定位到对应模块
2. 修改Service或Controller
3. 更新测试
4. 提交代码

### Q3: 如何调试？
- 后端: 使用VSCode调试或console.log
- 前端: 浏览器DevTools

### Q4: 性能优化建议？
- 添加数据库索引
- 使用缓存
- 分页查询
- 异步处理

---

**文档维护**: TESOL Academy Team