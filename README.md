# ArogyaAI — AI-Powered Early Disease Detection for Rural India 🩺

> **ArogyaAI** is a cross-platform (Android/iOS) React Native health app designed
> for **rural Indian users with limited access to medical facilities**. It works
> **offline-first** with on-device ML, supports **10+ Indian languages**,
> **voice input** and **text-to-speech** for low-literacy users, and includes a
> dedicated **ASHA worker mode**, **nearby health-centre finder**, **health
> education**, **emergency SOS**, and a **privacy-first** sync to a FastAPI
> backend.

---

## ✨ Feature map (requirement → implementation)

| Requirement | Where |
|---|---|
| Offline-first, on-device TFLite inference | `src/services/ml/` (TFLite wrapper + transparent heuristic fallback) |
| TB / Diabetes / Anaemia modules | `src/config/questions.js`, `src/services/ml/riskUtils.js` |
| Step-by-step questionnaire (yes/no, sliders, number, image) | `src/components/common/QuestionCard.js`, `src/screens/SymptomCheckerScreen.js` |
| TB inputs (cough days, blood, sweats, weight loss, fever, chest pain, fatigue, appetite, age, TB contact, smoking) | `TB_QUESTIONS` |
| Diabetes inputs (age, BMI, family Hx, urination, thirst, weight loss, fatigue, blurred vision, slow healing, activity) | `DIABETES_QUESTIONS` |
| Anaemia symptom + camera (conjunctiva/nail-bed → haemoglobin) | `src/screens/CameraScreen.js`, `src/services/ml/conjunctiva.js` |
| 10+ Indian languages, 100% offline | `src/i18n/locales/*.json` (en, hi, bn, te, mr, ta, gu, kn, ml, or, pa) |
| Voice input (react-native-voice) | `src/services/voice.js`, `src/components/common/VoiceInput.js` |
| TTS (expo-speech) | `src/services/speech.js` |
| High-contrast theme, ≥48dp targets, ≥18sp text, emoji icons | `src/config/theme.js`, components |
| Local SQLite (react-native-sqlite-storage) | `src/services/database.js` |
| Background sync on connectivity (NetInfo) + download centres/models | `src/services/sync.js` |
| Nearby PHC/CHC/District Hospital/ASHA map (react-native-maps), 100km offline cache, click-to-call | `src/screens/NearbyHealthCentresScreen.js` |
| ASHA mode: bulk screening, patient records, PDF report, dashboard | `src/screens/asha/*` |
| Results: animated gauge, XAI factors, steps, diet, lifestyle, disclaimer, actions | `src/screens/ResultScreen.js`, `src/components/common/Gauge.js` |
| PDF report (react-native-pdf) + QR + govt schemes | `src/services/pdf.js`, `src/screens/PdfViewerScreen.js` |
| Health education (offline, regional) | `src/screens/EducationScreen.js`, `src/config/educationContent.js` |
| FastAPI backend: JWT, AES-256 PostgreSQL, REST, gov APIs, trends | `backend/` |
| Data privacy: keychain, anonymous mode, explicit consent, DPDP 2023, right-to-delete, audit log | `src/services/security.js`, `src/services/auth.js`, `src/screens/SettingsScreen.js` |
| Emergency: SOS 108, 104, SIM-less info screen | `src/components/common/EmergencyButton.js`, `src/screens/EmergencyScreen.js` |
| Local notifications (follow-up/medication/vaccination) | `src/services/notifications.js` |
| Onboarding (3 slides → language → optional profile → tutorial) | `src/screens/OnboardingScreen.js`, `LanguageSelectScreen.js`, `ProfileScreen.js`, `TutorialScreen.js` |
| React Navigation + Redux Toolkit + Paper + Axios retry/queue | `src/store/`, `src/App.js`, `src/services/api.js` |
| Error boundary + privacy-safe crash reporting | `src/components/ErrorBoundary.js` |
| ML training → TFLite (ICMR/Pima/Montgomery/NHANES) ≥85% target | `ml_training/` |

---

## 📁 Project structure

```
ArogyaAI/
├── package.json, app.json, babel.config.js, metro.config.js, index.js
├── src/
│   ├── config/        theme.js (colors/fonts), constants.js, questions.js, educationContent.js
│   ├── i18n/          index.js + locales/{en,hi,bn,te,mr,ta,gu,kn,ml,or,pa}.json
│   ├── store/         index.js (Redux+persist), slices/{auth,language,health,settings}.js
│   ├── services/      database, api, auth, sync, security, voice, speech,
│   │                  location, notifications, pdf, ml/{index,riskUtils,conjunctiva}.js
│   ├── components/    common/{Button,Card,Header,Gauge,RiskBadge,VoiceInput,
│   │                  QuestionCard,ConsentModal,EmergencyButton}.js, ErrorBoundary.js
│   ├── screens/       Onboarding, LanguageSelect, Profile, Tutorial, Home, Disease,
│   │                  SymptomChecker, Camera, Result, Nearby, Education, Article,
│   │                  Records, Settings, Emergency, PdfViewer, asha/{Login,Dashboard,Patients,Reports}
│   └── ml/models/     drop *.tflite here (README explains)
├── backend/           FastAPI + SQLAlchemy + JWT + AES-256 (see backend/README.md)
└── ml_training/       notebooks + src/ (preprocess, train, convert_to_tflite)
```

