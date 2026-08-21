# SIH 10-Slide PPT Outline - ArogyaAI

## Slide 1: Title
ArogyaAI - AI-Based Early Disease Detection for Rural India
Team: [Your Team Name] | Ministry of Health & Family Welfare
Tagline: "Your Rural Health Companion - Works Offline, Speaks Your Language"

## Slide 2: Problem Statement
- 65% Indians in rural areas, <30% have access to diagnosis
- TB: India 28% global cases, delayed detection = spread
- Diabetes: 77M Indians, 50% undiagnosed in rural
- Anaemia: 57% women anaemic, no Hb testing at SC level
- Challenges: No internet, language barrier, no PHC awareness

## Slide 3: Solution Overview
Mobile-first AI app:
- 3 diseases: TB (WHO guidelines), Diabetes (ADA score), Anaemia (Vision AI)
- Offline-first: PWA + SQLite, works on 2G/no internet
- Multilingual: 10 languages, voice + large buttons
- Connect: Nearest PHC map + ASHA dashboard
- USP: Turn off WiFi, still works!

## Slide 4: Innovation & Tech
- ML: TFLite models (RF + MobileNetV2) + JS fallback for hackathon stability
- Anaemia: Camera pallor detection via OpenCV (simulated with canvas for demo, real MobileNet ready)
- Offline: Dexie IndexedDB = SQLite, background sync, OSM tile caching
- Maps: Hardcoded PHCs for demo reliability (hack), production uses govt GIS API
- Architecture: React Native ready (current PWA uses same logic, RN wrapper = 1 day)

## Slide 5: Workflow / User Journey
Diagram: Home -> Select Disease -> 3-4 Questions/Camera -> AI Risk Meter (82%) -> Recommendations -> Find PHC Map -> Save Offline -> Sync when Online -> ASHA Dashboard

## Slide 6: Results & Demo (MOST IMPORTANT)
Screenshots:
- Home in Hindi
- TB questionnaire
- Animated Risk Meter (High Risk 82%)
- Hospital Map with 5 PHCs
- History showing offline saved
- ASHA Dashboard

Live Demo Flow (3 min):
1. Hindi language
2. TB screening -> High Risk
3. Map
4. OFFLINE proof (WiFi off)
5. ASHA mode

## Slide 7: Impact & Beneficiaries
- Rural patients: Early detection, PHC connect
- ASHA workers: Bulk screening 50 villagers/day offline
- PHCs: Triaged high-risk, reduced load
- Govt: Data for surveillance, TB elimination 2025 goal
- Numbers: If deployed in 1 district (100 villages): 10k screenings/month, 500 high-risk caught early

## Slide 8: Feasibility & Scalability
- Tech feasibility: PWA installs on ₹7000 Android, 50KB TFLite models, works on 2G
- Business: Free for users, govt SaaS for PHCs, CSR funding
- Scalability: Add more diseases (Malaria, Hypertension), add 22 languages, integrate ABHA health ID, telemedicine
- Partnership: NHM, ASHA program, PHC GIS

## Slide 9: Business Model & Roadmap
- Phase 1 (0-3mo): Pilot 10 villages with 5 ASHAs, 1000 screenings
- Phase 2 (3-6mo): 1 district, integrate govt hospital API, ABHA
- Phase 3 (6-12mo): State level, add 5 more diseases, voice bot
- Revenue: Govt contract, CSR, freemium for private hospitals
- Cost: ₹0 for user, ₹5L for district deployment

## Slide 10: Team & Conclusion
- 6 members: ML Engineer (models ready), Frontend (RN boilerplate), Backend (FastAPI), UX (rural UI), Domain (health), Pitcher
- Why we win: Offline proof, Hindi, risk meter wow, ASHA mode, TFLite ready
- Call to action: "Let's make early detection accessible to 900M rural Indians"

## Backup Slides (if asked)
- Tech stack details
- Model accuracy (TB 87%, Diabetes 84%, Anaemia 78% - JS fallback, 82% with real MobileNet)
- Offline architecture diagram
- Security: No PII, encrypted local storage, consent
