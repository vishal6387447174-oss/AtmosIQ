import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { GeoGridPoint, MapLayerId, RouteAlternative, StationObservation, ThemeMode } from '../types/atmosiq';
import { compassDirection } from '../lib/science';

// Explicitly register the bundled MapLibre v6 Web Worker URL so Vite dev pre-bundling
// and production builds resolve the worker cleanly without 404s.
maplibregl.setWorkerUrl(maplibreWorkerUrl);

export const MAP_LAYER_CONFIG: Record<
  MapLayerId,
  {
    label: string;
    unit: string;
    field: keyof GeoGridPoint;
    stops: Array<{ value: number; color: string; label: string }>;
    dataKind: string;
  }
> = {
  aqi: {
    label: 'Air Quality (CPCB)',
    unit: 'AQI',
    field: 'aqi',
    dataKind: 'Station + CAMS Grid',
    stops: [
      { value: 40, color: '#20B981', label: '0–50 Good' },
      { value: 95, color: '#21C9A2', label: '51–100 Satisfactory' },
      { value: 165, color: '#F4B942', label: '101–200 Moderate' },
      { value: 260, color: '#F97316', label: '201–300 Poor' },
      { value: 380, color: '#F06475', label: '301+ Very Poor/Severe' },
    ],
  },
  temperature: {
    label: 'Temperature',
    unit: '°C',
    field: 'temperatureC',
    dataKind: 'Numerical Model Grid',
    stops: [
      { value: 5, color: '#38BDF8', label: '< 10°C' },
      { value: 18, color: '#21C9A2', label: '18°C' },
      { value: 28, color: '#F4B942', label: '28°C' },
      { value: 36, color: '#F97316', label: '36°C' },
      { value: 44, color: '#F06475', label: '44°C+' },
    ],
  },
  pm25: {
    label: 'PM2.5 Fine Particulate',
    unit: 'µg/m³',
    field: 'pm25',
    dataKind: 'CAMS + Station Estimate',
    stops: [
      { value: 15, color: '#20B981', label: '15' },
      { value: 45, color: '#21C9A2', label: '45' },
      { value: 90, color: '#F4B942', label: '90' },
      { value: 150, color: '#F97316', label: '150' },
      { value: 250, color: '#F06475', label: '250+' },
    ],
  },
  pm10: {
    label: 'PM10 Coarse Particulate',
    unit: 'µg/m³',
    field: 'pm10',
    dataKind: 'CAMS + Station Estimate',
    stops: [
      { value: 40, color: '#20B981', label: '40' },
      { value: 90, color: '#21C9A2', label: '90' },
      { value: 180, color: '#F4B942', label: '180' },
      { value: 300, color: '#F97316', label: '300' },
      { value: 420, color: '#F06475', label: '420+' },
    ],
  },
  humidity: {
    label: 'Relative Humidity',
    unit: '%',
    field: 'humidityPct',
    dataKind: 'Numerical Model Grid',
    stops: [
      { value: 20, color: '#F4B942', label: '20%' },
      { value: 45, color: '#21C9A2', label: '45%' },
      { value: 70, color: '#3478F6', label: '70%' },
      { value: 92, color: '#8065F5', label: '90%+' },
    ],
  },
  pressure: {
    label: 'Atmospheric Pressure',
    unit: 'hPa',
    field: 'pressureHpa',
    dataKind: 'Surface Barometric Grid',
    stops: [
      { value: 998, color: '#8065F5', label: '998' },
      { value: 1008, color: '#3478F6', label: '1008' },
      { value: 1016, color: '#21C9A2', label: '1016' },
      { value: 1026, color: '#F4B942', label: '1026' },
    ],
  },
  wind: {
    label: 'Wind Speed & Direction',
    unit: 'km/h',
    field: 'windSpeedKmh',
    dataKind: '10m Surface Vector Grid',
    stops: [
      { value: 5, color: '#21C9A2', label: '5 km/h' },
      { value: 15, color: '#5798FF', label: '15 km/h' },
      { value: 30, color: '#8065F5', label: '30 km/h' },
      { value: 50, color: '#F06475', label: '50+ km/h' },
    ],
  },
  rainfall: {
    label: 'Rainfall Intensity',
    unit: 'mm',
    field: 'rainfallMm',
    dataKind: 'Precipitation Grid',
    stops: [
      { value: 0, color: '#64748B', label: '0 mm' },
      { value: 2, color: '#5798FF', label: '2 mm' },
      { value: 10, color: '#3478F6', label: '10 mm' },
      { value: 25, color: '#8065F5', label: '25+ mm' },
    ],
  },
  uv: {
    label: 'UV Radiation Index',
    unit: 'UVI',
    field: 'uvIndex',
    dataKind: 'Solar Radiative Grid',
    stops: [
      { value: 2, color: '#20B981', label: 'Low' },
      { value: 5, color: '#F4B942', label: 'Moderate' },
      { value: 8, color: '#F97316', label: 'Very High' },
      { value: 11, color: '#8065F5', label: 'Extreme' },
    ],
  },
  risk: {
    label: 'Composite Risk Score',
    unit: '/100',
    field: 'riskScore',
    dataKind: 'AtmosIQ Risk Engine',
    stops: [
      { value: 20, color: '#20B981', label: 'Low' },
      { value: 45, color: '#F4B942', label: 'Moderate' },
      { value: 70, color: '#F97316', label: 'High' },
      { value: 88, color: '#F06475', label: 'Severe' },
    ],
  },
  satellite: {
    label: 'Satellite Land Surface Temp',
    unit: '°C LST',
    field: 'lstC',
    dataKind: 'Satellite Thermal Observation',
    stops: [
      { value: 15, color: '#3478F6', label: '15°C' },
      { value: 28, color: '#21C9A2', label: '28°C' },
      { value: 38, color: '#F4B942', label: '38°C' },
      { value: 48, color: '#F06475', label: '48°C' },
    ],
  },
  ndvi: {
    label: 'Vegetation Index (NDVI)',
    unit: 'NDVI',
    field: 'ndvi',
    dataKind: 'Sentinel-2 Optical Composite',
    stops: [
      { value: 0.12, color: '#94A3B8', label: '0.12 Urban' },
      { value: 0.28, color: '#F4B942', label: '0.28 Sparse' },
      { value: 0.45, color: '#21C9A2', label: '0.45 Moderate' },
      { value: 0.68, color: '#20B981', label: '0.68 Dense' },
    ],
  },
};

