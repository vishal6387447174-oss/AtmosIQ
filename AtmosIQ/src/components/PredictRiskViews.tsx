import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { EnvironmentalSnapshot, PredictionHorizon, TempUnit, ThemeMode } from '../types/atmosiq';
import { ProvenanceLine } from './AtmosGraphics';

interface PredictionCenterProps {
  snapshot: EnvironmentalSnapshot;
  tempUnit: TempUnit;
  theme: ThemeMode;
}

export function PredictionCenterView({ snapshot, tempUnit, theme }: PredictionCenterProps) {
  const [target, setTarget] = useState<'temperature' | 'aqi' | 'humidity' | 'rainfall'>('aqi');
  const [maxHorizon, setMaxHorizon] = useState<PredictionHorizon>(72);

  const axisColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E32' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(155,170,192,0.22)' : '#E2E8F0',
    borderRadius: '10px',
    fontSize: '12px',
  };

  const series = snapshot.predictions[target]
    .filter((pt) => pt.horizonHours <= maxHorizon)
    .map((pt) => {
      const conv = (v: number) =>
        target === 'temperature' && tempUnit === 'F' ? Number(((v * 9) / 5 + 32).toFixed(1)) : v;
      return {
        ...pt,
        predicted: conv(pt.predicted),
        baseline: conv(pt.baseline),
        lowerBound: conv(pt.lowerBound),
        upperBound: conv(pt.upperBound),
      };
    });

  const activeEval =
    snapshot.modelEvaluations.find((e) => e.target === target) ?? snapshot.modelEvaluations[0];

  const targetMeta: Record<typeof target, { label: string; unit: string; color: string }> = {
    temperature: { label: 'Temperature', unit: tempUnit === 'F' ? '°F' : '°C', color: '#5798FF' },
    aqi: { label: 'CPCB AQI', unit: 'AQI', color: '#8065F5' },
    humidity: { label: 'Relative Humidity', unit: '% RH', color: '#21C9A2' },
    rainfall: { label: 'Rainfall', unit: 'mm/h', color: '#3478F6' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
            Atmos Predict — AI/ML Forecasting Engine
          </h1>
          <div className="mt-1">
            <ProvenanceLine provenance={snapshot.provenance.predictions} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-800">
            {(['aqi', 'temperature', 'humidity', 'rainfall'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  target === t
                    ? 'bg-[#3478F6] text-white'
                    : 'text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
                }`}
              >
                {targetMeta[t].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-800">
            {([12, 24, 48, 72] as PredictionHorizon[]).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setMaxHorizon(h)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors ${
                  maxHorizon === h
                    ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] font-semibold'
                    : 'text-slate-500 dark:text-[#9BAAC0]'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Forecast Chart with Conformal Uncertainty Shaded Interval */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
              {targetMeta[target].label} Forecast vs Numerical Baseline (+1h to +{maxHorizon}h)
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
              Model: {activeEval.modelName} v{activeEval.modelVersion} · Baseline: {activeEval.baselineName}
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#9BAAC0]">
            MAE {activeEval.mae} {activeEval.unit} (Baseline {activeEval.baselineMae}) · Coverage {activeEval.intervalCoveragePct}%
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis dataKey="label" stroke={axisColor} tick={{ fontSize: 11 }} />
              <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="upperBound"
                name={`Upper 90% Bound (${targetMeta[target].unit})`}
                stroke="none"
                fill={targetMeta[target].color}
                fillOpacity={0.18}
              />
              <Area
                type="monotone"
                dataKey="lowerBound"
                name={`Lower 90% Bound (${targetMeta[target].unit})`}
                stroke="none"
                fill={theme === 'dark' ? '#111E32' : '#FFFFFF'}
                fillOpacity={1}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                name={`NWP Baseline (${targetMeta[target].unit})`}
                stroke="#9BAAC0"
                strokeDasharray="4 4"
                strokeWidth={1.6}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                name={`ML Forecast (${targetMeta[target].unit})`}
                stroke={targetMeta[target].color}
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Horizon Breakdown Table */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 dark:text-[#9BAAC0] border-b border-slate-100 dark:border-slate-800">
                <th className="py-2 text-left font-medium">Horizon</th>
                <th className="py-2 text-left font-medium">Valid Time</th>
                <th className="py-2 text-right font-medium">Predicted</th>
                <th className="py-2 text-right font-medium">90% Uncertainty Band</th>
                <th className="py-2 text-right font-medium">NWP Baseline</th>
                <th className="py-2 text-right font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
              {series.map((row) => (
                <tr key={row.horizonHours}>
                  <td className="py-2.5 font-semibold text-slate-900 dark:text-[#F3F6FC]">{row.label}</td>
                  <td className="py-2.5 text-slate-500 dark:text-[#9BAAC0]">{row.validTimestamp.replace('T', ' ').slice(0, 16)}</td>
                  <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-[#F3F6FC]">
                    {row.predicted} {targetMeta[target].unit}
                  </td>
                  <td className="py-2.5 text-right text-slate-600 dark:text-[#9BAAC0]">
                    [{row.lowerBound}, {row.upperBound}]
                  </td>
                  <td className="py-2.5 text-right text-slate-500 dark:text-[#9BAAC0]">{row.baseline}</td>
                  <td className="py-2.5 text-right text-[#21C9A2]">{row.confidencePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Model Registry & Evaluation Backtest Table */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Model Evaluation & Chronological Backtest Registry
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">
            Rolling-origin validation without future data leakage; baselines retained for fallback resilience.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 dark:text-[#9BAAC0] border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 text-left font-medium">Model & Version</th>
                <th className="py-2.5 text-left font-medium">Validation Protocol</th>
                <th className="py-2.5 text-right font-medium">MAE</th>
                <th className="py-2.5 text-right font-medium">RMSE</th>
                <th className="py-2.5 text-right font-medium">Baseline MAE</th>
                <th className="py-2.5 text-right font-medium">90% Coverage</th>
                <th className="py-2.5 text-right font-medium">Drift Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {snapshot.modelEvaluations.map((ev) => (
                <tr key={ev.modelName}>
                  <td className="py-3">
                    <div className="font-semibold text-slate-900 dark:text-[#F3F6FC]">{ev.modelName}</div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-[#9BAAC0]">v{ev.modelVersion}</div>
                  </td>
                  <td className="py-3 text-slate-600 dark:text-[#9BAAC0]">{ev.validationMethod}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-900 dark:text-[#F3F6FC]">
                    {ev.mae} {ev.unit}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-700 dark:text-[#9BAAC0]">
                    {ev.rmse} {ev.unit}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-500 dark:text-[#9BAAC0]">
                    {ev.baselineMae} {ev.unit}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[#21C9A2]">{ev.intervalCoveragePct}%</td>
                  <td className="py-3 text-right font-medium">
                    <span className={ev.driftStatus === 'Nominal' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {ev.driftStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function RiskIntelligenceView({ snapshot }: { snapshot: EnvironmentalSnapshot }) {
  const officialRisks = snapshot.risks.filter((r) => r.classification === 'Official Advisory Threshold');
  const modelRisks = snapshot.risks.filter((r) => r.classification === 'Model-Generated Estimate');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Risk Intelligence — {snapshot.location.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Separates official meteorological/CPCB threshold advisories from AtmosIQ probabilistic model estimates.
        </p>
      </div>

      {/* Official Advisory Thresholds Section */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-rose-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Official Advisory Thresholds Triggered ({officialRisks.length})
          </h2>
        </div>

        {officialRisks.length === 0 ? (
          <div className="flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-400 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>No IMD severe heatwave, cold-wave, heavy-rain, or CPCB Poor+ official thresholds are currently exceeded.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {officialRisks.map((risk) => (
              <div
                key={risk.id}
                className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">{risk.title}</h3>
                  <span className="font-mono tabular-nums text-xs font-bold text-rose-600 dark:text-[#F06475]">
                    {risk.score}/100 · {risk.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{risk.explanation}</p>
                <div className="text-[11px] font-mono text-slate-500 dark:text-[#9BAAC0]">
                  {risk.supportingVariables.join(' · ')}
                </div>
                <div className="text-xs text-slate-700 dark:text-[#F3F6FC] pt-2 border-t border-rose-200/70 dark:border-rose-900/40">
                  Action: {risk.recommendedAction}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Model-Generated Risk Matrix */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-4 h-4 text-[#5798FF]" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Model-Generated Environmental Risk Estimates ({modelRisks.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {modelRisks.map((risk) => {
            const barColor =
              risk.severity === 'Severe'
                ? 'bg-[#F06475]'
                : risk.severity === 'High'
                  ? 'bg-orange-500'
                  : risk.severity === 'Moderate'
                    ? 'bg-[#F4B942]'
                    : 'bg-[#20B981]';
            return (
              <div key={risk.id} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">{risk.title}</h3>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-[#F3F6FC]">
                      {risk.score}/100 ({risk.severity})
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#0D1728] overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${risk.score}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                    {risk.forecastPeriod} · {risk.source}
                  </div>
                </div>
                <div className="lg:col-span-5 space-y-1">
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{risk.explanation}</p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-[#9BAAC0]">
                    Variables: {risk.supportingVariables.join(' · ')}
                  </p>
                </div>
                <div className="lg:col-span-3 space-y-1 text-xs">
                  <div className="text-slate-800 dark:text-[#F3F6FC] font-medium">{risk.recommendedAction}</div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">Uncertainty: {risk.uncertaintyNote}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