---

## 🚀 Run the mobile app (React Native)

```bash
npm install
# For the native projects, generate them once with the RN CLI / Expo:
npx react-native init ArogyaAI --template react-native-template-typescript   # then copy src/, etc.
# or use Expo (expo-speech/expo-print already specified):
npx create-expo-app && npx expo install expo-speech expo-print expo-file-system expo-notifications
npm run android      # or: npm run ios
```

No internet is required for any core feature. The first launch shows
onboarding → language pick → (optional profile) → home.

> **Models**: the app ships with a transparent, clinically-informed heuristic
> scorer so it works with **zero** `.tflite` files. To use real models, train
> them in `ml_training/` and drop the quantized `.tflite` files into
> `src/ml/models/`, then point `MODEL_FILES` in `src/services/ml/index.js` at
> them. Inference falls back to the heuristic if a model is unavailable or times
> out (>2 s guard), guaranteeing the <2 s / offline behaviour.

---

## 🖥️ Run the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill secrets (JWT + 32-byte AES key)
python seed_data.py         # sample PHC/CHC/DH/ASHA centres
uvicorn app.main:app --reload --port 8000
# docs at http://localhost:8000/docs
pytest                      # smoke tests (consent enforcement, auth, sync)
```

The mobile app only contacts the backend when (a) internet is available AND
(b) the user has granted explicit cloud-sync consent (DPDP Act 2023). Records
are anonymised (no name/contact; only age bucket + village bucket) before
upload, and sensitive columns are AES-256 encrypted at rest.

---

## 🤖 Train the models (≥85% target)

```bash
cd ml_training
pip install -r requirements.txt
python src/train.py --disease tb --epochs 30 --out models
python src/train.py --disease diabetes --epochs 30 --out models
python src/train.py --disease anaemia --epochs 30 --out models
python src/convert_to_tflite.py --models models --out ../src/ml/models
```
Notebooks (`notebooks/01..04_*.ipynb`) walk through the same steps. The feature
order in `ml_training/src/preprocess.py` **must** match `buildTensor()` in
`src/services/ml/index.js` (enforced via the generated `*.features.json`).

---

## 🔐 Privacy & compliance notes (DPDP Act 2023)

- **Anonymous by default.** No PII is required to use the app.
- **Explicit consent** gate before any cloud upload (`Settings → Consent`).
- **Right to delete** all local data (`Settings → Delete all my data`).
- **Audit log** of every data access (local + server).
- **AES-256** field encryption at rest; tokens in the OS keychain/secure enclave.
- Uploaded analytics contain **no personal identifiers** — only age bucket and
  broad village bucket for regional trend analysis.

---

## ⚠️ Honest caveats

- The bundled on-device scorers are **transparent clinical heuristics** (derived
  from WHO/ICMR/MoHFW screening guidance), not the trained neural nets. They are
  accurate enough for *preliminary screening* and keep the app fully offline;
  replace them with the TFLite models from `ml_training/` for production.
- The camera-based haemoglobin estimate currently uses a **calibration mapping**
  with a clearly-marked placeholder redness extractor (`__extractRedness` in
  `CameraScreen.js`); wire in the MobileNet TFLite pipeline from
  `ml_training/notebooks/04_*` before clinical release.
- A standalone **native crypto module** (`NativeModules.ArogyaCrypto`) is
  referenced as defence-in-depth; without it, `security.js` logs a safe warning.
- This repository contains the **JS/Python source and native config**; the
  platform-specific `android/` and `ios/` folders are generated by the RN/Expo
  CLI (per the run instructions above).

---

## 📐 Performance targets

| Target | Approach |
|---|---|
| App size < 50 MB | quantized int8 TFLite + asset compression; models optional |
| ML inference < 2 s | heuristic (instant) or fast-tflite with 2 s timeout fallback |
| Startup < 3 s | lazy imports, reduced re-render, persisted light state |
| 60 fps UI | `react-native-svg` + `Animated` for the gauge; large touch targets |

---

© ArogyaAI — built for rural India. **This is a screening tool, not a substitute
for professional medical diagnosis.**
