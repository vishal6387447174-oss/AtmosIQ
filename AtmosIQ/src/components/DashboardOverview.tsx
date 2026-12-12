import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Bookmark, BookmarkCheck, ShieldAlert } from 'lucide-react';
import type {
  ActiveNotification,
  AqiStandard,
  EnvironmentalSnapshot,
  GeoGridPoint,
  MapLayerId,
  NavSection,
  TempUnit,
  ThemeMode,
} from '../types/atmosiq';
import { compassDirection, formatTemperature } from '../lib/science';
import { AqiRadialGauge, ProvenanceLine, WeatherGlyph } from './AtmosGraphics';
import { GeoMap } from './GeoMap';

interface DashboardOverviewProps {
  snapshot: EnvironmentalSnapshot;
  gridPoints: GeoGridPoint[];
  tempUnit: TempUnit;
  aqiStandard: AqiStandard;
  theme: ThemeMode;
  isSaved: boolean;
  notifications: ActiveNotification[];
  onToggleSaveLocation: () => void;
  onSelectLocationId: (id: string) => void;
  onSelectCoordinates: (lat: number, lon: number) => void;
  onNavigate: (section: NavSection) => void;
}

export function DashboardOverview({
  snapshot,
  gridPoints,
  tempUnit,
  aqiStandard,
  theme,
  isSaved,
  notifications,
  onToggleSaveLocation,
  onSelectLocationId,
  onSelectCoordinates,
  onNavigate,
}: DashboardOverviewProps) {
  const [mapLayer, setMapLayer] = useState<MapLayerId>('aqi');
  const [forecastMode, setForecastMode] = useState<'hourly' | 'daily'>('hourly');

  const activeAqi = aqiStandard === 'CPCB_IN' ? snapshot.cpcbAqi : snapshot.usEpaAqi;
  const chartTextColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridStroke = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E32' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(155,170,192,0.22)' : '#E2E8F0',
    borderRadius: '10px',
    fontSize: '12px',
    color: theme === 'dark' ? '#F3F6FC' : '#0B1426',
  };

  const hourlyChartData = snapshot.hourlyWeather.slice(0, 24).map((h) => ({
    time: h.hourLabel,
    temp: tempUnit === 'F' ? Number(((h.temperatureC * 9) / 5 + 32).toFixed(1)) : h.temperatureC,
    rainProb: h.precipitationProbPct,
  }));

  const pollutantBars = [
    { name: 'PM2.5', value: snapshot.pollutants.pm25, unit: 'µg/m³' },
    { name: 'PM10', value: snapshot.pollutants.pm10, unit: 'µg/m³' },
    { name: 'NO2', value: snapshot.pollutants.no2, unit: 'µg/m³' },
    { name: 'O3', value: snapshot.pollutants.o3, unit: 'µg/m³' },
    { name: 'SO2', value: snapshot.pollutants.so2, unit: 'µg/m³' },
  ];

  const aqiPredData = snapshot.predictions.aqi.map((p) => ({
    label: p.label,
    predicted: p.predicted,
    baseline: p.baseline,
    range: [p.lowerBound, p.upperBound],
    lower: p.lowerBound,
    upper: p.upperBound,
  }));

  const localTimeStr = (() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: snapshot.location.timezone === 'auto' ? 'Asia/Kolkata' : snapshot.location.timezone,
      }).format(new Date());
    } catch {
      return new Date().toUTCString();
    }
  })();

  return (
    <div className="space-y-6">
      {/* SECTION 1 — LOCATION OVERVIEW */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#9BAAC0]">
              <span>{snapshot.location.state}</span>
              <span aria-hidden="true">·</span>
              <span>{snapshot.location.country}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {snapshot.location.lat.toFixed(3)}°N, {snapshot.location.lon.toFixed(3)}°E
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{localTimeStr}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
                {snapshot.location.name}
              </h1>
              {snapshot.location.neighbourhood && (
                <span className="text-sm text-slate-500 dark:text-[#9BAAC0]">{snapshot.location.neighbourhood}</span>
              )}
            </div>
            <ProvenanceLine provenance={snapshot.provenance.weather} />
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-right pr-2">
              <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">Environmental Status</div>
              <div className={`text-sm font-semibold ${activeAqi.textClass}`}>
                {activeAqi.category} Air · {snapshot.weather.conditionLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSaveLocation}
              aria-label={isSaved ? `Remove ${snapshot.location.name} from saved locations` : `Save ${snapshot.location.name}`}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                isSaved
                  ? 'bg-[#3478F6]/12 border-[#3478F6]/50 text-[#3478F6] dark:text-[#5798FF]'
                  : 'bg-slate-50 dark:bg-[#172840] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-[#F3F6FC] hover:border-[#3478F6]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? 'Saved' : 'Save Location'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2 — ENVIRONMENTAL METRICS (7 Primary Cards) */}
      <section aria-label="Primary environmental metrics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {[
          {
            label: 'Temperature',
            value: formatTemperature(snapshot.weather.temperatureC, tempUnit, false),
            unit: tempUnit === 'F' ? '°F' : '°C',
            sub: `Feels ${formatTemperature(snapshot.weather.feelsLikeC, tempUnit)}`,
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
          {
            label: aqiStandard === 'CPCB_IN' ? 'CPCB AQI' : 'US EPA AQI',
            value: String(activeAqi.value),
            unit: activeAqi.category,
            sub: `${activeAqi.dominantPollutant} dominant`,
            accent: activeAqi.textClass,
          },
          {
            label: 'Humidity',
            value: String(snapshot.weather.humidityPct),
            unit: '% RH',
            sub: `Dew ${formatTemperature(snapshot.weather.dewPointC, tempUnit)}`,
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
          {
            label: 'Pressure',
            value: String(Math.round(snapshot.weather.pressureHpa)),
            unit: 'hPa',
            sub: snapshot.weather.pressureHpa >= 1013 ? 'Stable ridge' : 'Lower trough',
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
          {
            label: 'Wind',
            value: snapshot.weather.windSpeedKmh.toFixed(1),
            unit: 'km/h',
            sub: `${compassDirection(snapshot.weather.windDirectionDeg)} · Gust ${snapshot.weather.windGustsKmh.toFixed(0)}`,
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
          {
            label: 'Rainfall',
            value: snapshot.weather.rainfallMm.toFixed(1),
            unit: 'mm',
            sub: `${snapshot.weather.precipitationProbPct}% precip prob`,
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
          {
            label: 'UV Index',
            value: snapshot.weather.uvIndex.toFixed(1),
            unit: 'UVI',
            sub: `Visibility ${snapshot.weather.visibilityKm.toFixed(1)} km`,
            accent: 'text-slate-900 dark:text-[#F3F6FC]',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4 flex flex-col justify-between"
          >
            <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">{kpi.label}</div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className={`font-mono tabular-nums text-2xl font-bold ${kpi.accent}`}>{kpi.value}</span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-[#9BAAC0] truncate">{kpi.unit}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-2 truncate">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* SECTION 3 — LIVE ENVIRONMENT MAP */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Live Environmental Map</h2>
            <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mt-0.5">
              Click any city node to switch telemetry, or click map coordinates to query that grid cell.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['aqi', 'temperature', 'pm25', 'wind', 'rainfall', 'risk'] as MapLayerId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setMapLayer(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  mapLayer === id
                    ? 'bg-[#3478F6] text-white'
                    : 'bg-slate-100 dark:bg-[#172840] text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
                }`}
              >
                {id === 'aqi'
                  ? 'AQI'
                  : id === 'pm25'
                    ? 'PM2.5'
                    : id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#3478F6] dark:text-[#5798FF] hover:underline whitespace-nowrap"
            >
              <span>Full 12-Layer Map</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <GeoMap
          centerLat={snapshot.location.lat}
          centerLon={snapshot.location.lon}
          zoom={5.4}
          layer={mapLayer}
          gridPoints={gridPoints}
          stations={snapshot.stations}
          theme={theme}
          heightClass="h-[390px]"
          onSelectLocationId={onSelectLocationId}
          onMapCoordinateClick={onSelectCoordinates}
        />
      </section>

      {/* SECTION 4 & 5 — WEATHER FORECAST + AIR QUALITY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Weather Forecast</h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
                Temperature trajectory and precipitation probability
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1728]">
              <button
                type="button"
                onClick={() => setForecastMode('hourly')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  forecastMode === 'hourly'
                    ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] shadow-sm'
                    : 'text-slate-500 dark:text-[#9BAAC0]'
                }`}
              >
                24h Hourly
              </button>
              <button
                type="button"
                onClick={() => setForecastMode('daily')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  forecastMode === 'daily'
                    ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] shadow-sm'
                    : 'text-slate-500 dark:text-[#9BAAC0]'
                }`}
              >
                7-Day Outlook
              </button>
            </div>
          </div>

          {forecastMode === 'hourly' ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={hourlyChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3478F6" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#3478F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="time" stroke={chartTextColor} tick={{ fontSize: 11 }} interval={3} />
                  <YAxis yAxisId="temp" stroke={chartTextColor} tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="rain" orientation="right" domain={[0, 100]} stroke={chartTextColor} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar yAxisId="rain" dataKey="rainProb" name="Rain Prob (%)" fill="#21C9A2" fillOpacity={0.28} radius={[3, 3, 0, 0]} />
                  <Area
                    yAxisId="temp"
                    type="monotone"
                    dataKey="temp"
                    name={`Temp (°${tempUnit})`}
                    stroke="#5798FF"
                    strokeWidth={2.2}
                    fill="url(#tempGrad)"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {snapshot.dailyWeather.map((day) => (
                <div key={day.date} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3 min-w-[120px]">
                    <WeatherGlyph code={day.weatherCode} className="w-4 h-4 shrink-0" />
                    <span className="font-medium text-slate-900 dark:text-[#F3F6FC]">{day.dayLabel}</span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-[#9BAAC0] flex-1 truncate">{day.conditionLabel}</span>
                  <span className="text-xs font-mono tabular-nums text-[#21C9A2] w-14 text-right">
                    {day.precipitationProbMaxPct}%
                  </span>
                  <span className="font-mono tabular-nums text-xs text-slate-900 dark:text-[#F3F6FC] w-28 text-right">
                    {formatTemperature(day.minTempC, tempUnit, false)} / {formatTemperature(day.maxTempC, tempUnit)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Air Quality Intelligence</h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
                {aqiStandard === 'CPCB_IN' ? 'India CPCB NAQI' : 'US EPA AQI'} · Pollutant concentrations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('air-quality')}
              className="text-xs font-medium text-[#3478F6] dark:text-[#5798FF] hover:underline whitespace-nowrap"
            >
              Stations & Breakdown
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <AqiRadialGauge aqi={activeAqi} size={156} />
            <div className="flex-1 w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pollutantBars} layout="vertical" margin={{ top: 4, right: 14, left: 0, bottom: 4 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" stroke={chartTextColor} tick={{ fontSize: 11 }} width={44} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="µg/m³" fill={activeAqi.colorHex} radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-[#9BAAC0] mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            {activeAqi.healthAdvisory}
          </p>
        </section>
      </div>

      {/* SECTION 6 & 7 — AI PREDICTIONS WITH UNCERTAINTY + ENVIRONMENTAL RISK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
                AI Predictions & 90% Uncertainty Bounds
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
                AtmosAir-LSTM + XGBoost calibrated AQI forecast (+1h to +72h) vs CAMS baseline
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('predictions')}
              className="text-xs font-medium text-[#3478F6] dark:text-[#5798FF] hover:underline whitespace-nowrap"
            >
              Model Evaluation
            </button>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={aqiPredData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" stroke={chartTextColor} tick={{ fontSize: 11 }} />
                <YAxis stroke={chartTextColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="upper"
                  name="Upper 90% Bound"
                  stroke="none"
                  fill="#8065F5"
                  fillOpacity={0.18}
                />
                <Area
                  type="monotone"
                  dataKey="lower"
                  name="Lower 90% Bound"
                  stroke="none"
                  fill={theme === 'dark' ? '#111E32' : '#FFFFFF'}
                  fillOpacity={1}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="CAMS Baseline"
                  stroke="#9BAAC0"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="ML Calibrated AQI"
                  stroke="#8065F5"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-[#9BAAC0] flex flex-wrap items-center justify-between gap-2">
            <span>Forecasts quantify empirical uncertainty intervals and never claim exact future values.</span>
            <span className="font-mono tabular-nums">
              Backtest MAE: {snapshot.modelEvaluations[1]?.mae} AQI · Coverage {snapshot.modelEvaluations[1]?.intervalCoveragePct}%
            </span>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Environmental Risk Monitor</h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">Top 4 active risk vectors</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('risks')}
              className="text-xs font-medium text-[#3478F6] dark:text-[#5798FF] hover:underline whitespace-nowrap"
            >
              All 7 Risks
            </button>
          </div>

          <div className="space-y-3.5">
            {snapshot.risks.slice(0, 4).map((risk) => {
              const barColor =
                risk.severity === 'Severe'
                  ? 'bg-[#F06475]'
                  : risk.severity === 'High'
                    ? 'bg-orange-500'
                    : risk.severity === 'Moderate'
                      ? 'bg-[#F4B942]'
                      : 'bg-[#20B981]';
              return (
                <div key={risk.id} className="space-y-1.5 pb-3 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-900 dark:text-[#F3F6FC]">{risk.title}</span>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-[#F3F6FC]">
                      {risk.score}/100 · {risk.severity}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#0D1728] overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${risk.score}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] flex items-center justify-between gap-2">
                    <span className="truncate">{risk.classification}</span>
                    <span className="shrink-0">{risk.forecastPeriod}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* SECTION 8 & 9 — ATMOS AI INSIGHTS + RECENT ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Atmos AI Grounded Insights</h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
                Data-grounded briefing synthesized from current telemetry
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors whitespace-nowrap"
            >
              Ask AI Analyst
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {snapshot.aiSummaryBullets.map((item) => (
              <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">{item.title}</h3>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-[#9BAAC0]">{item.source}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-[#9BAAC0] mt-1 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">Recent Alerts & Thresholds</h2>
              <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">Evaluated against active location readings</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-[#3478F6] dark:text-[#5798FF] hover:underline whitespace-nowrap"
            >
              Configure Rules
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-[#9BAAC0]">
              No active threshold breaches for {snapshot.location.name}. Create custom alert rules in the Alerts module.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {notifications.slice(0, 4).map((n) => (
                <div key={n.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <ShieldAlert
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      n.severity === 'Critical'
                        ? 'text-rose-500'
                        : n.severity === 'Warning'
                          ? 'text-amber-500'
                          : 'text-[#5798FF]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC] truncate">{n.title}</span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-[#9BAAC0] shrink-0">
                        {n.observedValue}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-0.5">
                      {n.locationName} · {n.metricLabel} · {n.source}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
