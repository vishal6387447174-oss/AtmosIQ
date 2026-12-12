export type ThemeMode = 'dark' | 'light';
export type TempUnit = 'C' | 'F';
export type AqiStandard = 'CPCB_IN' | 'US_EPA';

export type NavSection =
  | 'overview'
  | 'explore'
  | 'weather'
  | 'air-quality'
  | 'predictions'
  | 'risks'
  | 'satellite'
  | 'climate'
  | 'routes'
  | 'assistant'
  | 'alerts'
  | 'reports'
  | 'enterprise'
  | 'settings';

export type PublicPage = 'landing' | 'features' | 'pricing' | 'docs';

export interface AtmosLocation {
  id: string;
  name: string;
  neighbourhood?: string;
  state: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  elevationM: number;
  timezone: string;
  populationBand?: string;
  regionTier: 'india' | 'asia' | 'global';
  monitoringStations?: MonitoringStationMeta[];
}

export interface MonitoringStationMeta {
  id: string;
  name: string;
  agency: string;
  lat: number;
  lon: number;
  stationType: 'CAAQMS Reference' | 'Urban Background' | 'Industrial Corridor' | 'Traffic Roadside';
  deltaPm25: number;
  deltaTemp: number;
}

export interface DataProvenance {
  provider: string;
  dataType: 'Station Reading' | 'Numerical Model Grid' | 'ML Corrected Forecast' | 'Satellite Observation' | 'Interpolated Estimate';
  spatialResolution: string;
  observedAt: string;
  fetchedAt: string;
  freshnessMinutes: number;
  licenseNote: string;
  isFallback?: boolean;
}

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  minTempC: number;
  maxTempC: number;
  humidityPct: number;
  pressureHpa: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windGustsKmh: number;
  rainfallMm: number;
  precipitationProbPct: number;
  cloudCoverPct: number;
  uvIndex: number;
  visibilityKm: number;
  dewPointC: number;
  weatherCode: number;
  conditionLabel: string;
  isDay: boolean;
  sunrise: string;
  sunset: string;
  solarRadiationWm2: number;
}

export interface HourlyWeatherPoint {
  timestamp: string;
  hourLabel: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPct: number;
  pressureHpa: number;
  precipitationProbPct: number;
  rainfallMm: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  uvIndex: number;
  cloudCoverPct: number;
  weatherCode: number;
}

export interface DailyWeatherPoint {
  date: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
  precipitationSumMm: number;
  precipitationProbMaxPct: number;
  windSpeedMaxKmh: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
  weatherCode: number;
  conditionLabel: string;
}

export interface PollutantReadings {
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  co: number; // mg/m³
  no2: number; // µg/m³
  so2: number; // µg/m³
  o3: number; // µg/m³
  nh3: number | null; // µg/m³
}

export interface AqiCategoryInfo {
  standard: AqiStandard;
  value: number;
  category: string;
  dominantPollutant: string;
  colorHex: string;
  textClass: string;
  healthAdvisory: string;
  subIndices: Record<string, number>;
}

export interface AirQualityHourlyPoint {
  timestamp: string;
  hourLabel: string;
  cpcbAqi: number;
  usEpaAqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  co: number;
}

export interface StationObservation {
  id: string;
  name: string;
  agency: string;
  stationType: string;
  lat: number;
  lon: number;
  cpcbAqi: number;
  usEpaAqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  temperatureC: number;
  dataType: 'Station Estimate' | 'Model Grid';
  observedAt: string;
}

export type PredictionHorizon = 1 | 3 | 6 | 12 | 24 | 48 | 72;

export interface ForecastPredictionPoint {
  horizonHours: number;
  validTimestamp: string;
  issuedTimestamp: string;
  label: string;
  predicted: number;
  baseline: number;
  lowerBound: number;
  upperBound: number;
  confidencePct: number;
}

export interface ModelEvaluationSummary {
  target: 'temperature' | 'aqi' | 'pm25' | 'humidity' | 'rainfall';
  modelName: string;
  modelVersion: string;
  baselineName: string;
  mae: number;
  rmse: number;
  baselineMae: number;
  intervalCoveragePct: number;
  unit: string;
  validationMethod: string;
  lastBacktestAt: string;
  driftStatus: 'Nominal' | 'Watch';
}

export interface RiskItem {
  id: string;
  type: 'heatwave' | 'cold_wave' | 'heavy_rainfall' | 'waterlogging' | 'poor_air' | 'fog' | 'severe_wind' | 'anomaly';
  title: string;
  score: number; // 0-100
  severity: 'Low' | 'Moderate' | 'High' | 'Severe';
  classification: 'Official Advisory Threshold' | 'Model-Generated Estimate';
  forecastPeriod: string;
  supportingVariables: string[];
  explanation: string;
  source: string;
  uncertaintyNote: string;
  recommendedAction: string;
}

