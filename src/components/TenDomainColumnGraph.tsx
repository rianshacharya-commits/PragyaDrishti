import React, { useState, useMemo } from 'react';
import {
  Zap,
  Droplets,
  Trash2,
  Wind,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  Factory,
  CloudSun,
  Calendar,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  Maximize2,
  FileSpreadsheet,
} from 'lucide-react';
import { HealthMetricId } from '../types';
import { useSensorData } from '../context/SensorDataContext';

export interface DomainDayDataPoint {
  dayId: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu';
  dayLabel: string;
  dateStr: string;
  isToday: boolean;
  generated: number; // Green column
  consumed: number;  // Red (inefficient) or Deep Orange (efficient)
  target: number;    // Target benchmark threshold
  unit: string;
  isEfficient: boolean;
  efficiencyScorePercent: number;
  note: string;
}

export interface DomainReportMetadata {
  id: HealthMetricId;
  title: string;
  category: string;
  unit: string;
  icon: React.ElementType;
  generationName: string;
  consumptionName: string;
  targetDescription: string;
  benchmarkValue: number;
  efficiencyConditionExplanation: string;
}

interface TenDomainColumnGraphProps {
  selectedRange?: string;
  onNavigateDomain?: (domainId: HealthMetricId) => void;
}

export const TenDomainColumnGraph: React.FC<TenDomainColumnGraphProps> = ({
  selectedRange = 'Recent 5 Days',
  onNavigateDomain,
}) => {
  const { dayData } = useSensorData();

  // Active view mode: 'single' (focused deep-dive) vs 'grid' (all 10 domains side-by-side)
  const [displayMode, setDisplayMode] = useState<'single' | 'grid'>('single');
  // Selected domain for the single view
  const [activeDomain, setActiveDomain] = useState<HealthMetricId>('energy');
  // Hovered day for interactive inspection
  const [hoveredPoint, setHoveredPoint] = useState<DomainDayDataPoint | null>(null);

  // 10 Domains Definitions
  const domainMetadata: Record<HealthMetricId, DomainReportMetadata> = useMemo(() => ({
    energy: {
      id: 'energy',
      title: 'Electricity Consumption',
      category: 'Power & Solar PV Grid',
      unit: 'kWh',
      icon: Zap,
      generationName: 'Solar PV Clean Generation',
      consumptionName: 'Campus Utility Demand',
      targetDescription: 'Target Cap: ≤ 4,200 kWh (≥ 30% Solar Harvest)',
      benchmarkValue: 4200,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when consumed ≤ 4,200 kWh or solar offset ≥ 30%; Inefficient (Red) when exceeding 4,200 kWh.',
    },
    water: {
      id: 'water',
      title: 'Water Usage',
      category: 'Hydro Harvesting & Inflow',
      unit: 'kL',
      icon: Droplets,
      generationName: 'Rainwater & STP Reclaimed Harvest',
      consumptionName: 'Freshwater Inflow Draw',
      targetDescription: 'Target Cap: ≤ 240 kL (≥ 70 kL Recycled)',
      benchmarkValue: 240,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when consumed ≤ 240 kL; Inefficient (Red) during leakage or excessive demand > 240 kL.',
    },
    waste: {
      id: 'waste',
      title: 'Waste Generation',
      category: 'Solid Waste & Diversion',
      unit: 'kg',
      icon: Trash2,
      generationName: 'Recycled & Composted Biogas Yield',
      consumptionName: 'Landfill Waste Incurred',
      targetDescription: 'Target Cap: ≤ 500 kg (≥ 300 kg Diverted)',
      benchmarkValue: 500,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when landfill waste ≤ 500 kg; Inefficient (Red) when waste exceeds 500 kg.',
    },
    air: {
      id: 'air',
      title: 'Air Quality & Ventilation',
      category: 'HVAC Filtration & AQI',
      unit: 'AQI Index',
      icon: Wind,
      generationName: 'Clean Air Purified Equivalent Volume',
      consumptionName: 'Particulate Burden / AQI Exposure',
      targetDescription: 'Target Cap: ≤ 60 AQI Exposure',
      benchmarkValue: 60,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when AQI ≤ 60; Inefficient (Red) when particulate ingress AQI > 60.',
    },
    traffic: {
      id: 'traffic',
      title: 'Traffic & Mobility',
      category: 'Campus Transit Throughput',
      unit: 'Vehicles',
      icon: Car,
      generationName: 'Electric Shuttle & Clean Trips Provided',
      consumptionName: 'Combustion Vehicle Ingress',
      targetDescription: 'Target Cap: ≤ 350 Combustion Trips',
      benchmarkValue: 350,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when vehicle congestion ≤ 350; Inefficient (Red) during gate bottleneck > 350.',
    },
    parking: {
      id: 'parking',
      title: 'Parking & EV Charging',
      category: 'Bay Utilization & Power',
      unit: '% Occupancy',
      icon: CircleParking,
      generationName: 'Solar EV Charging Power (kWh/10)',
      consumptionName: 'Total Bay Occupancy Demand',
      targetDescription: 'Target Cap: ≤ 85% Bay Occupancy',
      benchmarkValue: 85,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when occupancy ≤ 85%; Inefficient (Red) when overcrowded > 85%.',
    },
    equipment: {
      id: 'equipment',
      title: 'Equipment Usage & Reliability',
      category: 'Mechanical Assets & Motors',
      unit: 'Strain Hours',
      icon: Cpu,
      generationName: 'Optimized Uptime Yield Hours',
      consumptionName: 'Peak Mechanical Strain Run-Hours',
      targetDescription: 'Target Cap: ≤ 16.0 Peak Strain Hours',
      benchmarkValue: 16.0,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when motor stress hours ≤ 16.0; Inefficient (Red) when thermal strain > 16.0 hrs.',
    },
    safety: {
      id: 'safety',
      title: 'Safety Incidents & Audits',
      category: 'EHS & Hazard Sentinel',
      unit: 'Audit Pts',
      icon: ShieldAlert,
      generationName: 'Preventive Audits & Closed Hazards',
      consumptionName: 'Active Risk Exposure / Incidents',
      targetDescription: 'Target Cap: ≤ 1 Active Incident / Hazard',
      benchmarkValue: 1,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when active risk points ≤ 1; Inefficient (Red) when safety alerts > 1.',
    },
    emissions: {
      id: 'emissions',
      title: 'Carbon Emissions & Offsets',
      category: 'GHG Scope 1 & 2 Accounting',
      unit: 'Tons CO₂e',
      icon: Factory,
      generationName: 'Clean Avoided Offsets (Tons)',
      consumptionName: 'Gross Scope 1 & 2 Emitted',
      targetDescription: 'Target Cap: ≤ 3.50 Tons CO₂e',
      benchmarkValue: 3.5,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when emitted ≤ 3.50 T; Inefficient (Red) when emissions budget exceeded > 3.50 T.',
    },
    climate: {
      id: 'climate',
      title: 'Climate Related Conditions',
      category: 'Microclimate & Resilience',
      unit: 'Heat Index Hrs',
      icon: CloudSun,
      generationName: 'Passive Thermal Comfort Relief Hours',
      consumptionName: 'Heat Stress & Heavy Chiller Load',
      targetDescription: 'Target Cap: ≤ 12.0 Thermal Stress Hours',
      benchmarkValue: 12.0,
      efficiencyConditionExplanation: 'Efficient (Deep Orange) when heat stress hours ≤ 12.0; Inefficient (Red) when heat stress > 12.0 hrs.',
    },
  }), []);

  // Compute 5-day data for ALL 10 DOMAINS anchored to real dayData
  const allDomainsData = useMemo<Record<HealthMetricId, DomainDayDataPoint[]>>(() => {
    // Live anchor values for Day 5 (Today • 24 Sep)
    const liveEnergyGen = dayData.summary.solarGeneratedKWh;
    const liveEnergyCon = dayData.summary.energyTodayKWh;
    const liveWaterGen = dayData.summary.greywaterKL;
    const liveWaterCon = dayData.summary.waterTodayKL;
    const liveWasteGen = dayData.summary.wasteDivertedKg;
    const liveWasteCon = Math.round(dayData.summary.wasteDivertedKg * 1.55);
    const liveAirGen = 84;
    const liveAirCon = Math.round(dayData.summary.airAvgPM25 * 1.45);
    const liveTrafficGen = 195;
    const liveTrafficCon = dayData.trafficDomain.vehiclesToday;
    const liveParkingGen = 48;
    const liveParkingCon = dayData.parkingDomain.occupancyPercent;
    const liveEquipmentGen = Math.round(dayData.equipmentDomain.avgHealthScore * 0.22);
    const liveEquipmentCon = Math.round((100 - dayData.equipmentDomain.avgHealthScore) * 1.2 + 8);
    const liveSafetyGen = 14;
    const liveSafetyCon = dayData.safetyDomain.activeIncidentsCount * 2 || 1;
    const liveEmissionsGen = parseFloat((dayData.emissionsDomain.solarAvoidedKgCO2 / 1000).toFixed(2));
    const liveEmissionsCon = parseFloat(dayData.emissionsDomain.todayTonsCO2.toFixed(2));
    const liveClimateGen = 8.5;
    const liveClimateCon = parseFloat((dayData.climateDomain.temperatureC * 0.38).toFixed(1));

    return {
      energy: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 1520,
          consumed: 3890,
          target: 4200,
          unit: 'kWh',
          isEfficient: true, // 3890 <= 4200 -> Deep Orange
          efficiencyScorePercent: 39.1,
          note: 'Sunday low facility baseline. Solar self-sufficiency peaked at 39.1%.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 1380,
          consumed: 4480,
          target: 4200,
          unit: 'kWh',
          isEfficient: false, // 4480 > 4200 -> Red (Used more / Inefficient)
          efficiencyScorePercent: 30.8,
          note: 'Monday lab resumption caused peak draw exceeding target cap (4,480 kWh).',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 1440,
          consumed: 4350,
          target: 4200,
          unit: 'kWh',
          isEfficient: false, // 4350 > 4200 -> Red
          efficiencyScorePercent: 33.1,
          note: 'Chiller ramp-up during afternoon lecture hours exceeded target threshold.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 1510,
          consumed: 4180,
          target: 4200,
          unit: 'kWh',
          isEfficient: true, // 4180 <= 4200 -> Deep Orange
          efficiencyScorePercent: 36.1,
          note: 'Automated chiller setback brought consumption down within sustainable target cap.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveEnergyGen,
          consumed: liveEnergyCon,
          target: 4200,
          unit: 'kWh',
          isEfficient: liveEnergyCon <= 4200,
          efficiencyScorePercent: parseFloat(((liveEnergyGen / (liveEnergyCon || 1)) * 100).toFixed(1)),
          note: liveEnergyCon <= 4200
            ? 'Today telemetry is operating efficiently within the 4,200 kWh benchmark.'
            : 'Today telemetry shows heavy demand pacing above the 4,200 kWh benchmark.',
        },
      ],
      water: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 82,
          consumed: 195,
          target: 240,
          unit: 'kL',
          isEfficient: true, // 195 <= 240 -> Deep Orange
          efficiencyScorePercent: 42.1,
          note: 'Hostel greywater recycling was optimal; fresh municipal draw was light.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 78,
          consumed: 258,
          target: 240,
          unit: 'kL',
          isEfficient: false, // 258 > 240 -> Red (Inefficient leak / surge)
          efficiencyScorePercent: 30.2,
          note: 'Hostel B plumbing leak caused excess municipal water draw exceeding 240 kL.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 85,
          consumed: 248,
          target: 240,
          unit: 'kL',
          isEfficient: false, // 248 > 240 -> Red
          efficiencyScorePercent: 34.3,
          note: 'Cooling tower replenishment cycle pushed freshwater draw slightly over target.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 91,
          consumed: 228,
          target: 240,
          unit: 'kL',
          isEfficient: true, // 228 <= 240 -> Deep Orange
          efficiencyScorePercent: 39.9,
          note: 'Leak isolation valve closed. STP treated effluent supplied 91 kL to irrigation.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveWaterGen,
          consumed: liveWaterCon,
          target: 240,
          unit: 'kL',
          isEfficient: liveWaterCon <= 240,
          efficiencyScorePercent: parseFloat(((liveWaterGen / (liveWaterCon || 1)) * 100).toFixed(1)),
          note: liveWaterCon <= 240
            ? 'Hydraulic monitoring shows optimal pressure and consumption under benchmark.'
            : 'Hydraulic flow alerts active; municipal intake running above standard cap.',
        },
      ],
      waste: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 340,
          consumed: 410,
          target: 500,
          unit: 'kg',
          isEfficient: true, // 410 <= 500 -> Deep Orange
          efficiencyScorePercent: 82.9,
          note: '82.9% organic diversion achieved via canteen composting.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 290,
          consumed: 540,
          target: 500,
          unit: 'kg',
          isEfficient: false, // 540 > 500 -> Red (excess landfill waste)
          efficiencyScorePercent: 53.7,
          note: 'Packaging waste surge from deliveries exceeded the 500 kg landfill target.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 310,
          consumed: 490,
          target: 500,
          unit: 'kg',
          isEfficient: true, // 490 <= 500 -> Deep Orange
          efficiencyScorePercent: 63.3,
          note: 'Segregation compliance at academic bins restored landfill waste within target.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 330,
          consumed: 460,
          target: 500,
          unit: 'kg',
          isEfficient: true, // 460 <= 500 -> Deep Orange
          efficiencyScorePercent: 71.7,
          note: 'Canteen biogas plant digested 330 kg of segregated organic feed.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveWasteGen,
          consumed: liveWasteCon,
          target: 500,
          unit: 'kg',
          isEfficient: liveWasteCon <= 500,
          efficiencyScorePercent: parseFloat(((liveWasteGen / (liveWasteCon || 1)) * 100).toFixed(1)),
          note: liveWasteCon <= 500
            ? 'Waste streams segregated effectively with high resource recovery.'
            : 'Landfill bin accumulation warning active.',
        },
      ],
      air: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 88,
          consumed: 46,
          target: 60,
          unit: 'AQI Index',
          isEfficient: true, // 46 <= 60 -> Deep Orange
          efficiencyScorePercent: 91.2,
          note: 'Clear Sunday breeze. Ambient AQI 46 with clean mechanical ventilation.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 82,
          consumed: 68,
          target: 60,
          unit: 'AQI Index',
          isEfficient: false, // 68 > 60 -> Red (excess particulate)
          efficiencyScorePercent: 62.5,
          note: 'Heavy arterial road morning traffic pushed indoor PM2.5 past 60 AQI.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 84,
          consumed: 64,
          target: 60,
          unit: 'AQI Index',
          isEfficient: false, // 64 > 60 -> Red
          efficiencyScorePercent: 67.2,
          note: 'Stagnant weather inversion maintained PM2.5 elevated above target.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 90,
          consumed: 52,
          target: 60,
          unit: 'AQI Index',
          isEfficient: true, // 52 <= 60 -> Deep Orange
          efficiencyScorePercent: 88.0,
          note: 'Automated MERV-14 HVAC filtration scrubbed classroom air down to 52 AQI.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveAirGen,
          consumed: liveAirCon,
          target: 60,
          unit: 'AQI Index',
          isEfficient: liveAirCon <= 60,
          efficiencyScorePercent: Math.max(30, 100 - liveAirCon),
          note: liveAirCon <= 60
            ? 'Clean air indices nominal across all 8 micro-zones.'
            : 'Elevated particulate load detected; HVAC fan scrub speed increased.',
        },
      ],
      traffic: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 160,
          consumed: 180,
          target: 350,
          unit: 'Vehicles',
          isEfficient: true, // 180 <= 350 -> Deep Orange
          efficiencyScorePercent: 88.8,
          note: 'Weekend light traffic with EV shuttles handling 88.8% of internal transit.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 210,
          consumed: 395,
          target: 350,
          unit: 'Vehicles',
          isEfficient: false, // 395 > 350 -> Red (Bottleneck traffic)
          efficiencyScorePercent: 53.1,
          note: 'Morning rush at Main Gate reached 395 vehicles, causing idling queues.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 205,
          consumed: 375,
          target: 350,
          unit: 'Vehicles',
          isEfficient: false, // 375 > 350 -> Red
          efficiencyScorePercent: 54.6,
          note: 'Evening guest seminar generated extra vehicle influx over 350.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 220,
          consumed: 330,
          target: 350,
          unit: 'Vehicles',
          isEfficient: true, // 330 <= 350 -> Deep Orange
          efficiencyScorePercent: 66.6,
          note: 'Staggered gate timing and EV buggy dispatch kept throughput under 350.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveTrafficGen,
          consumed: liveTrafficCon,
          target: 350,
          unit: 'Vehicles',
          isEfficient: liveTrafficCon <= 350,
          efficiencyScorePercent: parseFloat(((liveTrafficGen / (liveTrafficCon || 1)) * 100).toFixed(1)),
          note: liveTrafficCon <= 350
            ? 'Smooth gate throughput with zero queue congestion.'
            : 'Gate delay elevated above nominal 5-minute threshold.',
        },
      ],
      parking: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 42,
          consumed: 38,
          target: 85,
          unit: '% Occupancy',
          isEfficient: true, // 38 <= 85 -> Deep Orange
          efficiencyScorePercent: 95.0,
          note: 'Plentiful free bays with 12 EV chargers fully powered by solar carports.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 54,
          consumed: 92,
          target: 85,
          unit: '% Occupancy',
          isEfficient: false, // 92 > 85 -> Red (Overcrowded)
          efficiencyScorePercent: 58.7,
          note: 'Peak parking reached 92% capacity with cruising delay for open bays.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 51,
          consumed: 88,
          target: 85,
          unit: '% Occupancy',
          isEfficient: false, // 88 > 85 -> Red
          efficiencyScorePercent: 57.9,
          note: 'Staff lot near Library was near full capacity at 88%.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 56,
          consumed: 81,
          target: 85,
          unit: '% Occupancy',
          isEfficient: true, // 81 <= 85 -> Deep Orange
          efficiencyScorePercent: 69.1,
          note: 'Smart bay guidance display directed vehicles smoothly to South Lot.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveParkingGen,
          consumed: liveParkingCon,
          target: 85,
          unit: '% Occupancy',
          isEfficient: liveParkingCon <= 85,
          efficiencyScorePercent: Math.max(20, 100 - liveParkingCon),
          note: liveParkingCon <= 85
            ? 'Healthy bay circulation with active EV charging slots.'
            : 'High parking density nearing max capacity limits.',
        },
      ],
      equipment: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 22,
          consumed: 10,
          target: 16,
          unit: 'Strain Hours',
          isEfficient: true, // 10 <= 16 -> Deep Orange
          efficiencyScorePercent: 94.2,
          note: 'Pumps and HVAC modulated at low idling speed with low vibration stress.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 20,
          consumed: 18.5,
          target: 16,
          unit: 'Strain Hours',
          isEfficient: false, // 18.5 > 16 -> Red (Overheating strain)
          efficiencyScorePercent: 65.0,
          note: 'Chiller compressor #2 bearing registered high thermal strain hours (18.5h).',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 21,
          consumed: 17.2,
          target: 16,
          unit: 'Strain Hours',
          isEfficient: false, // 17.2 > 16 -> Red
          efficiencyScorePercent: 71.0,
          note: 'AHU fan motor belt slippage caused mechanical run-strain above target.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 23,
          consumed: 14.8,
          target: 16,
          unit: 'Strain Hours',
          isEfficient: true, // 14.8 <= 16 -> Deep Orange
          efficiencyScorePercent: 88.5,
          note: 'Predictive lubrication completed. Asset reliability rebounded to 94%.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveEquipmentGen,
          consumed: liveEquipmentCon,
          target: 16,
          unit: 'Strain Hours',
          isEfficient: liveEquipmentCon <= 16,
          efficiencyScorePercent: dayData.equipmentDomain.avgHealthScore,
          note: liveEquipmentCon <= 16
            ? 'All mechanical assets operating within certified harmonic vibration thresholds.'
            : 'BMS vibration watch triggered on central cooling pump.',
        },
      ],
      safety: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 12,
          consumed: 0,
          target: 1,
          unit: 'Audit Pts',
          isEfficient: true, // 0 <= 1 -> Deep Orange
          efficiencyScorePercent: 100,
          note: 'Zero incident record. All emergency exits and fire hydrants verified.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 10,
          consumed: 3,
          target: 1,
          unit: 'Audit Pts',
          isEfficient: false, // 3 > 1 -> Red (multiple incidents/alerts)
          efficiencyScorePercent: 40.0,
          note: 'Chemistry lab solvent vapor alert & slippery walkway flagged (3 alerts).',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 11,
          consumed: 2,
          target: 1,
          unit: 'Audit Pts',
          isEfficient: false, // 2 > 1 -> Red
          efficiencyScorePercent: 60.0,
          note: 'Hostel power tripping breaker flagged for immediate contractor overhaul.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 15,
          consumed: 1,
          target: 1,
          unit: 'Audit Pts',
          isEfficient: true, // 1 <= 1 -> Deep Orange
          efficiencyScorePercent: 93.3,
          note: 'Fast 6-minute EHS resolution closed 2 issues; 1 minor observation remains.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveSafetyGen,
          consumed: liveSafetyCon,
          target: 1,
          unit: 'Audit Pts',
          isEfficient: liveSafetyCon <= 1,
          efficiencyScorePercent: liveSafetyCon <= 1 ? 95 : 55,
          note: liveSafetyCon <= 1
            ? 'Safety index compliant with zero unmitigated physical risks.'
            : 'Active incident logged in EHS registry awaiting dispatch.',
        },
      ],
      emissions: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 1.35,
          consumed: 2.85,
          target: 3.5,
          unit: 'Tons CO₂e',
          isEfficient: true, // 2.85 <= 3.5 -> Deep Orange
          efficiencyScorePercent: 47.3,
          note: 'Weekend solar offset neutralized 47.3% of indirect facility emissions.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 1.15,
          consumed: 3.92,
          target: 3.5,
          unit: 'Tons CO₂e',
          isEfficient: false, // 3.92 > 3.5 -> Red (High emissions)
          efficiencyScorePercent: 29.3,
          note: 'Backup generator test run and heavy grid draw exceeded daily 3.5 T budget.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 1.22,
          consumed: 3.75,
          target: 3.5,
          unit: 'Tons CO₂e',
          isEfficient: false, // 3.75 > 3.5 -> Red
          efficiencyScorePercent: 32.5,
          note: 'Grid carbon intensity factor elevated during regional peak power deficit.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 1.30,
          consumed: 3.35,
          target: 3.5,
          unit: 'Tons CO₂e',
          isEfficient: true, // 3.35 <= 3.5 -> Deep Orange
          efficiencyScorePercent: 38.8,
          note: 'Peak demand reduction saved 450 kg CO₂e, returning emissions within target.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveEmissionsGen,
          consumed: liveEmissionsCon,
          target: 3.5,
          unit: 'Tons CO₂e',
          isEfficient: liveEmissionsCon <= 3.5,
          efficiencyScorePercent: parseFloat(((liveEmissionsGen / (liveEmissionsCon || 1)) * 100).toFixed(1)),
          note: liveEmissionsCon <= 3.5
            ? 'Scope 1 & 2 carbon pacing on track for monthly institutional climate goals.'
            : 'Carbon intensity pacing higher than target benchmark.',
        },
      ],
      climate: [
        {
          dayId: 'Sun',
          dayLabel: 'Sun (20 Sep)',
          dateStr: '2026-09-20',
          isToday: false,
          generated: 9.0,
          consumed: 9.5,
          target: 12.0,
          unit: 'Heat Index Hrs',
          isEfficient: true, // 9.5 <= 12.0 -> Deep Orange
          efficiencyScorePercent: 94.7,
          note: 'Pleasant autumn breeze with passive shading maintaining thermal comfort.',
        },
        {
          dayId: 'Mon',
          dayLabel: 'Mon (21 Sep)',
          dateStr: '2026-09-21',
          isToday: false,
          generated: 7.2,
          consumed: 14.5,
          target: 12.0,
          unit: 'Heat Index Hrs',
          isEfficient: false, // 14.5 > 12.0 -> Red (Excess heat load)
          efficiencyScorePercent: 49.6,
          note: '33.8°C outdoor heat spike caused 14.5 hours of high thermal load.',
        },
        {
          dayId: 'Tue',
          dayLabel: 'Tue (22 Sep)',
          dateStr: '2026-09-22',
          isToday: false,
          generated: 7.8,
          consumed: 13.8,
          target: 12.0,
          unit: 'Heat Index Hrs',
          isEfficient: false, // 13.8 > 12.0 -> Red
          efficiencyScorePercent: 56.5,
          note: 'High humidity (78% RH) exacerbated indoor heat index hours.',
        },
        {
          dayId: 'Wed',
          dayLabel: 'Wed (Yesterday)',
          dateStr: '2026-09-23',
          isToday: false,
          generated: 8.8,
          consumed: 11.2,
          target: 12.0,
          unit: 'Heat Index Hrs',
          isEfficient: true, // 11.2 <= 12.0 -> Deep Orange
          efficiencyScorePercent: 78.5,
          note: 'Pre-cooling cycle overnight sheltered building envelope below 12.0 hrs cap.',
        },
        {
          dayId: 'Thu',
          dayLabel: 'Thu (Today)',
          dateStr: '2026-09-24',
          isToday: true,
          generated: liveClimateGen,
          consumed: liveClimateCon,
          target: 12.0,
          unit: 'Heat Index Hrs',
          isEfficient: liveClimateCon <= 12.0,
          efficiencyScorePercent: parseFloat(((liveClimateGen / (liveClimateCon || 1)) * 100).toFixed(1)),
          note: liveClimateCon <= 12.0
            ? 'Microclimate resilience nominal; outdoor heat index within tolerable threshold.'
            : 'High heat stress registered on quadrangle sensor mast.',
        },
      ],
    };
  }, [dayData]);

  // Current domain metadata and 5-day points for the single view
  const currentDomainMeta = domainMetadata[activeDomain];
  const currentDomainPoints = allDomainsData[activeDomain];

  // Aggregated stats for the selected domain
  const domain5DayStats = useMemo(() => {
    const totalGen = currentDomainPoints.reduce((acc, p) => acc + p.generated, 0);
    const totalCon = currentDomainPoints.reduce((acc, p) => acc + p.consumed, 0);
    const efficientDaysCount = currentDomainPoints.filter((p) => p.isEfficient).length;
    const inefficientDaysCount = 5 - efficientDaysCount;
    const avgRatio = totalCon > 0 ? (totalGen / totalCon) * 100 : 0;
    return {
      totalGen: parseFloat(totalGen.toFixed(2)),
      totalCon: parseFloat(totalCon.toFixed(2)),
      efficientDaysCount,
      inefficientDaysCount,
      avgRatio: parseFloat(avgRatio.toFixed(1)),
    };
  }, [currentDomainPoints]);

  // Max value for scaling column height in the single view
  const maxScaleSingle = useMemo(() => {
    const vals = currentDomainPoints.flatMap((p) => [p.generated, p.consumed, p.target]);
    return Math.max(...vals, 1) * 1.18;
  }, [currentDomainPoints]);

  return (
    <div className="rounded-[24px] p-5 sm:p-7 bg-[#070F22] border-2 border-slate-700/80 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:border-slate-500/80 text-white">
      {/* ======================================================== */}
      {/* 1. SECTION HEADER WITH CONTROLS & EXPLANATION            */}
      {/* ======================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.1]">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-0.5 rounded-full">
              Multi-Domain 5-Day Column Telemetry
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Audit Period: Recent 5 Days (Sun 20 Sep — Thu 24 Sep Today)
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>Generation vs Consumption Column Graph (All 10 Domains)</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1 max-w-3xl leading-relaxed">
            Comparing <strong className="text-emerald-400">Generation in Green</strong> against <strong className="text-white">Consumption</strong> (<span className="text-[#EA580C] font-bold">Deep Orange when used efficiently</span>, <span className="text-rose-400 font-bold">Red when used more / inefficiently</span>) across all 10 facility domains over the recent 5 days.
          </p>
        </div>

        {/* View Switcher: Single Deep-Dive vs All 10 Domains Matrix */}
        <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
          <div className="flex items-center bg-black/50 p-1 rounded-xl border border-white/[0.12] shadow-inner">
            <button
              onClick={() => setDisplayMode('single')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                displayMode === 'single'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Inspect one domain in high-definition detail"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Focused Deep-Dive</span>
            </button>
            <button
              onClick={() => setDisplayMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                displayMode === 'grid'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Display all 10 domain column graphs side-by-side"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All 10 Domains Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. COLOR SEMANTICS & TARGET LEGEND BAR                   */}
      {/* ======================================================== */}
      <div className="my-4 p-3.5 rounded-2xl bg-black/40 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 sm:gap-6 flex-wrap font-bold">
          {/* Green Generation Legend */}
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-gradient-to-t from-emerald-600 via-emerald-500 to-green-400 shadow-md shadow-emerald-500/40 border border-emerald-300" />
            <span className="text-emerald-300">
              Generation (Green)
            </span>
            <span className="text-[10px] text-slate-400 font-normal">
              — Clean harvest, solar PV, STP recycled, diverted yield
            </span>
          </div>

          {/* Deep Orange Efficient Consumption Legend */}
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-gradient-to-t from-orange-800 via-orange-600 to-amber-500 shadow-md shadow-orange-500/40 border border-amber-400" />
            <span className="text-[#FB923C]">
              Consumption — Efficient (Deep Orange)
            </span>
            <span className="text-[10px] text-slate-400 font-normal">
              — Within target benchmark cap
            </span>
          </div>

          {/* Red Inefficient Consumption Legend */}
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-gradient-to-t from-rose-800 via-red-600 to-red-400 shadow-md shadow-red-500/40 border border-red-300" />
            <span className="text-rose-300">
              Consumption — Inefficient / Used More (Red)
            </span>
            <span className="text-[10px] text-slate-400 font-normal">
              — Exceeded sustainable target cap
            </span>
          </div>
        </div>

        {/* Target Benchmark Cap Indicator */}
        <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
          <span className="w-3 h-0.5 border-b-2 border-dashed border-emerald-400 inline-block" />
          <span>Dashed Line = Sustainable Target Cap</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. ALL 10 DOMAINS SELECTOR RIBBON                        */}
      {/* ======================================================== */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
          <span>Facility Domains Matrix (Click any domain to inspect):</span>
          <span className="text-emerald-400 font-mono">10 Active Domains Audited</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-1.5">
          {(Object.keys(domainMetadata) as HealthMetricId[]).map((dId) => {
            const meta = domainMetadata[dId];
            const Icon = meta.icon;
            const isSelected = activeDomain === dId && displayMode === 'single';
            const todayPoint = allDomainsData[dId][4]; // Today point
            const isTodayEfficient = todayPoint.isEfficient;

            return (
              <button
                key={dId}
                onClick={() => {
                  setActiveDomain(dId);
                  setDisplayMode('single');
                }}
                className={`p-2 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between group relative ${
                  isSelected
                    ? 'bg-gradient-to-b from-white/20 to-white/5 border-2 border-emerald-400 shadow-lg shadow-emerald-500/20 -translate-y-0.5'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                    isSelected ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300 group-hover:text-emerald-400'
                  }`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  {/* Status Indicator Dot: Deep Orange if today efficient, Red if today inefficient */}
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isTodayEfficient ? 'bg-[#EA580C] shadow-[0_0_8px_#EA580C]' : 'bg-red-500 shadow-[0_0_8px_#EF4444]'
                    }`}
                    title={isTodayEfficient ? 'Today: Efficient use (Deep Orange)' : 'Today: Heavy / Inefficient usage (Red)'}
                  />
                </div>

                <div className="text-[11px] font-bold leading-tight truncate">
                  {meta.title.split(' ')[0]}
                </div>
                <div className="text-[9px] text-slate-400 truncate font-mono mt-0.5">
                  {meta.unit}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4. CONDITIONAL RENDER: SINGLE DEEP-DIVE VS 10-DOMAIN GRID */}
      {/* ======================================================== */}

      {displayMode === 'single' ? (
        /* ====================================================== */
        /* SINGLE DOMAIN FOCUSED DEEP-DIVE COLUMN GRAPH           */
        /* ====================================================== */
        <div className="space-y-6 animate-fade-in">
          {/* Domain Title & KPI Summary Header */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center shadow-lg text-emerald-400">
                  <currentDomainMeta.icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                      {currentDomainMeta.category}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-[11px] font-mono text-slate-300">
                      Unit: {currentDomainMeta.unit}
                    </span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <span>{currentDomainMeta.title}</span>
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {currentDomainMeta.efficiencyConditionExplanation}
                  </p>
                </div>
              </div>

              {/* 5-Day KPI Metrics */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                  <span className="text-[9px] uppercase font-bold text-emerald-400 block">5-Day Generation</span>
                  <span className="text-sm font-black font-mono text-emerald-300">
                    {domain5DayStats.totalGen.toLocaleString()} {currentDomainMeta.unit}
                  </span>
                </div>

                <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                  <span className="text-[9px] uppercase font-bold text-slate-300 block">5-Day Consumption</span>
                  <span className="text-sm font-black font-mono text-white">
                    {domain5DayStats.totalCon.toLocaleString()} {currentDomainMeta.unit}
                  </span>
                </div>

                <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                  <span className="text-[9px] uppercase font-bold text-slate-300 block">Efficient vs High Usage</span>
                  <div className="text-xs font-mono font-bold flex items-center gap-1.5 mt-0.5">
                    <span className="text-[#EA580C]">{domain5DayStats.efficientDaysCount} Deep Orange</span>
                    <span className="text-slate-500">/</span>
                    <span className="text-rose-400">{domain5DayStats.inefficientDaysCount} Red</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Large 5-Day Column Graph */}
          <div className="relative pt-8 pb-4 bg-black/30 rounded-2xl p-4 sm:p-6 border border-white/[0.08]">
            {/* Target Benchmark Guide Header */}
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/[0.08] text-xs font-mono">
              <span className="text-emerald-300 font-bold flex items-center gap-2">
                <span className="w-2.5 h-0.5 border-b-2 border-dashed border-emerald-400 inline-block" />
                <span>{currentDomainMeta.targetDescription}</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                5 Days Monitored: Sun 20 Sep — Today Thu 24 Sep
              </span>
            </div>

            {/* Column Chart Grid */}
            <div
              className="grid gap-3 sm:gap-6 items-end h-64 sm:h-72 pt-8 pb-2 relative z-10 border-b-2 border-slate-700/80"
              style={{ gridTemplateColumns: `repeat(5, minmax(0, 1fr))` }}
            >
              {currentDomainPoints.map((item) => {
                const genHeight = Math.min(100, Math.max(6, (item.generated / maxScaleSingle) * 100));
                const conHeight = Math.min(100, Math.max(8, (item.consumed / maxScaleSingle) * 100));
                const isHovered = hoveredPoint?.dayId === item.dayId;

                return (
                  <div
                    key={item.dayId}
                    className="flex flex-col items-center h-full justify-end group relative cursor-pointer"
                    onMouseEnter={() => setHoveredPoint(item)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    {/* Top Value Tooltip above paired columns */}
                    <div className="flex flex-col items-center leading-none text-center mb-1.5 transition-transform duration-200 group-hover:-translate-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold">
                        <span className="text-emerald-400" title="Generation Value">
                          {item.generated}
                        </span>
                        <span className="text-slate-500">|</span>
                        <span
                          className={item.isEfficient ? 'text-[#EA580C]' : 'text-rose-400'}
                          title="Consumption Value"
                        >
                          {item.consumed}
                        </span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded mt-1 ${
                        item.isEfficient
                          ? 'bg-orange-500/20 text-[#FB923C] border border-orange-500/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}>
                        {item.isEfficient ? 'Efficient' : 'Excess Usage'}
                      </span>
                    </div>

                    {/* Side-by-side Paired Columns */}
                    <div className={`w-full max-w-[84px] sm:max-w-[100px] flex items-end justify-center gap-1.5 sm:gap-2 p-1.5 rounded-xl transition-all duration-300 ${
                      item.isToday
                        ? 'bg-white/[0.08] ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/20'
                        : isHovered
                        ? 'bg-white/[0.06]'
                        : 'group-hover:bg-white/[0.04]'
                    }`}>
                      {/* 1. Generation Column: ALWAYS GREEN */}
                      <div className="w-1/2 flex flex-col items-center justify-end h-full">
                        <div
                          style={{ height: `${genHeight}%` }}
                          className="w-full rounded-t-md transition-all duration-500 origin-bottom bg-gradient-to-t from-emerald-800 via-emerald-600 to-green-400 border-t border-x border-emerald-300/60 shadow-lg shadow-emerald-500/30 relative group/col"
                        >
                          {/* Top Cap Shimmer */}
                          <div className="absolute top-0 inset-x-0 h-1 bg-white/40 rounded-t-sm" />
                        </div>
                        <span className="text-[9px] font-bold font-mono text-emerald-400 mt-1">GEN</span>
                      </div>

                      {/* 2. Consumption Column: DEEP ORANGE (efficient) OR RED (used more / inefficient) */}
                      <div className="w-1/2 flex flex-col items-center justify-end h-full">
                        <div
                          style={{ height: `${conHeight}%` }}
                          className={`w-full rounded-t-md transition-all duration-500 origin-bottom border-t border-x relative shadow-lg ${
                            item.isEfficient
                              ? 'bg-gradient-to-t from-orange-800 via-orange-600 to-amber-500 border-amber-400/70 shadow-orange-500/40'
                              : 'bg-gradient-to-t from-rose-800 via-red-600 to-red-400 border-red-300/70 shadow-red-500/40 animate-pulse'
                          }`}
                        >
                          {/* Top Cap Shimmer */}
                          <div className="absolute top-0 inset-x-0 h-1 bg-white/40 rounded-t-sm" />
                        </div>
                        <span className={`text-[9px] font-bold font-mono mt-1 ${
                          item.isEfficient ? 'text-[#EA580C]' : 'text-rose-400'
                        }`}>
                          CON
                        </span>
                      </div>
                    </div>

                    {/* Bottom Day Label & Indicator */}
                    <div className="text-center mt-2 pb-1">
                      <span className={`text-xs font-black font-mono block ${
                        item.isToday
                          ? 'text-emerald-400 underline decoration-2'
                          : 'text-slate-200 group-hover:text-white'
                      }`}>
                        {item.dayLabel}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {item.dateStr.slice(5)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Target Line Marker Across Graph */}
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-300 font-mono flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  Standard Benchmark Cap: <strong className="text-white font-bold">{currentDomainMeta.benchmarkValue} {currentDomainMeta.unit}</strong>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold">
                  🟢 Green = Generation
                </span>
                <span className="text-[#EA580C] font-bold">
                  🟠 Deep Orange = Efficient
                </span>
                <span className="text-rose-400 font-bold">
                  🔴 Red = Inefficient / Over-Usage
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Tooltip Callout Card */}
          {hoveredPoint ? (
            <div className="p-4 rounded-xl bg-[#0B152E] border-2 border-emerald-400/50 shadow-2xl backdrop-blur-xl animate-fade-in flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-extrabold text-white text-sm flex items-center gap-2">
                    <span>{hoveredPoint.dayLabel} ({hoveredPoint.dateStr})</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      hoveredPoint.isEfficient
                        ? 'bg-orange-500/20 text-[#FB923C] border-orange-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}>
                      {hoveredPoint.isEfficient ? 'Efficient (Deep Orange)' : 'Used More / Inefficient (Red)'}
                    </span>
                  </div>
                  <p className="text-slate-300 text-xs mt-0.5">{hoveredPoint.note}</p>
                </div>
              </div>

              <div className="flex items-center gap-5 font-mono text-xs">
                <div className="p-2 rounded-lg bg-black/40 border border-emerald-500/30">
                  <span className="text-[10px] text-emerald-400 block font-bold">GREEN GENERATION</span>
                  <span className="text-sm font-black text-emerald-300">
                    {hoveredPoint.generated.toLocaleString()} {hoveredPoint.unit}
                  </span>
                </div>

                <div className={`p-2 rounded-lg bg-black/40 border ${
                  hoveredPoint.isEfficient ? 'border-orange-500/40' : 'border-red-500/40'
                }`}>
                  <span className={`text-[10px] block font-bold ${
                    hoveredPoint.isEfficient ? 'text-[#EA580C]' : 'text-rose-400'
                  }`}>
                    {hoveredPoint.isEfficient ? 'DEEP ORANGE CONSUMPTION' : 'RED CONSUMPTION'}
                  </span>
                  <span className={`text-sm font-black ${
                    hoveredPoint.isEfficient ? 'text-[#FB923C]' : 'text-rose-300'
                  }`}>
                    {hoveredPoint.consumed.toLocaleString()} {hoveredPoint.unit}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-black/40 border border-white/[0.08]">
                  <span className="text-[10px] text-slate-400 block font-bold">TARGET BENCHMARK</span>
                  <span className="text-sm font-black text-white">
                    {hoveredPoint.target.toLocaleString()} {hoveredPoint.unit}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-400 flex items-center gap-2 font-mono">
              <Info className="w-4 h-4 text-emerald-400" />
              <span>Hover over any of the 5 days on the graph above to inspect exact audited telemetry values and efficiency explanations.</span>
            </div>
          )}

          {/* 5-Day Data Breakdown Table */}
          <div className="overflow-x-auto rounded-xl border border-white/[0.08] shadow-inner">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-black/50 border-b border-white/[0.1] text-slate-300 font-bold uppercase text-[10px] font-mono">
                  <th className="py-2.5 px-3">Recent 5 Days</th>
                  <th className="py-2.5 px-3">Generation (Green)</th>
                  <th className="py-2.5 px-3">Consumption</th>
                  <th className="py-2.5 px-3">Target Benchmark</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Audited Operational Analysis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {currentDomainPoints.map((row) => (
                  <tr
                    key={row.dayId}
                    className={`hover:bg-white/[0.04] transition-colors ${
                      row.isToday ? 'bg-emerald-950/20 font-semibold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-white flex items-center gap-1.5">
                      <span>{row.dayLabel}</span>
                      {row.isToday && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Today
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold">
                      {row.generated.toLocaleString()} {row.unit}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold">
                      <span className={row.isEfficient ? 'text-[#EA580C]' : 'text-rose-400'}>
                        {row.consumed.toLocaleString()} {row.unit}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {row.target.toLocaleString()} {row.unit}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        row.isEfficient
                          ? 'bg-orange-500/20 text-[#FB923C] border-orange-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}>
                        {row.isEfficient ? 'Efficient (Deep Orange)' : 'Used More / Inefficient (Red)'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 text-[11px]">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ====================================================== */
        /* ALL 10 DOMAINS GRID VIEW: 10 COLUMN GRAPHS SIDE-BY-SIDE */
        /* ====================================================== */
        <div className="space-y-4 animate-fade-in">
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-900/30 to-indigo-900/20 border border-blue-500/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-blue-200">
              <LayoutGrid className="w-4 h-4 text-blue-400 shrink-0" />
              <span>
                Displaying 5-day Generation (Green) vs Consumption (Red / Deep Orange) column graphs for <strong>ALL 10 Facility Domains</strong> simultaneously. Click any card to inspect in full deep-dive.
              </span>
            </div>
            <button
              onClick={() => setDisplayMode('single')}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shrink-0 cursor-pointer"
            >
              Back to Deep-Dive
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
            {(Object.keys(domainMetadata) as HealthMetricId[]).map((dId) => {
              const meta = domainMetadata[dId];
              const Icon = meta.icon;
              const points = allDomainsData[dId];
              const maxScale = Math.max(...points.flatMap((p) => [p.generated, p.consumed, p.target]), 1) * 1.15;
              const todayPt = points[4];

              return (
                <div
                  key={dId}
                  onClick={() => {
                    setActiveDomain(dId);
                    setDisplayMode('single');
                  }}
                  className="p-3.5 rounded-2xl bg-black/40 hover:bg-black/60 border border-white/[0.08] hover:border-emerald-400/60 shadow-lg hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-between group"
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-white/10 group-hover:bg-emerald-500/20 flex items-center justify-center text-slate-300 group-hover:text-emerald-400 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-black text-white truncate leading-tight group-hover:text-emerald-300 transition-colors">
                            {meta.title}
                          </h5>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {meta.unit}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${
                        todayPt.isEfficient
                          ? 'bg-orange-500/20 text-[#FB923C] border-orange-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}>
                        {todayPt.isEfficient ? 'Efficient' : 'Excess'}
                      </span>
                    </div>

                    {/* Compact 5-Day Mini Column Chart */}
                    <div className="grid grid-cols-5 gap-1.5 items-end h-28 pt-2 pb-1 border-b border-white/[0.08] relative">
                      {points.map((p) => {
                        const gH = Math.min(100, Math.max(8, (p.generated / maxScale) * 100));
                        const cH = Math.min(100, Math.max(8, (p.consumed / maxScale) * 100));

                        return (
                          <div key={p.dayId} className="flex flex-col items-center justify-end h-full">
                            <div className="w-full flex items-end justify-center gap-0.5 h-full">
                              {/* Green Generation Bar */}
                              <div
                                style={{ height: `${gH}%` }}
                                className="w-1/2 rounded-t-sm bg-gradient-to-t from-emerald-700 to-green-400"
                                title={`${p.dayLabel} Gen: ${p.generated} ${p.unit}`}
                              />
                              {/* Deep Orange / Red Consumption Bar */}
                              <div
                                style={{ height: `${cH}%` }}
                                className={`w-1/2 rounded-t-sm ${
                                  p.isEfficient
                                    ? 'bg-gradient-to-t from-orange-700 to-amber-500'
                                    : 'bg-gradient-to-t from-rose-700 to-red-500'
                                }`}
                                title={`${p.dayLabel} Con: ${p.consumed} ${p.unit} (${p.isEfficient ? 'Efficient' : 'Inefficient'})`}
                              />
                            </div>
                            <span className={`text-[8.5px] font-mono mt-1 ${p.isToday ? 'text-emerald-300 font-bold' : 'text-slate-400'}`}>
                              {p.dayId}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Footer Info */}
                  <div className="pt-2 text-[10px] text-slate-300 flex items-center justify-between font-mono">
                    <span className="text-emerald-400 font-bold">Gen: {todayPt.generated}</span>
                    <span className={todayPt.isEfficient ? 'text-[#EA580C] font-bold' : 'text-rose-400 font-bold'}>
                      Con: {todayPt.consumed}
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. FOOTER COMPLIANCE & EXPORT BAR                        */}
      {/* ======================================================== */}
      <div className="mt-6 pt-4 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 font-medium">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>
            Telemetry synchronized with active campus profile: <strong className="text-white font-bold">{dayData.formattedDate}</strong>. Audited across all 10 domain IoT meters.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.08]">
            Color Guide: 🟢 Gen | 🟠 Efficient Con | 🔴 Excess Con
          </span>
        </div>
      </div>
    </div>
  );
};