function colorForValue(layer: MapLayerId, val: number): string {
  const stops = MAP_LAYER_CONFIG[layer].stops;
  for (let i = stops.length - 1; i >= 0; i--) {
    if (val >= stops[i].value) return stops[i].color;
  }
  return stops[0].color;
}

function normalizedHeatWeight(layer: MapLayerId, val: number): number {
  const stops = MAP_LAYER_CONFIG[layer].stops;
  const minVal = stops[0].value;
  const maxVal = stops[stops.length - 1].value;
  if (maxVal <= minVal) return 0.5;
  const norm = (val - minVal) / (maxVal - minVal);
  return Math.max(0.18, Math.min(1, Number(norm.toFixed(3))));
}

function buildPopupNode(p: Record<string, unknown>): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.style.minWidth = '175px';

  const title = document.createElement('div');
  title.style.fontWeight = '600';
  title.style.fontSize = '13px';
  title.style.marginBottom = '2px';
  title.textContent = String(p.name ?? 'Location');

  const subtitle = document.createElement('div');
  subtitle.style.fontSize = '11px';
  subtitle.style.color = '#9BAAC0';
  subtitle.style.marginBottom = '6px';
  subtitle.textContent = `${String(p.state ?? '')} · ${String(p.dataType ?? '')}`;

  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.justifyContent = 'space-between';
  row.style.gap = '10px';
  row.style.fontFamily = 'monospace';
  row.style.fontSize = '12px';

  const aqiSpan = document.createElement('span');
  aqiSpan.textContent = `AQI ${String(p.aqi ?? '--')}`;

  const tempSpan = document.createElement('span');
  tempSpan.textContent = `${String(p.temperatureC ?? '--')}°C`;

  const pmSpan = document.createElement('span');
  pmSpan.textContent = `PM2.5 ${String(p.pm25 ?? '--')}`;

  row.append(aqiSpan, tempSpan, pmSpan);
  wrapper.append(title, subtitle, row);
  return wrapper;
}

interface GeoMapProps {
  centerLat: number;
  centerLon: number;
  zoom?: number;
  layer: MapLayerId;
  gridPoints: GeoGridPoint[];
  stations?: StationObservation[];
  routes?: RouteAlternative[];
  theme: ThemeMode;
  heightClass?: string;
  onSelectLocationId?: (id: string) => void;
  onMapCoordinateClick?: (lat: number, lon: number) => void;
}

