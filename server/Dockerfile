# TESOL Academy 后端 Dockerfile
FROM node:20-alpine

WORKDIR /app

# 安装生产依赖
COPY package*.json ./
RUN npm ci --only=production

# 安装 Prisma CLI 并生成客户端
RUN npx prisma generate

# 复制编译产物
COPY dist ./dist
COPY prisma ./prisma

EXPOSE 3001

# 启动命令：先迁移再启动
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
