import { CampusZone, ZoneMetric } from '../types';

export type AnomalySeverity = 'NORMAL' | 'ELEVATED' | 'CRITICAL';

export interface AnomalyReport {
  zone: CampusZone;
  metricType: 'energy' | 'water' | 'night-energy' | 'water-flow';
  metricName: string;
  unit: string;
  currentValue: number;
  historical7Days: number[];
  mean: number;
  stdDev: number;
  deltaPercent: number; // percentage deviation from mean
  zScore: number;
  normalRangeMin: number;
  normalRangeMax: number;
  severity: AnomalySeverity;
  isAnomaly: boolean;
  diagnosedCause: string;
  remedyRecommendation: string;
}

// 7-day recent historical daily consumption baselines (Days T-7 to T-1)
export const HISTORICAL_ENERGY_7DAYS: Partial<Record<CampusZone, number[]>> = {
  'Academic Block A': [1110, 1130, 1125, 1140, 1115, 1135, 1120], // mean ~ 1125, today 1420 (+26.2%)
  'Academic Block B': [1160, 1190, 1175, 1200, 1185, 1170, 1180], // mean ~ 1180, today 1180 (0.0%)
  'Hostel A': [970, 990, 985, 975, 980, 995, 985],               // mean ~ 983, today 980 (-0.3%)
  'Hostel B': [1020, 1040, 1030, 1050, 1035, 1045, 1040],        // mean ~ 1037, today 1050 (+1.2%)
  'Canteen': [620, 650, 630, 645, 635, 660, 640],               // mean ~ 640, today 640 (0.0%)
  'Library': [510, 530, 525, 515, 520, 535, 525],               // mean ~ 523, today 520 (-0.6%)
  'Parking Zone': [205, 215, 210, 212, 208, 215, 210],           // mean ~ 211, today 210 (-0.5%)
  'Main Gate': [135, 142, 138, 145, 140, 139, 141],              // mean ~ 140, today 140 (0.0%)
};

export const HISTORICAL_WATER_7DAYS: Partial<Record<CampusZone, number[]>> = {
  'Academic Block A': [23.5, 24.0, 24.2, 23.8, 24.5, 24.1, 23.9], // mean ~ 24.0, today 24.5 (+2.1%)
  'Academic Block B': [19.0, 19.5, 19.2, 19.8, 19.1, 19.4, 19.3], // mean ~ 19.3, today 19.2 (-0.7%)
  'Hostel A': [43.5, 44.2, 43.8, 44.5, 44.0, 44.6, 44.1],        // mean ~ 44.1, today 44.8 (+1.6%)
  'Hostel B': [41.0, 41.8, 41.2, 42.0, 41.5, 41.9, 41.1],        // mean ~ 41.5, today 62.4 (+50.4%) CRITICAL
  'Canteen': [26.0, 27.2, 26.5, 26.8, 27.0, 26.2, 26.8],         // mean ~ 26.6, today 32.0 (+20.3%) ELEVATED
  'Library': [11.8, 12.1, 11.9, 12.0, 11.7, 12.2, 12.0],         // mean ~ 12.0, today 11.5 (-4.2%)
  'Parking Zone': [4.0, 4.2, 4.1, 4.3, 4.1, 4.2, 4.1],           // mean ~ 4.1, today 4.2 (+2.4%)
  'Main Gate': [3.6, 3.8, 3.7, 3.9, 3.7, 3.8, 3.7],              // mean ~ 3.7, today 3.8 (+2.7%)
};

// Nighttime energy consumption baseline (kWh overnight between 00:00 - 06:00)
export const HISTORICAL_NIGHT_ENERGY: Partial<Record<CampusZone, number[]>> = {
  'Academic Block A': [110, 115, 108, 112, 114, 110, 112], // normal ~ 111, today 285 (+156%)
  'Academic Block B': [105, 112, 108, 110, 109, 112, 110],
  'Hostel A': [385, 395, 390, 388, 392, 389, 391],
  'Hostel B': [420, 435, 428, 432, 425, 430, 428],
  'Canteen': [62, 68, 64, 66, 65, 67, 65],
  'Library': [44, 46, 45, 47, 45, 46, 45],
  'Parking Zone': [82, 86, 84, 85, 83, 86, 84],
  'Main Gate': [38, 41, 39, 40, 42, 40, 40],
};

// Math statistical helper functions
export function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, val) => acc + val, 0);
  return sum / values.length;
}

