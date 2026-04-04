# TESOL Academy Deployment Guide

Version: v1.0.0 | Updated: 2026-04-04

---

## 1. System Requirements

| Item | Minimum | Recommended |
|------|---------|-------------|
| OS | Ubuntu 22.04 / Windows Server 2022 | Ubuntu 22.04 LTS |
| CPU | 2 cores | 4 cores |
| RAM | 2GB | 4GB |
| Disk | 20GB | 50GB SSD |
| Node.js | v18+ | v20 LTS |
| Docker | 24.0+ | Latest |
| PostgreSQL | 15+ | 16 |

## 2. Project Structure

`
client/                # Vue 3 frontend
  Dockerfile         # Multi-stage build
  nginx.conf         # Container nginx
  dist/               # Build output
server/                # NestJS backend
  Dockerfile         # Backend build
  .env.production    # Production env
  dist/               # Compiled JS
deploy/                # Deploy configs
  nginx.conf         # Production nginx
docker-compose.yml     # Docker orchestration
ecosystem.config.js  # PM2 config
deploy.bat / deploy.sh # One-click deploy
`

## 3. Environment Variables

| Variable | Description |
|----------|-------------|
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | JWT signing key (min 32 chars) |
| PORT | Server port (default 3001) |
| NODE_ENV | production |
| CORS_ORIGIN | Frontend domain |

## 4. Deploy Methods

### Docker Compose (Recommended)

`ash
cd tesol-acadmy
chmod +x deploy.sh && ./deploy.sh
# Or on Windows:
deploy.bat
`

### PM2 (Traditional)

`ash
npm install -g pm2
cd server && npm install && npm run build
cd ../client && npm install && npx vite build
pm2 start ecosystem.config.js --env production
`

## 5. Database Migration

Docker: Automatic via prisma migrate deploy

Manual:
`ash
cd server
npx prisma generate
npx prisma migrate deploy
`

## 6. Common Commands

`ash
# Docker
docker compose logs -f        # View logs
docker compose restart         # Restart all
docker compose down            # Stop all
docker compose up -d --build # Rebuild

# PM2
pmm2 status / logs / restart tesol-backend

# Nginx
sudo nginx -t && sudo systemctl reload nginx
`

## 7. HTTPS (Let's Encrypt)

`ash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
`

## 8. Health Check

`ash
curl http://localhost:3001/api/courses | head -c 100
curl -I http://localhost
`

## 9. Rollback

`ash
git checkout <commit> && docker compose up -d --build
# or PM2:
git checkout <commit> && npm run build && pm2 restart
`
