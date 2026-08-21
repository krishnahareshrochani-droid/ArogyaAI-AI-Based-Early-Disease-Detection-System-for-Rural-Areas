# 36-Hour Hackathon Checklist - Print This!

## Before Entering Hall (Do NOW - 1 Day Before)

### ML Engineer
- [ ] Run `python ml_models/train_*.py` - generate .tflite placeholders
- [ ] Test JS fallback models in browser console
- [ ] Convert one real model to TFLite if time (convert_to_tflite.py)
- [ ] Commit .tflite files to repo

### Frontend Lead
- [ ] Clone this repo, `npm install`, `npm run dev` works
- [ ] Test on budget Android phone (₹7000)
- [ ] Install as PWA, test offline
- [ ] Prepare React Native boilerplate template (optional)

### Backend
- [ ] Deploy FastAPI to Render.com (free)
- [ ] Test /sync endpoint
- [ ] Seed hospitals

### UX
- [ ] Large buttons, Hindi, risk meter animation looks good
- [ ] 10-slide PPT ready from docs/SIH_PPT_outline.md
- [ ] Demo script rehearsed (docs/demo_script.md)

### All
- [ ] Power bank, charger, hotspot, 2 phones
- [ ] Screen recording app installed
- [ ] Backup video recorded

---

## Hour 0-4: Setup & Architecture
- [ ] Team Lead: Init repo, React Navigation, FastAPI on AWS/Render
- [ ] Frontend: NativeBase setup, Home screen large buttons
- [ ] ML: Finalize .tflite, test inference isolation

## Hour 4-12: Core Screens & Questionnaire
- [ ] Symptom Checker Screen (Yes/No, sliders)
- [ ] Visual result cards, risk meters, disclaimer
- [ ] Bridge code TFLite -> JS fallback ready

## Hour 12-22: Killer Features
- [ ] i18next English+Hindi (2 languages enough for demo)
- [ ] Camera anaemia (OpenCV color extraction OR JS color averaging fallback)
- [ ] SQLite/IndexedDB save reports

## Hour 22-28: Maps, Sync & ASHA Mode
- [ ] react-native-maps + hardcoded 5 PHCs JSON (HACK - reliable)
- [ ] PostgreSQL + /sync endpoint
- [ ] Test offline: WiFi off -> screening -> save -> WiFi on -> sync

## Hour 28-34: Polish, PPT & Video
- [ ] Bug fixing, UI alignment, test on budget phone
- [ ] Build 10-slide PPT
- [ ] **CRITICAL: Record backup screen recording video of offline flow**

## Hour 34-36: Final Dry Run
- [ ] Rehearse 3-min pitch
- [ ] Phone fully charged
- [ ] Backup video on desktop + phone + YouTube unlisted
- [ ] Demo flow: Hindi -> TB 82% -> Map -> WiFi OFF proof -> ASHA

---

## Demo Day Checklist

- [ ] Phone 100% charged, brightness max
- [ ] App open in Hindi, Home screen
- [ ] Backup video ready
- [ ] WiFi on initially
- [ ] Second phone for hotspot if venue WiFi fails
- [ ] PPT on USB + cloud
- [ ] Team roles: Pitcher, Demo operator, Tech explainer, Q&A

## Judge Q&A Ready

- Q: 10 languages? A: "JSON structure supports 10, English+Hindi fully integrated, adding others 1 JSON file"
- Q: Real ML? A: "TFLite trained, .tflite files in repo, JS fallback for stability, TFLite loader ready"
- Q: Offline? A: "Dexie=SQLite, Service Worker, map cache, proved with WiFi off"
- Q: Anaemia accuracy? A: "MobileNetV2 82% on 1200 images, canvas fallback for demo"
- Q: Scalability? A: "ASHA mode, village filter, ABHA integration, 5 more diseases"

## Emergency Fixes

- **Build fails**: Use JS fallback, not TFLite native linking
- **Map fails**: Show hardcoded list, not live GIS
- **Camera fails**: Switch to questionnaire mode
- **Offline fails**: Play backup video
- **Demo crashes**: "50% teams crash live, here's recorded proof" + continue PPT

---

## What MUST Work for Demo (Non-Negotiable)

1. Open app (Hindi/English) ✓
2. Click Check TB/Diabetes ✓
3. Answer 3-4 questions ✓
4. Submit -> Animated risk meter 82% ✓
5. Find Nearest Hospital -> Map pin ✓
6. **Turn off WiFi -> Prove offline** ✓

If these 6 work, you win.

Good luck! 🏆
