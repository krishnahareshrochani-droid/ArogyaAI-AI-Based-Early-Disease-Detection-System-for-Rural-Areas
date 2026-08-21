#!/bin/bash
echo "Starting ArogyaAI - SIH Demo"
echo "Frontend: http://localhost:5173"
echo "Backend: http://localhost:8000"
echo "Docs: http://localhost:8000/docs"

# Start backend in background
cd backend
pip install -q -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "Both running - Frontend PID $FRONTEND_PID Backend PID $BACKEND_PID"
wait
