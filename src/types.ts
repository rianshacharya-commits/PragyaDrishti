export type CampusZone =
  | 'Entire Facility'
  | 'Administration Block'
  | 'Academic Block A'
  | 'Academic Block B'
  | 'Laboratory Block'
  | 'Library'
  | 'Hostel A'
  | 'Hostel B'
  | 'Canteen'
  | 'Parking Area'
  | 'Parking Zone'
  | 'Main Gate'
  | 'Utility Area'
  | 'Sports Complex';

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'critical' | 'warning' | 'info' | 'Urgent' | 'Watch' | 'Normal';

export type DomainCategory =
  | 'ENERGY'
  | 'WATER'
  | 'WASTE'
  | 'AIR QUALITY'
  | 'TRAFFIC'
  | 'PARKING'
  | 'EQUIPMENT'
  | 'SAFETY'
  | 'EMISSIONS'
  | 'CLIMATE'
  | 'energy'
  | 'water'
  | 'waste'
  | 'air'
  | 'traffic'
  | 'parking'
  | 'equipment'
  | 'safety'
  | 'emissions'
  | 'climate';

export type HealthMetricId =
  | 'energy'
  | 'water'
  | 'waste'
  | 'air'
  | 'traffic'
  | 'parking'
  | 'equipment'
  | 'safety'
  | 'emissions'
  | 'climate';

export const HEALTH_METRIC_SLUGS: Record<HealthMetricId, string> = {
  energy: 'energy-efficiency',
  water: 'water-efficiency',
  waste: 'waste-management',
  air: 'air-quality',
  traffic: 'traffic',
  parking: 'parking',
  equipment: 'equipment-usage',
  safety: 'safety',
  emissions: 'emissions',
  climate: 'climate',
};

export const SLUG_TO_HEALTH_METRIC: Record<string, HealthMetricId> = {
  'energy-efficiency': 'energy',
  'electricity-consumption': 'energy',
  'energy': 'energy',
  'water-efficiency': 'water',
  'water-conservation': 'water',
  'water-usage': 'water',
  'water': 'water',
  'waste-management': 'waste',
  'waste-diversion': 'waste',
  'waste-generation': 'waste',
  'waste': 'waste',
  'air-quality': 'air',
  'air': 'air',
  'traffic': 'traffic',
  'parking': 'parking',
  'equipment-usage': 'equipment',
  'equipment': 'equipment',
  'safety-incidents': 'safety',
  'safety': 'safety',
  'emissions': 'emissions',
  'climate-related-conditions': 'climate',
  'climate': 'climate',
  'environmental-conditions': 'climate',
};

export type AiInsightItem = ExplainableAiAction;

export interface OperationalAlert {
  id: string;
  title: string;
  zone: CampusZone;
  severity: AlertSeverity;
  category: DomainCategory;
  timestamp: string;
  metricValue: string;
  baselineValue: string;
  difference?: string;
  explanation: string;
  recommendedAction?: string;
  recommendation?: string; // legacy alias
  responsibleTeam?: string;
  assignedTeam?: string; // legacy alias
  estimatedImpact: string;
  actionTaken?: boolean;
}

export interface ZoneMetric {
  zone: CampusZone;
  status?: 'HEALTHY' | 'ATTENTION' | 'CRITICAL';
  energyTodayKWh: number;
  energyNighttimeKWh?: number;
  energyPeakKW: number;
  energyCurrentKW?: number;
  waterTodayKL: number;
  waterBaselineKL: number;
  waterCurrentLPM?: number;
  wasteBinsTotal: number;
  wasteBinsAtRisk: number;
  avgBinFillPercent: number;
  pm25: number;
  co2?: number;
  aqiCategory: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  solarGeneratedKWh?: number;
  activeIncidentsCount?: number;
  equipmentHealthAvg?: number;
}

export interface HourlyDataPoint {
  hour: string; // "00:00", "04:00", etc.
  time: string;
  hourNum: number;
  energyKWh: number;
  solarKWh: number;
  netLoadKW: number;
  waterKL: number;
  waterFlowLPM: number;
  pm25: number;
  co2: number;
  wasteFillAvg: number;
  trafficCount: number;
  parkingOccupancyPercent: number;
  temperatureC: number;
  isAnomalyHour?: boolean;
}

export interface WasteBin {
  id: string;
  location: CampusZone;
  specificSpot: string;
  category: 'Organic / Wet' | 'Dry Recyclable' | 'Hazardous / E-Waste' | 'Paper & Cardboard';
  fillPercentage: number;
  hoursUntilOverflow: number;
  batteryPercent: number;
  lastEmptied: string;
  status: 'NORMAL' | 'NEAR FULL' | 'OVERFLOW RISK';
  fillRatePerHour?: number;
}

export interface WaterTank {
  id: string;
  name: string;
  zone: CampusZone;
  capacityKL: number;
  currentLevelKL: number;
  fillPercentage: number;
  flowRateLPM: number;
  waterPressurePSI: number;
  leakRisk: 'Low' | 'Moderate' | 'High';
}

