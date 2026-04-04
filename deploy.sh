#!/bin/bash
set -e

echo "=== TESOL Academy Deploy Script ==="
echo ""

# 1. Build Backend
echo "[1/5] Building backend..."
cd server && npm run build && cd ..

# 2. Build Frontend
echo "[2/5] Building frontend..."
cd client && npx vite build && cd ..

# 3. Docker Build
echo "[3/5] Docker compose build..."
docker compose build

# 4. Start Services
echo "[4/5] Starting services..."
docker compose up -d

# 5. Wait for health
echo "[5/5] Waiting for services..."
sleep 10

echo ""
echo "=== Deploy Complete ==="
echo "Frontend: http://localhost"
echo "Backend:  http://localhost:3001"
echo "Admin:    http://localhost/admin"
echo ""
echo "Useful commands:"
echo "  docker compose logs -f          View logs"
echo "  docker compose down             Stop all"
echo "  docker compose restart backend  Restart backend"
