#!/bin/bash
# ==============================================================
# CivicVoice — Universal One-Click Launch Script
# ==============================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=========================================================="
echo "🇮🇳 CivicVoice — AI Public Grievance Intelligence Platform"
echo "=========================================================="

cleanup() {
    echo ""
    echo "Shutting down CivicVoice services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start Backend in background
echo "-> Starting Backend API (FastAPI on http://localhost:8000)..."
cd "$SCRIPT_DIR/backend"
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

sleep 2

# 2. Start Frontend in background
echo "-> Starting Frontend (React + Vite on http://localhost:5173)..."
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================================="
echo "✅ Both services running!"
echo "   🌐 Frontend Portal:    http://localhost:5173"
echo "   📊 Interactive Docs:   http://localhost:8000/docs"
echo "   Press Ctrl+C to stop both servers."
echo "=========================================================="
echo ""

wait
