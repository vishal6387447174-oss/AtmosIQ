import React, { useState } from 'react';
import { ArrowRight, Check, Compass, Globe, Layers, ShieldCheck, Sparkles, Wind } from 'lucide-react';
import { AtmosLogo } from './AtmosGraphics';
import type { EnvironmentalSnapshot, PublicPage } from '../types/atmosiq';

interface LandingViewProps {
  snapshot: EnvironmentalSnapshot | null;
  onEnterApp: () => void;
  onSignIn: () => void;
  userEmail?: string | null;
}

export function LandingView({ snapshot, onEnterApp, onSignIn, userEmail }: LandingViewProps) {
  const [activeTab, setActiveTab] = useState<PublicPage>('landing');

  const scrollTo = (section: PublicPage, id?: string) => {
    setActiveTab(section);
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#080F1D] text-[#F3F6FC]">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#080F1D]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('landing', 'top');
            }}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#F3F6FC] whitespace-nowrap shrink-0"
          >
            <AtmosLogo className="w-7 h-7" />
            <span>AtmosIQ</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9BAAC0]">
            <button
              type="button"
              onClick={() => scrollTo('landing', 'overview')}
              className={`hover:text-[#F3F6FC] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'landing' ? 'text-[#F3F6FC]' : ''}`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features', 'capabilities')}
              className={`hover:text-[#F3F6FC] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'features' ? 'text-[#F3F6FC]' : ''}`}
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollTo('pricing', 'pricing')}
              className={`hover:text-[#F3F6FC] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'pricing' ? 'text-[#F3F6FC]' : ''}`}
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => scrollTo('docs', 'api-docs')}
              className={`hover:text-[#F3F6FC] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'docs' ? 'text-[#F3F6FC]' : ''}`}
            >
              API Docs
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onEnterApp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Launch Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden border-b border-slate-800/80">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/hero_atmos_earth_1796981084270.jpg"
            alt="Orbital view of atmospheric systems over the Indian subcontinent"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080F1D] via-[#080F1D]/85 to-[#080F1D]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080F1D] via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs font-mono text-[#5798FF] tracking-wide">
              India-First Coverage · Asia & Global Expansion · Live Open-Meteo & CPCB NAQI
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] text-[#F3F6FC]">
              Understand your environment. Predict what comes next.
            </h1>
            <p className="text-base sm:text-lg text-[#9BAAC0] leading-relaxed max-w-xl">
              AtmosIQ unifies real-time hyperlocal weather, CPCB and US EPA air quality intelligence, interactive
              MapLibre geospatial layers, calibrated ML uncertainty forecasting, satellite remote sensing, and grounded
              AI decision support in one scientific command center.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors"
              >
                <span>Open Live Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={userEmail ? onEnterApp : onSignIn}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-[#111E32]/90 hover:bg-[#172840] text-[#F3F6FC] border border-slate-700/80 transition-colors"
              >
                <span>{userEmail ? `Continue as ${userEmail}` : 'Sign in with Google'}</span>
              </button>
            </div>
          </div>

          {/* Live Grounded Telemetry Proof Strip */}
          <div
            id="overview"
            className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-800/80 pt-8"
          >
            <div className="bg-[#0D1728]/85 border border-slate-800/80 rounded-xl p-4">
              <div className="text-xs text-[#9BAAC0]">Active Benchmark Node</div>
              <div className="text-lg font-semibold mt-1 text-[#F3F6FC]">
                {snapshot ? `${snapshot.location.name}, ${snapshot.location.state}` : 'New Delhi, Delhi NCR'}
              </div>
              <div className="text-xs font-mono tabular-nums text-[#9BAAC0] mt-1">
                {snapshot ? `${snapshot.location.lat.toFixed(2)}°N, ${snapshot.location.lon.toFixed(2)}°E` : '28.61°N, 77.21°E'}
              </div>
            </div>
            <div className="bg-[#0D1728]/85 border border-slate-800/80 rounded-xl p-4">
              <div className="text-xs text-[#9BAAC0]">Live Surface Temperature</div>
              <div className="text-2xl font-mono tabular-nums font-bold mt-1 text-[#F3F6FC]">
                {snapshot ? `${snapshot.weather.temperatureC.toFixed(1)}°C` : 'Loading...'}
              </div>
              <div className="text-xs text-[#9BAAC0] mt-1">
                {snapshot ? `${snapshot.weather.conditionLabel} · RH ${snapshot.weather.humidityPct}%` : 'Open-Meteo NWP Grid'}
              </div>
            </div>
            <div className="bg-[#0D1728]/85 border border-slate-800/80 rounded-xl p-4">
              <div className="text-xs text-[#9BAAC0]">India CPCB National AQI</div>
              <div
                className="text-2xl font-mono tabular-nums font-bold mt-1"
                style={{ color: snapshot?.cpcbAqi.colorHex ?? '#21C9A2' }}
              >
                {snapshot ? `${snapshot.cpcbAqi.value}` : '—'}
              </div>
              <div className="text-xs text-[#9BAAC0] mt-1">
                {snapshot ? `${snapshot.cpcbAqi.category} · ${snapshot.cpcbAqi.dominantPollutant} dominant` : 'CPCB NAQI formula'}
              </div>
            </div>
            <div className="bg-[#0D1728]/85 border border-slate-800/80 rounded-xl p-4">
              <div className="text-xs text-[#9BAAC0]">Forecast Calibration Horizon</div>
              <div className="text-2xl font-mono tabular-nums font-bold mt-1 text-[#21C9A2]">1h – 72h</div>
              <div className="text-xs text-[#9BAAC0] mt-1">90% empirical uncertainty intervals</div>
            </div>
          </div>
        </div>
      </section>

      {/* 12-Module Platform Capabilities */}
      <section id="capabilities" className="max-w-7xl mx-auto px-6 py-20 border-b border-slate-800/80">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#F3F6FC]">
            Twelve interconnected intelligence modules
          </h2>
          <p className="text-sm text-[#9BAAC0] mt-3 leading-relaxed">
            Built for environmental transparency: every reading separates numerical model grids, station estimates,
            satellite observations, and calibrated ML forecasts with explicit uncertainty bounds.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Wind,
              title: '01. Weather & Atmospheric Telemetry',
              desc: '16 meteorological parameters, hourly and 7-day trajectories, anomaly detection, and side-by-side city comparison.',
            },
            {
              icon: ShieldCheck,
              title: '02. CPCB & US EPA Air Intelligence',
              desc: 'Jurisdiction-aware AQI breakpoints across PM2.5, PM10, NO2, SO2, O3, CO, and NH3 with station-level hotspots.',
            },
            {
              icon: Globe,
              title: '03. MapLibre Geospatial Explorer',
              desc: '12 switchable environmental layers including AQI heatmaps, wind vectors, thermal LST, and Sentinel-2 NDVI.',
            },
            {
              icon: Sparkles,
              title: '04. Atmos Predict ML Forecasting',
              desc: 'Horizon-calibrated forecasts from +1h to +72h showing baseline NWP vs ML residual correction and MAE/RMSE backtests.',
            },
            {
              icon: Layers,
              title: '05. Satellite & Climate Analytics',
              desc: 'Land surface temperature vs vegetation canopy comparisons, urban heat island deltas, and multi-year seasonal trends.',
            },
            {
              icon: Compass,
              title: '06. Smart Routes, Alerts & AI Analyst',
              desc: 'Corridor pollution exposure estimates, persistent Firestore threshold rules, CSV/PDF reports, and grounded Gemini Q&A.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-xl bg-[#111E32] border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <Icon className="w-5 h-5 text-[#5798FF] mb-4" />
                <h3 className="text-base font-semibold text-[#F3F6FC]">{item.title}</h3>
                <p className="text-sm text-[#9BAAC0] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-20 border-b border-slate-800/80">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#F3F6FC]">Built for individuals, researchers, and cities</h2>
          <p className="text-sm text-[#9BAAC0] mt-2">
            Start exploring live environmental intelligence immediately, or scale across multi-site enterprise monitoring.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[
            {
              name: 'Explorer',
              audience: 'For citizens & daily commuters',
              price: '₹0',
              cadence: 'per month',
              limits: ['Unlimited city & coordinate lookup', 'Live Open-Meteo weather & CPCB AQI', 'Up to 5 saved locations & alert rules', 'Daily CSV & print-ready PDF exports'],
              featured: false,
            },
            {
              name: 'Research Pro',
              audience: 'For climate analysts & developers',
              price: '₹2,499',
              cadence: 'per month',
              limits: ['72-hour calibrated ML prediction intervals', 'Satellite LST & NDVI time-series comparisons', '100,000 REST API v1 calls / month', 'Grounded AI analyst with multi-city tools'],
              featured: true,
            },
            {
              name: 'Enterprise & Smart City',
              audience: 'For municipal & industrial teams',
              price: 'Custom',
              cadence: 'annual SLA',
              limits: ['Multi-organization RBAC & audit trails', 'Custom CAAQMS & IoT sensor ingestion', 'Dedicated model backtesting & drift alerts', 'Private VPC deployment & webhook streams'],
              featured: false,
            },
          ].map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl p-6 border flex flex-col justify-between ${
                tier.featured
                  ? 'bg-[#172840] border-[#3478F6]/70'
                  : 'bg-[#111E32] border-slate-800/80'
              }`}
            >
              <div>
                <div className="text-xs text-[#9BAAC0]">{tier.audience}</div>
                <h3 className="text-xl font-bold text-[#F3F6FC] mt-1">{tier.name}</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-mono tabular-nums font-bold text-[#F3F6FC]">{tier.price}</span>
                  <span className="text-xs text-[#9BAAC0]">{tier.cadence}</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#9BAAC0]">
                  {tier.limits.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#21C9A2] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={onEnterApp}
                className={`mt-8 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors ${
                  tier.featured
                    ? 'bg-[#3478F6] hover:bg-[#5798FF] text-white'
                    : 'bg-[#0D1728] hover:bg-slate-800 text-[#F3F6FC] border border-slate-700'
                }`}
              >
                Open Workspace
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* API Documentation Preview */}
      <section id="api-docs" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#F3F6FC]">Developer REST API v1</h2>
            <p className="text-sm text-[#9BAAC0] mt-3 leading-relaxed">
              Every dashboard visualization is backed by structured, Zod-validated REST endpoints exposing observation
              timestamps, spatial resolution metadata, and CPCB/EPA calculations.
            </p>
            <div className="mt-6 space-y-2.5 font-mono text-xs text-[#9BAAC0]">
              <div className="p-3 rounded-lg bg-[#111E32] border border-slate-800/80 flex items-center justify-between">
                <span>GET /api/v1/environment/snapshot?locationId=new-delhi-ncr</span>
                <span className="text-[#21C9A2]">200 OK</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111E32] border border-slate-800/80 flex items-center justify-between">
                <span>GET /api/v1/geo/grid</span>
                <span className="text-[#21C9A2]">15 Nodes</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111E32] border border-slate-800/80 flex items-center justify-between">
                <span>POST /api/v1/routes/analyze</span>
                <span className="text-[#5798FF]">Exposure JSON</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111E32] border border-slate-800/80 flex items-center justify-between">
                <span>POST /api/v1/assistant/query</span>
                <span className="text-[#8065F5]">Grounded AI</span>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-[#0D1728] border border-slate-800/80 p-5 font-mono text-xs text-slate-300 overflow-x-auto">
            <pre>{`{
  "location": "New Delhi, Delhi NCR, India",
  "cpcbAqi": {
    "standard": "CPCB_IN",
    "value": ${snapshot?.cpcbAqi.value ?? 214},
    "category": "${snapshot?.cpcbAqi.category ?? 'Poor'}",
    "dominantPollutant": "${snapshot?.cpcbAqi.dominantPollutant ?? 'PM2.5'}"
  },
  "provenance": {
    "provider": "Open-Meteo + CAMS Global + CPCB NAQI",
    "spatialResolution": "9–11 km NWP Grid",
    "observedAt": "${snapshot?.provenance.weather.observedAt ?? '2026-12-11T09:00Z'}"
  }
}`}</pre>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BAAC0]">
          <div className="flex items-center gap-2">
            <AtmosLogo className="w-5 h-5" />
            <span>AtmosIQ Environmental Intelligence · Weather & Air Quality via Open-Meteo & CAMS</span>
          </div>
          <button
            type="button"
            onClick={onEnterApp}
            className="text-[#5798FF] hover:underline font-medium"
          >
            Enter Command Center
          </button>
        </div>
      </footer>
    </div>
  );
}
