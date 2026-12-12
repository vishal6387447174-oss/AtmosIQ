import React, { useMemo, useState } from 'react';
import { Crosshair, Layers, Search } from 'lucide-react';
import type { AtmosLocation, EnvironmentalSnapshot, GeoGridPoint, MapLayerId, ThemeMode } from '../types/atmosiq';
import { GeoMap, MAP_LAYER_CONFIG } from './GeoMap';
import { ATMOSIQ_LOCATIONS } from '../lib/locations';

interface ExploreGeoViewProps {
  snapshot: EnvironmentalSnapshot;
  gridPoints: GeoGridPoint[];
  savedLocationIds: string[];
  theme: ThemeMode;
  onSelectLocationId: (id: string) => void;
  onSelectCoordinates: (lat: number, lon: number) => void;
}

const ALL_LAYERS: MapLayerId[] = [
  'aqi',
  'temperature',
  'pm25',
  'pm10',
  'humidity',
  'pressure',
  'wind',
  'rainfall',
  'uv',
  'risk',
  'satellite',
  'ndvi',
];

export function ExploreGeoView({
  snapshot,
  gridPoints,
  savedLocationIds,
  theme,
  onSelectLocationId,
  onSelectCoordinates,
}: ExploreGeoViewProps) {
  const [layer, setLayer] = useState<MapLayerId>('aqi');
  const [regionFilter, setRegionFilter] = useState<'all' | 'india' | 'asia' | 'global'>('all');
  const [coordInput, setCoordInput] = useState('');
  const [coordError, setCoordError] = useState<string | null>(null);

  const filteredLocations: AtmosLocation[] = useMemo(() => {
    if (regionFilter === 'all') return ATMOSIQ_LOCATIONS;
    return ATMOSIQ_LOCATIONS.filter((l) => l.regionTier === regionFilter);
  }, [regionFilter]);

  const handleCoordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCoordError(null);
    const match = coordInput.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (!match) {
      setCoordError('Enter coordinates as latitude, longitude (for example: 28.6139, 77.2090).');
      return;
    }
    const lat = Number(match[1]);
    const lon = Number(match[2]);
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setCoordError('Latitude must be between -90 and 90, longitude between -180 and 180.');
      return;
    }
    onSelectCoordinates(lat, lon);
    setCoordInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F3F6FC]">
            Atmos Geo Intelligence
          </h1>
          <p className="text-sm text-slate-500 dark:text-[#9BAAC0] mt-1">
            Interactive 12-layer MapLibre geospatial explorer distinguishing station estimates, NWP model grids, and satellite observations.
          </p>
        </div>

        <form onSubmit={handleCoordSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Crosshair className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={coordInput}
              onChange={(e) => setCoordInput(e.target.value)}
              placeholder="Lat, Lon (e.g. 28.61, 77.21)"
              aria-label="Search coordinates"
              className="w-56 pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-[#F3F6FC] placeholder:text-slate-400 focus:outline-none focus:border-[#3478F6]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#5798FF] text-white transition-colors whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Query Point</span>
          </button>
        </form>
      </div>

      {coordError && (
        <div role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {coordError}
        </div>
      )}

      {/* 12 Layer Controls */}
      <div className="rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#9BAAC0] mb-3">
          <Layers className="w-4 h-4 text-[#5798FF]" />
          <span>Active Geospatial Layer ({MAP_LAYER_CONFIG[layer].dataKind})</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_LAYERS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayer(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                layer === id
                  ? 'bg-[#3478F6] text-white'
                  : 'bg-slate-100 dark:bg-[#172840] text-slate-600 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
              }`}
            >
              {MAP_LAYER_CONFIG[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-9">
          <GeoMap
            centerLat={snapshot.location.lat}
            centerLon={snapshot.location.lon}
            zoom={snapshot.location.regionTier === 'india' ? 5.6 : 4.2}
            layer={layer}
            gridPoints={gridPoints}
            stations={snapshot.stations}
            theme={theme}
            heightClass="h-[540px]"
            onSelectLocationId={onSelectLocationId}
            onMapCoordinateClick={onSelectCoordinates}
          />
        </div>

        {/* Regional Explorer List */}
        <aside className="lg:col-span-3 rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800/80 p-4 flex flex-col max-h-[540px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F6FC]">Region Nodes</h2>
            <div className="flex items-center gap-1 text-[11px]">
              {(['all', 'india', 'asia', 'global'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`px-2 py-1 rounded text-[11px] font-medium ${
                    regionFilter === r
                      ? 'bg-[#3478F6] text-white'
                      : 'text-slate-500 dark:text-[#9BAAC0] hover:text-slate-900 dark:hover:text-[#F3F6FC]'
                  }`}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 pr-1">
            {filteredLocations.map((loc) => {
              const pt = gridPoints.find((g) => g.id === loc.id);
              const val = pt ? Number(pt[MAP_LAYER_CONFIG[layer].field]) : null;
              const isSelected = snapshot.location.id === loc.id;
              const isSaved = savedLocationIds.includes(loc.id);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocationId(loc.id)}
                  className={`w-full text-left py-2.5 px-2 rounded-lg transition-colors flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#3478F6]/12 text-[#3478F6] dark:text-[#5798FF]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#172840]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate text-slate-900 dark:text-[#F3F6FC]">
                      {loc.name} {isSaved ? '★' : ''}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#9BAAC0] truncate">
                      {loc.state} · {loc.countryCode}
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-[#F3F6FC] shrink-0">
                    {val !== null ? `${val} ${MAP_LAYER_CONFIG[layer].unit}` : '—'}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
