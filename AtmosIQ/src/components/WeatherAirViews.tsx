import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeftRight } from 'lucide-react';
import type { AqiStandard, EnvironmentalSnapshot, TempUnit, ThemeMode } from '../types/atmosiq';
import { ATMOSIQ_LOCATIONS } from '../lib/locations';
import { compassDirection, formatTemperature } from '../lib/science';
import { AqiRadialGauge, ProvenanceLine, WeatherGlyph, WindCompass } from './AtmosGraphics';

interface WeatherViewProps {
  snapshot: EnvironmentalSnapshot;
  tempUnit: TempUnit;
  theme: ThemeMode;
}

export function WeatherIntelligenceView({ snapshot, tempUnit, theme }: WeatherViewProps) {
  const [compareId, setCompareId] = useState<string>(
    snapshot.location.id === 'noida-ncr' ? 'ghaziabad-ncr' : 'noida-ncr'
  );
  const [compareSnap, setCompareSnap] = useState<EnvironmentalSnapshot | null>(null);
  const [loadingCompare, setLoadingCompare] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingCompare(true);
    fetch(`/api/v1/environment/snapshot?locationId=${encodeURIComponent(compareId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setCompareSnap(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCompare(false);
      });
    return () => {
      active = false;
    };
  }, [compareId]);

  const axisColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E32' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(155,170,192,0.22)' : '#E2E8F0',
    borderRadius: '10px',
    fontSize: '12px',
  };

  const hourly48 = snapshot.hourlyWeather.slice(0, 48).map((h, i) => ({
    label: i % 6 === 0 ? h.hourLabel : h.hourLabel,
    temp: tempUnit === 'F' ? Number(((h.temperatureC * 9) / 5 + 32).toFixed(1)) : h.temperatureC,
    feels: tempUnit === 'F' ? Number(((h.feelsLikeC * 9) / 5 + 32).toFixed(1)) : h.feelsLikeC,
    pressure: h.pressureHpa,
    humidity: h.humidityPct,
    rainMm: h.rainfallMm,
  }));

  const w = snapshot.weather;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Weather Intelligence — {snapshot.location.name}
        </h1>
        <div className="mt-1">
          <ProvenanceLine provenance={snapshot.provenance.weather} />
        </div>
      </div>

      {/* 16 Atmospheric Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">Current Surface Reading</div>
              <div className="mt-2 font-mono tabular-nums text-5xl font-bold text-slate-900 dark:text-[#F3F6FC]">
                {formatTemperature(w.temperatureC, tempUnit)}
              </div>
              <div className="mt-2 text-sm text-slate-600 dark:text-[#9BAAC0]">
                {w.conditionLabel} · Feels like {formatTemperature(w.feelsLikeC, tempUnit)}
              </div>
            </div>
            <WeatherGlyph code={w.weatherCode} className="w-11 h-11" />
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
            <WindCompass directionDeg={w.windDirectionDeg} speedKmh={w.windSpeedKmh} gustsKmh={w.windGustsKmh} />
          </div>
        </div>

        <div className="lg:col-span-8 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC] mb-4">Complete Meteorological Matrix</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
            {[
              { k: 'Min / Max Today', v: `${formatTemperature(w.minTempC, tempUnit, false)} / ${formatTemperature(w.maxTempC, tempUnit)}` },
              { k: 'Relative Humidity', v: `${w.humidityPct}%` },
              { k: 'Dew Point', v: formatTemperature(w.dewPointC, tempUnit) },
              { k: 'Surface Pressure', v: `${w.pressureHpa.toFixed(1)} hPa` },
              { k: 'Rainfall Rate', v: `${w.rainfallMm.toFixed(1)} mm/h` },
              { k: 'Precip Probability', v: `${w.precipitationProbPct}%` },
              { k: 'Cloud Cover', v: `${w.cloudCoverPct}%` },
              { k: 'UV Index', v: `${w.uvIndex.toFixed(1)} UVI` },
              { k: 'Visibility', v: `${w.visibilityKm.toFixed(1)} km` },
              { k: 'Solar Irradiance', v: `${w.solarRadiationWm2} W/m²` },
              { k: 'Sunrise', v: w.sunrise },
              { k: 'Sunset', v: w.sunset },
            ].map((item) => (
              <div key={item.k} className="pb-2 border-b border-slate-100 dark:border-slate-800/60">
                <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">{item.k}</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-[#F3F6FC] mt-1">
                  {item.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 48h Temperature & Pressure Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">48-Hour Temperature vs Feels-Like</h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">Hourly diurnal thermal curve</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourly48} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" stroke={axisColor} tick={{ fontSize: 11 }} interval={7} />
                <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="temp" name={`Temp (°${tempUnit})`} stroke="#5798FF" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="feels" name={`Feels Like (°${tempUnit})`} stroke="#21C9A2" strokeWidth={1.8} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Barometric Pressure & Humidity</h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">Surface pressure (hPa) and relative humidity (%)</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly48} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" stroke={axisColor} tick={{ fontSize: 11 }} interval={7} />
                <YAxis yAxisId="p" domain={['dataMin - 3', 'dataMax + 3']} stroke={axisColor} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="h" orientation="right" domain={[0, 100]} stroke={axisColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area yAxisId="h" type="monotone" dataKey="humidity" name="Humidity (%)" stroke="#8065F5" fill="#8065F5" fillOpacity={0.14} />
                <Line yAxisId="p" type="monotone" dataKey="pressure" name="Pressure (hPa)" stroke="#F4B942" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Live Location Comparison */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#5798FF]" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
              Side-by-Side Location Comparison
            </h2>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#9BAAC0]">
            <span>Compare against:</span>
            <select
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
              className="rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              {ATMOSIQ_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}, {loc.state}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loadingCompare || !compareSnap ? (
          <div className="text-xs text-slate-500 dark:text-[#9BAAC0] py-6">Loading comparison telemetry...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-[#9BAAC0]">
                  <th className="py-2.5 text-left font-medium">Parameter</th>
                  <th className="py-2.5 text-right font-medium">{snapshot.location.name}</th>
                  <th className="py-2.5 text-right font-medium">{compareSnap.location.name}</th>
                  <th className="py-2.5 text-right font-medium">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums text-xs">
                {[
                  {
                    label: 'Temperature',
                    a: formatTemperature(snapshot.weather.temperatureC, tempUnit),
                    b: formatTemperature(compareSnap.weather.temperatureC, tempUnit),
                    delta: `${(snapshot.weather.temperatureC - compareSnap.weather.temperatureC).toFixed(1)}°C`,
                  },
                  {
                    label: 'CPCB AQI',
                    a: `${snapshot.cpcbAqi.value} (${snapshot.cpcbAqi.category})`,
                    b: `${compareSnap.cpcbAqi.value} (${compareSnap.cpcbAqi.category})`,
                    delta: `${snapshot.cpcbAqi.value - compareSnap.cpcbAqi.value > 0 ? '+' : ''}${snapshot.cpcbAqi.value - compareSnap.cpcbAqi.value}`,
                  },
                  {
                    label: 'PM2.5',
                    a: `${snapshot.pollutants.pm25} µg/m³`,
                    b: `${compareSnap.pollutants.pm25} µg/m³`,
                    delta: `${(snapshot.pollutants.pm25 - compareSnap.pollutants.pm25).toFixed(1)} µg/m³`,
                  },
                  {
                    label: 'Humidity',
                    a: `${snapshot.weather.humidityPct}%`,
                    b: `${compareSnap.weather.humidityPct}%`,
                    delta: `${snapshot.weather.humidityPct - compareSnap.weather.humidityPct}%`,
                  },
                  {
                    label: 'Wind Speed',
                    a: `${snapshot.weather.windSpeedKmh} km/h ${compassDirection(snapshot.weather.windDirectionDeg)}`,
                    b: `${compareSnap.weather.windSpeedKmh} km/h ${compassDirection(compareSnap.weather.windDirectionDeg)}`,
                    delta: `${(snapshot.weather.windSpeedKmh - compareSnap.weather.windSpeedKmh).toFixed(1)} km/h`,
                  },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 font-sans font-medium text-slate-800 dark:text-[#F3F6FC]">{row.label}</td>
                    <td className="py-3 text-right text-slate-700 dark:text-[#F3F6FC]">{row.a}</td>
                    <td className="py-3 text-right text-slate-700 dark:text-[#F3F6FC]">{row.b}</td>
                    <td className="py-3 text-right text-[#5798FF]">{row.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

interface AirQualityViewProps {
  snapshot: EnvironmentalSnapshot;
  aqiStandard: AqiStandard;
  onChangeAqiStandard: (std: AqiStandard) => void;
  theme: ThemeMode;
}

export function AirQualityIntelligenceView({
  snapshot,
  aqiStandard,
  onChangeAqiStandard,
  theme,
}: AirQualityViewProps) {
  const activeAqi = aqiStandard === 'CPCB_IN' ? snapshot.cpcbAqi : snapshot.usEpaAqi;
  const altAqi = aqiStandard === 'CPCB_IN' ? snapshot.usEpaAqi : snapshot.cpcbAqi;
  const axisColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E32' : '#FFFFFF',
    borderColor: theme === 'dark' ? 'rgba(155,170,192,0.22)' : '#E2E8F0',
    borderRadius: '10px',
    fontSize: '12px',
  };

  const trendData = snapshot.hourlyAirQuality.slice(0, 48).map((p) => ({
    time: p.hourLabel,
    aqi: aqiStandard === 'CPCB_IN' ? p.cpcbAqi : p.usEpaAqi,
    pm25: p.pm25,
    pm10: p.pm10,
  }));

  const p = snapshot.pollutants;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
            Atmos Air Intelligence — {snapshot.location.name}
          </h1>
          <div className="mt-1">
            <ProvenanceLine provenance={snapshot.provenance.airQuality} />
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => onChangeAqiStandard('CPCB_IN')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              aqiStandard === 'CPCB_IN'
                ? 'bg-[#3478F6] text-white'
                : 'text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
            }`}
          >
            India CPCB NAQI
          </button>
          <button
            type="button"
            onClick={() => onChangeAqiStandard('US_EPA')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              aqiStandard === 'US_EPA'
                ? 'bg-[#3478F6] text-white'
                : 'text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
            }`}
          >
            US EPA AQI (2024)
          </button>
        </div>
      </div>

      {/* Jurisdiction Methodology Notice */}
      <div className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 flex flex-col items-center">
          <AqiRadialGauge aqi={activeAqi} size={184} />
          <div className="text-xs text-slate-500 dark:text-[#9BAAC0] mt-1 font-mono tabular-nums">
            Dominant Pollutant: {activeAqi.dominantPollutant}
          </div>
        </div>
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC]">
              {activeAqi.standard === 'CPCB_IN' ? 'Central Pollution Control Board (India)' : 'US Environmental Protection Agency'} Methodology
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#9BAAC0]">
              Parallel {altAqi.standard === 'CPCB_IN' ? 'CPCB' : 'US EPA'} Index: {altAqi.value} ({altAqi.category})
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-[#9BAAC0] leading-relaxed">{activeAqi.healthAdvisory}</p>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] pt-2 border-t border-slate-100 dark:border-slate-800/70">
            Standards are never mixed silently: India CPCB NAQI classifies 0–50 Good, 51–100 Satisfactory, 101–200 Moderate,
            201–300 Poor, 301–400 Very Poor, and 401–500 Severe (PM2.5 24h breakpoints 30/60/90/120/250 µg/m³), whereas the
            revised US EPA scale tightens Good PM2.5 to ≤ 9.0 µg/m³.
          </p>
        </div>
      </div>

      {/* 7 Pollutants Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { name: 'PM2.5', value: p.pm25.toFixed(1), unit: 'µg/m³', sub: `Sub-index ${activeAqi.subIndices['PM2.5']}` },
          { name: 'PM10', value: p.pm10.toFixed(1), unit: 'µg/m³', sub: `Sub-index ${activeAqi.subIndices['PM10']}` },
          { name: 'NO2', value: p.no2.toFixed(1), unit: 'µg/m³', sub: `Sub-index ${activeAqi.subIndices['NO2']}` },
          { name: 'O3', value: p.o3.toFixed(1), unit: 'µg/m³', sub: `Sub-index ${activeAqi.subIndices['O3']}` },
          { name: 'SO2', value: p.so2.toFixed(1), unit: 'µg/m³', sub: `Sub-index ${activeAqi.subIndices['SO2']}` },
          { name: 'CO', value: p.co.toFixed(2), unit: 'mg/m³', sub: `Sub-index ${activeAqi.subIndices['CO']}` },
          { name: 'NH3', value: p.nh3 !== null ? p.nh3.toFixed(1) : 'N/A', unit: 'µg/m³', sub: p.nh3 !== null ? 'Available' : 'Not reported' },
        ].map((item) => (
          <div
            key={item.name}
            className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-[#9BAAC0]">{item.name}</div>
            <div className="mt-2 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-[#F3F6FC]">
              {item.value}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-[#9BAAC0]">{item.unit}</div>
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-2">{item.sub}</div>
          </div>
        ))}
      </div>

      {/* 48h Trend + Monitoring Stations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">48-Hour AQI & Particulate Trajectory</h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">Hourly dispersion and accumulation cycle</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} tick={{ fontSize: 11 }} interval={7} />
                <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="aqi" name="AQI" stroke={activeAqi.colorHex} fill={activeAqi.colorHex} fillOpacity={0.2} strokeWidth={2.2} />
                <Line type="monotone" dataKey="pm25" name="PM2.5 (µg/m³)" stroke="#5798FF" strokeWidth={1.8} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Neighbourhood Stations & Hotspots</h2>
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] mb-4">
            Local micro-environment variance around {snapshot.location.name}
          </p>

          {snapshot.stations.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-[#9BAAC0]">
              Grid-cell observation only for this custom coordinate; no co-located reference stations mapped.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {snapshot.stations.map((st) => {
                const stAqi = aqiStandard === 'CPCB_IN' ? st.cpcbAqi : st.usEpaAqi;
                return (
                  <div key={st.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC] truncate">{st.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                        {st.agency} · {st.stationType} · {st.dataType}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-[#F3F6FC]">AQI {stAqi}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">PM2.5 {st.pm25} µg/m³</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
