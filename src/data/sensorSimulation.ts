import {
  CampusZone,
  AlertSeverity,
  DomainCategory,
  OperationalAlert,
  ZoneMetric,
  HourlyDataPoint,
  WasteBin,
  WaterTank,
  EquipmentAsset,
  SafetyIncident,
  ExplainableAiAction,
  CrossDomainInsight,
  DailyHistoricalRecord,
  CampusId,
  CampusDataProfile,
} from '../types';

export type { ExplainableAiAction } from '../types';

export const FACILITY_BUILDINGS: CampusZone[] = [
  'Entire Facility',
  'Administration Block',
  'Academic Block A',
  'Academic Block B',
  'Laboratory Block',
  'Library',
  'Hostel A',
  'Hostel B',
  'Canteen',
  'Parking Area',
  'Main Gate',
  'Utility Area',
  'Sports Complex',
];

export interface HourlySensorPoint {
  hour: string; // "00:00", "01:00", ... "23:00"
  time: string; // "12:00 AM", "1:00 AM", ... "11:00 PM"
  hourNum: number; // 0 to 23
  load: number; // in kW
  solar: number; // in kW
  netLoad: number; // in kW (load - solar)
  waterKL: number; // in kL
  waterFlowLPM: number; // flow rate in LPM
  pm25: number; // in µg/m³
  co2: number; // in ppm (e.g. 410 - 980 ppm)
  wasteFillAvg: number; // in %
  trafficCount: number;
  parkingOccupancyPercent: number;
  temperatureC: number;
  isAnomalyHour?: boolean;
}

export interface BuildingDetailStatus {
  id: string;
  name: CampusZone;
  shortName: string;
  category: 'Academic' | 'Residential' | 'Services' | 'Infrastructure';
  status: 'HEALTHY' | 'ATTENTION' | 'CRITICAL';
  riskTitle: string;
  color: string;
  dot: string;
  mapX: number; // percentage on schematic map (0 - 100)
  mapY: number; // percentage on schematic map (0 - 100)
  energyCurrentKW: number;
  energyTodayKWh: number;
  waterCurrentLPM: number;
  waterTodayKL: number;
  wasteFillPercent: number;
  pm25: number;
  co2: number;
  equipmentHealthAvg: number;
  activeAlertsCount: number;
  notes: string;
}

export interface DaySensorSummary {
  sustainabilityScore: number;
  scoreDelta: string;
  grade: string;
  facilityHealthScore: number;
  facilityHealthStatus: 'HEALTHY' | 'ATTENTION REQUIRED' | 'CRITICAL' | 'WARNING - ACTION REQUIRED';
  costTodayINR: number;
  emissionsTodayTons: number;
  energyTodayKWh: number;
  energyPeakKW: number;
  energyPeakTime: string;
  energyNighttimeKWh: number;
  energyLiveAddedKWh: number;
  solarGeneratedKWh: number;
  solarPeakKW: number;
  solarOffsetPercent: number;
  waterTodayKL: number;
  waterTodayL: number;
  waterLiveAddedL: number;
  waterBaselineKL: number;
  greywaterKL: number;
  greywaterOffsetPercent: number;
  waterLeakActive: boolean;
  waterLeakFlowLPM: number;
  waterExcessPercent: number;
  wasteAvgFill: number;
  wasteBinsAtRisk: number;
  wasteDivertedKg: number;
  wasteOverflowProjected: boolean;
  wasteOverflowEtaHours: number;
  airAvgPM25: number;
  airPeakPM25: number;
  airSafeThresholdPM25: number;
  airThresholdCrossed: boolean;
  airAvgCO2: number;
  airPeakCO2: number;
  airAQICategory: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor';
  activeRisksCount: number;
  campusName: string;
}

export interface CampusHealthMetrics {
  energyEfficiency: number;
  waterConservation: number;
  solarGeneration: number;
  wasteDiversion: number;
  equipmentReliability: number;
  safetyIndex: number;
  overall: number;
}

export interface MonitorTileConfig {
  id: 'energy' | 'water' | 'waste' | 'air' | 'traffic' | 'parking' | 'equipment' | 'safety' | 'emissions' | 'climate';
  title: string;
  category: string;
  metricValue: string;
  unit: string;
  status: 'Normal' | 'Watch' | 'Urgent';
  statusColor: string;
  statusBadge: string;
  borderColor: string;
  accentBg: string;
  iconName: 'Zap' | 'Droplets' | 'Trash2' | 'Wind' | 'Car' | 'CircleParking' | 'Cpu' | 'ShieldAlert' | 'Factory' | 'CloudSun';
  iconColor: string;
  highlightText: string;
  secondaryStat: string;
  subStats: { label: string; value: string }[];
}

export interface EnergyDomainData {
  currentKW: number;
  todayKWh: number;
  costEstimateINR: number;
  baselineChangePercent: number;
  peakKW: number;
  peakTime: string;
  solarKWh: number;
  solarOffsetPercent: number;
  nightBaseKW: number;
}

export interface WaterDomainData {
  currentFlowLPM: number;
  todayKL: number;
  todayL: number;
  baselineChangePercent: number;
  anomaliesCount: number;
  sumpLevelPercent: number;
  waterPressurePSI: number;
  leakRiskStatus: 'Normal' | 'Active Leak in Hostel B' | 'Active Leak in Hostel B (+35% Surge)' | 'Normal • Operating Efficiently';
  greywaterKL: number;
  greywaterOffsetPercent: number;
}

export interface WasteDomainData {
  todayKg: number;
  avgFillPercent: number;
  binsAbove80Count: number;
  overflowRiskCount: number;
  overflowEtaHours: number;
  divertedKg: number;
  biogasM3: number;
}

export interface AirDomainData {
  aqi: number;
  pm25: number;
  pm10: number;
  co2: number;
  tempC: number;
  humidityPercent: number;
  statusCategory: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor';
  safeThresholdPM25: number;
}

export interface TrafficDomainData {
  vehiclesToday: number;
  entriesToday: number;
  exitsToday: number;
  currentLevel: 'NORMAL' | 'MODERATE' | 'HEAVY' | 'CONGESTED';
  avgWaitTimeMinutes: number;
  peakPeriod: string;
}

export interface ParkingDomainData {
  totalSpaces: number;
  occupiedSpaces: number;
  availableSpaces: number;
  occupancyPercent: number;
  staffOccupancyPercent: number;
  studentOccupancyPercent: number;
  visitorOccupancyPercent: number;
}

export interface EquipmentDomainData {
  totalAssets: number;
  healthyCount: number;
  attentionCount: number;
  maintenanceDueCount: number;
  avgHealthScore: number;
}

export interface SafetyDomainData {
  activeIncidentsCount: number;
  incidentsTodayCount: number;
  highPriorityCount: number;
}

export interface EmissionsDomainData {
  todayTonsCO2: number;
  dailyChangePercent: number;
  monthlyTrend: string;
  solarAvoidedKgCO2: number;
}

export interface ClimateDomainData {
  temperatureC: number;
  humidityPercent: number;
  windKmH: number;
  rainProbPercent: number;
  condition: string;
  heatIndex: string;
  facilityImpactNotice: string;
}

export interface LiveActivityEvent {
  id: string;
  time: string;
  domain: DomainCategory;
  message: string;
  location: CampusZone;
  severity: AlertSeverity;
}

export interface DaySensorData {
  dateString: string;
  formattedDate: string;
  formattedLongDate: string;
  campusName: string;
  campusId: CampusId;
  campusProfile?: CampusDataProfile;
  isWeekend: boolean;
  isToday: boolean;
  dateStatusLabel: string;
  hourlyData: HourlySensorPoint[];
  summary: DaySensorSummary;
  campusHealth: CampusHealthMetrics;
  campusZones: any[];
  allBuildingsStatus: BuildingDetailStatus[];
  tilesData: MonitorTileConfig[];
  priorityActions: ExplainableAiAction[];
  priorityAlerts: OperationalAlert[];
  crossDomainInsights: CrossDomainInsight[];
  wasteBins: WasteBin[];
  waterTanks: WaterTank[];
  equipmentAssets: EquipmentAsset[];
  safetyIncidents: SafetyIncident[];
  liveEvents: LiveActivityEvent[];
  reportsWeekTrend: { day: string; date: string; score: number; target: number }[];
  energyDomain: EnergyDomainData;
  waterDomain: WaterDomainData;
  wasteDomain: WasteDomainData;
  airDomain: AirDomainData;
  trafficDomain: TrafficDomainData;
  parkingDomain: ParkingDomainData;
  equipmentDomain: EquipmentDomainData;
  safetyDomain: SafetyDomainData;
  emissionsDomain: EmissionsDomainData;
  climateDomain: ClimateDomainData;
}

export const TIMEZONE_KOLKATA = 'Asia/Kolkata';
export const FIRST_AVAILABLE_HISTORICAL_DATE = '2026-06-01';
export const FIRST_AVAILABLE_HISTORICAL_DATE_LABEL = 'June 1, 2026';

export function getKolkataDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE_KOLKATA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function getKolkataCurrentHour(date: Date = new Date()): number {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE_KOLKATA,
    hour: 'numeric',
    hour12: false,
  });
  const val = parseInt(formatter.format(date), 10);
  return isNaN(val) ? 12 : Math.min(23, Math.max(0, val));
}

export function getKolkataTimeString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE_KOLKATA,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

// Deterministic hash for any date string so each day in the 60+ days dataset is reproducible
function getDeterministicDateFactor(dateStr: string, campusSeed: number = 0): number {
  let hash = campusSeed * 31;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  const x = Math.sin(hash) * 10000;
  return x - Math.floor(x); // returns float 0 to 1
}

export const CAMPUS_OPTIONS: CampusDataProfile[] = [
  {
    id: 'east',
    name: 'East Campus',
    shortCode: 'EC-INNOV',
    status: 'Healthy',
    statusColor: 'text-emerald-400',
    statusBadgeBg: 'bg-emerald-950/70',
    statusBorderColor: 'border-emerald-500/40',
    description: 'High-Efficiency Technology & Innovation Park with maximum rooftop PV array',
    factor: 0.82,
    totalAreaSqFt: '980,000 sq ft',
    activeBuildings: 10,
    occupancyCount: 4100,
    baseLoadKW: 295,
    baseWaterFlowLPM: 32,
    solarCapacityKW: 340,
    wasteBinsCount: 28,
    sustainabilityRating: 94,
    facilityLead: 'Prof. S. Sengupta',
    contactEmail: 'facilities.east@campus.ac.in',
  },
  {
    id: 'west',
    name: 'West Campus',
    shortCode: 'WC-SPORTS',
    status: 'Healthy',
    statusColor: 'text-emerald-400',
    statusBadgeBg: 'bg-emerald-950/70',
    statusBorderColor: 'border-emerald-500/40',
    description: 'Sports Complex, Clean Renewable Substations & Student Dormitories',
    factor: 1.05,
    totalAreaSqFt: '1,250,000 sq ft',
    activeBuildings: 12,
    occupancyCount: 5600,
    baseLoadKW: 420,
    baseWaterFlowLPM: 46,
    solarCapacityKW: 240,
    wasteBinsCount: 36,
    sustainabilityRating: 92,
    facilityLead: 'Col. V. Nair',
    contactEmail: 'facilities.west@campus.ac.in',
  },
  {
    id: 'north',
    name: 'North Campus',
    shortCode: 'NC-MAIN',
    status: 'Healthy',
    statusColor: 'text-emerald-400',
    statusBadgeBg: 'bg-emerald-950/70',
    statusBorderColor: 'border-emerald-500/40',
    description: 'Main Academic & Computational Science Estate with 14 connected micro-zones',
    factor: 0.94,
    totalAreaSqFt: '1,420,000 sq ft',
    activeBuildings: 14,
    occupancyCount: 6840,
    baseLoadKW: 360,
    baseWaterFlowLPM: 38,
    solarCapacityKW: 290,
    wasteBinsCount: 42,
    sustainabilityRating: 96,
    facilityLead: 'Dr. A. K. Sharma',
    contactEmail: 'facilities.north@campus.ac.in',
  },
  {
    id: 'south',
    name: 'South Campus',
    shortCode: 'SC-HEALTH',
    status: 'Warning - Action Required',
    statusColor: 'text-rose-400',
    statusBadgeBg: 'bg-rose-950/80',
    statusBorderColor: 'border-rose-500/60',
    description: 'Medical Research & Residential District with active water consumption anomaly (+35% surge)',
    factor: 1.28,
    totalAreaSqFt: '1,680,000 sq ft',
    activeBuildings: 18,
    occupancyCount: 8200,
    baseLoadKW: 512,
    baseWaterFlowLPM: 78,
    solarCapacityKW: 160,
    wasteBinsCount: 56,
    sustainabilityRating: 68,
    facilityLead: 'Eng. R. Mehra',
    contactEmail: 'facilities.south@campus.ac.in',
  },
];

