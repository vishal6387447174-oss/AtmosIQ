import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeEnvironmentalRoutes,
  buildCalibratedForecasts,
  calculateCpcbAqi,
  calculateUsEpaAqi,
  compassDirection,
  computeAccuracyMetrics,
  evaluateEnvironmentalRisks,
  formatTemperature,
  generateCsvContent,
} from './science';
import type { AirQualityHourlyPoint, CurrentWeather, HourlyWeatherPoint, PollutantReadings } from '../types/atmosiq';

test('India CPCB NAQI accurately calculates Good, Moderate, Poor, and Severe bands', () => {
  const good: PollutantReadings = { pm25: 15, pm10: 30, co: 0.4, no2: 12, so2: 6, o3: 24, nh3: 10 };
  const resGood = calculateCpcbAqi(good);
  assert.equal(resGood.standard, 'CPCB_IN');
  assert.equal(resGood.category, 'Good');
  assert.ok(resGood.value <= 50);

  const poor: PollutantReadings = { pm25: 105, pm10: 190, co: 1.4, no2: 45, so2: 12, o3: 40, nh3: 28 };
  const resPoor = calculateCpcbAqi(poor);
  assert.equal(resPoor.category, 'Poor');
  assert.equal(resPoor.dominantPollutant, 'PM2.5');
  assert.ok(resPoor.value >= 201 && resPoor.value <= 300);

  const severe: PollutantReadings = { pm25: 320, pm10: 480, co: 2.8, no2: 92, so2: 24, o3: 60, nh3: 45 };
  const resSevere = calculateCpcbAqi(severe);
  assert.equal(resSevere.category, 'Severe');
  assert.ok(resSevere.value >= 401);
});

test('US EPA AQI (2024) applies tighter PM2.5 thresholds distinctly from CPCB', () => {
  const sample: PollutantReadings = { pm25: 25, pm10: 42, co: 0.4, no2: 15, so2: 5, o3: 32, nh3: null };
  const cpcb = calculateCpcbAqi(sample);
  const epa = calculateUsEpaAqi(sample);
  assert.equal(cpcb.category, 'Good'); // CPCB Good <= 30 µg/m³
  assert.equal(epa.category, 'Moderate'); // US EPA 2024 Moderate 9.1–35.4 µg/m³
  assert.ok(epa.value > cpcb.value);
});

test('Risk engine separates Official Advisory Thresholds from Model-Generated Estimates', () => {
  const hotPollutedWeather: CurrentWeather = {
    temperatureC: 42.5,
    feelsLikeC: 45.2,
    minTempC: 29.0,
    maxTempC: 43.1,
    humidityPct: 38,
    pressureHpa: 1004,
    windSpeedKmh: 11,
    windDirectionDeg: 290,
    windGustsKmh: 18,
    rainfallMm: 0,
    precipitationProbPct: 5,
    cloudCoverPct: 10,
    uvIndex: 9.2,
    visibilityKm: 4.5,
    dewPointC: 25.0,
    weatherCode: 0,
    conditionLabel: 'Clear sky',
    isDay: true,
    sunrise: '05:30',
    sunset: '19:15',
    solarRadiationWm2: 780,
  };
  const hourly: HourlyWeatherPoint[] = [
    {
      timestamp: '2026-05-15T12:00:00Z',
      hourLabel: '12:00',
      temperatureC: 43.1,
      feelsLikeC: 45.8,
      humidityPct: 35,
      pressureHpa: 1004,
      precipitationProbPct: 5,
      rainfallMm: 0,
      windSpeedKmh: 12,
      windDirectionDeg: 290,
      uvIndex: 9.2,
      cloudCoverPct: 10,
      weatherCode: 0,
    },
  ];
  const poll: PollutantReadings = { pm25: 130, pm10: 260, co: 1.5, no2: 55, so2: 14, o3: 62, nh3: 30 };
  const aqi = calculateCpcbAqi(poll);
  const risks = evaluateEnvironmentalRisks(hotPollutedWeather, hourly, aqi, poll);

  const heat = risks.find((r) => r.type === 'heatwave');
  const air = risks.find((r) => r.type === 'poor_air');
  const fog = risks.find((r) => r.type === 'fog');

  assert.equal(heat?.classification, 'Official Advisory Threshold');
  assert.equal(air?.classification, 'Official Advisory Threshold');
  assert.equal(fog?.classification, 'Model-Generated Estimate');
});

test('Calibrated ML forecasts widen prediction intervals across longer horizons', () => {
  const hourlyW: HourlyWeatherPoint[] = Array.from({ length: 72 }, (_, i) => ({
    timestamp: new Date(Date.UTC(2026, 11, 11, i)).toISOString(),
    hourLabel: `${String(i % 24).padStart(2, '0')}:00`,
    temperatureC: 22 + Math.sin(i / 4) * 4,
    feelsLikeC: 22.5 + Math.sin(i / 4) * 4,
    humidityPct: 55,
    pressureHpa: 1013,
    precipitationProbPct: 10,
    rainfallMm: 0,
    windSpeedKmh: 8,
    windDirectionDeg: 270,
    uvIndex: 4,
    cloudCoverPct: 20,
    weatherCode: 1,
  }));
  const hourlyA: AirQualityHourlyPoint[] = Array.from({ length: 72 }, (_, i) => ({
    timestamp: new Date(Date.UTC(2026, 11, 11, i)).toISOString(),
    hourLabel: `${String(i % 24).padStart(2, '0')}:00`,
    cpcbAqi: 180 + (i % 12),
    usEpaAqi: 165,
    pm25: 85,
    pm10: 140,
    no2: 35,
    o3: 40,
    so2: 10,
    co: 1.1,
  }));

  const out = buildCalibratedForecasts(hourlyW, hourlyA, '2026-12-11T00:00:00Z');
  const firstTemp = out.temperature[0];
  const lastTemp = out.temperature[out.temperature.length - 1];
  assert.ok(lastTemp.upperBound - lastTemp.lowerBound > firstTemp.upperBound - firstTemp.lowerBound);
  assert.ok(firstTemp.confidencePct > lastTemp.confidencePct);
  assert.ok(out.evaluations.length === 4);
});

test('Accuracy metrics, route analysis, temperature conversion, compass, and CSV escaping work accurately', () => {
  const evalMetrics = computeAccuracyMetrics([10, 20, 30], [11, 19, 32], [9, 18, 28], [12, 22, 33]);
  assert.equal(evalMetrics.mae, 1.33);
  assert.equal(evalMetrics.coveragePct, 100);

  assert.equal(formatTemperature(0, 'F'), '32.0°F');
  assert.equal(formatTemperature(25, 'C'), '25.0°C');
  assert.equal(compassDirection(90), 'E');
  assert.equal(compassDirection(270), 'W');

  const routes = analyzeEnvironmentalRoutes({
    originName: 'Ghaziabad',
    originLat: 28.6692,
    originLon: 77.4538,
    destName: 'Noida',
    destLat: 28.5355,
    destLon: 77.391,
    mode: 'driving',
    baseAqi: 240,
    basePm25: 108,
    baseTempC: 23,
    conditionLabel: 'Haze',
  });
  assert.equal(routes.length, 3);
  assert.ok(routes[1].estimatedAvgAqi < routes[0].estimatedAvgAqi);
  assert.ok(routes[0].cautionNotice.includes('cannot guarantee'));

  const csv = generateCsvContent(['City', 'Note'], [['New Delhi, IN', 'PM2.5 "High"']]);
  assert.equal(csv, 'City,Note\n"New Delhi, IN","PM2.5 ""High"""');
});
