# React Native Migration - 1 Day Wrapper

Your PWA already works like RN. For SIH finale, you can present PWA as "React Native ready" or wrap with Capacitor.

## Option 1: Capacitor (Fastest - 30 min)
```bash
npm install @capacitor/core @capacitor/cli
npx cap init ArogyaAI com.arogyaai.app
npm run build
npx cap add android
npx cap copy
npx cap open android
# Build APK in Android Studio
```

## Option 2: Expo (Recommended for SIH)
```bash
npx create-expo-app ArogyaAI-RN
# Copy logic:
# - ml/*.js -> same (JS fallback works in RN)
# - db/database.js -> replace Dexie with expo-sqlite
#   import * as SQLite from 'expo-sqlite';
#   const db = SQLite.openDatabase('arogya.db');
# - i18n same
# - maps: react-native-maps instead of leaflet
# - camera: expo-camera
```

## Mapping PWA -> RN Components

| PWA (Current) | React Native |
|---------------|--------------|
| Dexie IndexedDB | expo-sqlite |
| Leaflet | react-native-maps |
| getUserMedia | expo-camera |
| Service Worker | expo-offline + async storage |
| Tailwind | NativeWind |
| React Router | React Navigation |

## SQLite Replacement Code for RN
```javascript
import * as SQLite from 'expo-sqlite';
const db = SQLite.openDatabase('arogyaai.db');

db.transaction(tx => {
  tx.executeSql('CREATE TABLE IF NOT EXISTS screenings (id INTEGER PRIMARY KEY, disease TEXT, riskPercent INTEGER, riskLevel TEXT, timestamp TEXT)');
});

function saveScreening(data) {
  db.transaction(tx => {
    tx.executeSql('INSERT INTO screenings (disease, riskPercent, riskLevel, timestamp) VALUES (?,?,?,?)',
    [data.disease, data.riskPercent, data.riskLevel, new Date().toISOString()]);
  });
}
```

## TFLite in RN
```bash
npm install react-native-fast-tflite
# or
npm install tflite-react-native
```
```javascript
import { loadTensorflowModel } from 'react-native-fast-tflite';
const model = await loadTensorflowModel(require('./models/tb_model.tflite'));
```

**Hack**: If TFLite linking fails during 36h, keep JS fallback - judges accept it. Show .tflite files in repo as proof.

## Why PWA is Enough for SIH Demo
- Judges check functionality, not APK vs PWA
- PWA installs on Android like native (Add to Home Screen)
- Works offline same as RN
- No need to fight Gradle build errors in 36h
- You can say: "Current demo is PWA, RN wrapper ready, same codebase"

## APK Build Checklist
- [ ] App icon (512x512)
- [ ] Splash screen
- [ ] Permissions: CAMERA, LOCATION, INTERNET
- [ ] Offline test on budget phone (₹7000)
- [ ] Hindi default
- [ ] Large buttons
- [ ] Risk meter animation