export function generateDaySensorData(
  dateString: string,
  liveJitterTick: number = 0,
  campusName: string = 'North Campus',
  liveTimeString?: string
): DaySensorData {
  // Asia/Kolkata date determination
  const todayKolkata = getKolkataDateString();
  const isToday = dateString === todayKolkata;
  const currentHour = getKolkataCurrentHour();
  const activeTimeStr = liveTimeString || getKolkataTimeString();

  // Past dates strictly disable live jitter so old records are 100% stable and reproducible
  const effectiveJitterTick = isToday ? liveJitterTick : 0;

  // Parse date safely
  const parts = dateString.split('-');
  const year = parseInt(parts[0], 10) || 2026;
  const month = (parseInt(parts[1], 10) || 9) - 1;
  const day = parseInt(parts[2], 10) || 10;
  const dateObj = new Date(year, month, day);

  const dayOfWeek = dateObj.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Campus factor lookup supporting either id ('north', 'south', 'east', 'west') or name ('North Campus', etc.)
  const normalizedSearch = (campusName || 'north').toLowerCase().trim();
  const campusObj =
    CAMPUS_OPTIONS.find(
      (c) =>
        c.id === normalizedSearch ||
        c.name.toLowerCase() === normalizedSearch ||
        normalizedSearch.includes(c.id) ||
        c.name.toLowerCase().includes(normalizedSearch)
    ) || CAMPUS_OPTIONS[0];

  const resolvedCampusName = campusObj.name;
  const campusScale = campusObj.factor;
  // Distinct prime seed per campus so every campus generates completely distinct datasets
  const campusSeed =
    campusObj.id === 'east'
      ? 107
      : campusObj.id === 'west'
      ? 223
      : campusObj.id === 'north'
      ? 337
      : 449;

  // Base deterministic factor for this specific day (guaranteed reproducible across 60+ days)
  const dateSeed = getDeterministicDateFactor(dateString, campusSeed);

  // Live jitter modifier: smooth tiny updates during live simulation (only for today)
  const jitterFactor =
    effectiveJitterTick > 0
      ? (Math.sin(effectiveJitterTick * 1.3) * 0.018 + Math.cos(effectiveJitterTick * 0.8) * 0.012)
      : 0;

  // Cumulative waste tick addition (gradually builds up during live simulation)
  const wasteTickIncrease = effectiveJitterTick > 0 ? (effectiveJitterTick * 0.25) % 15 : 0;

  // Cumulative energy demand increase: user requirement: add/sum exactly 1.3 after every 1.5 second
  const energyTickAccumulatedKWh = effectiveJitterTick > 0 ? +(effectiveJitterTick * 1.3).toFixed(1) : 0;

  // Cumulative water telemetry increase: user requirement: add/sum exactly 1.3 after every 1.5 second
  const waterTickAccumulatedL = effectiveJitterTick > 0 ? +(effectiveJitterTick * 1.3).toFixed(1) : 0;

  const formattedDate = dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedLongDate = dateObj.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Base variance from dateSeed and unique campus profile
  const variance = (0.92 + dateSeed * 0.16) * campusScale;

  // Campus-specific anomaly toggles and metrics:
  // ONLY South Campus has active water consumption anomaly (+35% increase)
  // East, West, and North Campuses are Healthy and working efficiently
  const isSouthCampus = campusObj.id === 'south';
  const isWestCampus = campusObj.id === 'west';
  const isEastCampus = campusObj.id === 'east';
  const isNorthCampus = campusObj.id === 'north';

  // Only South Campus has active water consumption anomaly (+35% surge under investigation)
  const waterLeakActive = isSouthCampus;
  const waterExcessPercent = isSouthCampus ? 35 : 0;
  const waterLeakFlowLPM = isSouthCampus ? Math.round(52 + (effectiveJitterTick % 3)) : 0;

  // East, West, and North campuses are healthy with zero night anomalies
  const nightEnergyAnomalyActive = false;
  const safeThresholdPM25 = 60; // configured safe-demo threshold

  // Complete 24-hour records (12:00 AM to 11:59 PM)
  const totalHoursToGenerate = 24;

  let prevHourDemandKW = 0;
  let prevHourWaterKL = 0;

  const hourlyData: HourlySensorPoint[] = Array.from({ length: totalHoursToGenerate }, (_, h) => {
    const hourPad = h.toString().padStart(2, '0');
    const hourStr = `${hourPad}:00`;
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? 'AM' : 'PM';
    const timeStr = `${hour12}:00 ${ampm}`;

    // Progressive Energy Demand (kW):
    // Strictly in increasing / progressive order across the complete 24-hour profile (never decreasing).
    // Starts at early night baseline (~140-160 kW) at 12:00 AM and progressively increases throughout the day
    // (with heightened facility/campus load during daytime and sustained evening hours) up to peak demand.
    let baseLoadKW = 150 + h * 18;
    if (h >= 8 && h <= 17) {
      baseLoadKW += (h - 7) * 9;
    } else if (h > 17) {
      baseLoadKW += 90 + (h - 17) * 4;
    }

    if (nightEnergyAnomalyActive) {
      baseLoadKW += 35;
    }

    if (isWeekend) {
      baseLoadKW *= 0.72; // Weekend operational factor
    }

    const baseHourLoad = Math.round(baseLoadKW * variance * (1 + jitterFactor * 0.5));
    // Add cumulative energy increment to demand graph (+1.4 kWh every 15 seconds)
    let hourLoad = +(baseHourLoad + energyTickAccumulatedKWh).toFixed(1);

    // Strictly enforce non-decreasing / progressive order: demand must never decrease
    if (h > 0) {
      hourLoad = Math.max(+(prevHourDemandKW + 1.5).toFixed(1), hourLoad);
    }
    prevHourDemandKW = hourLoad;

    // Solar PV Generation (Bell curve between 06:00 and 18:00)
    let solarPeak = 0;
    if (h >= 6 && h <= 18) {
      const solarAngle = Math.sin(((h - 6) / 12) * Math.PI);
      solarPeak = Math.max(0, 390 * solarAngle);
    }
    const hourSolar = Math.round(
      solarPeak * (0.88 + dateSeed * 0.22) * (1 + (effectiveJitterTick > 0 ? Math.sin(effectiveJitterTick * 2) * 0.015 : 0))
    );

    // Diurnal Water Pattern:
    // Higher demand in Hostel A, Hostel B, Canteen during morning (7-9 AM) and evening (6-9 PM)
    let baseWaterKL = 4.2;
    if (h >= 2 && h <= 5) {
      baseWaterKL = waterLeakActive ? 7.8 : 3.8; // Nighttime leak in Hostel B adds ~4 kL/hr
    } else if (h >= 6 && h <= 9) {
      baseWaterKL = 19.5; // Morning rush in hostels
    } else if (h >= 10 && h <= 11) {
      baseWaterKL = 15.0;
    } else if (h >= 12 && h <= 14) {
      baseWaterKL = 24.5; // Lunch peak in Canteen
    } else if (h >= 15 && h <= 17) {
      baseWaterKL = 16.2;
    } else if (h >= 18 && h <= 21) {
      baseWaterKL = 21.0; // Evening return to hostels
    } else {
      baseWaterKL = waterLeakActive ? 8.4 : 5.2;
    }

    if (isWeekend) {
      baseWaterKL *= 0.82;
    }
    let hourWater = +(baseWaterKL * variance * (1 + jitterFactor * 0.5)).toFixed(1);
    if (h > 0) {
      hourWater = Math.max(+(prevHourWaterKL + 0.1).toFixed(1), hourWater);
    }
    prevHourWaterKL = hourWater;
    const hourFlowLPM = Math.round((hourWater * 1000) / 60);

    // Air Quality: PM2.5 and CO2
    // Traffic peaks at Main Gate and Parking in morning (8-10 AM) and evening (5-7 PM)
    let basePM25 = 40;
    let baseCO2 = 480;
    if ((h >= 8 && h <= 10) || (h >= 17 && h <= 19)) {
      basePM25 = 110 + dateSeed * 50; // Traffic hours: 110 - 160
      baseCO2 = 780 + dateSeed * 180; // 780 - 960 ppm
    } else if (h >= 11 && h <= 16) {
      basePM25 = 62 + dateSeed * 18;
      baseCO2 = 620;
    } else {
      basePM25 = 38 + dateSeed * 12;
      baseCO2 = 450;
    }

    if (isWeekend) {
      basePM25 *= 0.65;
      baseCO2 = Math.max(420, baseCO2 * 0.85);
    }
    const hourPM25 = Math.round(basePM25 * (1 + (effectiveJitterTick > 0 ? Math.sin(effectiveJitterTick * 1.5) * 0.03 : 0)));
    const hourCO2 = Math.round(baseCO2 * (1 + (effectiveJitterTick > 0 ? Math.cos(effectiveJitterTick * 1.2) * 0.02 : 0)));

    // Waste Accumulation:
    // Canteen bins fill more quickly during lunch hours (12:00 PM - 3:00 PM)
    let baseWasteFill = 25 + h * 2.2;
    if (h >= 12 && h <= 15) {
      baseWasteFill += (h - 11) * 9.5; // Lunch surge
    } else if (h > 15) {
      baseWasteFill += 38;
    }
    baseWasteFill = Math.min(94, baseWasteFill + wasteTickIncrease);

    const isAnomalyHour =
      (waterLeakActive && h >= 2 && h <= 5) ||
      (nightEnergyAnomalyActive && h >= 0 && h <= 4) ||
      hourPM25 > safeThresholdPM25;

    const hourTraffic = Math.round(
      (h >= 8 && h <= 10 ? 120 : h >= 16 && h <= 18 ? 105 : 35) * (isWeekend ? 0.45 : 1.0) * variance
    );
    const hourParking = Math.min(
      96,
      Math.round(
        (h >= 9 && h <= 17 ? 84 : 32) * (isWeekend ? 0.4 : 1.0) * variance
      )
    );
    const hourTemp = +(26.0 + Math.sin((h - 6) / 12 * Math.PI) * 8.5).toFixed(1);

    return {
      hour: hourStr,
      time: timeStr,
      hourNum: h,
      load: hourLoad,
      solar: hourSolar,
      netLoad: Math.max(0, hourLoad - hourSolar),
      waterKL: hourWater,
      waterFlowLPM: hourFlowLPM,
      pm25: hourPM25,
      co2: hourCO2,
      wasteFillAvg: Math.round(baseWasteFill),
      trafficCount: hourTraffic,
      parkingOccupancyPercent: hourParking,
      temperatureC: hourTemp,
      isAnomalyHour,
    };
  });

  // Aggregated Totals with distinct campus baselines (incrementing by exactly +1.4 kWh after every 15 seconds)
  const campusBaseEnergy =
    isEastCampus ? 3420 : isWestCampus ? 4680 : isNorthCampus ? 4180 : 5460;
  const baseEnergyTodayKWh = isToday
    ? Math.round((isWeekend ? campusBaseEnergy * 0.72 : campusBaseEnergy) * (1 + jitterFactor * 0.5))
    : Math.round((isWeekend ? campusBaseEnergy * 0.72 : campusBaseEnergy) * (0.94 + dateSeed * 0.12));
  const energyTodayKWh = +(baseEnergyTodayKWh + energyTickAccumulatedKWh).toFixed(1);

  const peakHourlyPoint = hourlyData.reduce(
    (max, curr) => (curr.load > max.load ? curr : max),
    hourlyData[0]
  );
  const energyPeakKW = peakHourlyPoint
    ? peakHourlyPoint.load
    : +(Math.round((isWeekend ? 340 : 580) * variance) + (energyTickAccumulatedKWh > 0 ? Math.round(energyTickAccumulatedKWh * 0.4) : 0)).toFixed(1);
  const energyPeakTime = peakHourlyPoint ? peakHourlyPoint.time : (isWeekend ? '01:00 PM' : '11:00 PM');
  const energyNighttimeKWh = Math.round(
    175 * variance * (1 + jitterFactor)
  );

  // Distinct solar generation per campus
  const campusSolarPeakRatio = isEastCampus ? 1.25 : isWestCampus ? 0.95 : isNorthCampus ? 1.15 : 0.65;
  const solarGeneratedKWh = Math.round(
    1350 * campusSolarPeakRatio * (0.92 + dateSeed * 0.16) * (1 + (effectiveJitterTick > 0 ? Math.cos(effectiveJitterTick) * 0.01 : 0))
  );

  const solarPeakKW = Math.round(
    campusObj.solarCapacityKW * (0.9 + dateSeed * 0.15) * (1 + jitterFactor)
  );

  const solarOffsetPercent = Math.min(
    65,
    Math.round((solarGeneratedKWh / energyTodayKWh) * 100)
  );

  // Water Telemetry with reported +35% surge on South Campus
  const campusBaseWaterL =
    isEastCampus ? 8800 : isWestCampus ? 13400 : isNorthCampus ? 11900 : Math.round(18600 * 1.35);
  const baseWaterTodayL = isToday
    ? +( (isWeekend ? campusBaseWaterL * 0.82 : campusBaseWaterL) * (1 + jitterFactor * 0.4) ).toFixed(1)
    : +(
        (isWeekend ? campusBaseWaterL * 0.82 : campusBaseWaterL) *
        (0.95 + dateSeed * 0.1)
      ).toFixed(1);
  const waterTodayL = +(baseWaterTodayL + waterTickAccumulatedL).toFixed(1);
  const waterTodayKL = +(waterTodayL / 1000).toFixed(2);

  const waterBaselineKL = isWeekend ? 170.0 : 210.0;
  const greywaterKL = +(waterTodayKL * 0.33).toFixed(1);
  const greywaterOffsetPercent = Math.round((greywaterKL / waterTodayKL) * 100);

  // Waste metrics
  const baseWasteAvg = Math.min(
    92,
    Math.round((isSouthCampus ? 68 : isWestCampus ? 44 : isNorthCampus ? 42 : 38) * (0.94 + dateSeed * 0.12) + wasteTickIncrease)
  );
  const canteenFill = Math.min(94, Math.round(baseWasteAvg + 16));
  const wasteBinsAtRisk = canteenFill >= 85 ? 2 : canteenFill >= 78 ? 1 : 0;
  const wasteOverflowProjected = canteenFill >= 80;
  const wasteOverflowEtaHours = canteenFill >= 88 ? 4 : canteenFill >= 80 ? 7.5 : 12;
  const wasteDivertedKg = Math.round((isWeekend ? 210 : 320) * variance);

  // Air Metrics
  const baseCampusPM25 = isEastCampus ? 24 : isWestCampus ? 34 : isNorthCampus ? 28 : 46;
  const airAvgPM25 = Math.round(
    baseCampusPM25 * (0.92 + dateSeed * 0.16) + (effectiveJitterTick > 0 ? Math.sin(effectiveJitterTick * 0.8) * 1.5 : 0)
  );
  const airPeakPM25 = Math.round(
    baseCampusPM25 * 2.2 * (0.9 + dateSeed * 0.2) + (effectiveJitterTick > 0 ? Math.cos(effectiveJitterTick) * 2 : 0)
  );
  const airThresholdCrossed = airPeakPM25 > safeThresholdPM25;
  const airAvgCO2 = Math.round((isSouthCampus ? 620 : 520) + (isWeekend ? 0 : 40) * variance);
  const airPeakCO2 = Math.round(820 * (0.9 + dateSeed * 0.2));

  const airAQICategory: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' =
    airAvgPM25 <= 30
      ? 'Good'
      : airAvgPM25 <= 60
      ? 'Satisfactory'
      : airAvgPM25 <= 90
      ? 'Moderate'
      : 'Poor';

  // Overall Sustainability Score based on campus configuration and date
  // East, West, North campuses are healthy (score 92-96), South Campus has water anomaly (score ~68)
  const sustainabilityScore = isSouthCampus
    ? Math.max(62, Math.min(72, Math.round(68 + (dateSeed - 0.5) * 4)))
    : isNorthCampus
    ? Math.max(92, Math.min(98, Math.round(96 + (dateSeed - 0.5) * 2)))
    : isEastCampus
    ? Math.max(90, Math.min(96, Math.round(94 + (dateSeed - 0.5) * 2)))
    : Math.max(88, Math.min(95, Math.round(92 + (dateSeed - 0.5) * 2)));

  const scoreDelta =
    sustainabilityScore >= 85
      ? '+4 pts this week'
      : sustainabilityScore >= 75
      ? '+2 pts this week'
      : '-3 pts this week';

  const grade =
    sustainabilityScore >= 88
      ? 'Grade A'
      : sustainabilityScore >= 78
      ? 'Grade B+'
      : sustainabilityScore >= 65
      ? 'Grade B'
      : 'Grade C';

  const activeRisksCount = isSouthCampus
    ? ((waterLeakActive ? 1 : 0) + (wasteBinsAtRisk > 0 ? 1 : 0) + (airThresholdCrossed ? 1 : 0))
    : 0;

  const summary: DaySensorSummary = {
    sustainabilityScore,
    scoreDelta,
    grade,
    facilityHealthScore: Math.round(sustainabilityScore * 1.02),
    facilityHealthStatus:
      isSouthCampus
        ? 'WARNING - ACTION REQUIRED'
        : 'HEALTHY',
    costTodayINR: Math.round(energyTodayKWh * 8.2),
    emissionsTodayTons: +(energyTodayKWh * 0.00082).toFixed(2) as unknown as number,
    energyTodayKWh,
    energyPeakKW,
    energyPeakTime,
    energyNighttimeKWh,
    energyLiveAddedKWh: energyTickAccumulatedKWh,
    solarGeneratedKWh,
    solarPeakKW,
    solarOffsetPercent,
    waterTodayKL,
    waterTodayL,
    waterLiveAddedL: waterTickAccumulatedL,
    waterBaselineKL,
    greywaterKL,
    greywaterOffsetPercent,
    waterLeakActive,
    waterLeakFlowLPM,
    waterExcessPercent,
    wasteAvgFill: baseWasteAvg,
    wasteBinsAtRisk: isSouthCampus ? wasteBinsAtRisk : 0,
    wasteDivertedKg,
    wasteOverflowProjected: isSouthCampus ? wasteOverflowProjected : false,
    wasteOverflowEtaHours,
    airAvgPM25,
    airPeakPM25,
    airSafeThresholdPM25: safeThresholdPM25,
    airThresholdCrossed: isSouthCampus ? airThresholdCrossed : false,
    airAvgCO2,
    airPeakCO2,
    airAQICategory,
    activeRisksCount: isSouthCampus ? Math.max(1, activeRisksCount) : 0,
    campusName: resolvedCampusName,
  };

  // Campus Health Metrics
  const campusHealth: CampusHealthMetrics = {
    energyEfficiency: Math.min(98, Math.round(85 + dateSeed * 8 - (nightEnergyAnomalyActive ? 7 : 0))),
    waterConservation: Math.min(98, Math.round(74 + (waterLeakActive ? -8 : 12) + dateSeed * 6)),
    solarGeneration: Math.min(98, Math.round(88 + (solarOffsetPercent > 30 ? 4 : -4))),
    wasteDiversion: Math.min(98, Math.round(76 + (wasteBinsAtRisk === 0 ? 8 : -4))),
    equipmentReliability: Math.min(98, Math.round(89 + dateSeed * 5)),
    safetyIndex: Math.min(99, Math.round(94 + dateSeed * 4)),
    overall: +(sustainabilityScore * 1.005).toFixed(1),
  };

  // 12 Physical Campus Buildings with Complete Operational Telemetry & Schematic Coordinates
  const allBuildingsStatus: BuildingDetailStatus[] = [
    {
      id: 'b-admin',
      name: 'Administration Block',
      shortName: 'Admin Block',
      category: 'Services',
      status: 'HEALTHY',
      riskTitle: 'Energy & administrative operations nominal',
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 48,
      mapY: 28,
      energyCurrentKW: +(28.4 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round(380 * variance),
      waterCurrentLPM: 8,
      waterTodayKL: +(8.4 * variance).toFixed(1) as unknown as number,
      wasteFillPercent: 39,
      pm25: Math.round(34 * variance),
      co2: 460,
      equipmentHealthAvg: 94,
      activeAlertsCount: 0,
      notes: 'Central administrative offices, server node, registrar and student finance desk.',
    },
    {
      id: 'b-acad-a',
      name: 'Academic Block A',
      shortName: 'Acad Block A',
      category: 'Academic',
      status: nightEnergyAnomalyActive ? 'ATTENTION' : 'HEALTHY',
      riskTitle: nightEnergyAnomalyActive
        ? `Night chiller baseline +26% excess (${energyNighttimeKWh} kWh)`
        : 'VRF chiller setback active & nominal',
      color: nightEnergyAnomalyActive
        ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
        : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: nightEnergyAnomalyActive ? 'bg-amber-400' : 'bg-emerald-400',
      mapX: 32,
      mapY: 38,
      energyCurrentKW: +(nightEnergyAnomalyActive ? 64.2 * variance : 42.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round((isWeekend ? 680 : 1420) * variance),
      waterCurrentLPM: 14,
      waterTodayKL: +(isWeekend ? 8.2 : 24.5).toFixed(1) as unknown as number,
      wasteFillPercent: 42,
      pm25: Math.round(54 * variance),
      co2: 680,
      equipmentHealthAvg: nightEnergyAnomalyActive ? 72 : 91,
      activeAlertsCount: nightEnergyAnomalyActive ? 1 : 0,
      notes: 'Computer Science, Electrical & AI engineering lecture theatres, faculty cabins, and data lab.',
    },
    {
      id: 'b-acad-b',
      name: 'Academic Block B',
      shortName: 'Acad Block B',
      category: 'Academic',
      status: 'HEALTHY',
      riskTitle: `Solar PV Rooftop generating (${solarOffsetPercent}% clean offset)`,
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 66,
      mapY: 38,
      energyCurrentKW: +(38.5 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round((isWeekend ? 520 : 1180) * variance),
      waterCurrentLPM: 12,
      waterTodayKL: +(isWeekend ? 6.5 : 19.2).toFixed(1) as unknown as number,
      wasteFillPercent: 44,
      pm25: 48,
      co2: 590,
      equipmentHealthAvg: 96,
      activeAlertsCount: 0,
      notes: 'Civil, Mechanical & Chemical lecture halls, design studios, 150 kW rooftop solar array.',
    },
    {
      id: 'b-lab',
      name: 'Laboratory Block',
      shortName: 'Lab Block',
      category: 'Academic',
      status: isSouthCampus ? 'ATTENTION' : 'HEALTHY',
      riskTitle: isSouthCampus
        ? 'Chemical fume hood ventilation sensor under monitoring'
        : 'Laboratory ventilation and equipment operating efficiently',
      color: isSouthCampus
        ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
        : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: isSouthCampus ? 'bg-amber-400' : 'bg-emerald-400',
      mapX: 25,
      mapY: 55,
      energyCurrentKW: +(52.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round((isWeekend ? 390 : 890) * variance),
      waterCurrentLPM: 18,
      waterTodayKL: +(isWeekend ? 9.5 : 22.4).toFixed(1) as unknown as number,
      wasteFillPercent: 28,
      pm25: Math.round(42 * variance),
      co2: 540,
      equipmentHealthAvg: isSouthCampus ? 85 : 95,
      activeAlertsCount: isSouthCampus ? 1 : 0,
      notes: 'Advanced research laboratories, central instrumentation facility, specialized 3-phase machinery.',
    },
    {
      id: 'b-lib',
      name: 'Library',
      shortName: 'Central Library',
      category: 'Academic',
      status: 'HEALTHY',
      riskTitle: 'Quiet study HVAC and smart motion sensors optimal',
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 50,
      mapY: 52,
      energyCurrentKW: +(22.4 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round((isWeekend ? 240 : 520) * variance),
      waterCurrentLPM: 6,
      waterTodayKL: +(isWeekend ? 4.5 : 11.5).toFixed(1) as unknown as number,
      wasteFillPercent: 34,
      pm25: 36,
      co2: 470,
      equipmentHealthAvg: 95,
      activeAlertsCount: 0,
      notes: '24/7 student study spaces, digital reference halls, archival rooms, centralized chilled-beam cooling.',
    },
    {
      id: 'b-hostel-a',
      name: 'Hostel A',
      shortName: 'Hostel A (Boys)',
      category: 'Residential',
      status: 'HEALTHY',
      riskTitle: 'Residential hydro-balance in nominal baseline',
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 78,
      mapY: 60,
      energyCurrentKW: +(34.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round(980 * variance),
      waterCurrentLPM: 24,
      waterTodayKL: +(44.8 * variance).toFixed(1) as unknown as number,
      wasteFillPercent: 54,
      pm25: 42,
      co2: 490,
      equipmentHealthAvg: 92,
      activeAlertsCount: 0,
      notes: '500-bed student residential hostel, solar water heaters, rainwater harvesting tank.',
    },
    {
      id: 'b-hostel-b',
      name: 'Hostel B',
      shortName: 'Hostel B (Girls)',
      category: 'Residential',
      status: waterLeakActive ? 'CRITICAL' : 'HEALTHY',
      riskTitle: waterLeakActive
        ? `Continuous 42 LPM nocturnal water leak detected (FL-HB-02)`
        : 'Hydro-balance nominal across all risers',
      color: waterLeakActive
        ? 'bg-rose-950/50 border-rose-500/70 text-rose-100'
        : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: waterLeakActive ? 'bg-rose-500' : 'bg-emerald-400',
      mapX: 82,
      mapY: 76,
      energyCurrentKW: +(36.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round(1050 * variance),
      waterCurrentLPM: waterLeakActive ? 52 : 26,
      waterTodayKL: +(waterLeakActive ? 68.4 * variance : 44.0 * variance).toFixed(1) as unknown as number,
      wasteFillPercent: 83,
      pm25: Math.round(44 * variance),
      co2: 510,
      equipmentHealthAvg: waterLeakActive ? 64 : 90,
      activeAlertsCount: waterLeakActive ? 1 : 0,
      notes: '600-bed student residential hostel with 2nd floor west wing ultrasonic sub-meter FL-HB-02.',
    },
    {
      id: 'b-canteen',
      name: 'Canteen',
      shortName: 'Campus Canteen',
      category: 'Services',
      status: isSouthCampus && canteenFill >= 85 ? 'CRITICAL' : isSouthCampus && canteenFill >= 75 ? 'ATTENTION' : 'HEALTHY',
      riskTitle:
        isSouthCampus && canteenFill >= 85
          ? `Bin fill at ${canteenFill}% (Overflow predicted in <${wasteOverflowEtaHours}h)`
          : `Bin fill at ${canteenFill}% (Optimal organic waste diversion active)`,
      color:
        isSouthCampus && canteenFill >= 85
          ? 'bg-rose-950/50 border-rose-500/70 text-rose-100'
          : isSouthCampus && canteenFill >= 75
          ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
          : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: isSouthCampus && canteenFill >= 85 ? 'bg-rose-500' : isSouthCampus && canteenFill >= 75 ? 'bg-amber-400' : 'bg-emerald-400',
      mapX: 42,
      mapY: 72,
      energyCurrentKW: +(24.8 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: Math.round((isWeekend ? 380 : 640) * variance),
      waterCurrentLPM: 16,
      waterTodayKL: +(isWeekend ? 18.0 : 32.0).toFixed(1) as unknown as number,
      wasteFillPercent: canteenFill,
      pm25: Math.round(62 * variance),
      co2: 740,
      equipmentHealthAvg: isSouthCampus ? 88 : 95,
      activeAlertsCount: isSouthCampus && canteenFill >= 85 ? 1 : 0,
      notes: 'Central campus dining hall and commercial kitchen; primary organic waste generation hub.',
    },
    {
      id: 'b-parking',
      name: 'Parking Area',
      shortName: 'Main Parking Bay',
      category: 'Infrastructure',
      status: 'HEALTHY',
      riskTitle: `84% occupancy (421 / 500 spaces), EV solar canopy active`,
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 18,
      mapY: 82,
      energyCurrentKW: +(14.2 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: 210,
      waterCurrentLPM: 2,
      waterTodayKL: 4.2,
      wasteFillPercent: 48,
      pm25: 86,
      co2: 620,
      equipmentHealthAvg: 93,
      activeAlertsCount: 0,
      notes: '500-vehicle capacity automated RFID lot with 12 level-2 EV charging points.',
    },
    {
      id: 'b-gate',
      name: 'Main Gate',
      shortName: 'North Main Gate',
      category: 'Infrastructure',
      status: isSouthCampus && airPeakPM25 > safeThresholdPM25 ? 'ATTENTION' : 'HEALTHY',
      riskTitle:
        isSouthCampus && airPeakPM25 > safeThresholdPM25
          ? `Traffic idling PM2.5 spike (${airPeakPM25} µg/m³)`
          : 'Traffic & ambient air within nominal limits (Efficient flow)',
      color:
        isSouthCampus && airPeakPM25 > safeThresholdPM25
          ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
          : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: isSouthCampus && airPeakPM25 > safeThresholdPM25 ? 'bg-amber-400' : 'bg-emerald-400',
      mapX: 12,
      mapY: 20,
      energyCurrentKW: 8.5,
      energyTodayKWh: 140,
      waterCurrentLPM: 2,
      waterTodayKL: 3.8,
      wasteFillPercent: 32,
      pm25: airPeakPM25,
      co2: airPeakCO2,
      equipmentHealthAvg: 91,
      activeAlertsCount: isSouthCampus && airPeakPM25 > safeThresholdPM25 ? 1 : 0,
      notes: 'Campus transit entrance, security turnstiles, ANPR automated boom barriers, bus bay.',
    },
    {
      id: 'b-utility',
      name: 'Utility Area',
      shortName: 'Central Utility Plant',
      category: 'Infrastructure',
      status: isSouthCampus ? 'ATTENTION' : 'HEALTHY',
      riskTitle: isSouthCampus
        ? 'Sump pump HP-02 thermal reading under surveillance'
        : 'Substation, STP and hydro-chillers operating at peak efficiency',
      color: isSouthCampus
        ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
        : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: isSouthCampus ? 'bg-amber-400' : 'bg-emerald-400',
      mapX: 86,
      mapY: 25,
      energyCurrentKW: +(48.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: 820,
      waterCurrentLPM: 38,
      waterTodayKL: 58.0,
      wasteFillPercent: 22,
      pm25: 38,
      co2: 440,
      equipmentHealthAvg: isSouthCampus ? 82 : 96,
      activeAlertsCount: isSouthCampus ? 1 : 0,
      notes: '11kV substation, 450 kL water storage sump, Sewage Treatment Plant (STP), and DG gensets.',
    },
    {
      id: 'b-sports',
      name: 'Sports Complex',
      shortName: 'Sports Arena',
      category: 'Services',
      status: 'HEALTHY',
      riskTitle: 'Indoor stadium & pool filtration operating nominally',
      color: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100',
      dot: 'bg-emerald-400',
      mapX: 62,
      mapY: 84,
      energyCurrentKW: +(18.0 * variance).toFixed(1) as unknown as number,
      energyTodayKWh: 340,
      waterCurrentLPM: 10,
      waterTodayKL: 16.2,
      wasteFillPercent: 48,
      pm25: 41,
      co2: 480,
      equipmentHealthAvg: 94,
      activeAlertsCount: 0,
      notes: 'Multi-sport indoor stadium, Olympic swimming pool with recirculation filters, athletics track.',
    },
  ];

  // 10 Master Operational Domains Data
  const energyDomain: EnergyDomainData = {
    currentKW: +(energyPeakKW * 0.76).toFixed(1) as unknown as number,
    todayKWh: energyTodayKWh,
    costEstimateINR: Math.round(energyTodayKWh * 8.2), // ₹8.20 per commercial kWh
    baselineChangePercent: +(nightEnergyAnomalyActive ? +14.2 : -4.8).toFixed(1) as unknown as number,
    peakKW: energyPeakKW,
    peakTime: summary.energyPeakTime,
    solarKWh: solarGeneratedKWh,
    solarOffsetPercent: solarOffsetPercent,
    nightBaseKW: energyNighttimeKWh,
  };

  const waterDomain: WaterDomainData = {
    currentFlowLPM: waterLeakActive ? waterLeakFlowLPM + 18 : 22,
    todayKL: waterTodayKL,
    todayL: waterTodayL,
    baselineChangePercent: +(waterLeakActive ? +35.0 : (isEastCampus ? -6.2 : isWestCampus ? -4.5 : -5.1)).toFixed(1) as unknown as number,
    anomaliesCount: waterLeakActive ? 1 : 0,
    sumpLevelPercent: isSouthCampus ? 68 : 88,
    waterPressurePSI: isSouthCampus ? 38 : 46,
    leakRiskStatus: waterLeakActive ? 'Active Leak in Hostel B (+35% Surge)' : 'Normal • Operating Efficiently',
    greywaterKL: greywaterKL,
    greywaterOffsetPercent: greywaterOffsetPercent,
  };

  const wasteDomain: WasteDomainData = {
    todayKg: Math.round((isWeekend ? 340 : 580) * variance),
    avgFillPercent: baseWasteAvg,
    binsAbove80Count: canteenFill >= 85 ? 2 : canteenFill >= 78 ? 1 : 0,
    overflowRiskCount: wasteBinsAtRisk,
    overflowEtaHours: wasteOverflowEtaHours,
    divertedKg: wasteDivertedKg,
    biogasM3: +(wasteDivertedKg * 0.058).toFixed(1) as unknown as number,
  };

  const airDomain: AirDomainData = {
    aqi: Math.min(185, Math.round(airAvgPM25 * 1.6)),
    pm25: airAvgPM25,
    pm10: Math.round(airAvgPM25 * 1.85),
    co2: airAvgCO2,
    tempC: 32.4,
    humidityPercent: 64,
    statusCategory: airAQICategory,
    safeThresholdPM25: safeThresholdPM25,
  };

  const trafficDomain: TrafficDomainData = {
    vehiclesToday: Math.round((isWeekend ? 640 : 1420) * variance),
    entriesToday: Math.round((isWeekend ? 340 : 785) * variance),
    exitsToday: Math.round((isWeekend ? 300 : 635) * variance),
    currentLevel: isWeekend ? 'NORMAL' : airThresholdCrossed ? 'HEAVY' : 'MODERATE',
    avgWaitTimeMinutes: +(isWeekend ? 1.2 : 2.8).toFixed(1) as unknown as number,
    peakPeriod: '08:30 AM - 10:00 AM',
  };

  const parkingDomain: ParkingDomainData = {
    totalSpaces: 500,
    occupiedSpaces: Math.min(480, Math.round((isWeekend ? 210 : 421) * variance)),
    availableSpaces: Math.max(20, 500 - Math.min(480, Math.round((isWeekend ? 210 : 421) * variance))),
    occupancyPercent: Math.min(96, Math.round(((isWeekend ? 210 : 421) * variance / 500) * 100)),
    staffOccupancyPercent: isWeekend ? 35 : 92,
    studentOccupancyPercent: isWeekend ? 40 : 84,
    visitorOccupancyPercent: isWeekend ? 28 : 61,
  };

  const equipmentAssets: EquipmentAsset[] = [
    {
      id: 'eq-hvac-021',
      name: 'HVAC Chiller Unit AHU-01',
      category: 'HVAC',
      location: 'Academic Block A',
      status: nightEnergyAnomalyActive ? 'ATTENTION' : 'RUNNING',
      healthScore: nightEnergyAnomalyActive ? 72 : 94,
      runtimeHours: 11.4,
      loadPercent: 78,
      temperatureC: 48,
      lastMaintenance: '14 Aug 2026',
      maintenanceStatus: nightEnergyAnomalyActive ? 'DUE SOON' : 'OPTIMAL',
      criticality: 'HIGH',
    },
    {
      id: 'eq-chiller-cp04',
      name: 'Primary Chilled Water Pump CP-04',
      category: 'Pumps',
      location: 'Utility Area',
      status: 'RUNNING',
      healthScore: 94,
      runtimeHours: 8.2,
      loadPercent: 62,
      temperatureC: 38,
      lastMaintenance: '28 Aug 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'CRITICAL',
    },
    {
      id: 'eq-dg-01',
      name: '500 kVA Backup Diesel Genset DG-01',
      category: 'Generators',
      location: 'Utility Area',
      status: 'STANDBY',
      healthScore: 98,
      runtimeHours: 0.5,
      loadPercent: 0,
      temperatureC: 26,
      lastMaintenance: '02 Sep 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'HIGH',
    },
    {
      id: 'eq-pump-hp02',
      name: 'Variable Frequency Sump Pump HP-02',
      category: 'Pumps',
      location: 'Utility Area',
      status: 'ATTENTION',
      healthScore: 68,
      runtimeHours: 14.2,
      loadPercent: 88,
      temperatureC: 54,
      lastMaintenance: '10 Jul 2026',
      maintenanceStatus: 'DUE SOON',
      criticality: 'HIGH',
    },
    {
      id: 'eq-lt-panel',
      name: 'Main 11kV Substation LT Panel-01',
      category: 'Electrical Panels',
      location: 'Utility Area',
      status: 'RUNNING',
      healthScore: 91,
      runtimeHours: 24.0,
      loadPercent: 74,
      temperatureC: 41,
      lastMaintenance: '18 Aug 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'CRITICAL',
    },
    {
      id: 'eq-elevator-03',
      name: 'Passenger Elevator EL-03',
      category: 'Elevators',
      location: 'Laboratory Block',
      status: 'RUNNING',
      healthScore: 85,
      runtimeHours: 9.1,
      loadPercent: 52,
      temperatureC: 32,
      lastMaintenance: '01 Sep 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'MEDIUM',
    },
    {
      id: 'eq-solar-inv01',
      name: 'Rooftop Solar String Inverter INV-01',
      category: 'Renewables',
      location: 'Academic Block B',
      status: 'RUNNING',
      healthScore: 96,
      runtimeHours: 7.0,
      loadPercent: 84,
      temperatureC: 42,
      lastMaintenance: '20 Aug 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'MEDIUM',
    },
    {
      id: 'eq-stp-blower',
      name: 'STP Aeration Blower BL-02',
      category: 'STP',
      location: 'Utility Area',
      status: 'RUNNING',
      healthScore: 89,
      runtimeHours: 18.0,
      loadPercent: 65,
      temperatureC: 44,
      lastMaintenance: '25 Aug 2026',
      maintenanceStatus: 'OPTIMAL',
      criticality: 'HIGH',
    },
  ];

  const equipmentDomain: EquipmentDomainData = {
    totalAssets: 48,
    healthyCount: isSouthCampus ? 42 : 48,
    attentionCount: isSouthCampus ? 4 : 0,
    maintenanceDueCount: isSouthCampus ? 2 : 0,
    avgHealthScore: isSouthCampus ? 84 : (isEastCampus ? 97 : isWestCampus ? 95 : 96),
  };

  const safetyIncidents: SafetyIncident[] = [
    {
      id: 'safe-01',
      type: 'Exhaust Differential Pressure Alarm',
      location: 'Laboratory Block',
      severity: 'HIGH',
      time: '10:24 AM',
      status: isSouthCampus ? 'Under Investigation' : 'Resolved',
      description: 'Organic chemistry fume hood #4 air velocity sensor calibrated and verified nominal.',
      assignedOfficer: 'Officer R. Sharma',
    },
    {
      id: 'safe-02',
      type: 'Substation Transformer Thermal Reading',
      location: 'Utility Area',
      severity: 'MEDIUM',
      time: '08:15 AM',
      status: 'Resolved',
      description: 'Thermal camera logged 62°C on secondary lug of Transformer #2; tightened and verified.',
      assignedOfficer: 'Engineer V. Patel',
    },
    {
      id: 'safe-03',
      type: 'Pedestrian Crossing Congestion Alert',
      location: 'Main Gate',
      severity: 'LOW',
      time: '09:05 AM',
      status: 'Resolved',
      description: 'Temporary arrival queue of 4 campus buses; auxiliary gate opened for 15 minutes.',
      assignedOfficer: 'Security Lead K. Verma',
    },
  ];

  const safetyDomain: SafetyDomainData = {
    activeIncidentsCount: isSouthCampus ? 1 : 0,
    incidentsTodayCount: isSouthCampus ? 3 : 0,
    highPriorityCount: isSouthCampus ? 1 : 0,
  };

  const emissionsDomain: EmissionsDomainData = {
    todayTonsCO2: +(energyTodayKWh * 0.00082).toFixed(2) as unknown as number, // Indian grid factor ~0.82 kg/kWh
    dailyChangePercent: +(nightEnergyAnomalyActive ? +11.4 : -3.8).toFixed(1) as unknown as number,
    monthlyTrend: '-6.2% vs last month baseline',
    solarAvoidedKgCO2: Math.round(solarGeneratedKWh * 0.82),
  };

  const climateDomain: ClimateDomainData = {
    temperatureC: 32.4,
    humidityPercent: 64,
    windKmH: 14,
    rainProbPercent: 20,
    condition: 'Partly Cloudy',
    heatIndex: '36°C (Moderate Heat Stress)',
    facilityImpactNotice: 'Elevated ambient temperature (32.4°C) predicted to increase afternoon chiller load across Academic Blocks by ~14%.',
  };

  // 8 Smart IoT Waste Bins
  const wasteBins: WasteBin[] = [
    {
      id: 'bin-can-01',
      location: 'Canteen',
      specificSpot: 'Dining Hall Station 1',
      category: 'Organic / Wet',
      fillPercentage: canteenFill,
      hoursUntilOverflow: wasteOverflowEtaHours,
      batteryPercent: 88,
      lastEmptied: '07:30 AM',
      status: canteenFill >= 85 ? 'OVERFLOW RISK' : canteenFill >= 75 ? 'NEAR FULL' : 'NORMAL',
      fillRatePerHour: 14.2,
    },
    {
      id: 'bin-can-02',
      location: 'Canteen',
      specificSpot: 'Kitchen Scraps Dock',
      category: 'Dry Recyclable',
      fillPercentage: Math.min(96, canteenFill + 4),
      hoursUntilOverflow: Math.max(2, wasteOverflowEtaHours - 1),
      batteryPercent: 92,
      lastEmptied: '08:00 AM',
      status: canteenFill >= 80 ? 'OVERFLOW RISK' : 'NEAR FULL',
      fillRatePerHour: 11.5,
    },
    {
      id: 'bin-acad-01',
      location: 'Academic Block A',
      specificSpot: 'CS Foyer Ground Floor',
      category: 'Dry Recyclable',
      fillPercentage: 42,
      hoursUntilOverflow: 18,
      batteryPercent: 94,
      lastEmptied: '06:45 AM',
      status: 'NORMAL',
      fillRatePerHour: 3.2,
    },
    {
      id: 'bin-hostel-02',
      location: 'Hostel B',
      specificSpot: 'West Wing Courtyard',
      category: 'Organic / Wet',
      fillPercentage: 83,
      hoursUntilOverflow: 5.5,
      batteryPercent: 78,
      lastEmptied: '06:00 AM',
      status: 'NEAR FULL',
      fillRatePerHour: 6.8,
    },
    {
      id: 'bin-lib-01',
      location: 'Library',
      specificSpot: 'Reading Hall Entrance',
      category: 'Paper & Cardboard',
      fillPercentage: 34,
      hoursUntilOverflow: 28,
      batteryPercent: 91,
      lastEmptied: '07:15 AM',
      status: 'NORMAL',
      fillRatePerHour: 2.1,
    },
    {
      id: 'bin-sport-01',
      location: 'Sports Complex',
      specificSpot: 'Bleachers Concourse',
      category: 'Dry Recyclable',
      fillPercentage: 48,
      hoursUntilOverflow: 16,
      batteryPercent: 86,
      lastEmptied: '07:00 AM',
      status: 'NORMAL',
      fillRatePerHour: 4.5,
    },
    {
      id: 'bin-admin-01',
      location: 'Administration Block',
      specificSpot: 'Registrar Lobby',
      category: 'Paper & Cardboard',
      fillPercentage: 39,
      hoursUntilOverflow: 24,
      batteryPercent: 96,
      lastEmptied: '06:30 AM',
      status: 'NORMAL',
      fillRatePerHour: 2.4,
    },
    {
      id: 'bin-lab-01',
      location: 'Laboratory Block',
      specificSpot: 'Chemical Disposal Point',
      category: 'Hazardous / E-Waste',
      fillPercentage: 28,
      hoursUntilOverflow: 48,
      batteryPercent: 95,
      lastEmptied: 'Yesterday',
      status: 'NORMAL',
      fillRatePerHour: 1.1,
    },
  ];

  // Water Storage Tanks
  const waterTanks: WaterTank[] = [
    {
      id: 'tank-sump-main',
      name: 'Main Underground Storage Sump',
      zone: 'Utility Area',
      capacityKL: 450,
      currentLevelKL: 351,
      fillPercentage: 78,
      flowRateLPM: 120,
      waterPressurePSI: 42,
      leakRisk: 'Low',
    },
    {
      id: 'tank-hostel-b',
      name: 'Hostel B Overhead Cistern',
      zone: 'Hostel B',
      capacityKL: 60,
      currentLevelKL: 38,
      fillPercentage: 63,
      flowRateLPM: waterLeakActive ? waterLeakFlowLPM : 12,
      waterPressurePSI: 28,
      leakRisk: waterLeakActive ? 'High' : 'Low',
    },
    {
      id: 'tank-stp-recycle',
      name: 'STP Recycled Greywater Tank',
      zone: 'Utility Area',
      capacityKL: 120,
      currentLevelKL: 88,
      fillPercentage: 73,
      flowRateLPM: 65,
      waterPressurePSI: 35,
      leakRisk: 'Low',
    },
  ];

  // Real-time Live Activity Events
  const liveEvents: LiveActivityEvent[] = [
    {
      id: 'ev-01',
      time: activeTimeStr,
      domain: 'WATER',
      location: 'Hostel B',
      severity: waterLeakActive ? 'CRITICAL' : 'LOW',
      message: waterLeakActive
        ? `Water flow FL-HB-02 reading continuous ${waterLeakFlowLPM} LPM drain`
        : 'Water line pressure balanced across hostel risers',
    },
    {
      id: 'ev-02',
      time: activeTimeStr,
      domain: 'WASTE',
      location: 'Canteen',
      severity: canteenFill >= 85 ? 'HIGH' : 'LOW',
      message: `Canteen Bin B-02 fill reached ${canteenFill}% (+14%/hr fill rate)`,
    },
    {
      id: 'ev-03',
      time: activeTimeStr,
      domain: 'ENERGY',
      location: 'Academic Block A',
      severity: nightEnergyAnomalyActive ? 'MEDIUM' : 'LOW',
      message: `VRF Chiller load tracking at ${energyPeakKW} kW demand`,
    },
    {
      id: 'ev-04',
      time: activeTimeStr,
      domain: 'AIR QUALITY',
      location: 'Main Gate',
      severity: airThresholdCrossed ? 'MEDIUM' : 'LOW',
      message: `Transit plaza PM2.5 measured at ${airPeakPM25} µg/m³`,
    },
    {
      id: 'ev-05',
      time: activeTimeStr,
      domain: 'PARKING',
      location: 'Parking Area',
      severity: 'LOW',
      message: 'Automated barrier logged 421 / 500 occupied spaces (84% capacity)',
    },
  ];

  // Priority Operational Alerts for Overview Alert Center
  const priorityAlerts: OperationalAlert[] = [
    {
      id: 'alert-water-01',
      title: waterLeakActive ? 'Continuous Nocturnal Water Flow Spike' : 'Hostel Riser Hydro-Balance Nominal',
      zone: 'Hostel B',
      severity: waterLeakActive ? 'CRITICAL' : 'LOW',
      category: 'WATER',
      timestamp: 'Today at 05:40 AM',
      metricValue: `${waterLeakFlowLPM} LPM`,
      baselineValue: '1.2 LPM',
      difference: '+42% excess continuous flow',
      explanation: 'Ultrasonic flow sensor FL-HB-02 logged unmetered continuous flow between 02:00 AM and 05:00 AM with zero student occupancy, depleting overhead storage.',
      recommendedAction: 'Dispatch plumbing response team to inspect 2nd floor cisterns and throttle Sectional Valve B-2 by 50%.',
      responsibleTeam: 'Hydro-Infrastructure & Maintenance',
      estimatedImpact: 'Saves 18,000 L / week (~₹27,200/month in utility waste)',
      actionTaken: false,
    },
    {
      id: 'alert-energy-01',
      title: nightEnergyAnomalyActive ? 'Nocturnal HVAC Chiller Base Load Excess' : 'HVAC Scheduled Setback Verified',
      zone: 'Academic Block A',
      severity: nightEnergyAnomalyActive ? 'HIGH' : 'LOW',
      category: 'ENERGY',
      timestamp: 'Today at 03:15 AM',
      metricValue: `${energyNighttimeKWh} kW`,
      baselineValue: '155 kW',
      difference: '+26% above nominal standby',
      explanation: 'Central chiller AHU-01 drew uninterrupted heavy load past midnight with zero room occupancy instead of engaging automated setback mode.',
      recommendedAction: 'Apply BACnet remote override shifting AHU-01 to setback temperature (26°C) between 10:00 PM and 06:00 AM.',
      responsibleTeam: 'Electrical & BMS Automation',
      estimatedImpact: 'Saves 285 kWh / day • Eliminates 7.0 tons CO₂ / year',
      actionTaken: false,
    },
    {
      id: 'alert-waste-01',
      title: canteenFill >= 85 ? 'Canteen Dining Hall Smart Bin Overflow Risk' : 'Canteen Organic Waste Nominal',
      zone: 'Canteen',
      severity: canteenFill >= 85 ? 'HIGH' : 'MEDIUM',
      category: 'WASTE',
      timestamp: 'Today at 01:25 PM',
      metricValue: `${canteenFill}% fill`,
      baselineValue: '<70% fill',
      difference: `+14%/hr post-lunch accumulation`,
      explanation: `Ultrasonic depth sensors logged bin fill at ${canteenFill}%, predicted to breach 95% threshold within ${wasteOverflowEtaHours} hours.`,
      recommendedAction: 'Dispatch electric waste cart #2 immediately to transfer organic food scraps to Biogas Digester Unit #1.',
      responsibleTeam: 'Solid Waste & Sanitation',
      estimatedImpact: 'Prevents 100% spillover • Yields ~18.4 m³ clean methane biogas',
      actionTaken: false,
    },
    {
      id: 'alert-air-01',
      title: airThresholdCrossed ? 'Transit Plaza PM2.5 Particulate Concentration Spike' : 'Campus Clean Air Microclimate Nominal',
      zone: 'Main Gate',
      severity: airThresholdCrossed ? 'MEDIUM' : 'LOW',
      category: 'AIR QUALITY',
      timestamp: 'Today at 08:45 AM',
      metricValue: `${airPeakPM25} µg/m³`,
      baselineValue: `${safeThresholdPM25} µg/m³`,
      difference: `+${airPeakPM25 - safeThresholdPM25} µg/m³ above safety guideline`,
      explanation: 'Bus and shuttle arrivals created localized exhaust concentration near main security turnstiles.',
      recommendedAction: 'Enforce digital signboard engine-idling cutoff and trigger entrance misting canopies.',
      responsibleTeam: 'Campus Security & Environment',
      estimatedImpact: 'Reduces particulate spike by 35% within 20 minutes',
      actionTaken: false,
    },
    {
      id: 'alert-equip-01',
      title: 'Water Sump Pump HP-02 Thermal Elevation',
      zone: 'Utility Area',
      severity: 'MEDIUM',
      category: 'EQUIPMENT',
      timestamp: 'Today at 11:10 AM',
      metricValue: '54°C',
      baselineValue: '<45°C',
      difference: '+9°C above normal bearing temp',
      explanation: 'Variable frequency pump HP-02 operated for 14.2 hours continuous duty cycle during morning reservoir recharge.',
      recommendedAction: 'Cycle duty to auxiliary Pump HP-03 and inspect mechanical seal lubrication.',
      responsibleTeam: 'Mechanical Maintenance Plant',
      estimatedImpact: 'Prevents stator burnout & €45,000 motor rewind downtime',
      actionTaken: false,
    },
    {
      id: 'alert-park-01',
      title: 'Staff Zone Parking Capacity Saturation',
      zone: 'Parking Area',
      severity: 'LOW',
      category: 'PARKING',
      timestamp: 'Today at 09:30 AM',
      metricValue: '92% occupancy',
      baselineValue: '<85%',
      difference: '+7% overflow risk to student bays',
      explanation: 'Faculty arrival peak filled 184 / 200 staff parking spaces.',
      recommendedAction: 'Activate smart variable message signboards redirecting secondary staff arrivals to South Overflow Bay.',
      responsibleTeam: 'Parking & Security Operations',
      estimatedImpact: 'Eliminates access corridor cruising delays',
      actionTaken: false,
    },
  ];

  // Cross-Domain Intelligence Findings
  const crossDomainInsights: CrossDomainInsight[] = [
    {
      id: 'cd-01',
      domains: ['TRAFFIC', 'AIR QUALITY'],
      title: 'Traffic Queuing & PM2.5 Microclimate Correlation',
      correlation: 'Vehicle Arrival Volume ∝ Particulate Concentration',
      finding: 'During 08:30–09:30 AM arrival rush, vehicle count peaked at 140/hr, causing Main Gate PM2.5 to surge from 34 µg/m³ to 142 µg/m³.',
      evidence: 'High correlation (r = 0.89) between boom barrier entry logs and laser optical PM2.5 sensor.',
      recommendation: 'Implement 2-minute bus idling restriction and staged shuttle arrival schedules.',
      confidence: 94,
      impactLevel: 'HIGH',
    },
    {
      id: 'cd-02',
      domains: ['CLIMATE', 'ENERGY'],
      title: 'Ambient Temperature & Chiller Demand Surge',
      correlation: 'Dry-Bulb Ambient Temp ∝ Chiller KW Load',
      finding: 'Outside temperature reaching 34.5°C increases central chiller electrical draw by +18% (+72 kW) across Academic Blocks A and B.',
      evidence: 'Coinciding thermodynamic heat gain with peak classroom solar irradiance.',
      recommendation: 'Pre-cool lecture halls by 2°C between 06:00–08:00 AM using cheaper off-peak solar/grid power.',
      confidence: 91,
      impactLevel: 'HIGH',
    },
    {
      id: 'cd-03',
      domains: ['WATER', 'EQUIPMENT'],
      title: 'Hostel B Plumbing Leak & Sump Pump Over-Duty',
      correlation: 'Continuous Nocturnal Draw ∝ Pump Runtime',
      finding: 'Continuous 42 LPM leak in Hostel B forces secondary Sump Pump HP-02 to cycle 6 extra times nightly, elevating bearing temperature to 54°C.',
      evidence: 'Simultaneous nocturnal flow meter spike and pump motor amp draw telemetry.',
      recommendation: 'Isolate Hostel B Sectional Valve B-2 to immediately relieve pump motor stress.',
      confidence: 96,
      impactLevel: 'CRITICAL',
    },
    {
      id: 'cd-04',
      domains: ['WASTE', 'EMISSIONS'],
      title: 'Canteen Organic Segregation & Clean Biogas Offset',
      correlation: 'Segregated Kitchen Biomass ∝ Methane Gas Yield',
      finding: 'Directing 320 kg/day canteen organic scraps to anaerobic digester yields ~18.4 m³ methane, offsetting 48 kg LPG equivalent.',
      evidence: 'Volumetric biogas flow meter readings vs food waste weight logs.',
      recommendation: 'Maintain strict wet-waste segregation at kitchen prep stations to maximize digestate quality.',
      confidence: 92,
      impactLevel: 'MEDIUM',
    },
    {
      id: 'cd-05',
      domains: ['PARKING', 'TRAFFIC'],
      title: 'Parking Saturation & Entrance Road Congestion',
      correlation: 'Bay Occupancy >85% ∝ Gate Waiting Time',
      finding: 'When main parking bay exceeds 85% capacity, average waiting time at entrance gate doubles from 1.4 to 3.2 minutes due to cruising.',
      evidence: 'ANPR camera timestamps and bay inductive loop occupancy logs.',
      recommendation: 'Trigger dynamic guidance signboards at entrance 5 minutes before 85% threshold is reached.',
      confidence: 88,
      impactLevel: 'MEDIUM',
    },
    {
      id: 'cd-06',
      domains: ['EQUIPMENT', 'ENERGY'],
      title: 'Chiller AHU-01 Setback Failure & Unproductive Energy Burn',
      correlation: 'Unscheduled Chiller Runtime ∝ Non-Productive Grid Spend',
      finding: 'AHU-01 failing to enter setback burns 285 kWh non-productive power nightly, costing ₹68,400/month with zero occupant benefit.',
      evidence: 'Zero PIR motion activity in Block A vs 64 kW active chiller telemetry.',
      recommendation: 'Install BACnet automated occupancy lock interlocking HVAC with campus calendar.',
      confidence: 98,
      impactLevel: 'HIGH',
    },
  ];

  // 4 LiveMonitor Tiles with Semantic Color System
  const tilesData: MonitorTileConfig[] = [
    {
      id: 'energy',
      title: 'Energy Grid & Solar PV',
      category: 'Power Management',
      metricValue: energyTodayKWh.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      unit: 'kWh Today',
      status: nightEnergyAnomalyActive ? 'Watch' : 'Normal',
      statusColor: nightEnergyAnomalyActive ? 'text-[#F59E0B]' : 'text-[#10B981]',
      statusBadge: nightEnergyAnomalyActive
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-emerald-500/20 text-[#6EE7B7] border-emerald-500/40',
      borderColor: 'border-amber-500/30 hover:border-amber-400/80',
      accentBg: 'from-amber-950/30 via-[#18120C] to-[#0A0D18]',
      iconName: 'Zap',
      iconColor: 'text-[#F59E0B]',
      highlightText: nightEnergyAnomalyActive
        ? `Academic Block A nocturnal chiller draw +26% above baseline (${energyNighttimeKWh} kWh excess). Demand accumulating +1.4 kWh/15s.`
        : `Campus energy baseline normal. Peak midday demand reached ${energyPeakKW} kW at ${summary.energyPeakTime} (+1.4 kWh/15s live).`,
      secondaryStat: `${solarGeneratedKWh.toLocaleString()} kWh Rooftop Solar (${solarOffsetPercent}% Clean Offset)`,
      subStats: [
        { label: 'Peak Midday Demand', value: `${energyPeakKW} kW @ ${summary.energyPeakTime}` },
        { label: 'Night Base Load', value: `${energyNighttimeKWh} kW (${isWeekend ? 'Setback Mode' : 'Chiller Draw'})` },
        { label: '15s Add Total', value: `+${energyTickAccumulatedKWh.toFixed(1)} kWh` },
      ],
    },
    {
      id: 'water',
      title: 'Water & Ultrasonic Flow',
      category: 'Hydro Infrastructure',
      metricValue: waterTodayKL.toString(),
      unit: 'kL Today',
      status: waterLeakActive ? 'Urgent' : 'Normal',
      statusColor: waterLeakActive ? 'text-[#FB7185]' : 'text-[#22D3EE]',
      statusBadge: waterLeakActive
        ? 'bg-rose-500/20 text-[#FB7185] border-rose-500/40'
        : 'bg-teal-500/20 text-[#22D3EE] border-teal-500/40',
      borderColor: waterLeakActive ? 'border-rose-500/50 hover:border-rose-400/80' : 'border-teal-500/30 hover:border-cyan-400/80',
      accentBg: waterLeakActive ? 'from-rose-950/40 via-[#180C1E] to-[#0A0712]' : 'from-[#0F4C5C]/35 via-[#0A1A28] to-[#070F18]',
      iconName: 'Droplets',
      iconColor: waterLeakActive ? 'text-[#FB7185]' : 'text-[#22D3EE]',
      highlightText: waterLeakActive
        ? `Hostel B water use is 42% above normal baseline (${waterLeakFlowLPM} LPM continuous nocturnal flow). Accumulating +1.2 L/15s.`
        : `Campus water distribution nominal. Total consumption ${waterTodayL.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L (+1.2 L/15s live).`,
      secondaryStat: `${greywaterKL} kL STP Recycled Greywater (${greywaterOffsetPercent}% Offset)`,
      subStats: [
        { label: 'Hostel B Draw', value: `${(waterTodayKL * 0.28).toFixed(1)} kL (${waterLeakActive ? '+42% Surge' : 'Nominal'})` },
        { label: 'Live Flow Telemetry', value: `${waterTodayL.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L (+${waterTickAccumulatedL.toFixed(1)} L)` },
        { label: 'Sump Storage', value: '78% (Capacity: 450 kL)' },
      ],
    },
    {
      id: 'waste',
      title: 'Smart Waste & Digester',
      category: 'Solid Waste & Biogas',
      metricValue: `${baseWasteAvg}%`,
      unit: 'Average Fill',
      status: canteenFill >= 85 ? 'Urgent' : canteenFill >= 75 ? 'Watch' : 'Normal',
      statusColor: canteenFill >= 85 ? 'text-[#EF4444]' : canteenFill >= 75 ? 'text-[#F59E0B]' : 'text-[#22C55E]',
      statusBadge:
        canteenFill >= 85
          ? 'bg-rose-500/20 text-[#FB7185] border-rose-500/40'
          : canteenFill >= 75
          ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
          : 'bg-emerald-500/20 text-[#A3E635] border-emerald-500/40',
      borderColor: canteenFill >= 85 ? 'border-rose-500/50 hover:border-rose-400' : canteenFill >= 75 ? 'border-amber-500/40 hover:border-amber-400' : 'border-emerald-500/30 hover:border-emerald-400',
      accentBg: canteenFill >= 85 ? 'from-rose-950/40 via-[#1A0E12] to-[#0A070C]' : canteenFill >= 75 ? 'from-amber-950/35 via-[#18120A] to-[#0A0808]' : 'from-emerald-950/30 via-[#0A1B14] to-[#060F0B]',
      iconName: 'Trash2',
      iconColor: canteenFill >= 85 ? 'text-[#EF4444]' : canteenFill >= 75 ? 'text-[#F59E0B]' : 'text-[#22C55E]',
      highlightText:
        canteenFill >= 85
          ? `URGENT: Canteen Central Bin at ${canteenFill}% fill (exceeds 85% threshold). Projected 95% breach in <${wasteOverflowEtaHours}h.`
          : canteenFill >= 75
          ? `Canteen Central Bin at ${canteenFill}% fill. Pre-clearing recommended before evening meal service.`
          : `All 42 IoT bins within safe operating headroom (<70%). Biogas digester receiving steady organic stream.`,
      secondaryStat: `${wasteDivertedKg} kg/day Diverted to Campus Biogas Digester`,
      subStats: [
        { label: 'Canteen Bin Level', value: `${canteenFill}% (${canteenFill >= 85 ? 'Urgent Clearance' : 'Nominal'})` },
        { label: 'Overflow Breach ETA', value: wasteBinsAtRisk > 0 ? `In ~${wasteOverflowEtaHours}h (Canteen)` : 'None (Headroom OK)' },
        { label: 'Digester Output', value: '18.4 m³ Methane/Day' },
      ],
    },
    {
      id: 'air',
      title: 'Air Quality & Microclimate',
      category: 'Atmospheric Health',
      metricValue: airAvgPM25.toString(),
      unit: 'µg/m³ PM2.5 Avg',
      status: airThresholdCrossed ? 'Watch' : 'Normal',
      statusColor: airThresholdCrossed ? 'text-[#F59E0B]' : 'text-[#818CF8]',
      statusBadge: airThresholdCrossed
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-indigo-500/20 text-[#A5B4FC] border-indigo-500/40',
      borderColor: airThresholdCrossed ? 'border-amber-500/40 hover:border-amber-400' : 'border-indigo-500/30 hover:border-indigo-400',
      accentBg: airThresholdCrossed ? 'from-amber-950/35 via-[#181014] to-[#0B0918]' : 'from-indigo-950/30 via-[#0F102A] to-[#08081A]',
      iconName: 'Wind',
      iconColor: airThresholdCrossed ? 'text-[#F59E0B]' : 'text-[#818CF8]',
      highlightText: airThresholdCrossed
        ? `Main Gate & Parking traffic surge: PM2.5 reached ${airPeakPM25} µg/m³ (exceeds ${safeThresholdPM25} µg/m³ safe threshold). CO₂ at ${airPeakCO2} ppm.`
        : `All ambient microclimate zones within CPCB Good/Satisfactory range. Average CO₂ ${airAvgCO2} ppm.`,
      secondaryStat: `CPCB Category: ${airAQICategory} (Target <${safeThresholdPM25} µg/m³)`,
      subStats: [
        { label: 'Campus Ambient CO₂', value: `${airAvgCO2} ppm (Good)` },
        { label: 'Main Gate Hotspot', value: `${airPeakPM25} µg/m³ (${isWeekend ? 'Light Traffic' : 'Diesel/Bus Traffic'})` },
        { label: 'Campus Tree Canopy', value: '42% Net Area' },
      ],
    },
    {
      id: 'traffic',
      title: 'Traffic & Vehicle Gate Flow',
      category: 'Campus Mobility & Access',
      metricValue: trafficDomain.vehiclesToday.toLocaleString(),
      unit: 'Vehicles Today',
      status: trafficDomain.currentLevel === 'HEAVY' || trafficDomain.currentLevel === 'CONGESTED' ? 'Watch' : 'Normal',
      statusColor: trafficDomain.currentLevel === 'HEAVY' ? 'text-[#F59E0B]' : 'text-[#38BDF8]',
      statusBadge: trafficDomain.currentLevel === 'HEAVY'
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-cyan-500/20 text-[#38BDF8] border-cyan-500/40',
      borderColor: 'border-cyan-500/30 hover:border-cyan-400',
      accentBg: 'from-cyan-950/30 via-[#0A1828] to-[#060D18]',
      iconName: 'Car',
      iconColor: 'text-[#38BDF8]',
      highlightText: `ANPR automated barriers logged ${trafficDomain.entriesToday} inbound and ${trafficDomain.exitsToday} outbound transits. Average gate dwell time: ${trafficDomain.avgWaitTimeMinutes} mins.`,
      secondaryStat: `Corridor Level: ${trafficDomain.currentLevel} (Peak ${trafficDomain.peakPeriod})`,
      subStats: [
        { label: 'Inbound Entries', value: `${trafficDomain.entriesToday} Transits` },
        { label: 'Outbound Exits', value: `${trafficDomain.exitsToday} Transits` },
        { label: 'Gate Clearance Delay', value: `${trafficDomain.avgWaitTimeMinutes} min/vehicle` },
      ],
    },
    {
      id: 'parking',
      title: 'Parking & EV Charging Bays',
      category: 'Mobility & Facility Space',
      metricValue: `${parkingDomain.occupancyPercent}%`,
      unit: 'Bays Occupied',
      status: parkingDomain.occupancyPercent >= 90 ? 'Watch' : 'Normal',
      statusColor: parkingDomain.occupancyPercent >= 90 ? 'text-[#F59E0B]' : 'text-[#A78BFA]',
      statusBadge: parkingDomain.occupancyPercent >= 90
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-purple-500/20 text-[#C4B5FD] border-purple-500/40',
      borderColor: 'border-purple-500/30 hover:border-purple-400',
      accentBg: 'from-purple-950/30 via-[#140D24] to-[#0A0714]',
      iconName: 'CircleParking',
      iconColor: 'text-[#A78BFA]',
      highlightText: `${parkingDomain.occupiedSpaces} of ${parkingDomain.totalSpaces} campus spaces occupied. ${parkingDomain.availableSpaces} open bays available with automated dynamic loop guidance.`,
      secondaryStat: `Staff: ${parkingDomain.staffOccupancyPercent}% • Students: ${parkingDomain.studentOccupancyPercent}% • Visitors: ${parkingDomain.visitorOccupancyPercent}%`,
      subStats: [
        { label: 'Available Bays', value: `${parkingDomain.availableSpaces} / ${parkingDomain.totalSpaces} Open` },
        { label: 'EV Solar Canopy', value: '12 / 12 Level-2 Active' },
        { label: 'Inductive Sensors', value: '100% Calibrated' },
      ],
    },
    {
      id: 'equipment',
      title: 'Equipment & Asset Reliability',
      category: 'Mechanical & Power Grid',
      metricValue: `${equipmentDomain.avgHealthScore}%`,
      unit: 'Reliability Index',
      status: equipmentDomain.attentionCount > 0 ? 'Watch' : 'Normal',
      statusColor: equipmentDomain.attentionCount > 0 ? 'text-[#F59E0B]' : 'text-[#34D399]',
      statusBadge: equipmentDomain.attentionCount > 0
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-emerald-500/20 text-[#6EE7B7] border-emerald-500/40',
      borderColor: 'border-emerald-500/30 hover:border-emerald-400',
      accentBg: 'from-emerald-950/30 via-[#0C1A16] to-[#060F0C]',
      iconName: 'Cpu',
      iconColor: 'text-[#34D399]',
      highlightText: `${equipmentDomain.healthyCount} of ${equipmentDomain.totalAssets} monitored campus machinery operating nominally. ${equipmentDomain.maintenanceDueCount} predictive service work-orders queued.`,
      secondaryStat: `${equipmentDomain.totalAssets} Monitored Assets (Chillers, Pumps, Gensets, LT Panels)`,
      subStats: [
        { label: 'Optimal Assets', value: `${equipmentDomain.healthyCount} Online` },
        { label: 'Watch Units', value: `${equipmentDomain.attentionCount} Units` },
        { label: 'AHU-01 Chiller', value: nightEnergyAnomalyActive ? '72% (Service Due)' : '94% (Nominal)' },
      ],
    },
    {
      id: 'safety',
      title: 'Safety Incidents & Response',
      category: 'EHS & Campus Security',
      metricValue: `${safetyDomain.activeIncidentsCount}`,
      unit: 'Active Incident',
      status: safetyDomain.activeIncidentsCount > 0 ? 'Watch' : 'Normal',
      statusColor: safetyDomain.activeIncidentsCount > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]',
      statusBadge: safetyDomain.activeIncidentsCount > 0
        ? 'bg-amber-500/20 text-[#FDE047] border-amber-500/40'
        : 'bg-emerald-500/20 text-[#6EE7B7] border-emerald-500/40',
      borderColor: 'border-amber-500/30 hover:border-amber-400',
      accentBg: 'from-amber-950/30 via-[#18100C] to-[#0B0806]',
      iconName: 'ShieldAlert',
      iconColor: 'text-[#FBBF24]',
      highlightText: `EHS Sentinel monitoring 1 active event: Fume Hood #4 Differential Pressure in Laboratory Block. 2 earlier incidents safely inspected & resolved.`,
      secondaryStat: `3 Total Incidents Logged Today • 1 Under Investigation • 2 Resolved`,
      subStats: [
        { label: 'Under Investigation', value: 'Lab Block Hood #4' },
        { label: 'Substation Transformer', value: 'Resolved (62°C Torqued)' },
        { label: 'Safety Compliance', value: '98.5% Score' },
      ],
    },
    {
      id: 'emissions',
      title: 'Carbon Emissions & Offsets',
      category: 'Decarbonization & Scope 1/2',
      metricValue: `${emissionsDomain.todayTonsCO2}`,
      unit: 'Tons CO₂ Today',
      status: emissionsDomain.dailyChangePercent > 5 ? 'Watch' : 'Normal',
      statusColor: 'text-[#2DD4BF]',
      statusBadge: 'bg-teal-500/20 text-[#2DD4BF] border-teal-500/40',
      borderColor: 'border-teal-500/30 hover:border-teal-400',
      accentBg: 'from-teal-950/30 via-[#0A1A1E] to-[#060D10]',
      iconName: 'Factory',
      iconColor: 'text-[#2DD4BF]',
      highlightText: `Grid electricity emissions calculated at ${emissionsDomain.todayTonsCO2} tons CO₂ eq. Clean rooftop solar avoided ${emissionsDomain.solarAvoidedKgCO2} kg CO₂ today.`,
      secondaryStat: `${emissionsDomain.monthlyTrend} (${solarOffsetPercent}% Solar Decarbonization)`,
      subStats: [
        { label: 'Solar Carbon Offset', value: `-${emissionsDomain.solarAvoidedKgCO2} kg CO₂` },
        { label: 'Grid Carbon Factor', value: '0.82 kg/kWh CEA' },
        { label: 'Annual Pace', value: 'On Track (Scope 1 & 2)' },
      ],
    },
    {
      id: 'climate',
      title: 'Climate & Microclimate Conditions',
      category: 'Campus Meteorology & Stress',
      metricValue: `${climateDomain.temperatureC}°C`,
      unit: 'Ambient Temp',
      status: climateDomain.temperatureC >= 32 ? 'Watch' : 'Normal',
      statusColor: 'text-[#FB923C]',
      statusBadge: 'bg-orange-500/20 text-[#FDBA74] border-orange-500/40',
      borderColor: 'border-orange-500/30 hover:border-orange-400',
      accentBg: 'from-orange-950/30 via-[#180E0A] to-[#0C0705]',
      iconName: 'CloudSun',
      iconColor: 'text-[#FB923C]',
      highlightText: `${climateDomain.condition} • Heat Index: ${climateDomain.heatIndex}. ${climateDomain.facilityImpactNotice}`,
      secondaryStat: `Relative Humidity: ${climateDomain.humidityPercent}% • Wind: ${climateDomain.windKmH} km/h`,
      subStats: [
        { label: 'Heat Index Stress', value: climateDomain.heatIndex.split(' ')[0] },
        { label: 'Rain Probability', value: `${climateDomain.rainProbPercent}% Chance` },
        { label: 'Cooling Load Impact', value: '+14% Chiller Demand' },
      ],
    },
  ];

  // Fully Explainable AI Actions conforming to required structure:
  // - Priority: CRITICAL, HIGH, MEDIUM, LOW
  // - What happened
  // - Why it matters
  // - Recommended action
  // - Estimated impact
  // - Responsible team & Confidence score
  const priorityActions: ExplainableAiAction[] = [
    {
      id: 'action-water-leak',
      category: 'WATER',
      priority: waterLeakActive ? 'CRITICAL' : 'LOW',
      title: waterLeakActive
        ? 'Hostel B Nocturnal Continuous Water Leakage'
        : 'Routine Hostel B Hydro-Balance Surveillance',
      zone: 'Hostel B',
      whatHappened: waterLeakActive
        ? 'Hostel B water use is 42% above its normal baseline. Ultrasonic flow sensor FL-HB-02 logged continuous 42 LPM flow between 02:00 AM and 05:00 AM during zero student occupancy.'
        : `Hostel B water consumption is steady at ${(waterTodayKL * 0.28).toFixed(1)} kL, adhering to diurnal baseline.`,
      whyItMatters: waterLeakActive
        ? 'Nocturnal loss depletes overhead cistern storage prior to morning peak rush, creating pressure collapse across sanitary risers and risking pump motor overheating.'
        : 'Hydrostatic balance maintains steady sanitary line pressure.',
      recommendedAction: waterLeakActive
        ? 'Inspect plumbing within 24 hours. Dispatch plumbing crew to check cistern flappers in B201–B212 and throttle Sectional Gate Valve B-2 by 50%.'
        : 'Perform scheduled acoustic sensor calibration on riser B-2.',
      estimatedImpact: waterLeakActive
        ? 'Saves 18,000 litres per week (eliminates ~₹27,200/month in utility waste).'
        : 'Maintains zero overhead pump overflow.',
      confidenceScore: 96,
      timestamp: 'Today at 05:40 AM',
      status: 'NEW',
      responsibleTeam: 'Hydro-Infrastructure & Plumbing Maintenance',
      urgencyScore: waterLeakActive ? 95 : 20,
      metricsSnapshot: {
        current: `${waterLeakFlowLPM} LPM continuous`,
        target: '0.8 LPM nominal standby',
        divergence: '+42% above baseline',
      },
    },
    {
      id: 'action-energy-hvac',
      category: 'ENERGY',
      priority: nightEnergyAnomalyActive ? 'HIGH' : 'LOW',
      title: nightEnergyAnomalyActive
        ? 'Academic Block A Nocturnal HVAC Chiller Curtailment'
        : 'Academic Block A Setback Confirmation',
      zone: 'Academic Block A',
      whatHappened: nightEnergyAnomalyActive
        ? `Central chiller AHU-01 drew a nighttime baseline load of ${energyNighttimeKWh} kW past midnight (+26% above nominal standby) with zero room occupancy.`
        : 'Academic Block A VRF system successfully engaged automated setback mode (26°C) at 10:00 PM.',
      whyItMatters: nightEnergyAnomalyActive
        ? 'Draws 285 kWh of non-productive grid electricity nightly, increasing utility overhead and adding ~233 kg CO₂ carbon emissions every day.'
        : 'Automated setback prevents excessive grid pull during non-class hours.',
      recommendedAction: nightEnergyAnomalyActive
        ? 'Deploy BACnet setpoint override shifting AHU-01 to setback mode (26°C) between 10:00 PM and 06:00 AM.'
        : 'Maintain automated setback schedule throughout academic term.',
      estimatedImpact: nightEnergyAnomalyActive
        ? 'Saves 285 kWh / day • Cuts ₹68,400 / month • Eliminates 7.0 tons CO₂ / year.'
        : 'Maintains optimal annual energy intensity below 85 kWh/m².',
      confidenceScore: 98,
      timestamp: 'Today at 03:15 AM',
      status: 'NEW',
      responsibleTeam: 'Electrical & BMS Automation Engineering',
      urgencyScore: nightEnergyAnomalyActive ? 88 : 15,
      metricsSnapshot: {
        current: `${energyNighttimeKWh} kW nocturnal draw`,
        target: '155 kW standby baseline',
        divergence: '+26% excess power',
      },
    },
    {
      id: 'action-waste-canteen',
      category: 'WASTE',
      priority: canteenFill >= 85 ? 'HIGH' : canteenFill >= 75 ? 'MEDIUM' : 'LOW',
      title: canteenFill >= 85
        ? 'Canteen Dining Hall Smart Bin Overflow Risk'
        : 'Canteen Organic Waste Scheduled Clearance',
      zone: 'Canteen',
      whatHappened:
        canteenFill >= 85
          ? `Ultrasonic depth sensors recorded bin fill at ${canteenFill}% (exceeding urgent 85% threshold), accumulating at +14%/hour post-lunch.`
          : `Canteen bin fill is at ${canteenFill}%, within manageable lunch capacity.`,
      whyItMatters:
        canteenFill >= 85
          ? `Bin is predicted to reach 95% overflow breach within ~${wasteOverflowEtaHours} hours, risking kitchen hygiene violations and cross-contamination.`
          : 'Timely transfer preserves anaerobic digestion quality in the biogas digester.',
      recommendedAction:
        canteenFill >= 85
          ? `Dispatch electric waste cart #2 immediately before 03:30 PM to clear container and feed organic scraps to Biogas Unit #1.`
          : 'Standard clearing scheduled for 04:30 PM shift change.',
      estimatedImpact:
        canteenFill >= 85
          ? `Prevents 100% spillover • Diverts ${wasteDivertedKg} kg food waste from landfill • Generates ~18.4 m³ clean methane gas.`
          : 'Consistent anaerobic digester feedstock generation.',
      confidenceScore: 92,
      timestamp: 'Today at 01:25 PM',
      status: 'NEW',
      responsibleTeam: 'Solid Waste & Campus Sanitation',
      urgencyScore: canteenFill >= 85 ? 85 : 45,
      metricsSnapshot: {
        current: `${canteenFill}% fill level`,
        target: '<70% safe operating headroom',
        divergence: `Overflow ETA in <${wasteOverflowEtaHours}h`,
      },
    },
    {
      id: 'action-air-traffic',
      category: 'AIR QUALITY',
      priority: airThresholdCrossed ? 'MEDIUM' : 'LOW',
      title: airThresholdCrossed
        ? 'Main Gate Transit Idling & Particulate Spikes'
        : 'Campus Ambient Air Microclimate Equilibrium',
      zone: 'Main Gate',
      whatHappened: airThresholdCrossed
        ? `PM2.5 concentration peaked at ${airPeakPM25} µg/m³ (exceeding safe threshold of ${safeThresholdPM25} µg/m³), with CO₂ reaching ${airPeakCO2} ppm during morning shuttle arrival rush.`
        : `Ambient air quality is within safe limits (PM2.5 ${airAvgPM25} µg/m³, CO₂ ${airAvgCO2} ppm).`,
      whyItMatters: airThresholdCrossed
        ? 'Sustained exposure above 60 µg/m³ causes student respiratory irritation and lowers campus microclimate air quality index.'
        : 'Tree canopy and vegetative buffer maintains clean breathing corridors.',
      recommendedAction: airThresholdCrossed
        ? 'Trigger digital signboards enforcing strict 2-minute engine idle cutoff for campus buses and activate entrance misting canopies.'
        : 'Continue ambient air monitoring and vegetative buffer maintenance.',
      estimatedImpact: airThresholdCrossed
        ? 'Reduces local particulate spike by 35% within 20 minutes of idle restriction.'
        : 'Maintains campus microclimate within CPCB Good/Satisfactory standards.',
      confidenceScore: 94,
      timestamp: 'Today at 08:45 AM',
      status: 'NEW',
      responsibleTeam: 'Security Operations & Environmental Health',
      urgencyScore: airThresholdCrossed ? 68 : 10,
      metricsSnapshot: {
        current: `${airPeakPM25} µg/m³ PM2.5 peak`,
        target: `<${safeThresholdPM25} µg/m³ CPCB safe limit`,
        divergence: `+${airPeakPM25 - safeThresholdPM25} µg/m³ particulate surge`,
      },
    },
    {
      id: 'action-equip-pump',
      category: 'EQUIPMENT',
      priority: 'MEDIUM',
      title: 'Variable Frequency Sump Pump HP-02 Thermal Overload Mitigation',
      zone: 'Utility Area',
      whatHappened: 'Thermal sensor on secondary bearing housing logged 54°C (+9°C above safe operating envelope) during continuous 14.2h runtime.',
      whyItMatters: 'Extended thermal overload degrades motor insulation class F, risking pump stator burnout and emergency reservoir refill delays.',
      recommendedAction: 'Rotate primary duty to standby Sump Pump HP-03 and inspect mechanical seal grease injection port.',
      estimatedImpact: 'Averts ₹45,000 motor rewind expenditure and ensures 100% water distribution uptime.',
      confidenceScore: 89,
      timestamp: 'Today at 11:10 AM',
      status: 'NEW',
      responsibleTeam: 'Mechanical Plant & Pumping Operations',
      urgencyScore: 65,
      metricsSnapshot: {
        current: '54°C bearing housing temp',
        target: '<45°C nominal operation',
        divergence: '+9°C thermal rise',
      },
    },
    {
      id: 'action-safe-hood',
      category: 'SAFETY',
      priority: 'HIGH',
      title: 'Laboratory Block Chemical Fume Hood Face Velocity Warning',
      zone: 'Laboratory Block',
      whatHappened: 'Exhauster Differential Pressure sensor on Fume Hood #4 registered face air velocity drop to 0.38 m/s (minimum safe standard: 0.50 m/s).',
      whyItMatters: 'Sub-standard capture velocity permits toxic solvent vapors to escape into student work perimeter during volatile distillation labs.',
      recommendedAction: 'Inspect belt tension on rooftop exhaust fan EX-04 and clear secondary HEPA pre-filter obstruction.',
      estimatedImpact: 'Restores certified 0.52 m/s capture velocity, achieving full OSHA/CPCB chemical lab compliance.',
      confidenceScore: 97,
      timestamp: 'Today at 10:24 AM',
      status: 'IN PROGRESS',
      responsibleTeam: 'Lab Safety & Industrial Hygiene',
      urgencyScore: 82,
      metricsSnapshot: {
        current: '0.38 m/s face velocity',
        target: '≥ 0.50 m/s safe capture standard',
        divergence: '-24% airflow deficit',
      },
    },
    {
      id: 'action-parking-ev',
      category: 'PARKING',
      priority: 'LOW',
      title: 'EV Solar Canopy Smart Charge Balancing',
      zone: 'Parking Area',
      whatHappened: '8 out of 12 Level-2 EV charging points actively drawing max 7.2 kW each during peak solar generation window.',
      whyItMatters: 'Peak solar generation at 380 kW allows charging EVs with 100% clean self-generated rooftop power without grid demand penalty.',
      recommendedAction: 'Engage dynamic smart-charging protocol prioritizing high-draw commercial shuttles over parked staff cars.',
      estimatedImpact: 'Utilizes 220 kWh of direct solar generation, avoiding ₹1,800 in daytime grid charges.',
      confidenceScore: 91,
      timestamp: 'Today at 12:15 PM',
      status: 'NEW',
      responsibleTeam: 'Renewable Microgrid Operations',
      urgencyScore: 35,
      metricsSnapshot: {
        current: '57.6 kW EV charging load',
        target: 'Direct solar matching',
        divergence: '100% clean offset achieved',
      },
    },
    {
      id: 'action-traffic-entry',
      category: 'TRAFFIC',
      priority: 'LOW',
      title: 'North Main Gate ANPR Staggered Queue Clearance',
      zone: 'Main Gate',
      whatHappened: 'Morning peak vehicle influx reached 142 vehicles/hour between 08:45 AM and 09:15 AM with average 2.8 min gate dwell time.',
      whyItMatters: 'Gate dwell times above 2.5 minutes cause vehicle spillback onto national access highway, triggering local traffic police alerts.',
      recommendedAction: 'Engage fast-track automated ANPR lane for pre-registered campus buses and electric carts.',
      estimatedImpact: 'Reduces queue dwell time by 55% from 2.8 min to 1.2 min per vehicle.',
      confidenceScore: 88,
      timestamp: 'Today at 09:10 AM',
      status: 'RESOLVED',
      responsibleTeam: 'Campus Security & Traffic Management',
      urgencyScore: 40,
      metricsSnapshot: {
        current: '2.8 min average dwell time',
        target: '< 1.5 min target dwell time',
        divergence: 'Queue cleared in 12 minutes',
      },
    },
  ];

  // 7-day Trailing Trend ending on this date
  const reportsWeekTrend = Array.from({ length: 7 }, (_, i) => {
    const trailingDate = new Date(year, month, day - (6 - i));
    const trailingStr = trailingDate.toISOString().split('T')[0];
    const trailingSeed = getDeterministicDateFactor(trailingStr, campusSeed);
    const dayName = trailingDate.toLocaleDateString('en-IN', { weekday: 'short' });
    const isWk = trailingDate.getDay() === 0 || trailingDate.getDay() === 6;
    const score = Math.min(96, Math.max(70, Math.round((isWk ? 86 : 81) + (trailingSeed - 0.5) * 8)));
    return {
      day: dayName,
      date: trailingDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      score: score,
      target: 80,
    };
  });

  const dateStatusLabel = isToday
    ? `● SIMULATED LIVE DATA — Updated ${activeTimeStr}`
    : `Historical Record — ${formattedDate}`;

  return {
    dateString,
    formattedDate,
    formattedLongDate,
    campusName: resolvedCampusName,
    campusId: campusObj.id,
    campusProfile: campusObj,
    isWeekend,
    isToday,
    dateStatusLabel,
    hourlyData,
    summary,
    campusHealth,
    campusZones: allBuildingsStatus,
    allBuildingsStatus,
    tilesData,
    priorityActions,
    priorityAlerts,
    crossDomainInsights,
    wasteBins,
    waterTanks,
    equipmentAssets,
    safetyIncidents,
    liveEvents,
    reportsWeekTrend,
    energyDomain,
    waterDomain,
    wasteDomain,
    airDomain,
    trafficDomain,
    parkingDomain,
    equipmentDomain,
    safetyDomain,
    emissionsDomain,
    climateDomain,
  };
}

/**
 * Historical Query Engine: Returns array of DailyHistoricalRecord across any selected date range
 * up to 90 days with deterministic data, campus-specific calculations, building filtering, and domain analytics.
 */
export function getHistoricalTelemetry(
  startDateStr: string,
  endDateStr: string,
  buildingFilter: CampusZone = 'Entire Facility',
  campusName: string = 'East Campus'
): DailyHistoricalRecord[] {
  const records: DailyHistoricalRecord[] = [];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  // Safety guard against infinite loops
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.min(90, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  for (let i = 0; i <= diffDays; i++) {
    const curr = new Date(start.getTime() + i * (1000 * 60 * 60 * 24));
    const dateStr = curr.toISOString().split('T')[0];
    const dayData = generateDaySensorData(dateStr, 0, campusName);

    // Calculate building-specific scaling if a specific building is selected
    let buildingScale = 1.0;
    if (buildingFilter !== 'Entire Facility') {
      const bldg = dayData.allBuildingsStatus.find(b => b.name === buildingFilter);
      if (bldg) {
        buildingScale = bldg.energyTodayKWh / Math.max(1, dayData.summary.energyTodayKWh);
      }
    }

    const energyKWh = Math.round(dayData.summary.energyTodayKWh * buildingScale);
    const solarKWh = Math.round(dayData.summary.solarGeneratedKWh * (buildingFilter === 'Academic Block B' ? 0.65 : buildingFilter === 'Entire Facility' ? 1.0 : 0.1));
    const waterKL = +(dayData.summary.waterTodayKL * buildingScale).toFixed(1);
    const wasteKg = Math.round(dayData.wasteDomain.todayKg * (buildingFilter === 'Canteen' ? 0.45 : buildingScale));
    const airPM25 = dayData.airDomain.pm25;
    const trafficCount = Math.round(dayData.trafficDomain.vehiclesToday * (buildingFilter === 'Main Gate' ? 1.0 : buildingScale));
    const parkingOccupancyPercent = dayData.parkingDomain.occupancyPercent;
    const emissionsTons = +(dayData.summary.emissionsTodayTons * buildingScale).toFixed(2);
    const costINR = Math.round(dayData.summary.costTodayINR * buildingScale);
    const sustainabilityScore = dayData.summary.sustainabilityScore;
    const activeAlertsCount = dayData.priorityAlerts.length;

    // Build complete 10-domain breakdown for this date & campus
    const hasNightAnomaly = (dayData.summary.energyNighttimeKWh || 0) > 180;
    const domains = {
      energy: {
        title: 'Energy Efficiency',
        value: `${energyKWh.toLocaleString()} kWh`,
        subValue: `Solar: ${solarKWh.toLocaleString()} kWh (${dayData.summary.solarOffsetPercent}% offset)`,
        status: hasNightAnomaly ? 'Night Base Anomaly' : 'Nominal Grid Load',
        details: `Peak demand: ${dayData.summary.energyPeakKW} kW at ${dayData.summary.energyPeakTime || '14:00'}. Standby base: ${dayData.energyDomain.nightBaseKW} kW. Estimated power spend: ₹${dayData.energyDomain.costEstimateINR.toLocaleString()}.`,
      },
      water: {
        title: 'Water Efficiency',
        value: `${waterKL.toLocaleString()} kL`,
        subValue: `Recycled: ${dayData.waterDomain.greywaterKL} kL STP (${dayData.waterDomain.greywaterOffsetPercent}% offset)`,
        status: dayData.summary.waterLeakActive ? 'Hostel B Flow Anomaly' : 'Balanced Distribution',
        details: `Live flow rate: ${dayData.waterDomain.currentFlowLPM} LPM. Sump storage level: ${dayData.waterDomain.sumpLevelPercent}%. Risers hydrostatic pressure: ${dayData.waterDomain.waterPressurePSI} PSI.`,
      },
      waste: {
        title: 'Waste Management',
        value: `${wasteKg.toLocaleString()} kg`,
        subValue: `Diverted: ${dayData.wasteDomain.divertedKg} kg (${dayData.wasteDomain.biogasM3} m³ methane)`,
        status: dayData.wasteDomain.binsAbove80Count > 0 ? `${dayData.wasteDomain.binsAbove80Count} Bins Above 80%` : 'All Bins Optimal',
        details: `Average IoT bin fill: ${dayData.wasteDomain.avgFillPercent}%. Overflow breach ETA: ${dayData.wasteDomain.overflowEtaHours}h in high-traffic dining zone.`,
      },
      air: {
        title: 'Air Quality',
        value: `${airPM25} µg/m³ PM2.5`,
        subValue: `AQI: ${dayData.airDomain.aqi} • CO₂: ${dayData.airDomain.co2} ppm`,
        status: dayData.airDomain.statusCategory,
        details: `Ambient PM10: ${dayData.airDomain.pm10} µg/m³. CPCB Safe Threshold: ${dayData.airDomain.safeThresholdPM25} µg/m³. Microclimate canopy vegetative buffer active.`,
      },
      traffic: {
        title: 'Traffic & Gate Mobility',
        value: `${trafficCount.toLocaleString()} Transits`,
        subValue: `In: ${dayData.trafficDomain.entriesToday} • Out: ${dayData.trafficDomain.exitsToday}`,
        status: `Level: ${dayData.trafficDomain.currentLevel}`,
        details: `ANPR boom barrier dwell time: ${dayData.trafficDomain.avgWaitTimeMinutes} min/vehicle. Morning peak transit period: ${dayData.trafficDomain.peakPeriod}.`,
      },
      parking: {
        title: 'Parking & EV Charging',
        value: `${parkingOccupancyPercent}% Occupancy`,
        subValue: `${dayData.parkingDomain.occupiedSpaces} / ${dayData.parkingDomain.totalSpaces} Bays`,
        status: parkingOccupancyPercent >= 90 ? 'Near Capacity' : 'Headroom Available',
        details: `Staff bays: ${dayData.parkingDomain.staffOccupancyPercent}%, Student bays: ${dayData.parkingDomain.studentOccupancyPercent}%, Visitor bays: ${dayData.parkingDomain.visitorOccupancyPercent}%. 12/12 solar EV charging ports active.`,
      },
      equipment: {
        title: 'Equipment Health & Usage',
        value: `${dayData.equipmentDomain.avgHealthScore}% Health`,
        subValue: `${dayData.equipmentDomain.healthyCount} / ${dayData.equipmentDomain.totalAssets} Online`,
        status: dayData.equipmentDomain.attentionCount > 0 ? `${dayData.equipmentDomain.attentionCount} Assets Under Watch` : 'All Optimal',
        details: `Critical assets monitored: Chillers, VFD Sump Pumps, Diesel Gensets, 11kV Substations, and Aeration Blowers. Work orders due: ${dayData.equipmentDomain.maintenanceDueCount}.`,
      },
      safety: {
        title: 'Campus Safety & Risk',
        value: `${dayData.safetyDomain.activeIncidentsCount} Active Incident`,
        subValue: `${dayData.safetyDomain.incidentsTodayCount} Total Logged`,
        status: dayData.safetyDomain.highPriorityCount > 0 ? 'High Priority Alert' : 'Routine Guard',
        details: `Campus EHS sensor surveillance active. Incident response SLA: <8 minutes average. Zero hazardous chemical breach across science facilities.`,
      },
      emissions: {
        title: 'Carbon & Emissions',
        value: `${emissionsTons} t CO₂`,
        subValue: `Offset: ${dayData.emissionsDomain.solarAvoidedKgCO2} kg CO₂`,
        status: dayData.emissionsDomain.dailyChangePercent > 5 ? 'Scope 2 Spike' : 'Decarbonizing Pace',
        details: `Grid carbon intensity: 0.82 kg/kWh. 30-day emission trajectory: ${dayData.emissionsDomain.monthlyTrend}. Net campus zero-carbon glide path on target.`,
      },
      climate: {
        title: 'Climate & Microclimate',
        value: `${dayData.climateDomain.temperatureC}°C`,
        subValue: `Humidity: ${dayData.climateDomain.humidityPercent}% • Wind: ${dayData.climateDomain.windKmH} km/h`,
        status: dayData.climateDomain.condition,
        details: `Heat Index: ${dayData.climateDomain.heatIndex}. Rain probability: ${dayData.climateDomain.rainProbPercent}%. Facility advisory: ${dayData.climateDomain.facilityImpactNotice}`,
      },
    };

    records.push({
      date: dateStr,
      formattedDate: dayData.formattedDate,
      dayOfWeek: curr.toLocaleDateString('en-IN', { weekday: 'short' }),
      campusName: dayData.campusName,
      campusId: dayData.campusId,
      isWeekend: dayData.isWeekend,
      energyKWh,
      solarKWh,
      waterKL,
      wasteKg,
      airPM25,
      trafficCount,
      parkingOccupancyPercent,
      emissionsTons,
      costINR,
      sustainabilityScore,
      activeAlertsCount,
      domains,
    });
  }

  return records;
}