export interface SatelliteDatasetSummary {
  locationName: string;
  acquisitionDate: string;
  previousAcquisitionDate: string;
  sensor: string;
  spatialResolution: string;
  cloudCoverPct: number;
  processingStatus: 'Level-2A Surface Reflectance Ready' | 'Thermal Composite Verified';
  lstCurrentC: number;
  lstDelta5YrC: number;
  ndviCurrent: number;
  ndviDelta5Yr: number;
  waterSurfaceIndex: number;
  urbanBuiltUpPct: number;
  urbanExpansion5YrPct: number;
  sourceAttribution: string;
  regionalBreakdown: Array<{
    zone: string;
    lstC: number;
    ndvi: number;
    imperviousPct: number;
  }>;
}

export interface ClimateMonthlyPoint {
  month: string;
  avgTempC: number;
  normalTempC: number;
  anomalyC: number;
  rainfallMm: number;
  normalRainfallMm: number;
  avgCpcbAqi: number;
  heatwaveDays: number;
  uhiDeltaC: number;
}

export interface RouteAlternative {
  id: string;
  label: string;
  corridorSummary: string;
  distanceKm: number;
  durationMin: number;
  estimatedAvgAqi: number;
  estimatedPeakPm25: number;
  estimatedTempC: number;
  exposureIndex: number;
  weatherCondition: string;
  dataCoveragePct: number;
  uncertaintyNote: string;
  cautionNotice: string;
  waypoints: Array<[number, number]>;
}

export type MapLayerId =
  | 'temperature'
  | 'aqi'
  | 'pm25'
  | 'pm10'
  | 'humidity'
  | 'pressure'
  | 'wind'
  | 'rainfall'
  | 'uv'
  | 'risk'
  | 'satellite'
  | 'ndvi';

export interface GeoGridPoint {
  id: string;
  name: string;
  state: string;
  country: string;
  lat: number;
  lon: number;
  temperatureC: number;
  aqi: number;
  pm25: number;
  pm10: number;
  humidityPct: number;
  pressureHpa: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  rainfallMm: number;
  uvIndex: number;
  riskScore: number;
  lstC: number;
  ndvi: number;
  dataType: 'Station Reading' | 'Model Grid Estimate' | 'Satellite Observation';
}

export interface EnvironmentalSnapshot {
  location: AtmosLocation;
  weather: CurrentWeather;
  hourlyWeather: HourlyWeatherPoint[];
  dailyWeather: DailyWeatherPoint[];
  pollutants: PollutantReadings;
  cpcbAqi: AqiCategoryInfo;
  usEpaAqi: AqiCategoryInfo;
  hourlyAirQuality: AirQualityHourlyPoint[];
  stations: StationObservation[];
  predictions: {
    temperature: ForecastPredictionPoint[];
    aqi: ForecastPredictionPoint[];
    humidity: ForecastPredictionPoint[];
    rainfall: ForecastPredictionPoint[];
  };
  modelEvaluations: ModelEvaluationSummary[];
  risks: RiskItem[];
  satellite: SatelliteDatasetSummary;
  climate: {
    annualMeanTempC: number;
    tempAnomalyVsBaselineC: number;
    annualRainfallMm: number;
    heatwaveDaysPerYear: number;
    urbanHeatIslandMaxC: number;
    monthly: ClimateMonthlyPoint[];
    note: string;
  };
  provenance: {
    weather: DataProvenance;
    airQuality: DataProvenance;
    predictions: DataProvenance;
    satellite: DataProvenance;
  };
  aiSummaryBullets: Array<{
    title: string;
    detail: string;
    source: string;
  }>;
}

export interface AlertRule {
  id: string;
  ownerId: string;
  locationId: string;
  locationName: string;
  metric: 'cpcb_aqi' | 'pm25' | 'temperature_c' | 'rainfall_mm' | 'risk_score';
  operator: 'gt' | 'lt';
  threshold: number;
  channel: 'in_app' | 'email_digest';
  enabled: boolean;
  createdAt: string;
  lastTriggeredAt?: string;
}

export interface ActiveNotification {
  id: string;
  title: string;
  severity: 'Info' | 'Warning' | 'Critical';
  locationName: string;
  metricLabel: string;
  observedValue: string;
  timestamp: string;
  source: string;
  read: boolean;
}

export interface GeneratedReportRecord {
  id: string;
  ownerId: string;
  title: string;
  reportType:
    | 'Daily Environmental'
    | 'Weekly Summary'
    | 'Monthly Pollution'
    | 'Location Comparison'
    | 'Climate Analytics'
    | 'Environmental Risk';
  locationName: string;
  createdAt: string;
  format: 'CSV' | 'PDF';
  summary: string;
  metricsSnapshot: {
    tempC: number;
    cpcbAqi: number;
    pm25: number;
    humidityPct: number;
    topRisk: string;
  };
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: string[];
  uncertaintyNote?: string;
  chartData?: Array<{ label: string; value: number; secondary?: number }>;
  chartTitle?: string;
  chartUnit?: string;
  error?: boolean;
}

export interface ProviderHealthRecord {
  id: string;
  name: string;
  category: 'Weather' | 'Air Quality' | 'Geocoding' | 'Satellite' | 'AI Grounding';
  status: 'Operational' | 'Degraded' | 'Configured Fallback';
  latencyMs: number;
  freshnessMinutes: number;
  requestsLastHour: number;
  attribution: string;
}
