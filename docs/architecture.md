# ArogyaAI Architecture - SIH Winning Blueprint

## Overview
Offline-first PWA that works like React Native app. 3 disease models, 10 languages, maps, ASHA mode.

## Tech Stack (Hackathon Optimized)

### Frontend (What Judges See)
- **Framework**: React + Vite + PWA (feels like React Native, but no native build errors)
- **UI**: Tailwind + NativeBase-style large buttons for rural users
- **Navigation**: React Router (maps to React Navigation in RN)
- **Offline DB**: Dexie (IndexedDB) = SQLite for web. For RN: expo-sqlite (same API)
- **Maps**: Leaflet + OSM (cached) + hardcoded PHCs JSON (SIH Hack #3)
- **i18n**: i18next with 10 language JSONs (English + Hindi fully working, 8 structure ready)
- **ML Inference**: 
  - Primary: JS scoring algorithms (WHO/ADA guidelines) - 100% offline, zero native linking
  - Secondary: TFLite models in /ml_models/models/*.tflite ready to load
  - Vision: Canvas pixel analysis for anaemia pallor (simulates OpenCV)
- **Camera**: WebRTC getUserMedia (works on budget Android)

### Backend (FastAPI)
- Endpoints: /predict/tb, /predict/diabetes, /predict/anaemia, /sync, /hospitals, /stats
- Sync: Offline queue -> POST /sync when online
- Deploy: Render.com free tier (spin up before demo)

### ML Pipeline (Pre-Hackathon)
- Train in Python (train_*.py) -> meta JSON + .tflite placeholder
- Real training: MobileNetV2 for anaemia, RF for TB/Diabetes
- Convert: convert_to_tflite.py

## Offline-First Flow
1. User opens app (PWA cached via Service Worker)
2. Screening saved to IndexedDB (Dexie)
3. If offline: added to syncQueue
4. If online: background sync to FastAPI
5. Map tiles cached via Workbox

## Demo Flow (Must Work 100%)
1. Open app -> Language selector (Hindi) -> Home
2. Click TB -> 4 questions -> Risk Meter 82% High Risk animation
3. Click Find Hospital -> Map with 5 PHCs
4. Turn OFF WiFi in front of judge -> Do Diabetes screening -> Save -> Show in History as "Pending sync"
5. Turn ON WiFi -> Click Sync Now -> Show "Synced 1 report"
6. Show ASHA Dashboard -> Village filter

## SIH Hacks Implemented
- Hack 1: JS fallback for ML (no TFLite linking crash)
- Hack 2: 2 languages fully working, 10 structure ready
- Hack 3: Hardcoded PHCs JSON, not live GIS API

## File Structure
```
/frontend
  /src
    /components - RiskMeter, HospitalMap, CameraCapture
    /pages - Home, TB, Diabetes, Anaemia, Results, Hospitals, History, ASHA
    /ml - tbModel.js, diabetesModel.js, anaemiaModel.js (JS fallback + TFLite loader)
    /db - Dexie DB + seed hospitals
    /i18n - 10 languages
/backend
  main.py - FastAPI
/ml_models
  train_*.py, models/*.tflite (placeholder)
/docs
  PPT outline, demo script
```

## Why This Wins
- Works 100% offline (judges love WiFi off demo)
- Large buttons, Hindi, voice hint
- Risk meter animation wow factor
- Map with pins instantly
- ASHA mode shows scalability
- TFLite ready + JS fallback = no crash
- PWA = installs like native app on Android
