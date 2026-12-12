import React, { useState } from 'react';
import {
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
import type { EnvironmentalSnapshot, ThemeMode } from '../types/atmosiq';
import { ProvenanceLine } from './AtmosGraphics';

export function SatelliteIntelligenceView({ snapshot }: { snapshot: EnvironmentalSnapshot }) {
  const [layerMode, setLayerMode] = useState<'ndvi' | 'lst'>('ndvi');
  const [comparePosition, setComparePosition] = useState(50);

  const sat = snapshot.satellite;

  const rightImg =
    layerMode === 'ndvi'
      ? '/src/assets/images/satellite_ndvi_india_1796981084661.jpg'
      : '/src/assets/images/satellite_lst_thermal_1796981086544.jpg';

  const leftImg = '/src/assets/images/satellite_historical_baseline_1796981087066.jpg';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
            Atmos Satellite Intelligence — {sat.locationName}
          </h1>
          <div className="mt-1">
            <ProvenanceLine provenance={snapshot.provenance.satellite} />
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setLayerMode('ndvi')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              layerMode === 'ndvi' ? 'bg-[#3478F6] text-white' : 'text-slate-600 dark:text-[#9BAAC0]'
            }`}
          >
            Sentinel-2 NDVI Canopy
          </button>
          <button
            type="button"
            onClick={() => setLayerMode('lst')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              layerMode === 'lst' ? 'bg-[#3478F6] text-white' : 'text-slate-600 dark:text-[#9BAAC0]'
            }`}
          >
            Landsat-9 Thermal LST
          </button>
        </div>
      </div>

      {/* Satellite Acquisition Metadata Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Land Surface Temp', value: `${sat.lstCurrentC}°C`, sub: `+${sat.lstDelta5YrC}°C vs 2021` },
          { label: 'Mean Basin NDVI', value: sat.ndviCurrent.toFixed(2), sub: `${sat.ndviDelta5Yr} 5-yr shift` },
          { label: 'Urban Built-Up', value: `${sat.urbanBuiltUpPct}%`, sub: `+${sat.urbanExpansion5YrPct}% expansion` },
          { label: 'Surface Water (NDWI)', value: sat.waterSurfaceIndex.toFixed(2), sub: 'Riparian corridor' },
          { label: 'Cloud Cover', value: `${sat.cloudCoverPct}%`, sub: 'Cloud-masked L2A' },
          { label: 'Acquisition Date', value: sat.acquisitionDate.slice(0, 10), sub: 'UTC 05:18 pass' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4"
          >
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">{item.label}</div>
            <div className="mt-1.5 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-[#F3F6FC]">
              {item.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-1">{item.sub}</div>
          </div>
        ))}
      </div>

      {/* Interactive Before / After Satellite Comparison */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
              Multi-Temporal Remote Sensing Comparison (2021 Baseline vs 2026 Current)
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
              {sat.sensor} · Resolution: {sat.spatialResolution} · Status: {sat.processingStatus}
            </p>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-600 dark:text-[#9BAAC0]">
            <span>Swipe Split</span>
            <input
              type="range"
              min={10}
              max={90}
              value={comparePosition}
              onChange={(e) => setComparePosition(Number(e.target.value))}
              aria-label="Satellite before and after comparison slider"
              className="w-36 accent-[#3478F6]"
            />
            <span className="font-mono tabular-nums w-9">{comparePosition}%</span>
          </label>
        </div>

        <div className="relative w-full aspect-[16/8] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#080F1D]">
          {/* Current Observation (Full Right) */}
          <img
            src={rightImg}
            alt={layerMode === 'ndvi' ? 'Current Sentinel-2 NDVI surface reflectance' : 'Current Landsat-9 thermal land surface temperature'}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Historical Baseline Clipped to Left */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - comparePosition}% 0 0)` }}
          >
            <img
              src={leftImg}
              alt="Historical 2021 Sentinel-2 vegetation canopy baseline"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {/* Divider Line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.8)] pointer-events-none"
            style={{ left: `${comparePosition}%` }}
          />
          <div className="absolute left-3 top-3 px-2.5 py-1 rounded bg-[#080F1D]/85 text-xs font-mono text-[#F3F6FC]">
            Baseline · {sat.previousAcquisitionDate.slice(0, 10)}
          </div>
          <div className="absolute right-3 top-3 px-2.5 py-1 rounded bg-[#080F1D]/85 text-xs font-mono text-[#F3F6FC]">
            {layerMode === 'ndvi' ? 'Current NDVI' : 'Current Thermal LST'} · {sat.acquisitionDate.slice(0, 10)}
          </div>
        </div>

        {/* Zone Breakdown */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 dark:text-[#9BAAC0] border-b border-slate-100 dark:border-slate-800">
                <th className="py-2 text-left font-medium">Land-Use Zone</th>
                <th className="py-2 text-right font-medium">Mean Surface Temp (LST)</th>
                <th className="py-2 text-right font-medium">Vegetation Index (NDVI)</th>
                <th className="py-2 text-right font-medium">Impervious Surface</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
              {sat.regionalBreakdown.map((z) => (
                <tr key={z.zone}>
                  <td className="py-2.5 font-sans font-medium text-slate-900 dark:text-[#F3F6FC]">{z.zone}</td>
                  <td className="py-2.5 text-right text-amber-600 dark:text-[#F4B942]">{z.lstC}°C</td>
                  <td className="py-2.5 text-right text-emerald-600 dark:text-[#21C9A2]">{z.ndvi.toFixed(2)}</td>
                  <td className="py-2.5 text-right text-slate-600 dark:text-[#9BAAC0]">{z.imperviousPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ClimateIntelligenceView({
  snapshot,
  theme,
}: {
  snapshot: EnvironmentalSnapshot;
  theme: ThemeMode;
}) {
  const c = snapshot.climate;
  const axisColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E32' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(155,170,192,0.22)' : '#E2E8F0',
    borderRadius: '10px',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Climate Intelligence — {snapshot.location.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">{c.note}</p>
      </div>

      {/* Climate Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Annual Mean Temp', value: `${c.annualMeanTempC}°C`, sub: 'Recent 5-yr mean' },
          { label: 'Warming Anomaly', value: `+${c.tempAnomalyVsBaselineC}°C`, sub: 'vs 1991–2020 normal' },
          { label: 'Annual Rainfall', value: `${c.annualRainfallMm} mm`, sub: 'Cumulative cycle' },
          { label: 'Heatwave Days / Yr', value: String(c.heatwaveDaysPerYear), sub: 'IMD threshold days' },
          { label: 'Peak Urban Heat Island', value: `+${c.urbanHeatIslandMaxC}°C`, sub: 'Core vs rural delta' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4"
          >
            <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">{kpi.label}</div>
            <div className="mt-2 font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-[#F3F6FC]">
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Seasonal Temperature & Rainfall Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Seasonal Temperature vs 1991–2020 Normal
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">
            Monthly observed mean (°C) compared against historical climatology
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={c.monthly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} tick={{ fontSize: 11 }} />
                <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="normalTempC" name="1991–2020 Normal (°C)" stroke="#9BAAC0" strokeDasharray="4 4" strokeWidth={1.6} dot={false} />
                <Line type="monotone" dataKey="avgTempC" name="Recent Mean (°C)" stroke="#F06475" strokeWidth={2.3} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Monthly Rainfall & Annual AQI Seasonality
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">
            Monsoon washout effect on CPCB AQI across the calendar year
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={c.monthly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="rain" stroke={axisColor} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="aqi" orientation="right" stroke={axisColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar yAxisId="rain" dataKey="rainfallMm" name="Rainfall (mm)" fill="#3478F6" fillOpacity={0.45} radius={[3, 3, 0, 0]} />
                <Line yAxisId="aqi" type="monotone" dataKey="avgCpcbAqi" name="Avg CPCB AQI" stroke="#F4B942" strokeWidth={2.2} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Urban Heat Island Intensity */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Urban Heat Island Intensity by Month</h2>
        <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">
          Temperature excess (+°C) between dense urban core and surrounding peri-urban vegetation
        </p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={c.monthly} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis dataKey="month" stroke={axisColor} tick={{ fontSize: 11 }} />
              <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="uhiDeltaC" name="UHI Delta (+°C)" fill="#8065F5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