export function calculateStdDev(values: number[], mean?: number): number {
  if (values.length <= 1) return 0;
  const m = mean !== undefined ? mean : calculateMean(values);
  const variance =
    values.reduce((acc, val) => acc + Math.pow(val - m, 2), 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Anomaly Evaluator for Zone Energy Data
 * Compares current energy consumption against 7-day historical rolling average
 */
export function detectEnergyAnomalies(
  zoneMetrics: Record<CampusZone, ZoneMetric>,
  thresholdPercent: number = 20
): AnomalyReport[] {
  const reports: AnomalyReport[] = [];

  for (const zone of Object.keys(zoneMetrics) as CampusZone[]) {
    const metric = zoneMetrics[zone];
    const history = HISTORICAL_ENERGY_7DAYS[zone] || [metric.energyTodayKWh];
    const mean = calculateMean(history);
    const stdDev = calculateStdDev(history, mean);
    const deltaPercent = ((metric.energyTodayKWh - mean) / mean) * 100;
    const zScore = stdDev > 0 ? (metric.energyTodayKWh - mean) / stdDev : 0;

    let severity: AnomalySeverity = 'NORMAL';
    if (deltaPercent >= 30 || zScore >= 2.5) {
      severity = 'CRITICAL';
    } else if (deltaPercent >= thresholdPercent || zScore >= 1.5) {
      severity = 'ELEVATED';
    }

    let cause = 'Operating within expected historical baseline variation (±1.5σ).';
    let remedy = 'Maintain regular predictive BMS scheduling.';

    if (zone === 'Academic Block A') {
      cause =
        'Computer Science Labs 102 & 104 VRF chillers stayed at 21°C overnight alongside 65 high-compute workstations in active sleep-defeat mode.';
      remedy =
        'Initiate BMS remote cycle for circuit #07 to trigger low-power night setback; enforce auto-shutdown script on CS desktop pool.';
    } else if (severity !== 'NORMAL') {
      cause = `Consumption is ${deltaPercent.toFixed(1)}% above 7-day mean (${mean.toFixed(0)} kWh).`;
      remedy = 'Audit zone sub-meter feeders and inspect lighting / HVAC schedule compliance.';
    }

    reports.push({
      zone,
      metricType: 'energy',
      metricName: 'Daily Energy Consumption',
      unit: 'kWh',
      currentValue: metric.energyTodayKWh,
      historical7Days: history,
      mean: Math.round(mean),
      stdDev: Number(stdDev.toFixed(1)),
      deltaPercent: Number(deltaPercent.toFixed(1)),
      zScore: Number(zScore.toFixed(2)),
      normalRangeMin: Math.round(Math.max(0, mean - 1.5 * stdDev)),
      normalRangeMax: Math.round(mean + 1.5 * stdDev),
      severity,
      isAnomaly: severity !== 'NORMAL',
      diagnosedCause: cause,
      remedyRecommendation: remedy,
    });
  }

  return reports;
}

/**
 * Anomaly Evaluator for Zone Water Data
 * Compares current water consumption against 7-day historical rolling average
 */
export function detectWaterAnomalies(
  zoneMetrics: Record<CampusZone, ZoneMetric>,
  thresholdPercent: number = 18
): AnomalyReport[] {
  const reports: AnomalyReport[] = [];

  for (const zone of Object.keys(zoneMetrics) as CampusZone[]) {
    const metric = zoneMetrics[zone];
    const history = HISTORICAL_WATER_7DAYS[zone] || [metric.waterTodayKL];
    const mean = calculateMean(history);
    const stdDev = calculateStdDev(history, mean);
    const deltaPercent = ((metric.waterTodayKL - mean) / mean) * 100;
    const zScore = stdDev > 0 ? (metric.waterTodayKL - mean) / stdDev : 0;

    let severity: AnomalySeverity = 'NORMAL';
    if (deltaPercent >= 35 || zScore >= 3.0) {
      severity = 'CRITICAL';
    } else if (deltaPercent >= thresholdPercent || zScore >= 1.5) {
      severity = 'ELEVATED';
    }

    let cause = 'Consumption matches normal baseline flow curve.';
    let remedy = 'Regular meter calibration and pressure monitoring.';

    if (zone === 'Hostel B') {
      cause =
        'Ultrasonic flow meters recorded continuous uncharacteristic 42 LPM flow between 02:00 AM - 05:00 AM, confirming an unmetered flush valve leakage or ruptured feeder line in the west wing.';
      remedy =
        'Throttle sectional Gate Valve B-2 (50% reduction) and dispatch on-duty plumbing team to inspect cistern float valves on 2nd floor restrooms.';
    } else if (zone === 'Canteen' && severity !== 'NORMAL') {
      cause =
        'Post-event heavy kitchen dishwashing and steam kettle rinsing after lunch service drove a +20.3% water surge above normal prep baseline.';
      remedy =
        'Review kitchen prep wash cycle schedule; divert rinse greywater to campus STP reclamation tank.';
    }

    reports.push({
      zone,
      metricType: 'water',
      metricName: 'Daily Water Consumption',
      unit: 'kL',
      currentValue: metric.waterTodayKL,
      historical7Days: history,
      mean: Number(mean.toFixed(1)),
      stdDev: Number(stdDev.toFixed(2)),
      deltaPercent: Number(deltaPercent.toFixed(1)),
      zScore: Number(zScore.toFixed(2)),
      normalRangeMin: Number(Math.max(0, mean - 1.5 * stdDev).toFixed(1)),
      normalRangeMax: Number((mean + 1.5 * stdDev).toFixed(1)),
      severity,
      isAnomaly: severity !== 'NORMAL',
      diagnosedCause: cause,
      remedyRecommendation: remedy,
    });
  }

  return reports;
}

/**
 * Overnight Acoustic Flow Anomaly Diagnostic
 */
export function getOvernightWaterFlowAnomaly() {
  const normalNocturnalFlowLPM = 4.2;
  const currentNocturnalFlowLPM = 42.0;
  const deltaLPM = currentNocturnalFlowLPM - normalNocturnalFlowLPM;
  const deltaFactor = currentNocturnalFlowLPM / normalNocturnalFlowLPM;

  return {
    location: 'Hostel B - West Wing Sub-feeder',
    normalBaselineLPM: normalNocturnalFlowLPM,
    currentFlowLPM: currentNocturnalFlowLPM,
    excessFlowLPM: deltaLPM,
    multiplierFactor: Number(deltaFactor.toFixed(1)),
    estimatedHourlyLossLiters: Math.round(deltaLPM * 60),
    hourlyLossINR: Math.round((deltaLPM * 60 * 0.5)), // ₹0.50 / liter water treatment and pumping
    status: 'CRITICAL_LEAK' as const,
    startTime: '02:15 AM IST',
    durationHours: 3.5,
  };
}
