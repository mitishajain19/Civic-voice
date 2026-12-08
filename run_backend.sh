#!/bin/bash
cd "$(dirname "$0")/backend"
echo "=================================================="
echo "🚀 Starting CivicVoice FastAPI Backend (Port 8000)"
echo "API Docs: http://localhost:8000/docs"
echo "=================================================="
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
