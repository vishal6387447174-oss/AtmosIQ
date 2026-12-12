import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Activity,
  Bell,
  Building2,
  CloudSun,
  Compass,
  FileBarChart2,
  Globe2,
  LayoutDashboard,
  Menu,
  Moon,
  Orbit,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  ThermometerSun,
  Wind,
  X,
} from 'lucide-react';
import type {
  ActiveNotification,
  AlertRule,
  AqiStandard,
  AtmosLocation,
  EnvironmentalSnapshot,
  GeneratedReportRecord,
  GeoGridPoint,
  NavSection,
  TempUnit,
  ThemeMode,
} from './types/atmosiq';
import { ATMOSIQ_LOCATIONS } from './lib/locations';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import { AtmosLogo, PanelSkeleton } from './components/AtmosGraphics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { DashboardOverview } from './components/DashboardOverview';
import { ExploreGeoView } from './components/ExploreGeoView';
import { AirQualityIntelligenceView, WeatherIntelligenceView } from './components/WeatherAirViews';
import { PredictionCenterView, RiskIntelligenceView } from './components/PredictRiskViews';
import { ClimateIntelligenceView, SatelliteIntelligenceView } from './components/SatelliteClimateViews';
import { AiAssistantView, RouteIntelligenceView } from './components/RoutesAssistantViews';
import { AlertsCenterView, ReportsCenterView } from './components/AlertsReportsViews';
import { EnterpriseAdminView, SettingsView } from './components/EnterpriseSettingsViews';

const SIDEBAR_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore Map', icon: Globe2 },
  { id: 'weather', label: 'Weather', icon: CloudSun },
  { id: 'air-quality', label: 'Air Quality', icon: Wind },
  { id: 'predictions', label: 'AI Predictions', icon: Activity },
  { id: 'risks', label: 'Risk Monitoring', icon: ShieldAlert },
  { id: 'satellite', label: 'Satellite', icon: Orbit },
  { id: 'climate', label: 'Climate', icon: ThermometerSun },
  { id: 'routes', label: 'Smart Routes', icon: Compass },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'enterprise', label: 'Enterprise', icon: Building2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const DEFAULT_RULES: AlertRule[] = [
  {
    id: 'default-aqi-rule',
    ownerId: 'local',
    locationId: 'new-delhi-ncr',
    locationName: 'New Delhi',
    metric: 'cpcb_aqi',
    operator: 'gt',
    threshold: 200,
    channel: 'in_app',
    enabled: true,
    createdAt: '2026-12-11T00:00:00Z',
  },
  {
    id: 'default-heat-rule',
    ownerId: 'local',
    locationId: 'new-delhi-ncr',
    locationName: 'New Delhi',
    metric: 'temperature_c',
    operator: 'gt',
    threshold: 38,
    channel: 'email_digest',
    enabled: true,
    createdAt: '2026-12-11T00:00:00Z',
  },
];

