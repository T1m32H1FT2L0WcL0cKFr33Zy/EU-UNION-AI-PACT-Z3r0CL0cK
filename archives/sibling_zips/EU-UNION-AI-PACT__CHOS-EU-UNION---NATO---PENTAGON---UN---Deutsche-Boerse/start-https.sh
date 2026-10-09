#!/bin/bash
# HCOS Portal - HTTPS Startup Script
# Copyright (c) 2024-2026 Daniel Pohl - All Rights Reserved

echo "═══════════════════════════════════════════════════════════════"
echo "  HCOS PORTAL - SECURE HTTPS STARTUP"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check SSL certificates exist
if [ ! -f "ssl/cert.pem" ] || [ ! -f "ssl/key.pem" ]; then
    echo "🔒 Generating SSL certificates..."
    mkdir -p ssl
    openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj "/C=DE/ST=Berlin/L=Berlin/O=HNOSS/OU=HCOS/CN=localhost" 2>/dev/null
    echo -e "${GREEN}✅ SSL certificates created${NC}"
else
    echo -e "${GREEN}✅ SSL certificates found${NC}"
fi

echo ""
echo "🚀 Starting services..."
echo ""

# Kill old processes
pkill -f "vite" 2>/dev/null
pkill -f "ts-node.*server" 2>/dev/null
sleep 2

# Start Backend (HTTP on 3001, will need manual HTTPS setup in backend code)
echo -e "${BLUE}▶ Starting Backend API...${NC}"
cd backend
nohup npx ts-node-dev --respawn --transpile-only src/server.ts > /tmp/hcos-backend.log 2>&1 &
echo $! > /tmp/hcos-backend.pid
sleep 3
cd ..

# Start Frontend with HTTPS
echo -e "${BLUE}▶ Starting Frontend (HTTPS)...${NC}"
cd frontend
nohup npm run dev > /tmp/hcos-frontend.log 2>&1 &
echo $! > /tmp/hcos-frontend.pid
sleep 3
cd ..

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  ✅ HCOS PORTAL IS RUNNING"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo -e "${GREEN}Frontend (HTTPS):${NC} https://localhost:3443"
echo -e "${GREEN}Backend API:${NC}      http://localhost:3001"
echo ""
echo -e "${YELLOW}Note:${NC} Browser will show security warning for self-signed cert."
echo -e "${YELLOW}      Click 'Advanced' → 'Proceed to localhost (unsafe)'${NC}"
echo ""
echo "Logs:"
echo "  Backend:  tail -f /tmp/hcos-backend.log"
echo "  Frontend: tail -f /tmp/hcos-frontend.log"
echo ""
echo "Stop:"
echo "  ./stop-https.sh"
echo ""
echo "═══════════════════════════════════════════════════════════════"
