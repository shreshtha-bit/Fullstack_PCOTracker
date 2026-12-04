# PCO Tracker (MERN + MongoDB)

PCO Tracker is a full-stack PCOS (Polycystic Ovary Syndrome) tracking and hormone health sync platform built with **MongoDB (Mongoose)**, **Express**, **React (Vite)**, and **Node.js**.

## Features
- **Authentication & User Profiles**: JWT auth with `bcryptjs`, PCOS phenotype profile, target cycle length, water goal, and customizable supplement plan.
- **Cycle Tracker & Variability Insights**: Period start/end logging, flow intensity, ovulation confirmation, cycle variability detection, and predicted next period window.
- **Daily Symptom & Mood Check-Ins**: Track PCOS symptoms (cramps, acne, fatigue, bloating, hirsutism, hair loss, cravings, headache, pelvic pain, breast tenderness), pain, energy, stress, sleep, and mood with a 7-day trend chart.
- **Nutrition, Hydration & Lifestyle Sync**: Low-GI/balanced meal logging with protein & fiber tracking, daily hydration progress, supplement checklist, workouts, and steps.
- **Hormone & Metabolic Lab Tracker**: Logs LH, FSH, Total Testosterone, Fasting Insulin, Fasting Glucose, AMH, TSH, Vitamin D, and BMI with automatic **LH:FSH ratio** and **HOMA-IR** calculation.
- **Doctor Visit Summary**: Printable/PDF-ready report and JSON export for OB-GYN or endocrinologist visits.

## MongoDB Collections (Mongoose Models)
- `users` (`backend/src/models/User.js`)
- `cyclelogs` (`backend/src/models/CycleLog.js`)
- `symptomlogs` (`backend/src/models/SymptomLog.js`)
- `wellnesslogs` (`backend/src/models/WellnessLog.js`)
- `labresults` (`backend/src/models/LabResult.js`)

## Getting Started

### 1. Configure MongoDB
Choose one of:
- **MongoDB Atlas / Local MongoDB**: Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`.
- **Docker Compose**: Run `docker compose up -d` from the project root to start MongoDB 7 on `mongodb://127.0.0.1:27017/pcosync`.
- **Zero-install Local Demo**: Set `USE_IN_MEMORY_DB=true` and leave `MONGODB_URI` empty in `backend/.env` (data resets when the server restarts).

### 2. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Seed Demo Data (optional)
```bash
npm run seed
```
Demo credentials: `maya@pcosync.app` / `pcosync123` (also available via the **Explore Demo Account** button on the login screen).

### 4. Run Development Servers
```bash
npm run dev:backend
npm run dev:frontend
```
Frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### 5. Run Backend Integration Tests
```bash
npm run test:backend
```