export interface EquipmentAsset {
  id: string;
  name: string;
  category: 'HVAC' | 'Pumps' | 'Generators' | 'Electrical Panels' | 'Elevators' | 'Renewables' | 'STP';
  location: CampusZone;
  status: 'RUNNING' | 'STANDBY' | 'ATTENTION' | 'MAINTENANCE';
  healthScore: number; // 0-100
  runtimeHours: number;
  loadPercent: number;
  temperatureC: number;
  lastMaintenance: string;
  maintenanceStatus: 'OPTIMAL' | 'DUE SOON' | 'OVERDUE' | 'IN SERVICE';
  criticality: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface SafetyIncident {
  id: string;
  type: string;
  location: CampusZone;
  severity: AlertSeverity;
  time: string;
  status: 'Reported' | 'Under Investigation' | 'Containment in Progress' | 'Resolved';
  description: string;
  assignedOfficer: string;
}

export interface SustainabilityPillar {
  name: string;
  score: number; // 0-100
  weight: number; // percentage
  target: number;
  metric: string;
  status: 'Ahead' | 'On Track' | 'Needs Attention';
  highlights: string[];
}

export interface SimulatorLever {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  value: number; // custom slider or toggle
  min: number;
  max: number;
  unit: string;
  energySavingsKWh: (val: number) => number;
  waterSavingsKL: (val: number) => number;
  wasteReductionKg: (val: number) => number;
  carbonOffsetTons: (val: number) => number;
  costSavingsINR: (val: number) => number;
  scoreBonus: (val: number) => number;
}

export interface ExplainableAiAction {
  id: string;
  priority?: AlertSeverity;
  category?: DomainCategory;
  location?: CampusZone;
  issue?: string;
  currentValue?: string;
  baseline?: string;
  difference?: string;
  detectionTime?: string;
  possibleCause?: string;
  prediction?: string;
  recommendedAction?: string;
  responsibleTeam?: string;
  confidence?: number; // 0-100
  confidenceScore?: number; // 0-100 alias
  expectedImpact?: string;
  estimatedImpact?: string; // alias
  status?: 'NEW' | 'ACKNOWLEDGED' | 'IN PROGRESS' | 'RESOLVED' | 'DISMISSED';
  priorityScore?: number; // calculated multi-attribute score
  urgencyScore?: number; // alias
  whyPrioritized?: string;
  crossDomainContext?: string;
  type?: string;
  urgency?: string;
  content?: string;
  actionableStep?: string;
  projectedSaving?: string;
  date?: string;
  metricsSnapshot?: {
    current: string;
    target: string;
    divergence: string;
  };
  // Backward compatibility with existing views
  title: string;
  whatHappened?: string;
  whyItMatters?: string;
  domain?: 'energy' | 'water' | 'waste' | 'air' | 'traffic' | 'parking' | 'equipment' | 'safety' | 'emissions' | 'climate';
  zone?: CampusZone;
  timestamp?: string;
  completed?: boolean;
}

export interface CrossDomainInsight {
  id: string;
  domains: DomainCategory[];
  title: string;
  correlation: string;
  finding: string;
  evidence: string;
  recommendation: string;
  confidence: number;
  impactLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export interface DailyDomainSummary {
  energy: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  water: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  waste: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  air: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  traffic: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  parking: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  equipment: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  safety: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  emissions: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
  climate: {
    title: string;
    value: string;
    subValue: string;
    status: string;
    details: string;
  };
}

export interface DailyHistoricalRecord {
  date: string; // YYYY-MM-DD
  formattedDate: string;
  dayOfWeek?: string;
  campusName?: string;
  campusId?: CampusId;
  isWeekend: boolean;
  energyKWh: number;
  solarKWh: number;
  netEnergyKWh?: number;
  energyCostINR?: number;
  costINR?: number;
  waterKL: number;
  greywaterKL?: number;
  wasteKg: number;
  wasteDivertedKg?: number;
  airAvgPM25?: number;
  airPM25?: number;
  airPeakPM25?: number;
  airAQICategory?: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor';
  trafficVehicles?: number;
  trafficCount?: number;
  parkingMaxOccupancy?: number;
  parkingOccupancyPercent?: number;
  equipmentAvgHealth?: number;
  activeIncidents?: number;
  activeAlertsCount?: number;
  emissionsTonsCO2?: number;
  emissionsTons?: number;
  sustainabilityScore: number;
  healthStatus?: 'HEALTHY' | 'ATTENTION REQUIRED' | 'CRITICAL';
  domains?: DailyDomainSummary;
}

export type CampusId = 'north' | 'south' | 'east' | 'west';

export interface CampusDataProfile {
  id: CampusId;
  name: string;
  shortCode: string;
  status: 'Healthy' | 'Attention Required' | 'Warning' | 'Warning - Action Required';
  statusColor: string;
  statusBadgeBg: string;
  statusBorderColor: string;
  description: string;
  factor: number;
  totalAreaSqFt: string;
  activeBuildings: number;
  occupancyCount: number;
  baseLoadKW: number;
  baseWaterFlowLPM: number;
  solarCapacityKW: number;
  wasteBinsCount: number;
  sustainabilityRating: number;
  facilityLead: string;
  contactEmail: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: string;
  loginTime: string;
  provider: 'firebase' | 'google' | 'password';
  campusAccess: CampusId[];
}
