import React, { useEffect, useState } from 'react';
import { Building2, KeyRound, LogIn, LogOut, RefreshCw, Shield, Trash2 } from 'lucide-react';
import type {
  AqiStandard,
  AtmosLocation,
  EnvironmentalSnapshot,
  ProviderHealthRecord,
  TempUnit,
  ThemeMode,
} from '../types/atmosiq';
import { ATMOSIQ_LOCATIONS } from '../lib/locations';

interface EnterpriseAdminViewProps {
  snapshot: EnvironmentalSnapshot;
  userEmail: string | null;
}

export function EnterpriseAdminView({ snapshot, userEmail }: EnterpriseAdminViewProps) {
  const [providers, setProviders] = useState<ProviderHealthRecord[]>([]);
  const [uptimeSec, setUptimeSec] = useState(0);
  const [cacheCount, setCacheCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [orgName, setOrgName] = useState('AtmosIQ India Climate Lab');
  const [orgPlan, setOrgPlan] = useState<'Starter' | 'Research' | 'Enterprise'>('Research');
  const [apiKeys, setApiKeys] = useState<Array<{ id: string; label: string; prefix: string; createdAt: string }>>([
    { id: 'key-1', label: 'NCR Municipal Ingestion', prefix: 'aiq_live_9f42...', createdAt: '2026-12-01' },
  ]);
  const [newKeyLabel, setNewKeyLabel] = useState('');

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/providers');
      const data = await res.json();
      setProviders(data.providers || []);
      setUptimeSec(data.uptimeSeconds || 0);
      setCacheCount(data.cacheEntries || 0);
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newKeyLabel.trim();
    if (!label) return;
    const rand = Math.random().toString(36).slice(2, 6);
    setApiKeys((prev) => [
      { id: `key-${Date.now()}`, label, prefix: `aiq_live_${rand}...`, createdAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);
    setNewKeyLabel('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
            Enterprise & Provider Operations
          </h1>
          <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
            Upstream environmental data provider health, ML model monitoring, organization RBAC, and developer access.
          </p>
        </div>

        <button
          type="button"
          onClick={loadHealth}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-[#F3F6FC] hover:border-[#3478F6] transition-colors self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Provider Status</span>
        </button>
      </div>

      {/* System Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Active Providers', value: String(providers.length || 5), sub: 'Weather, AQ, Geo, Sat, AI' },
          { label: 'Cached Grid Nodes', value: String(cacheCount), sub: '5-min TTL spatial cache' },
          { label: 'Server Uptime', value: `${Math.floor(uptimeSec / 60)}m ${uptimeSec % 60}s`, sub: 'Express REST API v1' },
          { label: 'Workspace Plan', value: orgPlan, sub: orgName },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4"
          >
            <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">{kpi.label}</div>
            <div className="mt-1.5 font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-[#F3F6FC]">
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-1 truncate">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Provider Monitoring Table */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-[#F3F6FC] mb-4">
          Upstream Data Provider Monitoring
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 dark:text-[#9BAAC0] border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 text-left font-medium">Provider</th>
                <th className="py-2.5 text-left font-medium">Category</th>
                <th className="py-2.5 text-left font-medium">Status</th>
                <th className="py-2.5 text-right font-medium">Latency</th>
                <th className="py-2.5 text-right font-medium">Requests</th>
                <th className="py-2.5 text-left font-medium pl-4">Attribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {providers.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-medium text-slate-900 dark:text-[#F3F6FC]">{p.name}</td>
                  <td className="py-3 text-slate-600 dark:text-[#9BAAC0]">{p.category}</td>
                  <td className="py-3">
                    <span
                      className={
                        p.status === 'Operational'
                          ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                          : 'text-amber-600 dark:text-amber-400 font-medium'
                      }
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-800 dark:text-[#F3F6FC]">{p.latencyMs} ms</td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-600 dark:text-[#9BAAC0]">{p.requestsLastHour}</td>
                  <td className="py-3 pl-4 text-slate-500 dark:text-[#9BAAC0]">{p.attribution}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Organization & API Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#5798FF]" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Organization Workspace & RBAC</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500 dark:text-[#9BAAC0]">Organization Name</span>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-500 dark:text-[#9BAAC0]">Subscription Tier</span>
              <select
                value={orgPlan}
                onChange={(e) => setOrgPlan(e.target.value as any)}
                className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
              >
                <option value="Starter">Starter (5 sites)</option>
                <option value="Research">Research (50 sites)</option>
                <option value="Enterprise">Enterprise (Unlimited)</option>
              </select>
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
            {[
              { email: userEmail || 'admin@atmosiq.io', role: 'Workspace Owner' },
              { email: 'hydrology-ops@atmosiq.io', role: 'Environmental Analyst' },
              { email: 'alerts-viewer@atmosiq.io', role: 'Read-Only Observer' },
            ].map((m) => (
              <div key={m.email} className="py-2.5 flex items-center justify-between">
                <span className="text-slate-800 dark:text-[#F3F6FC]">{m.email}</span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-[#9BAAC0]">{m.role}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#5798FF]" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">AtmosIQ Developer API Tokens</h2>
          </div>

          <form onSubmit={handleAddKey} className="flex items-center gap-2">
            <input
              type="text"
              value={newKeyLabel}
              onChange={(e) => setNewKeyLabel(e.target.value)}
              placeholder="Token label (e.g. Smart City Webhook)"
              aria-label="New developer token label"
              className="flex-1 rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors whitespace-nowrap"
            >
              Generate Token
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
            {apiKeys.map((k) => (
              <div key={k.id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-slate-900 dark:text-[#F3F6FC]">{k.label}</div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                    {k.prefix} · Issued {k.createdAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setApiKeys((prev) => prev.filter((item) => item.id !== k.id))}
                  aria-label={`Revoke token ${k.label}`}
                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] pt-2 border-t border-slate-100 dark:border-slate-800/80">
            Active Model Drift Snapshot: {snapshot.modelEvaluations.filter((m) => m.driftStatus === 'Nominal').length}/
            {snapshot.modelEvaluations.length} models nominal.
          </div>
        </section>
      </div>
    </div>
  );
}

interface SettingsViewProps {
  theme: ThemeMode;
  tempUnit: TempUnit;
  aqiStandard: AqiStandard;
  savedLocationIds: string[];
  user: { displayName: string | null; email: string | null } | null;
  onChangeTheme: (t: ThemeMode) => void;
  onChangeTempUnit: (u: TempUnit) => void;
  onChangeAqiStandard: (s: AqiStandard) => void;
  onSelectLocationId: (id: string) => void;
  onRemoveSavedLocation: (id: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function SettingsView({
  theme,
  tempUnit,
  aqiStandard,
  savedLocationIds,
  user,
  onChangeTheme,
  onChangeTempUnit,
  onChangeAqiStandard,
  onSelectLocationId,
  onRemoveSavedLocation,
  onSignIn,
  onSignOut,
}: SettingsViewProps) {
  const savedLocations: AtmosLocation[] = savedLocationIds
    .map((id) => ATMOSIQ_LOCATIONS.find((l) => l.id === id))
    .filter((x): x is AtmosLocation => Boolean(x));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Settings & Saved Locations
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Manage your Firebase account, measurement standards, interface theme, and bookmarked monitoring stations.
        </p>
      </div>

      {/* Account */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#3478F6]/15 text-[#3478F6] dark:text-[#5798FF] flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
              {user ? user.displayName || user.email : 'Guest Workspace Session'}
            </div>
            <div className="text-xs text-slate-500 dark:text-[#9BAAC0]">
              {user
                ? `${user.email} · Preferences, saved locations, alerts, and reports sync via Firestore`
                : 'Sign in with Google to persist saved locations, alert rules, and report history in Firestore.'}
            </div>
          </div>
        </div>
        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#172840] text-slate-800 dark:text-[#F3F6FC] hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors self-start"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors self-start"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        )}
      </section>

      {/* Scientific Standards & Interface Preferences */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Measurement & Display Standards</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600 dark:text-[#9BAAC0]">Temperature Unit</div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1728]">
              {(['C', 'F'] as TempUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeTempUnit(u)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    tempUnit === u
                      ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] shadow-sm'
                      : 'text-slate-500 dark:text-[#9BAAC0]'
                  }`}
                >
                  {u === 'C' ? 'Celsius (°C)' : 'Fahrenheit (°F)'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600 dark:text-[#9BAAC0]">Jurisdiction AQI Standard</div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1728]">
              {(['CPCB_IN', 'US_EPA'] as AqiStandard[]).map((std) => (
                <button
                  key={std}
                  type="button"
                  onClick={() => onChangeAqiStandard(std)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    aqiStandard === std
                      ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] shadow-sm'
                      : 'text-slate-500 dark:text-[#9BAAC0]'
                  }`}
                >
                  {std === 'CPCB_IN' ? 'India CPCB' : 'US EPA'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600 dark:text-[#9BAAC0]">Color Theme</div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1728]">
              {(['dark', 'light'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChangeTheme(t)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    theme === t
                      ? 'bg-white dark:bg-[#172840] text-slate-900 dark:text-[#F3F6FC] shadow-sm'
                      : 'text-slate-500 dark:text-[#9BAAC0]'
                  }`}
                >
                  {t === 'dark' ? 'Obsidian Dark' : 'Crisp Light'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Saved Locations */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC] mb-4">
          Saved Locations ({savedLocations.length})
        </h2>

        {savedLocations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] py-4">
            No locations saved yet. Click Save Location on the main dashboard to pin a city.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {savedLocations.map((loc) => (
              <div key={loc.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectLocationId(loc.id)}
                  className="text-left hover:text-[#3478F6] dark:hover:text-[#5798FF] transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC]">{loc.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                    {loc.state}, {loc.country} · {loc.lat.toFixed(2)}°N, {loc.lon.toFixed(2)}°E
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSavedLocation(loc.id)}
                  aria-label={`Remove ${loc.name}`}
                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
