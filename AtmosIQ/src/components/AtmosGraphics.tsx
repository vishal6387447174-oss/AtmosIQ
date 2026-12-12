import React from 'react';
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from 'lucide-react';
import type { AqiCategoryInfo, DataProvenance } from '../types/atmosiq';
import { compassDirection } from '../lib/science';

export function AtmosLogo({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="15.5" stroke="#3478F6" strokeWidth="1.5" strokeOpacity="0.45" />
      <path
        d="M6.5 22.5C9.5 14.5 16.5 9.5 26.5 10.5"
        stroke="#5798FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9.5 26.5C14.5 20.5 21 17.5 29.5 18.5"
        stroke="#21C9A2"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="4.25" fill="#3478F6" />
      <circle cx="26.5" cy="10.5" r="2.2" fill="#21C9A2" />
    </svg>
  );
}

export function WeatherGlyph({ code, className = 'w-5 h-5' }: { code: number; className?: string }) {
  if (code === 0 || code === 1) return <Sun className={`${className} text-amber-400`} aria-hidden="true" />;
  if (code === 2) return <CloudSun className={`${className} text-sky-400`} aria-hidden="true" />;
  if (code === 3) return <Cloud className={`${className} text-slate-400`} aria-hidden="true" />;
  if (code === 45 || code === 48) return <CloudFog className={`${className} text-slate-400`} aria-hidden="true" />;
  if (code >= 51 && code <= 55) return <CloudDrizzle className={`${className} text-sky-400`} aria-hidden="true" />;
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82))
    return <CloudRain className={`${className} text-blue-400`} aria-hidden="true" />;
  if (code >= 95) return <CloudLightning className={`${className} text-violet-400`} aria-hidden="true" />;
  return <CloudSun className={`${className} text-sky-400`} aria-hidden="true" />;
}

export function AqiRadialGauge({ aqi, size = 168 }: { aqi: AqiCategoryInfo; size?: number }) {
  const pct = Math.min(1, Math.max(0, aqi.value / 500));
  const r = 64;
  const cx = 84;
  const cy = 84;
  const startAngle = -215;
  const endAngle = 35;
  const totalSpan = endAngle - startAngle;
  const activeAngle = startAngle + totalSpan * pct;

  const polar = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const arcPath = (from: number, to: number) => {
    const start = polar(from);
    const end = polar(to);
    const largeArc = to - from > 180 ? 1 : 0;
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  };

  const indicator = polar(activeAngle);

  return (
    <div className="relative inline-flex flex-col items-center justify-center" style={{ width: size, height: size * 0.84 }}>
      <svg viewBox="0 0 168 142" className="w-full h-full overflow-visible" role="img" aria-label={`AQI ${aqi.value} ${aqi.category}`}>
        <path
          d={arcPath(startAngle, endAngle)}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={arcPath(startAngle, Math.max(startAngle + 2, activeAngle))}
          fill="none"
          stroke={aqi.colorHex}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx={indicator.x} cy={indicator.y} r="5.5" fill={aqi.colorHex} stroke="#080F1D" strokeWidth="2" />
        <text
          x={cx}
          y="78"
          textAnchor="middle"
          className="fill-slate-900 dark:fill-[#F3F6FC] font-mono text-[32px] font-bold"
        >
          {aqi.value}
        </text>
        <text
          x={cx}
          y="99"
          textAnchor="middle"
          fill={aqi.colorHex}
          className="text-[12px] font-semibold"
        >
          {aqi.category}
        </text>
        <text
          x={cx}
          y="118"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-[#9BAAC0] font-mono text-[10px]"
        >
          {aqi.standard === 'CPCB_IN' ? 'India CPCB NAQI' : 'US EPA AQI'}
        </text>
      </svg>
    </div>
  );
}

export function WindCompass({
  directionDeg,
  speedKmh,
  gustsKmh,
}: {
  directionDeg: number;
  speedKmh: number;
  gustsKmh: number;
}) {
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label={`Wind ${compassDirection(directionDeg)} at ${speedKmh} km/h`}>
        <circle
          cx="44"
          cy="44"
          r="38"
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-700/70"
          strokeWidth="1.5"
        />
        <text x="44" y="15" textAnchor="middle" className="fill-slate-400 dark:fill-[#9BAAC0] font-mono text-[9px]">N</text>
        <text x="76" y="47" textAnchor="middle" className="fill-slate-400 dark:fill-[#9BAAC0] font-mono text-[9px]">E</text>
        <text x="44" y="80" textAnchor="middle" className="fill-slate-400 dark:fill-[#9BAAC0] font-mono text-[9px]">S</text>
        <text x="12" y="47" textAnchor="middle" className="fill-slate-400 dark:fill-[#9BAAC0] font-mono text-[9px]">W</text>
        <g transform={`rotate(${directionDeg} 44 44)`}>
          <line x1="44" y1="62" x2="44" y2="24" stroke="#5798FF" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="44,18 39,29 49,29" fill="#21C9A2" />
        </g>
        <circle cx="44" cy="44" r="3" fill="#3478F6" />
      </svg>
      <div className="space-y-1 text-sm">
        <div className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-[#F3F6FC]">
          {speedKmh.toFixed(1)} <span className="text-xs font-normal text-slate-500 dark:text-[#9BAAC0]">km/h</span>
        </div>
        <div className="text-xs text-slate-500 dark:text-[#9BAAC0] font-mono tabular-nums">
          {compassDirection(directionDeg)} ({directionDeg}°) · Gusts {gustsKmh.toFixed(1)} km/h
        </div>
      </div>
    </div>
  );
}

export function ProvenanceLine({ provenance }: { provenance: DataProvenance }) {
  const formattedTime = provenance.observedAt ? provenance.observedAt.replace('T', ' ').slice(0, 16) : 'Recent';
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-[#9BAAC0]">
      <span>{provenance.provider}</span>
      <span aria-hidden="true">·</span>
      <span>{provenance.dataType}</span>
      <span aria-hidden="true">·</span>
      <span>{provenance.spatialResolution}</span>
      <span aria-hidden="true">·</span>
      <span className="font-mono tabular-nums">Observed {formattedTime}</span>
      {provenance.isFallback && (
        <>
          <span aria-hidden="true">·</span>
          <span className="text-amber-600 dark:text-amber-400 font-medium">Fallback Calibration Active</span>
        </>
      )}
    </div>
  );
}

export function PanelSkeleton({ height = 'h-56' }: { height?: string }) {
  return (
    <div
      className={`${height} w-full rounded-xl bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 animate-pulse p-5 flex flex-col justify-between`}
      aria-label="Loading environmental data"
    >
      <div className="h-4 w-40 rounded bg-slate-200 dark:bg-[#172840]" />
      <div className="space-y-2.5">
        <div className="h-3 w-full rounded bg-slate-200 dark:bg-[#172840]" />
        <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-[#172840]" />
        <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-[#172840]" />
      </div>
    </div>
  );
}
