// PRAGYADRISHTI Database Store & Query Interface
// Grounded on pragyadrishti_seven_day (5).sql

export interface CampusHourlyMetric {
  id: number;
  timestamp: string; // '2026-10-05 00:00:00' to '2026-10-11 23:00:00'
  campus_id: 'north' | 'south' | 'east' | 'west';
  campus_name: string;
  energy_kwh: number;
  peak_demand_kw: number;
  current_power_kw: number;
  solar_generation_kwh: number;
  net_energy_kwh: number;
  water_consumption_kl: number;
  water_flow_lpm: number;
  water_baseline_kl: number;
  water_tank_level_pct: number;
  water_leakage_indicator: 'YES' | 'NO';
  waste_generated_kg: number;
  wet_waste_pct: number;
  dry_waste_pct: number;
  recyclable_waste_pct: number;
  pm25_ug_m3: number;
  co2_ppm: number;
  traffic_entries: number;
  parking_capacity: number;
  parking_occupied: number;
  parking_available: number;
  parking_occupancy_pct: number;
  equipment_health_pct: number;
  equipment_status: string;
  safety_incident_count: number;
  safety_incident_severity: string;
  emission_factor_kgco2e_per_kwh: number;
  estimated_emissions_kgco2e: number;
  temperature_c: number;
  humidity_pct: number;
}

export interface EquipmentHourlyMetric {
  id: number;
  timestamp: string;
  campus_id: 'north' | 'south' | 'east' | 'west';
  equipment_id: string; // 'HVAC-01' | 'PUMP-01' | 'GEN-01'
  equipment_type: string;
  location: string;
  operating_status: string;
  runtime_hours: number;
  load_pct: number;
  temperature_c: number;
  health_score_pct: number;
  last_maintenance_date: string;
  maintenance_status: string;
}

export interface ThresholdConfig {
  parameter: string;
  normal_range: string;
  warning_range: string;
  critical_range: string;
  unit: string;
  note: string;
}

export interface SafetyIncident {
  incident_id: string;
  campus_id: string;
  timestamp: string;
  severity: string;
  location: string;
  description: string;
  assigned_officer: string;
  status: string;
}

export const THRESHOLD_CONFIGS: Record<string, ThresholdConfig> = {
  energy_daily: {
    parameter: 'energy_daily',
    normal_range: '300-700',
    warning_range: '>700-850',
    critical_range: '>850',
    unit: 'kWh/day',
    note: 'Demo operating bands',
  },
  water_daily: {
    parameter: 'water_daily',
    normal_range: '12-20',
    warning_range: '>20-24',
    critical_range: '>24',
    unit: 'kL/day',
    note: 'Demo operating bands',
  },
  waste_daily: {
    parameter: 'waste_daily',
    normal_range: '40-80',
    warning_range: '>80-110',
    critical_range: '>110',
    unit: 'kg/day',
    note: 'Demo operating bands',
  },
  pm25: {
    parameter: 'pm25',
    normal_range: '0-35',
    warning_range: '>35-60',
    critical_range: '>60',
    unit: 'µg/m³',
    note: 'Averaging period matters',
  },
  traffic_daily: {
    parameter: 'traffic_daily',
    normal_range: '250-600',
    warning_range: '>600-800',
    critical_range: '>800',
    unit: 'entries/day',
    note: 'Demo operating bands',
  },
  parking_occupancy: {
    parameter: 'parking_occupancy',
    normal_range: '20-80',
    warning_range: '>80-90',
    critical_range: '>90',
    unit: '%',
    note: 'Occupancy bands',
  },
  equipment_health: {
    parameter: 'equipment_health',
    normal_range: '80-100',
    warning_range: '60-79',
    critical_range: '<60',
    unit: '%',
    note: 'Safety-critical failures need separate escalation',
  },
  safety_incidents: {
    parameter: 'safety_incidents',
    normal_range: '0',
    warning_range: 'Any reported incident',
    critical_range: 'Severe incident',
    unit: 'count/severity',
    note: 'Incident review policy',
  },
  emissions_factor: {
    parameter: 'emissions_factor',
    normal_range: '0.70',
    warning_range: 'Configurable',
    critical_range: 'Configurable',
    unit: 'kgCO2e/kWh',
    note: 'Demo placeholder; verify before real reporting',
  },
  climate_temperature: {
    parameter: 'climate_temperature',
    normal_range: 'Configurable',
    warning_range: 'Configurable',
    critical_range: 'Configurable',
    unit: '°C',
    note: 'Location/season dependent',
  },
};

// Currently supplied safety incidents table is empty in the dataset
export const SAFETY_INCIDENTS_DATABASE: SafetyIncident[] = [];
