# BreakFree AI

> "Small decisions. Massive transformation."

BreakFree AI is a cognitive-behavioral helper application built to guide active recovery from harmful habits and compulsive triggers. Rather than simply tracking occurrences, BreakFree AI acts as a proactive cognitive behavioral coach that maps trigger sequences, predicts relapse risks using daily biometric telemetry, breaks subconscious loops with custom 2–5 minute micro-missions, and stops critical craving waves with real-time grounding challenges.

---

## Core Features

- **Personalized recovery plans**: Conducts detailed intake checklists and prompts Gemini to model neurologically sound roadmap sequences, habits-feedback routines, and unique strategies.
- **Relapse Probability Predictor**: Evaluates biometric vectors (sleep, anxiety, fatigue, craving intensity) to predict relapse chances and identify high-risk daily periods.
- **AI Micro Missions**: Custom mindfulness, physical, or social detours mapped to disrupt automatic cue-response loops in real-time.
- **Urge Riding Emergency Mode**: Large red button interface. Provides deep breathing circular timers and Gemini cognitive therapy scripts to guide users as craving spikes peak and break.
- **Reflections Journaling**: Evening cognitive diary processor. Analyzes entries for subconscious distortions and outlines tomorrow's priority strategies.
- **Material 3 UX**: Sleek glassmorphism templates, responsive panels, and auto-adapting light/dark modes.

---

## System Architecture

```mermaid
graph TD
    A[React App App.jsx] --> B[RecoveryProvider State]
    B --> C[Gemini AI Client Services]
    B --> D[LocalStorage Storage Core]
    A --> E[Layout Shell Wrapper]
    E --> F[Landing Onboarding page]
    E --> G[Dashboard Metrics View]
    E --> H[Check-In telemetry widgets]
    E --> I[Emergency Mode countdowns]
    E --> J[Timeline history charts]
    E --> K[Reflections Journal logs]
    C -->|JSON response MimeType| L[Google Gemini API 1.5 Flash]
```

All AI calls use real Gemini API pipelines. When credentials are not populated in local configurations, users can paste them in-app using the Settings Drawer.

---

## Installation & Setup

1. **Clone the repository and install dependencies**:
   ```bash
   cd breakfree-ai
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory matching `.env.example`:
   ```env
   VITE_GEMINI_API_KEY=your_google_gemini_api_key
   ```

3. **Establish Developer Launch**:
   Run Vite's local dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

4. **Production compilation checks**:
   ```bash
   npm run build
   ```

---

## Deployment to Vercel

The application is fully optimized for single-page application deployments on Vercel:

1. Import the project folder in your Vercel Dashboard.
2. Select **Vite** as building framework.
3. Configure `VITE_GEMINI_API_KEY` under Environment Variables.
4. Deploy.

---

## Future Roadmap

1. **Passive sensor context**: Incorporate background mobile screen time indices and sleep telemetry via Apple HealthKit or Google Fit.
2. **Community support networks**: Build safe, anonymous groups for peer accountability.
3. **Multi-Habit blueprints**: Allow tracking of multiple habits simultaneously.
