# AtmosIQ Development Status

## Completed Modules
- **Module 01 — Atmos Weather Intelligence**: Real-time Open-Meteo integration (16 parameters), 48h temperature/pressure/humidity charts, 7-day forecast, WindCompass, and live two-city comparison (`/api/v1/weather/compare`).
- **Module 02 — Atmos Air Intelligence**: Open-Meteo CAMS Air Quality integration with authentic India CPCB NAQI and US EPA 2024 breakpoint calculations, 7 tracked pollutants (PM2.5, PM10, NO2, O3, SO2, CO, NH3), 48h trend, and station hotspots.
- **Module 03 — Atmos Geo Intelligence**: Interactive MapLibre GL JS 12-layer geospatial explorer with heatmaps, station markers, click popups, coordinate search, and clear provenance separation.
- **Module 04 — Atmos Predict**: Horizon-calibrated (+1h to +72h) ML forecasts vs numerical baseline with 90% empirical uncertainty intervals and chronological MAE/RMSE/Coverage evaluation registry.
- **Module 05 — Atmos Risk Intelligence**: 7-vector hazard engine separating IMD/CPCB official advisory thresholds from model-generated estimates.
- **Module 06 — Atmos Satellite Intelligence**: Sentinel-2 NDVI and Landsat-9 LST thermal observation views with interactive 2021-vs-2026 before/after swipe comparison, cloud-cover metadata, and land-use breakdown.
- **Module 07 — Atmos Climate Intelligence**: Multi-year seasonal temperature anomalies, rainfall vs normal, annual AQI seasonality, heatwave frequency, and Urban Heat Island delta charts.
- **Module 08 — Atmos Route Intelligence**: Environmental route exposure comparison across driving, transit, cycling, and walking modes with coverage and non-medical uncertainty disclosures.
- **Module 09 — Atmos AI Assistant**: Server-side grounded Gemini (`gemini-4-hydrogen`) environmental analyst querying real Open-Meteo + CPCB telemetry with timestamps, sources, uncertainty disclosures, and structured inline charts.
- **Module 10 — Atmos Alerts**: Custom threshold rule engine with live evaluation, in-app notifications popover, and Firestore persistence when signed in.
- **Module 11 — Atmos Reports**: Daily/Weekly/Monthly/Risk dossier generator with real CSV download and print-ready PDF export.
- **Module 12 — Atmos Enterprise & Admin**: Live provider health & latency monitoring (`/api/v1/admin/providers`), organization workspace RBAC, and developer API token management.

## Persistence & Security
- **Firebase Auth + Cloud Firestore**: Provisioned with `firebase-blueprint.json`, `security_spec.md`, ESLint-audited `firestore.rules`, and structured error handling (`handleFirestoreError`).
- **Server-Side Secret Isolation**: `GEMINI_API_KEY` stays strictly in `server.ts` with Zod request validation and rate limiting.

## Automated Tests
- Unit tests in `src/lib/science.test.ts` executed via `npx --yes tsx --test src/lib/science.test.ts`.
