# AtmosIQ — Hyperlocal Environmental Intelligence Platform

> **Understand Your Environment. Predict What Comes Next.**

**AtmosIQ** is an AI-powered, India-first (with Asia and global coverage) hyperlocal environmental intelligence platform combining real-time meteorology, dual-standard air quality analytics, 12-layer interactive geospatial mapping, calibrated multi-horizon ML forecasts with uncertainty bounds, hazard risk monitoring, satellite Earth observation, climate anomalies, corridor exposure routing, and a telemetry-grounded AI environmental assistant.

---

## Table of Contents

- [Core Modules](#core-modules)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Scientific Methodology & Data Integrity](#scientific-methodology--data-integrity)
- [Project Structure](#project-structure)
- [Backend API Reference](#backend-api-reference)
- [Data Model & Persistence (Firebase)](#data-model--persistence-firebase)
- [Security Controls](#security-controls)
- [Getting Started](#getting-started)
- [Testing, Linting & Production Build](#testing-linting--production-build)

---

## Core Modules

AtmosIQ ships with **12 integrated intelligence modules**, a public product showcase (`Overview Site`), and unified dark/light themes:

1. **Command Center (`Overview`)**
   - Unified situational dashboard displaying 7 live KPIs (Temperature, CPCB/US EPA AQI, Humidity, Pressure, Wind, Rainfall, UV Index), an embedded interactive MapLibre map, live risk watch, and quick city switching across Indian NCR, metro, Asian, and global nodes.
2. **Atmos Weather Intelligence (`Weather`)**
   - Real-time Open-Meteo telemetry across 16 atmospheric parameters (temperature, feels-like, dew point, humidity, surface pressure, wind speed/direction/gusts, precipitation, cloud cover, UV index, visibility, solar radiation, sunrise/sunset), 48-hour interactive trends, 7-day forecast, WindCompass, and side-by-side live city comparison.
3. **Atmos Air Intelligence (`Air Quality`)**
   - Dual-standard AQI engine supporting **India CPCB National Air Quality Index (NAQI)** and **US EPA 2024** breakpoints simultaneously.
   - Tracks 7 pollutants (`PM2.5`, `PM10`, `NO₂`, `O₃`, `SO₂`, `CO`, `NH₃`), dominant pollutant breakdown, calibrated AQI gauge, 48-hour particulate trends, and local monitoring station/hotspot estimates.
4. **Atmos Geo Intelligence (`Explore Map`)**
   - Full-screen **MapLibre GL JS** spatial explorer with **12 switchable environmental layers**: Air Quality (CPCB), Temperature, PM2.5, PM10, Relative Humidity, Atmospheric Pressure, Wind Speed & Direction, Rainfall Intensity, UV Radiation Index, Composite Risk Score, Satellite Land Surface Temperature (LST), and Vegetation Index (NDVI).
   - Features normalized density heatmaps, color-coded city/station markers with safe hover popups, Esri dark/light cartographic basemaps, and click-anywhere coordinate inspection.
5. **Atmos Predict (`AI Predictions`)**
   - Horizon-calibrated forecasts from **+1h to +72h** comparing bias-corrected AtmosIQ ML forecasts against the Numerical Weather Prediction (NWP) baseline.
   - Displays **90% empirical prediction intervals** (lower/upper uncertainty bands) and a transparent chronological model evaluation table (MAE, RMSE, and 90% empirical coverage).
6. **Atmos Risk Intelligence (`Risk Monitoring`)**
   - 7-vector hazard scoring engine (Heatwave / Extreme Heat, Severe Air Pollution, Heavy Rainfall / Urban Flooding, Cold Wave, High UV Exposure, Thunderstorm / High Wind Gusts, Fog / Low Visibility).
   - Explicitly separates **Official Advisory Thresholds** (IMD / CPCB criteria) from **Model-Generated Risk Estimates**.
7. **Atmos Satellite Intelligence (`Satellite`)**
   - Earth observation panels for **Sentinel-2 NDVI** (vegetation cover) and **Landsat-9 LST** (land surface thermal hotspots), featuring an interactive **2021 vs. 2026 before/after swipe comparison slider**, cloud-cover metadata, spatial resolution indicators, and land-use breakdown.
8. **Atmos Climate Intelligence (`Climate`)**
   - Multi-year seasonal temperature anomalies, annual rainfall vs. historical normal, monthly AQI seasonality patterns, heatwave day frequency, and Urban Heat Island (UHI) delta analytics.
9. **Atmos Route Intelligence (`Smart Routes`)**
   - Compares travel corridors across Driving/Cab, Public Transit, Cycling, and Walking modes by estimated average AQI, peak PM2.5 exposure, travel distance/time, and sensor coverage percentage, rendered directly as MapLibre route polylines with clear uncertainty and non-medical caution notices.
10. **Atmos AI Environmental Assistant (`AI Assistant`)**
    - Server-side conversational analyst grounded in the active location's live Open-Meteo weather, CPCB/EPA air quality, risk scores, and +1h to +72h forecast data.
    - Returns structured explanations citing observation timestamps, data sources, uncertainty disclosures, and inline mini-charts when relevant.
11. **Atmos Alerts (`Alerts`)**
    - Custom threshold alert rule builder for CPCB AQI, PM2.5, Temperature, Rainfall, and Top Risk Score (`>` or `<` thresholds across in-app and email digest channels), live rule evaluation against current telemetry, top-bar notifications popover, and Firestore cloud sync when signed in.
12. **Atmos Reports (`Reports`)**
    - Generates Daily, Weekly, Monthly, and Risk Assessment environmental dossiers with real **CSV file export** (with formula-injection sanitization) and **print-ready PDF export**, plus cloud-persisted report history.
13. **Atmos Enterprise & Settings (`Enterprise` & `Settings`)**
    - Live upstream provider health and latency telemetry (`/api/v1/admin/providers`), organization workspace configuration, developer API token workspace, and user unit/standard/theme preferences (`°C`/`°F`, `CPCB_IN`/`US_EPA`, Dark/Light mode).
14. **Public Overview Site (`Overview Site`)**
    - Public-facing landing view presenting platform capabilities, regional coverage, pricing tiers, and interactive API documentation.

---

## Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 | Modular SPA with responsive desktop/mobile workspace & dual light/dark themes |
| **Geospatial** | MapLibre GL JS v6 + Esri World Canvas Tiles | Hardware-accelerated 12-layer heatmaps, markers, route polylines, and bundled Web Worker |
| **Visualization** | Recharts 3, Lucide Icons, Custom SVG Gauges | Time-series charts, 90% uncertainty bands, WindCompass, calibrated AQI arc gauges |
| **Backend** | Node.js, Express 4, `tsx`, Zod 4 | Unified dev/prod API server (`server.ts`), request validation, caching, rate limiting |
| **Live Telemetry** | Open-Meteo Weather, Open-Meteo Air Quality (CAMS), Open-Meteo Geocoding | Real-time meteorological grids, pollutant fields, and global geocoding |
| **AI Grounding** | `@google/genai` (server-side only) | Grounded environmental reasoning over live snapshots without exposing keys to clients |
| **Persistence & Auth** | Firebase Authentication (Google) & Cloud Firestore | Per-user saved locations, alert rules, report history, preferences, and organization workspaces |
| **Testing** | Node.js built-in test runner (`node:test`) via `tsx` | Pure-logic unit tests for AQI standards, forecasts, risk engine, routes, and CSV escaping |

---

## Scientific Methodology & Data Integrity

AtmosIQ enforces strict scientific transparency across all UI modules:

- **Authentic Dual AQI Standards (`src/lib/science.ts`)**:
  - **India CPCB NAQI**: Linear sub-index interpolation using official CPCB 24-hour/8-hour/1-hour breakpoints (`0–50 Good`, `51–100 Satisfactory`, `101–200 Moderate`, `201–300 Poor`, `301–400 Very Poor`, `401–500 Severe`).
  - **US EPA 2024 AQI**: Applies the updated 2024 tighter PM2.5 breakpoints (`0–9.0 µg/m³ Good`, etc.) distinctly from CPCB so users can compare Indian and international standards transparently.
- **Data Provenance Labeling**: Every view distinguishes between `Station Reading`, `Numerical Model Grid`, `ML Corrected Forecast`, `Satellite Observation`, and `Interpolated Estimate`, along with spatial resolution and observation timestamps.
- **Calibrated Forecast Uncertainty**: Forecast bands widen monotonically with lead time (`+1h` through `+72h`) to reflect realistic atmospheric predictability limits, paired with MAE, RMSE, and 90% coverage metrics.
- **Non-Medical Disclaimers**: Route exposure and air quality advisories explicitly present comparative exposure estimates rather than medical guarantees.

---

## Project Structure

```text
.
├── server.ts                          # Express API server + Vite middleware (dev) / static dist (prod)
├── index.html                         # HTML shell & typography (Manrope, Plus Jakarta Sans, JetBrains Mono)
├── vite.config.ts                     # Vite 8 configuration & unbundled static asset copier
├── package.json                       # Scripts and dependencies
├── metadata.json                      # Application metadata
├── firebase-blueprint.json            # Firestore entity & collection schemas
├── firestore.rules                    # ESLint-validated Firestore security rules
├── security_spec.md                   # Security design & threat model notes
├── eslint.config.mjs                  # Security rules linting configuration
├── DEVELOPMENT_STATUS.md              # Module completion summary
└── src/
    ├── main.tsx                       # React entry point
    ├── App.tsx                        # Main workspace shell, navigation, auth & Firestore sync
    ├── index.css                      # Tailwind CSS v4, dark mode variant, MapLibre & print styles
    ├── types/
    │   └── atmosiq.ts                 # Shared TypeScript interfaces across all 12 modules
    ├── lib/
    │   ├── science.ts                 # CPCB NAQI, US EPA 2024, ML calibration, risk, routes, CSV utils
    │   ├── science.test.ts            # Unit test suite (node:test)
    │   ├── locations.ts               # Curated India NCR, Asia, and global monitoring catalog
    │   └── firebase.ts                # Firebase Auth, Firestore CRUD helpers & error handling
    ├── assets/images/                 # Orbital hero & satellite NDVI / LST / baseline visual assets
    └── components/
        ├── AtmosGraphics.tsx          # Custom AtmosIQ SVG logo, AQI gauge, WindCompass, skeletons
        ├── ErrorBoundary.tsx          # React error boundary for resilient UI recovery
        ├── GeoMap.tsx                 # MapLibre GL JS 12-layer map with Esri basemaps & Web Worker
        ├── LandingView.tsx            # Public overview, capabilities, pricing & API documentation
        ├── DashboardOverview.tsx      # Command Center KPI grid, live map & quick summary cards
        ├── ExploreGeoView.tsx         # Full-screen 12-layer Geo Intelligence explorer
        ├── WeatherAirViews.tsx        # Weather Intelligence + Air Quality Intelligence modules
        ├── PredictRiskViews.tsx       # AI Predictions (+1h–+72h) + Risk Monitoring modules
        ├── SatelliteClimateViews.tsx  # Satellite swipe comparison + Climate Intelligence modules
        ├── RoutesAssistantViews.tsx   # Smart Route Exposure + AI Environmental Assistant modules
        ├── AlertsReportsViews.tsx     # Custom Alert Rules + CSV/PDF Report Generator modules
        └── EnterpriseSettingsViews.tsx# Provider Health, Enterprise RBAC, API tokens & Settings
```

---

## Backend API Reference

All backend routes are served by `server.ts` on port `3000`, protected with Zod input validation, a 5-minute in-memory TTL cache for upstream telemetry, and per-IP rate limiting.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/locations/search?q=<query>` | Searches curated Indian/global stations and live Open-Meteo Geocoding; also parses direct `lat, lon` coordinate queries. |
| `GET` | `/api/v1/environment/snapshot?locationId=<id>` or `?lat=<n>&lon=<n>` | Returns the complete environmental snapshot (current weather, hourly/daily forecasts, CPCB & US EPA AQI, 7 pollutants, stations, calibrated ML forecasts, 7 hazard risks, satellite & climate metrics, and data provenance). |
| `GET` | `/api/v1/weather/compare?cityA=<id>&cityB=<id>` | Fetches live side-by-side weather, AQI, and risk snapshots for two cities. |
| `GET` | `/api/v1/geo/grid` | Returns live spatial grid points across monitored India, Asia, and global locations for all 12 MapLibre layers. |
| `POST` | `/api/v1/routes/analyze` | Compares 3 corridor alternatives (`originId`, `destinationId`, `mode`: `driving \| transit \| cycling \| walking`) with estimated AQI, peak PM2.5, waypoints, and sensor coverage. |
| `POST` | `/api/v1/assistant/query` | Grounded AI environmental analyst (`question`, `locationId`, optional `lat`/`lon`/`aqiStandard`) returning structured prose, citations, uncertainty disclosures, and optional inline chart series. |
| `GET` | `/api/v1/admin/providers` | Returns live upstream provider latency, status, cache hit telemetry, and refresh intervals. |

---

## Data Model & Persistence (Firebase)

When a user signs in with Google via Firebase Authentication, AtmosIQ syncs personal state to Cloud Firestore under the schema defined in `firebase-blueprint.json`:

- `/users/{userId}` — User profile and display preferences (`tempUnit`, `aqiStandard`, `theme`, `timezone`).
- `/users/{userId}/savedLocations/{locationId}` — Bookmarked monitoring cities and coordinates.
- `/users/{userId}/alertRules/{ruleId}` — Custom threshold alert rules (`cpcb_aqi`, `pm25`, `temperature_c`, `rainfall_mm`, `risk_score`).
- `/users/{userId}/reports/{reportId}` — History of generated CSV and PDF reports.
- `/organizations/{orgId}` — Enterprise workspace configuration and site limits.

Anonymous visitors can still explore all 12 live modules, switch cities, create local session alerts, and export reports without signing in.

---

## Security Controls

- **Server-Side AI Secret Isolation**: `GEMINI_API_KEY` is read exclusively in `server.ts` from environment variables; no API keys are exposed in browser bundles or user-facing forms.
- **Input Validation & Rate Limiting**: API endpoints validate query and JSON payloads using **Zod** and enforce per-IP rate limits (`429` responses on abuse).
- **XSS-Safe Map Rendering**: MapLibre popups construct DOM elements via `document.createElement` and `textContent` (`setDOMContent`) rather than injecting raw HTML strings.
- **CSV Formula-Injection Protection**: Exported CSV fields escape leading `=`, `+`, `-`, and `@` characters (`escapeCsvCell` in `src/lib/science.ts`).
- **Audited Firestore Security Rules**: `firestore.rules` enforces strict owner-scoped access control (`request.auth.uid == userId`), immutable ownership fields, schema validation on writes, and is linted with `@firebase/eslint-plugin-security-rules`.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (with `npm`)
- A **Gemini API key** (for the `/api/v1/assistant/query` AI Assistant route)
- A **Firebase project** with Authentication (Google Sign-In) and Cloud Firestore enabled (configured in `firebase-applet-config.json`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and populate the required values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Yes (for AI Assistant) | Server-side Gemini API key used in `server.ts` |
| `APP_URL` | Optional | Public origin URL of the deployed application |
| `PORT` | Optional | Server port (defaults to `3000`) |

### 3. Run Locally

```bash
npm run dev
```

The unified Express + Vite server starts on **http://localhost:3000**.

---

## Testing, Linting & Production Build

```bash
# Run pure-logic scientific & utility unit tests (CPCB NAQI, US EPA 2024, risk, forecasts, routes, CSV)
npx tsx --test src/lib/science.test.ts

# Type-check the full TypeScript codebase
npm run lint

# Audit Firestore security rules with ESLint
npx eslint firestore.rules

# Build production frontend bundle into dist/
npm run build

# Start production server
npm start
```
