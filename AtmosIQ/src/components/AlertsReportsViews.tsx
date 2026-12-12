import React, { useState } from 'react';
import { Bell, Download, FileText, Plus, Printer, Trash2 } from 'lucide-react';
import type {
  ActiveNotification,
  AlertRule,
  EnvironmentalSnapshot,
  GeneratedReportRecord,
} from '../types/atmosiq';
import { generateCsvContent } from '../lib/science';

interface AlertsCenterProps {
  snapshot: EnvironmentalSnapshot;
  rules: AlertRule[];
  notifications: ActiveNotification[];
  isSignedIn: boolean;
  onCreateRule: (rule: Omit<AlertRule, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  onToggleRule: (id: string, enabled: boolean) => Promise<void>;
  onDeleteRule: (id: string) => Promise<void>;
}

const METRIC_LABELS: Record<AlertRule['metric'], string> = {
  cpcb_aqi: 'CPCB AQI',
  pm25: 'PM2.5 (µg/m³)',
  temperature_c: 'Temperature (°C)',
  rainfall_mm: 'Rainfall (mm/h)',
  risk_score: 'Top Risk Score (/100)',
};

export function AlertsCenterView({
  snapshot,
  rules,
  notifications,
  isSignedIn,
  onCreateRule,
  onToggleRule,
  onDeleteRule,
}: AlertsCenterProps) {
  const [metric, setMetric] = useState<AlertRule['metric']>('cpcb_aqi');
  const [operator, setOperator] = useState<'gt' | 'lt'>('gt');
  const [threshold, setThreshold] = useState('200');
  const [channel, setChannel] = useState<'in_app' | 'email_digest'>('in_app');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const num = Number(threshold);
    if (!threshold.trim() || Number.isNaN(num) || num < -50 || num > 1000) {
      setFormError('Enter a valid numeric threshold between -50 and 1000.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateRule({
        locationId: snapshot.location.id,
        locationName: snapshot.location.name,
        metric,
        operator,
        threshold: num,
        channel,
        enabled: true,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save alert rule.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Alerts Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Define custom AQI, particulate, temperature, rainfall, and risk rules.{' '}
          {isSignedIn ? 'Synced to your Cloud Firestore account.' : 'Sign in with Google to sync rules across devices.'}
        </p>
      </div>

      {/* Create Alert Rule Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
          Create Alert Rule for {snapshot.location.name}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-[#9BAAC0]">Metric</span>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as AlertRule['metric'])}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              {Object.entries(METRIC_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-[#9BAAC0]">Condition</span>
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value as 'gt' | 'lt')}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              <option value="gt">Greater than (&gt;)</option>
              <option value="lt">Less than (&lt;)</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-[#9BAAC0]">Threshold Value</span>
            <input
              type="number"
              step="0.5"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono text-slate-900 dark:text-[#F3F6FC]"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-[#9BAAC0]">Channel</span>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as 'in_app' | 'email_digest')}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              <option value="in_app">In-App Command Center</option>
              <option value="email_digest">In-App + Email Digest</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
        </div>

        {formError && (
          <div role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {formError}
          </div>
        )}
      </form>

      {/* Active Notifications + Configured Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-[#5798FF]" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
              Live Triggered Notifications ({notifications.length})
            </h2>
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-[#9BAAC0] py-6">
              All monitored environmental readings are currently within your configured thresholds.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {notifications.map((n) => (
                <div key={n.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-[#F3F6FC]">{n.title}</span>
                    <span className="font-mono tabular-nums text-amber-600 dark:text-[#F4B942]">{n.observedValue}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                    {n.locationName} · {n.severity} · {n.source}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC] mb-4">
            Configured Alert Rules ({rules.length})
          </h2>

          {rules.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-[#9BAAC0] py-6">No alert rules configured yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rules.map((r) => (
                <div key={r.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC]">
                      {r.locationName} · {METRIC_LABELS[r.metric]} {r.operator === 'gt' ? '>' : '<'} {r.threshold}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-0.5">
                      {r.channel === 'email_digest' ? 'In-App & Email Digest' : 'In-App'} · {r.enabled ? 'Active' : 'Paused'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRule(r.id, !r.enabled)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-[#172840] text-slate-700 dark:text-[#F3F6FC] hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      {r.enabled ? 'Pause' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRule(r.id)}
                      aria-label={`Delete alert rule for ${r.locationName} ${METRIC_LABELS[r.metric]}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

interface ReportsCenterProps {
  snapshot: EnvironmentalSnapshot;
  reports: GeneratedReportRecord[];
  onGenerateReport: (
    reportType: GeneratedReportRecord['reportType'],
    format: 'CSV' | 'PDF'
  ) => Promise<void>;
}

export function ReportsCenterView({ snapshot, reports, onGenerateReport }: ReportsCenterProps) {
  const [reportType, setReportType] = useState<GeneratedReportRecord['reportType']>('Daily Environmental');
  const [busy, setBusy] = useState(false);

  const triggerDownloadCsv = () => {
    const headers = [
      'Timestamp',
      'Location',
      'Temp_C',
      'Humidity_Pct',
      'Pressure_hPa',
      'Wind_kmh',
      'Precip_Prob_Pct',
      'CPCB_AQI',
      'PM25_ugm3',
      'PM10_ugm3',
    ];
    const rows = snapshot.hourlyWeather.slice(0, 24).map((w, idx) => {
      const aq = snapshot.hourlyAirQuality[idx];
      return [
        w.timestamp,
        snapshot.location.name,
        w.temperatureC,
        w.humidityPct,
        w.pressureHpa,
        w.windSpeedKmh,
        w.precipitationProbPct,
        aq?.cpcbAqi ?? snapshot.cpcbAqi.value,
        aq?.pm25 ?? snapshot.pollutants.pm25,
        aq?.pm10 ?? snapshot.pollutants.pm10,
      ];
    });
    const csv = generateCsvContent(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `atmosiq-${snapshot.location.id}-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = async (format: 'CSV' | 'PDF') => {
    setBusy(true);
    try {
      await onGenerateReport(reportType, format);
      if (format === 'CSV') {
        triggerDownloadCsv();
      } else {
        window.print();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
          Atmos Reports & Exports
        </h1>
        <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
          Generate traceable environmental intelligence dossiers in structured CSV or print-ready PDF format.
        </p>
      </div>

      {/* Report Generator */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <label className="block space-y-1.5 text-xs flex-1 max-w-md">
            <span className="font-medium text-slate-600 dark:text-[#9BAAC0]">Report Template</span>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as GeneratedReportRecord['reportType'])}
              className="w-full rounded-lg bg-slate-50 dark:bg-[#172840] border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-[#F3F6FC]"
            >
              <option value="Daily Environmental">Daily Environmental Dossier</option>
              <option value="Weekly Summary">Weekly Environmental Summary</option>
              <option value="Monthly Pollution">Monthly Pollution Analysis</option>
              <option value="Location Comparison">Location Comparison Report</option>
              <option value="Climate Analytics">Climate Analytics Briefing</option>
              <option value="Environmental Risk">Environmental Risk Assessment</option>
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleExport('CSV')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleExport('PDF')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#172840] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-[#F3F6FC] border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Printable Live Report Preview */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9BAAC0]">
            <span>Preview: {reportType} — {snapshot.location.name}, {snapshot.location.state}</span>
            <span className="font-mono tabular-nums">Observed {snapshot.provenance.weather.observedAt.slice(0, 16)}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono tabular-nums text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D1728]">
              <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Temperature</div>
              <div className="text-base font-bold mt-1 text-slate-900 dark:text-[#F3F6FC]">{snapshot.weather.temperatureC}°C</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D1728]">
              <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">CPCB AQI</div>
              <div className="text-base font-bold mt-1 text-slate-900 dark:text-[#F3F6FC]">{snapshot.cpcbAqi.value}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D1728]">
              <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">PM2.5</div>
              <div className="text-base font-bold mt-1 text-slate-900 dark:text-[#F3F6FC]">{snapshot.pollutants.pm25} µg/m³</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D1728]">
              <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Humidity</div>
              <div className="text-base font-bold mt-1 text-slate-900 dark:text-[#F3F6FC]">{snapshot.weather.humidityPct}%</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0D1728]">
              <div className="text-[11px] font-sans text-slate-500 dark:text-[#9BAAC0]">Primary Risk</div>
              <div className="text-sm font-bold mt-1 text-slate-900 dark:text-[#F3F6FC] truncate">{snapshot.risks[0]?.severity}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Report Archive */}
      <section className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-[#5798FF]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">
            Generated Report History ({reports.length})
          </h2>
        </div>

        {reports.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-[#9BAAC0] py-6">
            No reports generated yet. Choose a template above to download CSV or PDF output.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {reports.map((rep) => (
              <div key={rep.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC]">{rep.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] mt-0.5">{rep.summary}</div>
                </div>
                <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-[#9BAAC0] shrink-0">
                  {rep.format} · {rep.createdAt.replace('T', ' ').slice(0, 16)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