function AtmosIQShell() {
  const autostart =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1';

  const [mode, setMode] = useState<'landing' | 'app'>(autostart ? 'app' : 'app');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [aqiStandard, setAqiStandard] = useState<AqiStandard>('CPCB_IN');

  const [selectedLocationId, setSelectedLocationId] = useState<string>('new-delhi-ncr');
  const [customCoords, setCustomCoords] = useState<{ lat: number; lon: number; name?: string } | null>(null);
  const [snapshot, setSnapshot] = useState<EnvironmentalSnapshot | null>(null);
  const [loadingSnapshot, setLoadingSnapshot] = useState(true);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);
  const [gridPoints, setGridPoints] = useState<GeoGridPoint[]>([]);

  // Location Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<AtmosLocation[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  // Notifications popover
  const [notifOpen, setNotifOpen] = useState(false);

  // Firebase Auth & Persisted User Data
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [savedLocationIds, setSavedLocationIds] = useState<string[]>(['new-delhi-ncr', 'ghaziabad-ncr', 'noida-ncr', 'bengaluru-ka']);
  const [alertRules, setAlertRules] = useState<AlertRule[]>(DEFAULT_RULES);
  const [reports, setReports] = useState<GeneratedReportRecord[]>([]);

  // Sync theme to document root for Tailwind v4 @custom-variant dark
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Startup Firestore connectivity check & Auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (fbUser) {
        try {
          const profileRef = doc(db, 'users', fbUser.uid);
          const profileSnap = await getDoc(profileRef);
          if (profileSnap.exists()) {
            const d = profileSnap.data();
            if (d.theme === 'dark' || d.theme === 'light') setTheme(d.theme);
            if (d.tempUnit === 'C' || d.tempUnit === 'F') setTempUnit(d.tempUnit);
            if (d.aqiStandard === 'CPCB_IN' || d.aqiStandard === 'US_EPA') setAqiStandard(d.aqiStandard);
          } else {
            await setDoc(profileRef, {
              uid: fbUser.uid,
              displayName: (fbUser.displayName || 'AtmosIQ User').slice(0, 100),
              email: (fbUser.email || '').slice(0, 200),
              tempUnit: 'C',
              aqiStandard: 'CPCB_IN',
              theme: 'dark',
              timezone: 'Asia/Kolkata',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const savedSnap = await getDocs(query(collection(db, 'users', fbUser.uid, 'savedLocations'), limit(30)));
          if (!savedSnap.empty) {
            setSavedLocationIds(savedSnap.docs.map((d) => String(d.data().locationId)));
          }

          const rulesSnap = await getDocs(query(collection(db, 'users', fbUser.uid, 'alertRules'), limit(40)));
          if (!rulesSnap.empty) {
            setAlertRules(
              rulesSnap.docs.map((d) => {
                const x = d.data();
                return {
                  id: d.id,
                  ownerId: String(x.ownerId),
                  locationId: String(x.locationId),
                  locationName: String(x.locationName),
                  metric: x.metric,
                  operator: x.operator,
                  threshold: Number(x.threshold),
                  channel: x.channel,
                  enabled: Boolean(x.enabled),
                  createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
                };
              })
            );
          }

          const reportsSnap = await getDocs(
            query(collection(db, 'users', fbUser.uid, 'reports'), orderBy('createdAt', 'desc'), limit(25))
          );
          if (!reportsSnap.empty) {
            setReports(
              reportsSnap.docs.map((d) => {
                const x = d.data();
                return {
                  id: d.id,
                  ownerId: String(x.ownerId),
                  title: String(x.title),
                  reportType: x.reportType,
                  locationName: String(x.locationName),
                  format: x.format,
                  summary: String(x.summary),
                  createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
                  metricsSnapshot: { tempC: 0, cpcbAqi: 0, pm25: 0, humidityPct: 0, topRisk: 'Low' },
                };
              })
            );
          }
        } catch (err) {
          console.warn('[AtmosIQ] Firestore sync notice:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Fetch environmental snapshot whenever selected location changes
  const fetchSnapshot = useCallback(async () => {
    setLoadingSnapshot(true);
    setSnapshotError(null);
    try {
      const url = customCoords
        ? `/api/v1/environment/snapshot?lat=${customCoords.lat}&lon=${customCoords.lon}&name=${encodeURIComponent(customCoords.name || '')}`
        : `/api/v1/environment/snapshot?locationId=${encodeURIComponent(selectedLocationId)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Unable to load environmental data');
      const data: EnvironmentalSnapshot = await res.json();
      setSnapshot(data);
    } catch (e: any) {
      setSnapshotError(e.message || 'Network error while fetching environmental telemetry.');
    } finally {
      setLoadingSnapshot(false);
    }
  }, [selectedLocationId, customCoords]);

  useEffect(() => {
    fetchSnapshot();
  }, [fetchSnapshot]);

  // Fetch multi-city geospatial grid once for MapLibre
  useEffect(() => {
    fetch('/api/v1/geo/grid')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.points)) setGridPoints(data.points);
      })
      .catch(() => {});
  }, []);

  // Live location search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetch(`/api/v1/locations/search?q=${encodeURIComponent(searchQuery)}`)
        .then((r) => r.json())
        .then((d) => setSearchResults(d.results || []))
        .catch(() => setSearchResults(ATMOSIQ_LOCATIONS));
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Evaluate alert rules against live snapshot
  const activeNotifications: ActiveNotification[] = useMemo(() => {
    if (!snapshot) return [];
    const list: ActiveNotification[] = [];
    for (const rule of alertRules) {
      if (!rule.enabled) continue;
      let currentVal = 0;
      let label = '';
      if (rule.metric === 'cpcb_aqi') {
        currentVal = snapshot.cpcbAqi.value;
        label = 'CPCB AQI';
      } else if (rule.metric === 'pm25') {
        currentVal = snapshot.pollutants.pm25;
        label = 'PM2.5';
      } else if (rule.metric === 'temperature_c') {
        currentVal = snapshot.weather.temperatureC;
        label = 'Temperature';
      } else if (rule.metric === 'rainfall_mm') {
        currentVal = snapshot.weather.rainfallMm;
        label = 'Rainfall';
      } else {
        currentVal = snapshot.risks[0]?.score ?? 0;
        label = 'Risk Score';
      }

      const triggered = rule.operator === 'gt' ? currentVal > rule.threshold : currentVal < rule.threshold;
      if (triggered) {
        list.push({
          id: `notif-${rule.id}`,
          title: `${label} ${rule.operator === 'gt' ? 'exceeded' : 'below'} ${rule.threshold}`,
          severity: currentVal > rule.threshold * 1.25 ? 'Critical' : 'Warning',
          locationName: snapshot.location.name,
          metricLabel: label,
          observedValue: String(currentVal),
          timestamp: snapshot.provenance.weather.observedAt,
          source: 'User Alert Rule',
          read: false,
        });
      }
    }

    // Include any High/Severe environmental risk advisories
    for (const risk of snapshot.risks) {
      if (risk.severity === 'Severe' || risk.severity === 'High') {
        list.push({
          id: `risk-notif-${risk.id}`,
          title: `${risk.title} (${risk.severity})`,
          severity: risk.severity === 'Severe' ? 'Critical' : 'Warning',
          locationName: snapshot.location.name,
          metricLabel: risk.classification,
          observedValue: `${risk.score}/100`,
          timestamp: snapshot.provenance.weather.observedAt,
          source: risk.source,
          read: false,
        });
      }
    }
    return list;
  }, [snapshot, alertRules]);

  const persistPreference = async (patch: Partial<{ theme: ThemeMode; tempUnit: TempUnit; aqiStandard: AqiStandard }>) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSelectLocation = (loc: AtmosLocation) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (ATMOSIQ_LOCATIONS.some((l) => l.id === loc.id)) {
      setCustomCoords(null);
      setSelectedLocationId(loc.id);
    } else {
      setCustomCoords({ lat: loc.lat, lon: loc.lon, name: loc.name });
      setSelectedLocationId(loc.id);
    }
  };

  const handleSelectLocationId = (id: string) => {
    setCustomCoords(null);
    setSelectedLocationId(id);
  };

  const handleSelectCoordinates = (lat: number, lon: number) => {
    setCustomCoords({ lat, lon, name: `Pin ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E` });
    setSelectedLocationId(`pin-${lat.toFixed(2)}-${lon.toFixed(2)}`);
  };

  const handleToggleSaveLocation = async () => {
    if (!snapshot) return;
    const id = snapshot.location.id;
    const exists = savedLocationIds.includes(id);
    if (exists) {
      setSavedLocationIds((prev) => prev.filter((x) => x !== id));
      if (user) {
        const path = `users/${user.uid}/savedLocations/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'savedLocations', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
    } else {
      setSavedLocationIds((prev) => [id, ...prev]);
      if (user) {
        const path = `users/${user.uid}/savedLocations/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'savedLocations', id), {
            ownerId: user.uid,
            locationId: id,
            name: snapshot.location.name.slice(0, 100),
            state: snapshot.location.state.slice(0, 100),
            country: snapshot.location.country.slice(0, 100),
            lat: snapshot.location.lat,
            lon: snapshot.location.lon,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    }
  };

  const handleCreateRule = async (input: Omit<AlertRule, 'id' | 'ownerId' | 'createdAt'>) => {
    const ruleId = `rule_${Date.now()}`;
    const newRule: AlertRule = {
      ...input,
      id: ruleId,
      ownerId: user?.uid || 'local',
      createdAt: new Date().toISOString(),
    };
    setAlertRules((prev) => [newRule, ...prev]);
    if (user) {
      const path = `users/${user.uid}/alertRules/${ruleId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'alertRules', ruleId), {
          ownerId: user.uid,
          locationId: input.locationId.slice(0, 120),
          locationName: input.locationName.slice(0, 100),
          metric: input.metric,
          operator: input.operator,
          threshold: input.threshold,
          channel: input.channel,
          enabled: input.enabled,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handleToggleRule = async (id: string, enabled: boolean) => {
    setAlertRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled } : r)));
    if (user && !id.startsWith('default-')) {
      const path = `users/${user.uid}/alertRules/${id}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'alertRules', id), {
          enabled,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleDeleteRule = async (id: string) => {
    setAlertRules((prev) => prev.filter((r) => r.id !== id));
    if (user && !id.startsWith('default-')) {
      const path = `users/${user.uid}/alertRules/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'alertRules', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const handleGenerateReport = async (
    reportType: GeneratedReportRecord['reportType'],
    format: 'CSV' | 'PDF'
  ) => {
    if (!snapshot) return;
    const repId = `rep_${Date.now()}`;
    const title = `${reportType} — ${snapshot.location.name}`;
    const summary = `Temp ${snapshot.weather.temperatureC}°C, CPCB AQI ${snapshot.cpcbAqi.value} (${snapshot.cpcbAqi.category}), PM2.5 ${snapshot.pollutants.pm25} µg/m³.`;
    const rec: GeneratedReportRecord = {
      id: repId,
      ownerId: user?.uid || 'local',
      title,
      reportType,
      locationName: snapshot.location.name,
      format,
      summary,
      createdAt: new Date().toISOString(),
      metricsSnapshot: {
        tempC: snapshot.weather.temperatureC,
        cpcbAqi: snapshot.cpcbAqi.value,
        pm25: snapshot.pollutants.pm25,
        humidityPct: snapshot.weather.humidityPct,
        topRisk: snapshot.risks[0]?.severity || 'Low',
      },
    };
    setReports((prev) => [rec, ...prev]);

    if (user) {
      const path = `users/${user.uid}/reports/${repId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'reports', repId), {
          ownerId: user.uid,
          title: title.slice(0, 140),
          reportType,
          locationName: snapshot.location.name.slice(0, 100),
          format,
          summary: summary.slice(0, 500),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      setMode('app');
    } catch (err) {
      console.warn('[AtmosIQ] Sign-in canceled or unavailable:', err);
    }
  };

  if (mode === 'landing') {
    return (
      <LandingView
        snapshot={snapshot}
        onEnterApp={() => setMode('app')}
        onSignIn={handleSignIn}
        userEmail={user?.email}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-[#080F1D] text-[#0B1426] dark:text-[#F3F6FC] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0D1728] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            className="inline-flex items-center gap-2.5 font-bold text-base tracking-tight text-slate-900 dark:text-[#F3F6FC]"
          >
            <AtmosLogo className="w-7 h-7" />
            <span>AtmosIQ</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="text-[11px] text-slate-500 dark:text-[#9BAAC0] hover:text-[#3478F6] transition-colors"
          >
            Overview Site
          </button>
        </div>

        <nav aria-label="Workspace modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#3478F6]/12 text-[#3478F6] dark:text-[#5798FF] font-semibold'
                    : 'text-slate-600 dark:text-[#9BAAC0] hover:bg-slate-100 dark:hover:bg-[#111E32] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-[#9BAAC0]">
          <div className="font-medium text-slate-700 dark:text-[#F3F6FC]">Quick Switch</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ATMOSIQ_LOCATIONS.slice(0, 5).map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectLocationId(loc.id)}
                className={`px-2 py-1 rounded text-[11px] transition-colors ${
                  selectedLocationId === loc.id
                    ? 'bg-[#3478F6] text-white'
                    : 'bg-slate-100 dark:bg-[#111E32] text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
                }`}
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileNavOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-white dark:bg-[#0D1728] h-full flex flex-col border-r border-slate-200 dark:border-slate-800 z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="inline-flex items-center gap-2 font-bold text-sm">
                <AtmosLogo className="w-6 h-6" />
                <span>AtmosIQ</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium ${
                      active
                        ? 'bg-[#3478F6]/15 text-[#3478F6] dark:text-[#5798FF]'
                        : 'text-slate-600 dark:text-[#9BAAC0]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/92 dark:bg-[#0D1728]/92 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-[#9BAAC0] hover:bg-slate-100 dark:hover:bg-[#172840]"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Live Global & India Location Search */}
            <div ref={searchBoxRef} className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search city, neighbourhood, or lat, lon..."
                aria-label="Search location"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-slate-100 dark:bg-[#111E32] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-[#F3F6FC] placeholder:text-slate-400 focus:outline-none focus:border-[#3478F6]"
              />
              {searchOpen && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-700 shadow-xl max-h-72 overflow-y-auto z-50 divide-y divide-slate-100 dark:divide-slate-800/80">
                  {searchResults.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleSelectLocation(loc)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-[#172840] transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC] truncate">
                          {loc.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] truncate">
                          {loc.neighbourhood ? `${loc.neighbourhood} · ` : ''}
                          {loc.state}, {loc.country}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {loc.lat.toFixed(2)}, {loc.lon.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications (${activeNotifications.length} active)`}
                className="relative p-2 rounded-lg text-slate-600 dark:text-[#9BAAC0] hover:bg-slate-100 dark:hover:bg-[#172840] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {activeNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 text-[10px] font-mono font-bold text-rose-500">
                    {activeNotifications.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-700 shadow-xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#F3F6FC]">
                      Active Environmental Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setActiveSection('alerts');
                      }}
                      className="text-[11px] text-[#3478F6] dark:text-[#5798FF] hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                  {activeNotifications.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#9BAAC0]">No active threshold triggers.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                      {activeNotifications.slice(0, 5).map((n) => (
                        <div key={n.id} className="py-2 text-xs">
                          <div className="font-medium text-slate-900 dark:text-[#F3F6FC]">{n.title}</div>
                          <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0]">
                            {n.locationName} · {n.observedValue}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={() => {
                const next = theme === 'dark' ? 'light' : 'dark';
                setTheme(next);
                persistPreference({ theme: next });
              }}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg text-slate-600 dark:text-[#9BAAC0] hover:bg-slate-100 dark:hover:bg-[#172840] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Auth CTA */}
            {authReady && user ? (
              <button
                type="button"
                onClick={() => setActiveSection('settings')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#172840] text-slate-800 dark:text-[#F3F6FC] hover:border-[#3478F6] border border-transparent transition-colors max-w-[140px] truncate"
              >
                {user.displayName || user.email}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors whitespace-nowrap"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
          {snapshotError && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-4 flex items-center justify-between gap-4 text-xs text-rose-700 dark:text-rose-300"
            >
              <span>{snapshotError}</span>
              <button
                type="button"
                onClick={fetchSnapshot}
                className="px-3 py-1.5 rounded-md bg-rose-600 text-white font-medium"
              >
                Retry
              </button>
            </div>
          )}

          {loadingSnapshot || !snapshot ? (
            <div className="space-y-6">
              <PanelSkeleton height="h-28" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <PanelSkeleton height="h-28" />
                <PanelSkeleton height="h-28" />
                <PanelSkeleton height="h-28" />
                <PanelSkeleton height="h-28" />
              </div>
              <PanelSkeleton height="h-80" />
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <DashboardOverview
                  snapshot={snapshot}
                  gridPoints={gridPoints}
                  tempUnit={tempUnit}
                  aqiStandard={aqiStandard}
                  theme={theme}
                  isSaved={savedLocationIds.includes(snapshot.location.id)}
                  notifications={activeNotifications}
                  onToggleSaveLocation={handleToggleSaveLocation}
                  onSelectLocationId={handleSelectLocationId}
                  onSelectCoordinates={handleSelectCoordinates}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === 'explore' && (
                <ExploreGeoView
                  snapshot={snapshot}
                  gridPoints={gridPoints}
                  savedLocationIds={savedLocationIds}
                  theme={theme}
                  onSelectLocationId={handleSelectLocationId}
                  onSelectCoordinates={handleSelectCoordinates}
                />
              )}

              {activeSection === 'weather' && (
                <WeatherIntelligenceView snapshot={snapshot} tempUnit={tempUnit} theme={theme} />
              )}

              {activeSection === 'air-quality' && (
                <AirQualityIntelligenceView
                  snapshot={snapshot}
                  aqiStandard={aqiStandard}
                  onChangeAqiStandard={(s) => {
                    setAqiStandard(s);
                    persistPreference({ aqiStandard: s });
                  }}
                  theme={theme}
                />
              )}

              {activeSection === 'predictions' && (
                <PredictionCenterView snapshot={snapshot} tempUnit={tempUnit} theme={theme} />
              )}

              {activeSection === 'risks' && <RiskIntelligenceView snapshot={snapshot} />}

              {activeSection === 'satellite' && <SatelliteIntelligenceView snapshot={snapshot} />}

              {activeSection === 'climate' && <ClimateIntelligenceView snapshot={snapshot} theme={theme} />}

              {activeSection === 'routes' && (
                <RouteIntelligenceView snapshot={snapshot} gridPoints={gridPoints} theme={theme} />
              )}

              {activeSection === 'assistant' && <AiAssistantView snapshot={snapshot} theme={theme} />}

              {activeSection === 'alerts' && (
                <AlertsCenterView
                  snapshot={snapshot}
                  rules={alertRules}
                  notifications={activeNotifications}
                  isSignedIn={Boolean(user)}
                  onCreateRule={handleCreateRule}
                  onToggleRule={handleToggleRule}
                  onDeleteRule={handleDeleteRule}
                />
              )}

              {activeSection === 'reports' && (
                <ReportsCenterView
                  snapshot={snapshot}
                  reports={reports}
                  onGenerateReport={handleGenerateReport}
                />
              )}

              {activeSection === 'enterprise' && (
                <EnterpriseAdminView snapshot={snapshot} userEmail={user?.email ?? null} />
              )}

              {activeSection === 'settings' && (
                <SettingsView
                  theme={theme}
                  tempUnit={tempUnit}
                  aqiStandard={aqiStandard}
                  savedLocationIds={savedLocationIds}
                  user={user ? { displayName: user.displayName, email: user.email } : null}
                  onChangeTheme={(t) => {
                    setTheme(t);
                    persistPreference({ theme: t });
                  }}
                  onChangeTempUnit={(u) => {
                    setTempUnit(u);
                    persistPreference({ tempUnit: u });
                  }}
                  onChangeAqiStandard={(s) => {
                    setAqiStandard(s);
                    persistPreference({ aqiStandard: s });
                  }}
                  onSelectLocationId={(id) => {
                    handleSelectLocationId(id);
                    setActiveSection('overview');
                  }}
                  onRemoveSavedLocation={(id) => {
                    setSavedLocationIds((prev) => prev.filter((x) => x !== id));
                    if (user) {
                      deleteDoc(doc(db, 'users', user.uid, 'savedLocations', id)).catch((err) =>
                        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/savedLocations/${id}`)
                      );
                    }
                  }}
                  onSignIn={handleSignIn}
                  onSignOut={() => signOutUser()}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AtmosIQShell />
    </ErrorBoundary>
  );
}
