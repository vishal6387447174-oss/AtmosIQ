import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Compass, Send, Sparkles } from 'lucide-react';
import type {
  AssistantMessage,
  EnvironmentalSnapshot,
  GeoGridPoint,
  RouteAlternative,
  ThemeMode,
} from '../types/atmosiq';
import { ATMOSIQ_LOCATIONS } from '../lib/locations';
import { GeoMap } from './GeoMap';

interface RouteIntelligenceViewProps {
  snapshot: EnvironmentalSnapshot;
  gridPoints: GeoGridPoint[];
  theme: ThemeMode;
}

export function RouteIntelligenceView({ snapshot, gridPoints, theme }: RouteIntelligenceViewProps) {
  const [originId, setOriginId] = useState(snapshot.location.id);
  const [destinationId, setDestinationId] = useState(
    snapshot.location.id === 'noida-ncr' ? 'ghaziabad-ncr' : 'noida-ncr'
  );
  const [mode, setMode] = useState<'driving' | 'transit' | 'cycling' | 'walking'>('driving');
  const [routes, setRoutes] = useState<RouteAlternative[]>([]);
  const [observedAt, setObservedAt] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    if (originId === destinationId) {
      setError('Select two distinct locations to compare environmental route exposure.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/v1/routes/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originId, destinationId, mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Route analysis failed');
      setRoutes(data.alternatives || []);
      setObservedAt(data.observedAt || '');
    } catch (e: any) {
      setError(e.message || 'Unable to analyze routes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    analyze();
  }, []);

  const originLoc = ATMOSIQ_LOCATIONS.find((l) => l.id === originId) ?? snapshot.location;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Route Intelligence
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Compare travel corridors by estimated particulate exposure, weather conditions, and sensor coverage.
        </p>
      </div>

      {/* Route Builder Controls */}
      <div className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-slate-600 dark:text-[#9BAAC0]">Origin</span>
            <select
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              {ATMOSIQ_LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}, {l.state}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-slate-600 dark:text-[#9BAAC0]">Destination</span>
            <select
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              {ATMOSIQ_LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}, {l.state}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="font-medium text-slate-600 dark:text-[#9BAAC0]">Transport Mode</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              <option value="driving">Driving / Cab</option>
              <option value="transit">Public Transit</option>
              <option value="cycling">Cycling</option>
              <option value="walking">Walking</option>
            </select>
          </label>

          <button
            type="button"
            onClick={analyze}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors disabled:opacity-50"
          >
            <Compass className="w-4 h-4" />
            <span>{loading ? 'Analyzing...' : 'Compare Corridors'}</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-3 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}
      </div>

      {/* Map + Corridor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <GeoMap
            centerLat={originLoc.lat}
            centerLon={originLoc.lon}
            zoom={9.5}
            layer="aqi"
            gridPoints={gridPoints}
            routes={routes}
            theme={theme}
            heightClass="h-[420px]"
          />
        </div>

        <div className="lg:col-span-5 space-y-3">
          {routes.map((route, idx) => {
            const swatch = idx === 0 ? '#F06475' : idx === 1 ? '#21C9A2' : '#5798FF';
            return (
              <div
                key={route.id}
                className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: swatch }} />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">{route.label}</h3>
                  </div>
                  <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-[#9BAAC0]">
                    {route.distanceKm} km · {route.durationMin} min
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums text-xs">
                  <div>
                    <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Est. Avg AQI</div>
                    <div className="font-semibold text-slate-900 dark:text-[#F3F6FC]">{route.estimatedAvgAqi}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Peak PM2.5</div>
                    <div className="font-semibold text-slate-900 dark:text-[#F3F6FC]">{route.estimatedPeakPm25} µg/m³</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Data Coverage</div>
                    <div className="font-semibold text-[#21C9A2]">{route.dataCoveragePct}%</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-[#9BAAC0] leading-relaxed">
                  {route.uncertaintyNote}
                </p>
              </div>
            );
          })}

          {routes.length > 0 && (
            <p className="text-[11px] text-slate-500 dark:text-[#9BAAC0] px-1">
              {routes[0].cautionNotice} {observedAt ? `Telemetry timestamp: ${observedAt.slice(0, 16)}.` : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface AiAssistantViewProps {
  snapshot: EnvironmentalSnapshot;
  theme: ThemeMode;
}

const SUGGESTED_PROMPTS = [
  'Why is AQI at its current level in this location?',
  'Compare Ghaziabad and Noida air quality and wind conditions.',
  'Explain tomorrow’s temperature forecast and uncertainty bounds.',
  'What are the top environmental risks and practical precautions today?',
];

export function AiAssistantView({ snapshot, theme }: AiAssistantViewProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Ready to analyze live AtmosIQ telemetry for ${snapshot.location.name}, ${snapshot.location.state} (CPCB AQI ${snapshot.cpcbAqi.value}, ${snapshot.weather.temperatureC}°C, PM2.5 ${snapshot.pollutants.pm25} µg/m³). Ask a question or compare cities across India and Asia.`,
      timestamp: snapshot.provenance.weather.observedAt,
      sources: [snapshot.provenance.weather.provider, snapshot.provenance.airQuality.provider],
      uncertaintyNote: 'Responses are strictly grounded in AtmosIQ backend measurements and include observation timestamps.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const axisColor = theme === 'dark' ? '#9BAAC0' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(155,170,192,0.12)' : 'rgba(15,23,42,0.08)';

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/v1/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          locationId: snapshot.location.id,
          history: nextHistory
            .filter((m) => !m.error)
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Assistant request failed.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.answer,
          timestamp: data.timestamp || new Date().toISOString(),
          sources: data.sources,
          uncertaintyNote: data.uncertaintyNote,
          chartTitle: data.chartTitle,
          chartUnit: data.chartUnit,
          chartData: data.chartData,
        },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: e.message || 'Could not reach the Atmos AI Analyst endpoint.',
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos AI Environmental Assistant
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Grounded conversational analysis backed by live Open-Meteo weather, CPCB NAQI telemetry, and risk models.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendPrompt(q)}
            disabled={loading}
            className="text-left px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-[#9BAAC0] hover:border-[#3478F6] hover:text-slate-900 dark:hover:text-[#F3F6FC] transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Container */}
      <div className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 flex flex-col min-h-[460px] max-h-[620px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-3xl rounded-xl p-4 text-sm space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-[#3478F6] text-white'
                    : msg.error
                      ? 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300'
                      : 'bg-slate-50 dark:bg-[#0D1728] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-[#F3F6FC]'
                }`}
              >
                {msg.error && (
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Analysis Unavailable</span>
                  </div>
                )}
                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>

                {msg.chartData && msg.chartData.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    {msg.chartTitle && (
                      <div className="text-xs font-semibold mb-2 text-slate-700 dark:text-[#F3F6FC]">
                        {msg.chartTitle} {msg.chartUnit ? `(${msg.chartUnit})` : ''}
                      </div>
                    )}
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={msg.chartData} margin={{ top: 4, right: 12, left: -14, bottom: 0 }}>
                          <CartesianGrid stroke={gridColor} vertical={false} />
                          <XAxis dataKey="label" stroke={axisColor} tick={{ fontSize: 11 }} />
                          <YAxis stroke={axisColor} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="value" name={msg.chartUnit || 'Value'} fill="#5798FF" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {msg.role === 'assistant' && !msg.error && (
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-[#9BAAC0] space-y-1">
                    {msg.sources && msg.sources.length > 0 && (
                      <div>Sources: {msg.sources.join(' · ')}</div>
                    )}
                    {msg.uncertaintyNote && <div>Uncertainty: {msg.uncertaintyNote}</div>}
                    <div className="font-mono tabular-nums">Timestamp: {msg.timestamp.replace('T', ' ').slice(0, 19)} UTC</div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#9BAAC0]">
              <Sparkles className="w-4 h-4 text-[#5798FF] animate-spin" />
              <span>Retrieving live atmospheric telemetry and synthesizing grounded explanation...</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${snapshot.location.name} weather, AQI trends, or compare two cities...`}
            aria-label="Ask Atmos AI Assistant"
            className="flex-1 px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-[#0D1728] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-[#F3F6FC] placeholder:text-slate-400 focus:outline-none focus:border-[#3478F6]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