export function GeoMap({
  centerLat,
  centerLon,
  zoom = 5.2,
  layer,
  gridPoints,
  stations = [],
  routes = [],
  theme,
  heightClass = 'h-[430px]',
  onSelectLocationId,
  onMapCoordinateClick,
}: GeoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);

  const layerCfg = MAP_LAYER_CONFIG[layer];

  const geojsonData = useMemo(() => {
    const features = gridPoints.map((pt) => {
      const val = Number(pt[layerCfg.field] ?? 0);
      return {
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [pt.lon, pt.lat],
        },
        properties: {
          id: pt.id,
          name: pt.name,
          state: pt.state,
          country: pt.country,
          metricValue: val,
          heatWeight: normalizedHeatWeight(layer, val),
          color: colorForValue(layer, val),
          aqi: pt.aqi,
          temperatureC: pt.temperatureC,
          pm25: pt.pm25,
          windSpeedKmh: pt.windSpeedKmh,
          windDir: compassDirection(pt.windDirectionDeg),
          dataType: String(pt.dataType),
          isStation: false,
        },
      };
    });

    for (const st of stations) {
      const stVal =
        layer === 'temperature'
          ? st.temperatureC
          : layer === 'pm25'
            ? st.pm25
            : layer === 'pm10'
              ? st.pm10
              : st.cpcbAqi;
      features.push({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [st.lon, st.lat],
        },
        properties: {
          id: st.id,
          name: st.name,
          state: st.agency,
          country: st.stationType,
          metricValue: stVal,
          heatWeight: normalizedHeatWeight(layer, stVal),
          color: colorForValue(layer, stVal),
          aqi: st.cpcbAqi,
          temperatureC: st.temperatureC,
          pm25: st.pm25,
          windSpeedKmh: 0,
          windDir: '',
          dataType: st.dataType,
          isStation: true,
        },
      });
    }

    return {
      type: 'FeatureCollection' as const,
      features,
    };
  }, [gridPoints, stations, layer, layerCfg.field]);

  const routeGeoJson = useMemo(() => {
    const colors = ['#F06475', '#21C9A2', '#5798FF'];
    return {
      type: 'FeatureCollection' as const,
      features: routes.map((r, idx) => ({
        type: 'Feature' as const,
        geometry: {
          type: 'LineString' as const,
          coordinates: r.waypoints,
        },
        properties: {
          id: r.id,
          label: r.label,
          color: colors[idx % colors.length],
        },
      })),
    };
  }, [routes]);

  const latestGeoJsonRef = useRef(geojsonData);
  const latestRouteRef = useRef(routeGeoJson);
  const latestUnitRef = useRef(layerCfg.unit);
  const onSelectLocationRef = useRef(onSelectLocationId);
  const onMapCoordClickRef = useRef(onMapCoordinateClick);

  latestGeoJsonRef.current = geojsonData;
  latestRouteRef.current = routeGeoJson;
  latestUnitRef.current = layerCfg.unit;
  onSelectLocationRef.current = onSelectLocationId;
  onMapCoordClickRef.current = onMapCoordinateClick;

  useEffect(() => {
    if (!containerRef.current) return;

    const baseTileUrl =
      theme === 'dark'
        ? 'https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';

    const refTileUrl =
      theme === 'dark'
        ? 'https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        : 'https://services.arcgisonline.com/arcgis/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: {
          version: 8,
          sources: {
            'esri-base': {
              type: 'raster',
              tiles: [baseTileUrl],
              tileSize: 256,
              maxzoom: 16,
              attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors',
            },
            'esri-ref': {
              type: 'raster',
              tiles: [refTileUrl],
              tileSize: 256,
              maxzoom: 16,
            },
          },
          layers: [
            {
              id: 'esri-base-layer',
              type: 'raster',
              source: 'esri-base',
              minzoom: 0,
              maxzoom: 19,
            },
            {
              id: 'esri-ref-layer',
              type: 'raster',
              source: 'esri-ref',
              minzoom: 0,
              maxzoom: 19,
              paint: {
                'raster-opacity': theme === 'dark' ? 0.85 : 0.9,
              },
            },
          ],
        },
        center: [centerLon, centerLat],
        zoom,
        attributionControl: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    map.on('load', () => {
      map.addSource('atmos-points', {
        type: 'geojson',
        data: latestGeoJsonRef.current as any,
      });

      map.addLayer(
        {
          id: 'atmos-heat',
          type: 'heatmap',
          source: 'atmos-points',
          paint: {
            'heatmap-weight': ['coalesce', ['get', 'heatWeight'], 0.5],
            'heatmap-intensity': 0.9,
            'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 3, 46, 10, 74],
            'heatmap-opacity': theme === 'dark' ? 0.48 : 0.38,
            'heatmap-color': [
              'interpolate',
              ['linear'],
              ['heatmap-density'],
              0,
              'rgba(52,120,246,0)',
              0.25,
              'rgba(33,201,162,0.52)',
              0.55,
              'rgba(244,185,66,0.68)',
              0.85,
              'rgba(240,100,117,0.82)',
            ],
          },
        },
        'esri-ref-layer'
      );

      map.addLayer({
        id: 'atmos-markers-halo',
        type: 'circle',
        source: 'atmos-points',
        paint: {
          'circle-radius': ['case', ['get', 'isStation'], 11, 16],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.28,
        },
      });

      map.addLayer({
        id: 'atmos-markers',
        type: 'circle',
        source: 'atmos-points',
        paint: {
          'circle-radius': ['case', ['get', 'isStation'], 6, 8.5],
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-color': theme === 'dark' ? '#080F1D' : '#FFFFFF',
        },
      });

      map.addSource('atmos-routes', {
        type: 'geojson',
        data: latestRouteRef.current as any,
      });

      map.addLayer({
        id: 'atmos-route-lines',
        type: 'line',
        source: 'atmos-routes',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 4,
          'line-opacity': 0.9,
        },
      });

      map.on('mouseenter', 'atmos-markers', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const feat = e.features?.[0];
        if (!feat || feat.geometry.type !== 'Point') return;
        const p = feat.properties as Record<string, unknown>;
        setHoveredInfo(`${String(p.name)}: ${String(p.metricValue)} ${latestUnitRef.current} (${String(p.dataType)})`);

        if (popupRef.current) popupRef.current.remove();
        popupRef.current = new maplibregl.Popup({ closeButton: false, offset: 12 })
          .setLngLat(feat.geometry.coordinates as [number, number])
          .setDOMContent(buildPopupNode(p))
          .addTo(map);
      });

      map.on('mouseleave', 'atmos-markers', () => {
        map.getCanvas().style.cursor = '';
        setHoveredInfo(null);
        if (popupRef.current) {
          popupRef.current.remove();
          popupRef.current = null;
        }
      });

      map.on('click', 'atmos-markers', (e) => {
        const feat = e.features?.[0];
        const id = feat?.properties?.id;
        const isStation = feat?.properties?.isStation;
        if (id && !isStation && onSelectLocationRef.current) {
          onSelectLocationRef.current(String(id));
        }
      });

      map.on('click', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['atmos-markers'] });
        if (features.length === 0 && onMapCoordClickRef.current) {
          onMapCoordClickRef.current(Number(e.lngLat.lat.toFixed(4)), Number(e.lngLat.lng.toFixed(4)));
        }
      });

      setMapReady(true);
    });

    map.on('error', () => {
      // Non-fatal tile network errors in restricted sandboxes should not crash map UI
    });

    mapRef.current = map;

    return () => {
      setMapReady(false);
      if (popupRef.current) popupRef.current.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('atmos-points') as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(geojsonData as any);
  }, [geojsonData, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('atmos-routes') as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(routeGeoJson as any);
  }, [routeGeoJson, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({ center: [centerLon, centerLat], zoom, duration: 700, essential: true });
  }, [centerLat, centerLon, zoom]);

  return (
    <div
      data-testid="atmos-geo-map"
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800/80 bg-[#0D1728]`}
    >
      {webglError ? (
        <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#080F1D] via-[#0D1728] to-[#111E32] text-[#F3F6FC]">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm">{layerCfg.label} Spatial Grid</h4>
              <p className="text-xs text-[#9BAAC0] mt-0.5">{layerCfg.dataKind} · Fallback coordinate projection</p>
            </div>
            <span className="text-xs font-mono text-[#9BAAC0]">
              {centerLat.toFixed(3)}°N, {centerLon.toFixed(3)}°E
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 my-4 overflow-y-auto">
            {gridPoints.slice(0, 8).map((pt) => {
              const val = Number(pt[layerCfg.field] ?? 0);
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => onSelectLocationId?.(pt.id)}
                  className="text-left p-3 rounded-lg bg-[#111E32] border border-slate-700/60 hover:border-[#3478F6] transition-colors"
                >
                  <div className="text-xs font-medium truncate">{pt.name}</div>
                  <div className="font-mono tabular-nums text-base font-semibold mt-1" style={{ color: colorForValue(layer, val) }}>
                    {val} {layerCfg.unit}
                  </div>
                  <div className="text-[11px] text-[#9BAAC0] truncate">{pt.dataType}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full" />
      )}

      {/* Map Telemetry Legend Overlay */}
      <div className="pointer-events-none absolute left-3 bottom-3 right-14 flex flex-wrap items-end justify-between gap-2">
        <div className="pointer-events-auto rounded-lg bg-white/92 dark:bg-[#0D1728]/92 backdrop-blur-sm border border-slate-200 dark:border-slate-700/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-slate-800 dark:text-[#F3F6FC] font-medium">
            <span>{layerCfg.label}</span>
            <span className="text-slate-400 dark:text-[#9BAAC0]">·</span>
            <span className="text-slate-500 dark:text-[#9BAAC0] font-normal">{layerCfg.dataKind}</span>
          </div>
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {layerCfg.stops.map((s) => (
              <div key={s.label} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-[#9BAAC0] font-mono tabular-nums">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {hoveredInfo && (
          <div className="rounded-lg bg-[#0D1728]/92 text-[#F3F6FC] border border-slate-700/70 px-3 py-1.5 text-xs font-mono tabular-nums">
            {hoveredInfo}
          </div>
        )}
      </div>
    </div>
  );
}
