# Offline Testing Guide - Critical for SIH Demo

Judges give full marks if you turn off WiFi and app still works. 50% teams fail here.

## How Offline Works in ArogyaAI

1. **PWA Caching**: VitePWA Workbox caches all JS/CSS/HTML on first load
2. **DB**: Dexie IndexedDB stores screenings locally (like SQLite)
3. **Maps**: OSM tiles cached via Workbox runtimeCaching
4. **ML**: JS scoring + TFLite models cached, no server needed
5. **Sync Queue**: When offline, screenings go to syncQueue table, sync when online

## Test Steps (Do This Before Judging)

### Test 1: First Load Online
- Open app online
- Do 1 TB screening, save
- Check History -> should show 1 report, synced badge

### Test 2: Go Offline (The Killer Demo)
- Turn off WiFi + Mobile Data
- Refresh app (should still load - PWA cached)
- Do Diabetes screening
- Save
- Go to History -> should show "Pending sync" + offline badge red
- Go to Hospitals -> map should still show (tiles cached)

### Test 3: Back Online Sync
- Turn on WiFi
- Click "Sync Now" in History
- Should show "Synced 1 report"
- Badge changes to "Synced"

### Test 4: Camera Offline
- Turn off WiFi
- Go to Anaemia -> Camera mode
- Capture photo (uses device camera, no internet)
- Should show risk meter (canvas analysis offline)

## What to Show Judge

1. Show online badge green
2. Turn off WiFi in front of judge (phone settings)
3. Show badge turns red "Offline Mode"
4. Do screening offline
5. Show saved in History as pending
6. Turn on WiFi, sync
7. Say: "Works on 2G, no internet needed, ASHA workers in villages with no network can use"

## Debugging Offline

- Check Application tab in Chrome DevTools -> Service Workers (should be activated)
- Check Cache Storage -> workbox cache should have files
- Check IndexedDB -> ArogyaAI_DB should have screenings table
- If offline fails: clear cache, reload online once, then offline

## Backup Plan

If offline fails during demo:
- Play backup screen recording video (recorded earlier showing offline flow)
- Say: "Live demo sometimes fails due to browser cache, here's recorded proof, but code is offline-first"

## Record Backup Video NOW

Use screen recorder:
- Record entire offline flow: online -> offline -> screening -> history -> sync
- Save as demo_video.mp4
- Keep on desktop + phone
- Upload to YouTube unlisted as backup

## For React Native

Same logic but:
- SQLite instead of IndexedDB
- No Service Worker needed, app bundle includes all
- Map tiles: use react-native-maps offline pack
- TFLite models bundled in APK
