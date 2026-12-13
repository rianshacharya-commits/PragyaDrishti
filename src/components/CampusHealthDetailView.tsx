import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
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
  Activity,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Square,
  Check,
  AlertCircle,
  Filter,
  Clock,
  Layers,
  ChevronRight,
  Info,
  Building2,
  Flame,
  Shield,
  Sun,
  Gauge,
  Leaf,
  BarChart3,
  Radio,
  Play,
  Pause,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import {
  HealthMetricId,
  HEALTH_METRIC_SLUGS,
} from '../types';
import { LiveTelemetryWorkableGraph } from './LiveTelemetryWorkableGraph';

interface CampusHealthDetailViewProps {
  metricId: HealthMetricId;
  onBack: () => void;
  onSelectMetric: (id: HealthMetricId) => void;
  isModal?: boolean;
  backTitle?: string;
}

export const CampusHealthDetailView: React.FC<CampusHealthDetailViewProps> = ({
  metricId,
  onBack,
  onSelectMetric,
  isModal = false,
  backTitle,
}) => {
  const {
    dayData,
    selectedCampus,
    selectedCampusProfile,
    lastUpdatedTime,
    isLiveDemo,
    isPaused,
    justUpdated,
  } = useSensorData();

  // Hover state for interactive 24-hour charts
  const [hoveredHourIndex, setHoveredHourIndex] = useState<number | null>(null);
  const [aiInsightText, setAiInsightText] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [filterTickMode, setFilterTickMode] = useState<'all' | 'issues' | 'efficient'>('all');
  const [acknowledgedTicks, setAcknowledgedTicks] = useState<Record<string, boolean>>({});

  const toggleTick = (id: string) => {
    setAcknowledgedTicks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Progressive energy and water consumption increasing by 1.3 after every 2 seconds
  const [energyProgressiveAdd, setEnergyProgressiveAdd] = useState<number>(0);
  const [waterProgressiveAdd, setWaterProgressiveAdd] = useState<number>(0);
  const cycleProgressiveOffset = energyProgressiveAdd;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setEnergyProgressiveAdd((prev) => +(prev + 1.3).toFixed(1));
      setWaterProgressiveAdd((prev) => +(prev + 1.3).toFixed(1));
    }, 2000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Cache AI Facility Recommendation to prevent unnecessary re-fetching across metrics/campuses
  const advisoryCacheRef = React.useRef<Record<string, string>>({});
  const topRef = React.useRef<HTMLDivElement>(null);

  // Always scroll to top of the webpage when mounting or switching domain tabs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [metricId]);

  useEffect(() => {
    let isMounted = true;
    const cacheKey = `${metricId}-${selectedCampus}`;

    if (advisoryCacheRef.current[cacheKey]) {
      setAiInsightText(advisoryCacheRef.current[cacheKey]);
      setIsAiLoading(false);
      return;
    }

    const fetchAiAdvisory = async () => {
      setIsAiLoading(true);
      try {
        const res = await fetch('/api/gemini/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `Generate a concise 3-point facility engineering intelligence advisory for ${metricId} at ${selectedCampus}.`,
            context: {
              metricId,
              campus: selectedCampus,
              statusScore: dayData.summary.sustainabilityScore,
              waterLeak: dayData.summary.waterLeakActive,
            },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.analysis) {
            advisoryCacheRef.current[cacheKey] = data.analysis;
            setAiInsightText(data.analysis);
          }
        }
      } catch (err) {
        // Fallback handled smoothly
      } finally {
        if (isMounted) setIsAiLoading(false);
      }
    };

    fetchAiAdvisory();
    return () => {
      isMounted = false;
    };
  }, [metricId, selectedCampus]);

  // Metadata for all 10 Campus Health Index Pillars
  const ALL_PILLARS: {
    id: HealthMetricId;
    title: string;
    shortTitle: string;
    icon: React.ElementType;
    color: string;
    borderColor: string;
    bgGlow: string;
    badgeBg: string;
    score: number;
    unit: string;
  }[] = [
    {
      id: 'energy',
      title: 'Energy Efficiency',
      shortTitle: 'Electricity',
      icon: Zap,
      color: '#F5C542',
      borderColor: 'border-[#F5C542]/40',
      bgGlow: 'from-[#F5C542]/20 to-transparent',
      badgeBg: 'bg-[#F5C542]/15 text-[#F5C542] border-[#F5C542]/30',
      score: dayData.campusHealth.energyEfficiency,
      unit: '%',
    },
    {
      id: 'water',
      title: 'Water Efficiency',
      shortTitle: 'Water',
      icon: Droplets,
      color: dayData.summary.waterLeakActive ? '#FB7185' : '#22D3EE',
      borderColor: dayData.summary.waterLeakActive ? 'border-rose-500/40' : 'border-[#22D3EE]/40',
      bgGlow: dayData.summary.waterLeakActive ? 'from-rose-950/40 to-transparent' : 'from-[#22D3EE]/20 to-transparent',
      badgeBg: dayData.summary.waterLeakActive ? 'bg-rose-500/15 text-[#FB7185] border-rose-500/30' : 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30',
      score: dayData.campusHealth.waterConservation,
      unit: '%',
    },
    {
      id: 'waste',
      title: 'Waste Management',
      shortTitle: 'Waste',
      icon: Trash2,
      color: '#34D399',
      borderColor: 'border-[#34D399]/40',
      bgGlow: 'from-[#34D399]/20 to-transparent',
      badgeBg: 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30',
      score: dayData.campusHealth.wasteDiversion,
      unit: '%',
    },
    {
      id: 'air',
      title: 'Air Quality',
      shortTitle: 'Air Quality',
      icon: Wind,
      color: '#8B7CFF',
      borderColor: 'border-[#8B7CFF]/40',
      bgGlow: 'from-[#8B7CFF]/20 to-transparent',
      badgeBg: 'bg-[#8B7CFF]/15 text-[#8B7CFF] border-[#8B7CFF]/30',
      score: Math.max(65, Math.min(95, Math.round(100 - dayData.summary.airAvgPM25 * 0.45))),
      unit: '%',
    },
    {
      id: 'traffic',
      title: 'Traffic & Gate Mobility',
      shortTitle: 'Traffic',
      icon: Car,
      color: '#F43F5E',
      borderColor: 'border-[#F43F5E]/40',
      bgGlow: 'from-[#F43F5E]/20 to-transparent',
      badgeBg: 'bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30',
      score: dayData.trafficDomain.currentLevel === 'NORMAL' ? 92 : dayData.trafficDomain.currentLevel === 'MODERATE' ? 84 : 73,
      unit: '%',
    },
    {
      id: 'parking',
      title: 'Parking & EV Charging',
      shortTitle: 'Parking',
      icon: CircleParking,
      color: '#A855F7',
      borderColor: 'border-[#A855F7]/40',
      bgGlow: 'from-[#A855F7]/20 to-transparent',
      badgeBg: 'bg-[#A855F7]/15 text-[#A855F7] border-[#A855F7]/30',
      score: 100 - Math.min(100, Math.round(dayData.parkingDomain.occupancyPercent * 0.4)),
      unit: '%',
    },
    {
      id: 'equipment',
      title: 'Equipment Usage & Health',
      shortTitle: 'Equipment',
      icon: Cpu,
      color: '#38BDF8',
      borderColor: 'border-[#38BDF8]/40',
      bgGlow: 'from-[#38BDF8]/20 to-transparent',
      badgeBg: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
      score: dayData.equipmentDomain.avgHealthScore,
      unit: '%',
    },
    {
      id: 'safety',
      title: 'Campus Safety & Risk',
      shortTitle: 'Safety',
      icon: ShieldAlert,
      color: '#FB7185',
      borderColor: 'border-[#FB7185]/40',
      bgGlow: 'from-[#FB7185]/20 to-transparent',
      badgeBg: 'bg-rose-500/15 text-[#FB7185] border-rose-500/30',
      score: Math.max(90, 100 - dayData.safetyDomain.activeIncidentsCount * 3),
      unit: '%',
    },
    {
      id: 'emissions',
      title: 'Carbon & Emissions',
      shortTitle: 'Emissions',
      icon: Factory,
      color: '#10B981',
      borderColor: 'border-[#10B981]/40',
      bgGlow: 'from-[#10B981]/20 to-transparent',
      badgeBg: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
      score: Math.min(95, Math.max(70, Math.round(76 + (dayData.summary.solarOffsetPercent * 0.4)))),
      unit: '%',
    },
    {
      id: 'climate',
      title: 'Climate & Environment',
      shortTitle: 'Climate',
      icon: CloudSun,
      color: '#F59E0B',
      borderColor: 'border-[#F59E0B]/40',
      bgGlow: 'from-[#F59E0B]/20 to-transparent',
      badgeBg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
      score: 86,
      unit: '%',
    },
  ];

  const currentPillar = ALL_PILLARS.find((p) => p.id === metricId) || ALL_PILLARS[0];
  const CurrentIcon = currentPillar.icon;

  // 24-Hour Processed Telemetry with dynamic progressive offsets
  const hourlyChartData = useMemo(() => {
    let runningMaxDemand = 0;
    return dayData.hourlyData.map((d, i) => {
      const progressiveBaseLoad = i === 0 ? d.load : Math.max(+(runningMaxDemand + 0.5).toFixed(1), d.load);
      runningMaxDemand = progressiveBaseLoad;

      const solarBoost = d.solar > 0 ? +(d.solar * 0.35).toFixed(1) : 0;
      const baseSupplyKW = Math.max(340, +(progressiveBaseLoad * 1.14 + solarBoost + 14).toFixed(1));
      const hourWeight = 0.85 + (i / 23) * 0.35;
      const dynamicBoost = +(cycleProgressiveOffset * hourWeight).toFixed(1);
      const dynamicConsumptionKW = +(progressiveBaseLoad + dynamicBoost).toFixed(1);

      // Hourly Energy Efficiency Score: higher during off-peak and high solar offset
      const solarEfficiencyBonus = d.solar > 0 ? Math.min(18, +(d.solar * 0.05).toFixed(1)) : 0;
      const loadPenalty = (dynamicConsumptionKW / baseSupplyKW) * 12;
      const calculatedEnergyEfficiencyScore = Math.min(
        96,
        Math.max(68, Math.round(82 + solarEfficiencyBonus - loadPenalty))
      );

      // Hourly Water Efficiency Score
      const waterLeakPenalty = dayData.summary.waterLeakActive && i >= 1 && i <= 5 ? 24 : 0;
      const calculatedWaterEfficiencyScore = Math.max(60, Math.min(95, Math.round(88 - d.waterKL * 0.5 - waterLeakPenalty)));

      // Hourly Waste Diversion Score
      const calculatedWasteScore = Math.max(65, Math.min(92, Math.round(92 - d.wasteFillAvg * 0.2)));

      // Hourly Air Quality Score
      const calculatedAirScore = Math.max(55, Math.min(98, Math.round(100 - d.pm25 * 0.5)));

      // Hourly Traffic Score
      const calculatedTrafficScore = Math.max(60, Math.min(96, Math.round(95 - (d.trafficCount / 85) * 20)));

      // Hourly Parking Score
      const calculatedParkingScore = Math.max(50, Math.min(98, Math.round(100 - (d.parkingOccupancyPercent * 0.4))));

      // Hourly Equipment Reliability Score
      const calculatedEquipmentScore = Math.max(78, Math.min(96, Math.round(dayData.equipmentDomain.avgHealthScore + (i % 2 === 0 ? 1 : -1))));

      // Hourly Safety Score
      const calculatedSafetyScore = Math.max(90, Math.min(99, Math.round(100 - dayData.safetyDomain.activeIncidentsCount * 3)));

      // Hourly Emissions avoided score
      const calculatedEmissionsScore = Math.min(95, Math.max(70, Math.round(76 + (dayData.summary.solarOffsetPercent * 0.4) + (d.solar > 50 ? 6 : 0))));

      // Hourly Climate Comfort Score
      const tempDelta = Math.abs(d.temperatureC - 24);
      const calculatedClimateScore = Math.max(65, Math.min(95, Math.round(92 - tempDelta * 1.5)));

      return {
        ...d,
        supply: baseSupplyKW,
        consumption: dynamicConsumptionKW,
        energyEfficiencyScore: calculatedEnergyEfficiencyScore,
        waterEfficiencyScore: calculatedWaterEfficiencyScore,
        wasteScore: calculatedWasteScore,
        airScore: calculatedAirScore,
        trafficScore: calculatedTrafficScore,
        parkingScore: calculatedParkingScore,
        equipmentScore: calculatedEquipmentScore,
        safetyScore: calculatedSafetyScore,
        emissionsScore: calculatedEmissionsScore,
        climateScore: calculatedClimateScore,
      };
    });
  }, [dayData.hourlyData, cycleProgressiveOffset, dayData.summary.waterLeakActive, dayData.equipmentDomain.avgHealthScore, dayData.safetyDomain.activeIncidentsCount, dayData.summary.solarOffsetPercent]);

  // Active inspected hour in chart
  const activeInspected = hoveredHourIndex !== null ? hourlyChartData[hoveredHourIndex] : hourlyChartData[12];

  // Dynamic 8-Point Telemetry Checklist for AI Facility Copilot Advisory (Clean Tick Format)
  const pillarTickData = useMemo(() => {
    if (metricId === 'energy') {
      return [
        {
          id: 'energy-demand-cap',
          name: 'Grid Contract Demand Ceiling & Substation Headroom',
          category: 'Transformer Telemetry',
          currentValue: `${dayData.summary.energyPeakKW.toFixed(0)} kW / 1,200 kW Sanctioned Cap`,
          isIssue: false,
          statusLabel: 'Optimal & Compliant',
          protocolAction: `Current draw maintained at ${(dayData.summary.energyPeakKW / 12).toFixed(1)}% of ceiling; healthy safety headroom buffer preserved (+${(1200 - dayData.summary.energyPeakKW).toFixed(0)} kW).`,
        },
        {
          id: 'energy-solar-pv',
          name: 'Rooftop Solar PV Array Yield & Self-Consumption',
          category: 'Renewables Telemetry',
          currentValue: `${dayData.summary.solarGeneratedKWh.toFixed(0)} kWh (${dayData.summary.solarOffsetPercent.toFixed(1)}% Campus Offset)`,
          isIssue: false,
          statusLabel: 'Operating Efficiently',
          protocolAction: 'MPPT conversion efficiency tracking at 98.4%; synchronous solar offset active with zero export back-feed.',
        },
        {
          id: 'energy-academic-hvac',
          name: 'Academic Block A HVAC & Sub-meter Draw',
          category: 'Building Sub-meter',
          currentValue: '88.5 kW Current Draw (+22 kW above baseline)',
          isIssue: true,
          statusLabel: 'Issue Detected • Sub-Optimal Efficiency',
          issueDescription: 'Delayed chiller setback in Lecture Complex 1-4 during vacancy gap; continuous 22 kW unnecessary draw detected.',
          protocolAction: 'Execute automated 2.0°C temperature setback and throttle variable speed drive fans to 40% immediately.',
        },
        {
          id: 'energy-lab-heavy-draw',
          name: 'Engineering Lab Complex Peak Tariff Surge',
          category: 'High-Demand Zone',
          currentValue: '142.6 kW Active Load (Surge between 14:00-15:30)',
          isIssue: true,
          statusLabel: 'Issue Detected • Peak Tariff Inefficiency',
          issueDescription: 'Simultaneous running of materials test furnaces & heavy autoclaves during peak utility tariff window (₹8.50/kWh).',
          protocolAction: 'Shift non-essential high-draw furnace cycles to off-peak grid schedule (post 20:00) to conserve ~₹14,200/day.',
        },
        {
          id: 'energy-chiller-cop',
          name: 'Central Chiller Coefficient of Performance (COP)',
          category: 'Central HVAC Plant',
          currentValue: 'COP 4.18 (Benchmark target >3.80)',
          isIssue: false,
          statusLabel: 'Optimal Efficiency',
          protocolAction: 'Condenser water delta-T verified at 5.2°C; dual compressor staging balanced with variable primary flow.',
        },
        {
          id: 'energy-power-factor',
          name: 'Substation APFC Power Factor & Harmonics',
          category: 'Power Quality',
          currentValue: 'PF 0.985 Inductive (Zero utility surcharge)',
          isIssue: false,
          statusLabel: 'Power Quality Balanced',
          protocolAction: 'Automatic capacitor bank stages 1 through 4 engaged; total harmonic distortion (THD) under 3.2%.',
        },
        {
          id: 'energy-hostels-base',
          name: 'Student Hostels & Residential Baseload',
          category: 'Residential Sub-meter',
          currentValue: '68.2 kW Stable Baseline (Ratio 1:0.7)',
          isIssue: false,
          statusLabel: 'Operating Efficiently',
          protocolAction: 'Corridor motion-activated timers and solar hot water loop functioning within design envelope.',
        },
        {
          id: 'energy-naac-iso',
          name: 'NAAC Criteria 7 & ISO 50001 Energy Audit Metric',
          category: 'Statutory Accreditation',
          currentValue: 'Compliance Score: 94.6% (Grade A++ Rating)',
          isIssue: false,
          statusLabel: 'Audit Criteria Satisfied',
          protocolAction: 'Continuous 15-minute telemetry stream satisfies mandatory digital energy conservation documentation.',
        },
      ];
    }

    if (metricId === 'water') {
      const hasLeak = Boolean(dayData.summary.waterLeakActive);
      return [
        {
          id: 'water-stp-yield',
          name: 'Dual-Plumbing STP Recycled Water Flow',
          category: 'Wastewater Treatment',
          currentValue: '84 kL/day Treated Effluent Discharge',
          isIssue: false,
          statusLabel: 'Optimal & Reused for Landscaping',
          protocolAction: 'TSS and BOD levels verified compliant with NGT parameters; dual-plumbing flushing pressure steady at 3.2 bar.',
        },
        {
          id: 'water-leak-pipe',
          name: 'Hostel Zone Sub-Surface Distribution Main',
          category: 'Acoustic Pipe Sensors',
          currentValue: hasLeak ? '1.8 kL/hr Abnormal Flow Discrepancy' : 'Normal Baseline Pressure (2.8 bar)',
          isIssue: hasLeak,
          statusLabel: hasLeak ? 'Issue Detected • Sub-Surface Leak' : 'Normal Operating Pressure',
          issueDescription: hasLeak ? 'Acoustic sensor correlation detects ruptured flange on branch B-4 leading to continuous 1.8 kL/hr loss.' : undefined,
          protocolAction: hasLeak ? 'Trigger remote solenoid shutoff valve #SV-09 and alert plumbing maintenance crew.' : 'No line pressure anomalies detected across 4 distribution branches.',
        },
        {
          id: 'water-oht-tanks',
          name: 'Overhead Reservoir Storage & Buffer Depth',
          category: 'Campus Storage Tanks',
          currentValue: '86% Combined Capacity (320 kL)',
          isIssue: false,
          statusLabel: 'Storage Buffer Healthy',
          protocolAction: 'Float switch telemetry verified; automated booster pump cycling within designated operational windows.',
        },
        {
          id: 'water-rwh-sump',
          name: 'Rainwater Harvesting Recharge Sumps',
          category: 'Aquifer Recharge',
          currentValue: 'De-silted & 92% Filtration Efficiency',
          isIssue: false,
          statusLabel: 'Optimal Infiltration',
          protocolAction: 'Sump sedimentation chambers clear; ground table recharge rate tracking at 18 L/min.',
        },
      ];
    }

    if (metricId === 'waste') {
      const highBins = dayData.summary.wasteAvgFill > 75;
      return [
        {
          id: 'waste-bin-fill',
          name: 'Ultrasonic Smart Waste Bins Telemetry',
          category: 'Waste Collection Network',
          currentValue: `${dayData.summary.wasteAvgFill.toFixed(1)}% Average Fill Rate`,
          isIssue: highBins,
          statusLabel: highBins ? 'Issue Detected • High Fill Surge' : 'Capacity Optimal',
          issueDescription: highBins ? 'Cafeteria and student activity center bins exceeded 85% volumetric threshold.' : undefined,
          protocolAction: highBins ? 'Dispatch automated collection route via electric utility EV cart #W-02 immediately.' : 'Bin fill levels across academic zones within scheduled 6-hour clearance window.',
        },
        {
          id: 'waste-compost-unit',
          name: 'Organic Wet Waste Mechanical Composter',
          category: 'Bio-Waste Recycling',
          currentValue: '58°C Core Aerobic Fermentation Temp',
          isIssue: false,
          statusLabel: 'Operating Efficiently',
          protocolAction: 'Thermophilic composting cycle running on schedule; moisture index balanced at 54%.',
        },
        {
          id: 'waste-segregation',
          name: 'Source Segregation Audit Compliance',
          category: 'CPCB Guidelines',
          currentValue: '88.4% Dual-Bin Separation Ratio',
          isIssue: false,
          statusLabel: 'Compliant with SWM Rules',
          protocolAction: 'Dry recyclables diverted to campus baler; contamination rate remains below 8%.',
        },
      ];
    }

    if (metricId === 'air') {
      const pm25High = dayData.summary.airAvgPM25 > 60;
      return [
        {
          id: 'air-pm25-ambient',
          name: 'Ambient PM2.5 Micro-Sensor Network',
          category: 'Campus Environmental Boundary',
          currentValue: `${dayData.summary.airAvgPM25} µg/m³ (CPCB Standard: 60)`,
          isIssue: pm25High,
          statusLabel: pm25High ? 'Issue Detected • Elevated Particulates' : 'Satisfactory Air Quality',
          issueDescription: pm25High ? 'PM2.5 spike observed along periphery road due to external vehicular transit and low boundary wind.' : undefined,
          protocolAction: pm25High ? 'Trigger perimeter dust misting canons at North Gate for 20 minutes.' : 'Air quality index categorized as Satisfactory under National AQI classification.',
        },
        {
          id: 'air-indoor-co2',
          name: 'Lecture Hall IAQ & CO2 Sensors',
          category: 'Indoor Air Quality',
          currentValue: '680 ppm CO2 (Threshold: 1,000 ppm)',
          isIssue: false,
          statusLabel: 'Optimal Fresh Air Circulation',
          protocolAction: 'Fresh air dampers modulated to 22% fresh air intake; occupants cognitive wellness maintained.',
        },
        {
          id: 'air-voc-exhaust',
          name: 'Chemistry Research Fume Extraction Scrubber',
          category: 'Hazardous Fume Control',
          currentValue: 'VOC <0.12 ppm (Wet scrubber active)',
          isIssue: false,
          statusLabel: 'Compliant & Filtered',
          protocolAction: 'Activated carbon and acid-gas neutralization scrubber efficiency verified at 99.1%.',
        },
      ];
    }

    // Default for other pillars (traffic, parking, equipment, safety, emissions, climate)
    return [
      {
        id: `${metricId}-primary-sensor`,
        name: `${currentPillar.title} Primary Telemetry Inflow`,
        category: 'Continuous Data Pipeline',
        currentValue: `${currentPillar.score}${currentPillar.unit} Current Pillar Index`,
        isIssue: currentPillar.score < 80,
        statusLabel: currentPillar.score < 80 ? 'Issue Detected • Needs Attention' : 'Optimal Performance',
        issueDescription: currentPillar.score < 80 ? `Sub-index score degraded to ${currentPillar.score}% due to operational variance.` : undefined,
        protocolAction: currentPillar.score < 80 ? 'Review diagnostic event log and dispatch corrective work-order.' : 'Operational telemetry operating inside designated benchmark thresholds.',
      },
      {
        id: `${metricId}-sub-metering`,
        name: 'Zone Sub-system Verification',
        category: 'Estate Distribution',
        currentValue: '12 Gateway Nodes Online',
        isIssue: false,
        statusLabel: 'Sensors Fully Online',
        protocolAction: 'Modbus/MQTT sensor stream continuously calibrated against benchmark baselines.',
      },
      {
        id: `${metricId}-compliance`,
        name: 'NAAC Criteria 7 Institutional Compliance',
        category: 'Statutory Standard',
        currentValue: 'Verified Digital Stream',
        isIssue: false,
        statusLabel: 'Audit Criteria Satisfied',
        protocolAction: 'Historical telemetry records cryptographically timestamped for annual green audit reporting.',
      },
    ];
  }, [metricId, dayData, currentPillar]);

  const visibleTickItems = useMemo(() => {
    if (filterTickMode === 'issues') {
      return pillarTickData.filter((item) => item.isIssue);
    }
    if (filterTickMode === 'efficient') {
      return pillarTickData.filter((item) => !item.isIssue);
    }
    return pillarTickData;
  }, [pillarTickData, filterTickMode]);

  const issueCount = useMemo(() => pillarTickData.filter((item) => item.isIssue).length, [pillarTickData]);
  const efficientCount = useMemo(() => pillarTickData.filter((item) => !item.isIssue).length, [pillarTickData]);

  // Specific 8 Summary Cards based on current metricId
  const summaryCards = useMemo(() => {
    switch (metricId) {
      case 'energy': {
        const peakKW = dayData.summary.energyPeakKW;
        const peakTime = dayData.summary.energyPeakTime;
        const todayKWh = dayData.summary.energyTodayKWh;
        const currentConsumptionKW = (activeInspected?.consumption ?? 412.5) + energyProgressiveAdd;
        const avgConsumptionKW = +(todayKWh / 16.5).toFixed(1);
        const solarGenKWh = dayData.summary.solarGeneratedKWh;
        const cleanOffsetPct = dayData.summary.solarOffsetPercent;
        const currentSupplyKW = activeInspected?.supply ?? 495.0;

        return [
          {
            label: 'Current Energy Consumption',
            value: `${currentConsumptionKW.toFixed(1)} kW`,
            subValue: `+${energyProgressiveAdd.toFixed(1)} kW progressive increase`,
            color: 'text-[#FDE047]',
            badge: 'Live',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: "Today's Total Consumption",
            value: `${todayKWh.toLocaleString()} kWh`,
            subValue: `Baseline: ${dayData.isWeekend ? '2,840' : '4,280'} kWh`,
            color: 'text-white',
            badge: 'Cumulative',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Peak Consumption',
            value: `${peakKW} kW`,
            subValue: `@ ${peakTime} (Grid Feeder Max)`,
            color: 'text-[#F59E0B]',
            badge: 'Peak Recorded',
            badgeBg: 'bg-amber-500/15 text-[#F59E0B] border-amber-500/30',
          },
          {
            label: 'Average Consumption',
            value: `${avgConsumptionKW} kW`,
            subValue: 'Across 16h active facility cycle',
            color: 'text-slate-200',
            badge: 'Avg / Hr',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Energy Efficiency Score',
            value: `${dayData.campusHealth.energyEfficiency}%`,
            subValue: 'Benchmark Target: 80%+',
            color: 'text-[#10B981]',
            badge: dayData.campusHealth.energyEfficiency >= 80 ? 'Optimal' : 'Needs Review',
            badgeBg: 'bg-emerald-500/15 text-[#6EE7B7] border-emerald-500/30',
          },
          {
            label: 'Rooftop Solar Generation',
            value: `${solarGenKWh.toLocaleString()} kWh`,
            subValue: `${cleanOffsetPct}% Clean Offset Achieved`,
            color: 'text-[#38BDF8]',
            badge: 'Solar PV',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Energy Supply',
            value: `${currentSupplyKW.toFixed(1)} kW`,
            subValue: 'Feeder Grid + Inverter Dispatch',
            color: 'text-[#34D399]',
            badge: 'Supply Cap',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Energy Demand',
            value: `${currentConsumptionKW.toFixed(1)} kW`,
            subValue: `Operating Headroom: ${(currentSupplyKW - currentConsumptionKW).toFixed(1)} kW`,
            color: 'text-[#F59E0B]',
            badge: 'Active Load',
            badgeBg: 'bg-amber-500/15 text-[#F59E0B] border-amber-500/30',
          },
        ];
      }

      case 'water': {
        const baseWaterFlow = dayData.summary.waterLeakActive ? 142 : 88;
        const currentWaterFlow = baseWaterFlow + waterProgressiveAdd;
        return [
          {
            label: 'Current Water Flow Rate',
            value: `${currentWaterFlow.toFixed(1)} LPM`,
            subValue: dayData.summary.waterLeakActive ? `Hostel B nocturnal leak active (+42%) · +${waterProgressiveAdd.toFixed(1)} LPM progressive` : `Nominal flow across sumps · +${waterProgressiveAdd.toFixed(1)} LPM progressive`,
            color: dayData.summary.waterLeakActive ? 'text-[#FB7185]' : 'text-[#22D3EE]',
            badge: dayData.summary.waterLeakActive ? 'Leak Alert' : 'Normal',
            badgeBg: dayData.summary.waterLeakActive ? 'bg-rose-500/20 text-[#FB7185] border-rose-500/40' : 'bg-cyan-500/15 text-[#22D3EE] border-cyan-500/30',
          },
          {
            label: "Today's Total Consumption",
            value: `${dayData.summary.waterTodayKL} kL`,
            subValue: `${dayData.summary.waterTodayL.toLocaleString()} Liters Today`,
            color: 'text-white',
            badge: 'Cumulative',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Peak Flow Rate',
            value: `${Math.round(dayData.waterDomain.currentFlowLPM * 1.35)} LPM`,
            subValue: '@ 07:45 AM (Morning peak)',
            color: 'text-[#38BDF8]',
            badge: 'Peak Flow',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Average Consumption',
            value: `${(dayData.summary.waterTodayKL / 24).toFixed(2)} kL/hr`,
            subValue: 'Diurnal campus distribution baseline',
            color: 'text-slate-200',
            badge: 'Avg Rate',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Water Efficiency Score',
            value: `${dayData.campusHealth.waterConservation}%`,
            subValue: 'Benchmark Target: 80%+',
            color: dayData.summary.waterLeakActive ? 'text-[#FB7185]' : 'text-[#22D3EE]',
            badge: dayData.campusHealth.waterConservation >= 80 ? 'Optimal' : 'Action Required',
            badgeBg: dayData.summary.waterLeakActive ? 'bg-rose-500/15 text-[#FB7185] border-rose-500/30' : 'bg-cyan-500/15 text-[#22D3EE] border-cyan-500/30',
          },
          {
            label: 'Greywater STP Recycled',
            value: `${(dayData.summary.waterTodayKL * 0.33).toFixed(1)} kL`,
            subValue: 'Recycled for landscaping & HVAC cooling',
            color: 'text-[#10B981]',
            badge: 'STP Yield',
            badgeBg: 'bg-emerald-500/15 text-[#6EE7B7] border-emerald-500/30',
          },
          {
            label: 'Storage Sump Reserve',
            value: '78%',
            subValue: 'Capacity: 450 kL (351 kL in reserve)',
            color: 'text-[#22D3EE]',
            badge: 'Sump Cap',
            badgeBg: 'bg-cyan-500/15 text-[#22D3EE] border-cyan-500/30',
          },
          {
            label: 'Fresh Municipal Supply Draw',
            value: `${(dayData.summary.waterTodayKL * 0.67).toFixed(1)} kL`,
            subValue: 'Net draw after STP circular offset',
            color: 'text-slate-200',
            badge: 'Net Draw',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
        ];
      }

      case 'waste': {
        return [
          {
            label: 'Average Bin Fill Level',
            value: `${dayData.summary.wasteAvgFill}%`,
            subValue: 'Across 42 ultrasonic IoT campus bins',
            color: dayData.summary.wasteAvgFill >= 75 ? 'text-[#F59E0B]' : 'text-[#22C55E]',
            badge: dayData.summary.wasteAvgFill >= 75 ? 'Watch' : 'Normal',
            badgeBg: dayData.summary.wasteAvgFill >= 75 ? 'bg-amber-500/15 text-[#FDE047] border-amber-500/30' : 'bg-emerald-500/15 text-[#A3E635] border-emerald-500/30',
          },
          {
            label: "Today's Total Waste Collected",
            value: `${dayData.wasteDomain.todayKg.toLocaleString()} kg`,
            subValue: 'Estimated daily solid waste stream',
            color: 'text-white',
            badge: 'Total Mass',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Organic Waste Diverted',
            value: `${dayData.summary.wasteDivertedKg.toLocaleString()} kg`,
            subValue: 'Direct to 500 kg/day Biogas Digester',
            color: 'text-[#22C55E]',
            badge: 'Diverted',
            badgeBg: 'bg-emerald-500/15 text-[#22C55E] border-emerald-500/30',
          },
          {
            label: 'Biogas Methane Generation',
            value: '18.4 m³/day',
            subValue: 'Offsets 0.6 commercial LPG cylinders/day',
            color: 'text-[#A3E635]',
            badge: 'Clean Fuel',
            badgeBg: 'bg-lime-500/15 text-[#A3E635] border-lime-500/30',
          },
          {
            label: 'Waste Diversion Score',
            value: `${dayData.campusHealth.wasteDiversion}%`,
            subValue: 'Benchmark Target: 75%+',
            color: 'text-[#22C55E]',
            badge: 'Optimal',
            badgeBg: 'bg-emerald-500/15 text-[#22C55E] border-emerald-500/30',
          },
          {
            label: 'Overflow Risk Bins',
            value: `${dayData.wasteBins.filter((b) => b.fillPercentage >= 80).length} Bins`,
            subValue: `Canteen ETA: ${dayData.summary.wasteOverflowEtaHours}h`,
            color: dayData.wasteBins.some((b) => b.fillPercentage >= 80) ? 'text-[#EF4444]' : 'text-slate-200',
            badge: 'Risk Monitor',
            badgeBg: 'bg-rose-500/15 text-[#FB7185] border-rose-500/30',
          },
          {
            label: 'Dry Recycled Packaging',
            value: `${Math.round(dayData.wasteDomain.todayKg * 0.28)} kg`,
            subValue: 'Paper, cardboard, baled PET bottles',
            color: 'text-[#38BDF8]',
            badge: 'Recycled',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Landfill Avoidance Rate',
            value: `${Math.round(dayData.summary.wasteDivertedKg / Math.max(1, dayData.wasteDomain.todayKg) * 100)}%`,
            subValue: 'Direct contribution to NAAC criteria VII',
            color: 'text-[#10B981]',
            badge: 'Zero-Waste',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }

      case 'air': {
        return [
          {
            label: 'Average Ambient PM2.5',
            value: `${dayData.summary.airAvgPM25} µg/m³`,
            subValue: 'CPCB National Clean Air Standard <60 µg/m³',
            color: dayData.summary.airAvgPM25 > 60 ? 'text-[#F59E0B]' : 'text-[#10B981]',
            badge: dayData.summary.airAQICategory,
            badgeBg: 'bg-emerald-500/15 text-[#6EE7B7] border-emerald-500/30',
          },
          {
            label: 'Peak PM2.5 Recorded',
            value: `${dayData.summary.airPeakPM25} µg/m³`,
            subValue: '@ Main Gate during bus transit surge',
            color: 'text-[#F59E0B]',
            badge: 'Gate Hotspot',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: 'Average Ambient CO₂',
            value: '448 ppm',
            subValue: 'Safe indoor threshold: <800 ppm',
            color: 'text-[#818CF8]',
            badge: 'Atmospheric',
            badgeBg: 'bg-indigo-500/15 text-[#A5B4FC] border-indigo-500/30',
          },
          {
            label: 'Peak CO₂ in Academic Blocks',
            value: `${dayData.summary.airPeakCO2} ppm`,
            subValue: '@ CS Lecture Hall 1 during peak class',
            color: 'text-slate-200',
            badge: 'Indoor Peak',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Air Quality Health Index',
            value: `${Math.max(68, Math.min(94, Math.round(100 - dayData.summary.airAvgPM25 * 0.45)))}%`,
            subValue: 'Composite indoor & perimeter sensor index',
            color: 'text-[#10B981]',
            badge: 'Healthy Air',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Clean Solar Offset Index',
            value: `${dayData.campusHealth.solarGeneration}%`,
            subValue: `${dayData.summary.solarGeneratedKWh.toLocaleString()} kWh solar generation`,
            color: 'text-[#38BDF8]',
            badge: 'Solar Offset',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Tree Canopy Coverage',
            value: '42%',
            subValue: 'Native neem, banyan & gulmohar species',
            color: 'text-[#22C55E]',
            badge: 'Green Cover',
            badgeBg: 'bg-emerald-500/15 text-[#22C55E] border-emerald-500/30',
          },
          {
            label: 'Misting System Readiness',
            value: 'Active (Auto)',
            subValue: 'Main Gate mist nozzles triggered at >120 µg/m³',
            color: 'text-[#22D3EE]',
            badge: 'Sprayer Ready',
            badgeBg: 'bg-cyan-500/15 text-[#22D3EE] border-cyan-500/30',
          },
        ];
      }

      case 'traffic': {
        const tr = dayData.trafficDomain;
        return [
          {
            label: 'Vehicles Today',
            value: tr.vehiclesToday.toLocaleString(),
            subValue: 'Total transits through Main & Service gates',
            color: 'text-[#38BDF8]',
            badge: 'Today Total',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Current Gate Flow Level',
            value: tr.currentLevel,
            subValue: `Peak Period: ${tr.peakPeriod}`,
            color: tr.currentLevel === 'HEAVY' ? 'text-[#F59E0B]' : 'text-[#10B981]',
            badge: 'Live Status',
            badgeBg: 'bg-cyan-500/15 text-[#38BDF8] border-cyan-500/30',
          },
          {
            label: 'Inbound Vehicle Entries',
            value: tr.entriesToday.toLocaleString(),
            subValue: 'Students, faculty & registered visitors',
            color: 'text-white',
            badge: 'Inflow',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Outbound Vehicle Exits',
            value: tr.exitsToday.toLocaleString(),
            subValue: 'Automated RFID & ANPR validation',
            color: 'text-slate-200',
            badge: 'Outflow',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Average Gate Wait Time',
            value: `${tr.avgWaitTimeMinutes} mins`,
            subValue: 'Under 3-minute SLA benchmark',
            color: tr.avgWaitTimeMinutes > 3 ? 'text-[#F59E0B]' : 'text-[#10B981]',
            badge: 'Transit Delay',
            badgeBg: 'bg-emerald-500/15 text-[#6EE7B7] border-emerald-500/30',
          },
          {
            label: 'Traffic Mobility Score',
            value: tr.currentLevel === 'NORMAL' ? '92%' : tr.currentLevel === 'MODERATE' ? '84%' : '73%',
            subValue: 'Perimeter flow & roadway safety score',
            color: 'text-[#38BDF8]',
            badge: 'Mobility Index',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'EV & Electric Shuttle Transits',
            value: '428',
            subValue: 'Zero-emission intra-campus shuttles',
            color: 'text-[#34D399]',
            badge: 'Clean Transit',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Active RFID Boom Barriers',
            value: 'Online (4/4)',
            subValue: 'All automated perimeter gates functional',
            color: 'text-[#10B981]',
            badge: 'Gates Active',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }

      case 'parking': {
        const pk = dayData.parkingDomain;
        return [
          {
            label: 'Total Parking Bays',
            value: pk.totalSpaces.toString(),
            subValue: 'North Lot, Central Deck, Sports Arena',
            color: 'text-white',
            badge: 'Total Bays',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Occupied Parking Bays',
            value: pk.occupiedSpaces.toString(),
            subValue: `Staff: ${pk.staffOccupancyPercent}% | Students: ${pk.studentOccupancyPercent}%`,
            color: 'text-[#C084FC]',
            badge: 'Occupied',
            badgeBg: 'bg-purple-500/15 text-[#C084FC] border-purple-500/30',
          },
          {
            label: 'Available Empty Bays',
            value: pk.availableSpaces.toString(),
            subValue: 'Real-time camera & geomagnetic spot counts',
            color: 'text-[#10B981]',
            badge: 'Available',
            badgeBg: 'bg-emerald-500/15 text-[#6EE7B7] border-emerald-500/30',
          },
          {
            label: 'Overall Occupancy Rate',
            value: `${pk.occupancyPercent}%`,
            subValue: 'Peak typically reaches 82% at 11:30 AM',
            color: pk.occupancyPercent > 80 ? 'text-[#F59E0B]' : 'text-slate-200',
            badge: 'Utilization',
            badgeBg: 'bg-purple-500/15 text-[#C084FC] border-purple-500/30',
          },
          {
            label: 'Active EV Charging Ports',
            value: '12/18 Active',
            subValue: '18 Total Level-2 AC & DC Fast Chargers',
            color: 'text-[#38BDF8]',
            badge: 'EV Hub',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'EV Power Dispensed Today',
            value: '284 kWh',
            subValue: 'Clean solar-backed vehicle charging',
            color: 'text-[#FDE047]',
            badge: 'EV Energy',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: 'Parking Optimization Score',
            value: '88%',
            subValue: 'Guidance display signage routing efficiency',
            color: 'text-[#10B981]',
            badge: 'Optimal',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Bay Sensor System Status',
            value: 'Operational',
            subValue: '99.4% sensor telemetry heartbeat uptime',
            color: 'text-[#10B981]',
            badge: 'Sensors Online',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }

      case 'equipment': {
        const eq = dayData.equipmentDomain;
        return [
          {
            label: 'Total Monitored Assets',
            value: eq.totalAssets.toString(),
            subValue: 'HVAC, Pumps, Transformers, Elevators',
            color: 'text-white',
            badge: 'Asset Registry',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Average Equipment Health',
            value: `${eq.avgHealthScore}%`,
            subValue: 'Predictive vibration & thermal telemetry index',
            color: 'text-[#10B981]',
            badge: 'Health Score',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Healthy Nominal Assets',
            value: `${eq.healthyCount} Assets`,
            subValue: 'Operating within standard vibration tolerances',
            color: 'text-[#34D399]',
            badge: 'Nominal',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Assets Requiring Attention',
            value: `${eq.attentionCount} Assets`,
            subValue: 'AHU-01 night setback & Pump-02 seal check',
            color: 'text-[#F59E0B]',
            badge: 'Attention',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: 'Maintenance Overdue',
            value: `${eq.maintenanceDueCount} Asset`,
            subValue: 'Scheduled filter swap due on Canteen AHU',
            color: 'text-[#FB7185]',
            badge: 'Due Notice',
            badgeBg: 'bg-rose-500/15 text-[#FB7185] border-rose-500/30',
          },
          {
            label: 'Central Chiller Active Runtime',
            value: '14.2 hrs',
            subValue: 'Copeland screw chiller system duty',
            color: 'text-[#38BDF8]',
            badge: 'Chiller Run',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Hydro Booster Pump Runtime',
            value: '18.6 hrs',
            subValue: 'Submersible & terrace transfer pumps',
            color: 'text-[#22D3EE]',
            badge: 'Pump Run',
            badgeBg: 'bg-cyan-500/15 text-[#22D3EE] border-cyan-500/30',
          },
          {
            label: 'Critical Fault Interlocks',
            value: `${eq.attentionCount} Watch`,
            subValue: 'Zero safety-critical mechanical interlocks tripped',
            color: eq.attentionCount > 0 ? 'text-[#F59E0B]' : 'text-[#10B981]',
            badge: 'Safety Clear',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }

      case 'safety': {
        const sf = dayData.safetyDomain;
        return [
          {
            label: 'Active Safety Incidents',
            value: sf.activeIncidentsCount.toString(),
            subValue: 'Automated camera tripwire & smoke monitors',
            color: sf.activeIncidentsCount > 0 ? 'text-[#FB7185]' : 'text-[#10B981]',
            badge: sf.activeIncidentsCount > 0 ? 'Active Notice' : 'Clear',
            badgeBg: sf.activeIncidentsCount > 0 ? 'bg-rose-500/15 text-[#FB7185] border-rose-500/30' : 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Safety Compliance Score',
            value: `${Math.max(90, 100 - sf.activeIncidentsCount * 3)}%`,
            subValue: 'Meets National Building Code & ISO 45001',
            color: 'text-[#10B981]',
            badge: 'Compliant',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Incidents Recorded Today',
            value: `${sf.incidentsTodayCount}`,
            subValue: 'Minor wet floor notice resolved at Canteen',
            color: 'text-slate-200',
            badge: 'Daily Log',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Emergency Call Points Active',
            value: '100% (24/24)',
            subValue: 'All SOS intercom pillars online',
            color: 'text-[#34D399]',
            badge: 'SOS Pillars',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Fire Safety Sentinel Status',
            value: 'Nominal',
            subValue: 'Riser pressure at 6.2 bar, smoke heads OK',
            color: 'text-[#10B981]',
            badge: 'Fire Riser',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Campus Zone Risk Rating',
            value: 'Low Risk (Green)',
            subValue: 'EHS Officer Assigned: Dr. R. K. Sharma (EHS Lead)',
            color: 'text-[#10B981]',
            badge: 'Risk Rating',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'CCTV AI Sentinel Surveillance',
            value: '99.8%',
            subValue: '128 AI camera streams running perimeter analytics',
            color: 'text-[#38BDF8]',
            badge: 'Surveillance',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Electrical Insulation & Earth Health',
            value: 'Zero Leakage',
            subValue: 'ELCB & Earth resistance < 1.0 Ohm',
            color: 'text-[#10B981]',
            badge: 'Earth Safe',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }

      case 'emissions': {
        const em = dayData.emissionsDomain;
        return [
          {
            label: "Today's Carbon Footprint",
            value: `${em.todayTonsCO2} tCO₂`,
            subValue: 'Direct + indirect campus operational footprint',
            color: 'text-white',
            badge: 'Carbon Mass',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Solar Avoided Carbon Emissions',
            value: `${em.solarAvoidedKgCO2.toLocaleString()} kg CO₂`,
            subValue: `From ${dayData.summary.solarGeneratedKWh.toLocaleString()} kWh clean rooftop solar`,
            color: 'text-[#34D399]',
            badge: 'Avoided CO₂',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Grid Electricity Carbon Intensity',
            value: '0.82 kg/kWh',
            subValue: 'State electricity board grid emission factor',
            color: 'text-slate-300',
            badge: 'Grid Factor',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Net-Zero Transition Score',
            value: `${Math.min(95, Math.max(70, Math.round(76 + (dayData.summary.solarOffsetPercent * 0.4))))}%`,
            subValue: '2030 Campus Decarbonization Roadmap Target',
            color: 'text-[#10B981]',
            badge: 'Roadmap Target',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'Monthly Reduction Trajectory',
            value: em.monthlyTrend,
            subValue: 'Year-on-year emissions drop',
            color: 'text-[#34D399]',
            badge: 'Trend YoY',
            badgeBg: 'bg-emerald-500/15 text-[#34D399] border-emerald-500/30',
          },
          {
            label: 'Scope 1 Direct Emissions',
            value: '0.42 tCO₂',
            subValue: 'Diesel genset standby testing & LPG cooking',
            color: 'text-[#F59E0B]',
            badge: 'Scope 1',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: 'Scope 2 Grid Electricity',
            value: `${(em.todayTonsCO2 - 0.42).toFixed(2)} tCO₂`,
            subValue: 'Purchased grid power consumption',
            color: 'text-slate-200',
            badge: 'Scope 2',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Clean Solar Offset Ratio',
            value: `${dayData.summary.solarOffsetPercent}%`,
            subValue: 'Net clean energy proportion',
            color: 'text-[#38BDF8]',
            badge: 'Clean Ratio',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
        ];
      }

      case 'climate': {
        const cl = dayData.climateDomain;
        return [
          {
            label: 'Ambient Temperature',
            value: `${cl.temperatureC}°C`,
            subValue: `Heat Index: ${cl.heatIndex}°C`,
            color: 'text-[#FBBF24]',
            badge: 'Thermometer',
            badgeBg: 'bg-amber-500/15 text-[#FDE047] border-amber-500/30',
          },
          {
            label: 'Relative Humidity',
            value: `${cl.humidityPercent}%`,
            subValue: 'Psychrometric ambient air moisture',
            color: 'text-[#38BDF8]',
            badge: 'Hygrometer',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Weather Condition',
            value: cl.condition,
            subValue: 'Campus microclimate sensor array',
            color: 'text-white',
            badge: 'Atmosphere',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Wind Speed & Direction',
            value: `${cl.windKmH} km/h`,
            subValue: 'South-West prevailing wind vector',
            color: 'text-slate-200',
            badge: 'Anemometer',
            badgeBg: 'bg-slate-700/50 text-slate-300 border-white/10',
          },
          {
            label: 'Solar Global Horizontal Irradiance',
            value: '785 W/m²',
            subValue: 'High photovoltaic generation yield',
            color: 'text-[#F59E0B]',
            badge: 'Pyranometer',
            badgeBg: 'bg-amber-500/15 text-[#F59E0B] border-amber-500/30',
          },
          {
            label: 'Facility Climate Resilience',
            value: '86%',
            subValue: 'Thermal insulation & natural cross-ventilation',
            color: 'text-[#10B981]',
            badge: 'Resilient',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
          {
            label: 'HVAC Cooling Degree Impact',
            value: cl.facilityImpactNotice,
            subValue: 'Automated chilled water setpoint adaptation',
            color: 'text-[#38BDF8]',
            badge: 'HVAC Impact',
            badgeBg: 'bg-sky-500/15 text-[#38BDF8] border-sky-500/30',
          },
          {
            label: 'Campus Weather Station Health',
            value: 'Nominal (100%)',
            subValue: 'Davis Vantage Pro2 ultrasonic array calibrated',
            color: 'text-[#10B981]',
            badge: 'Station Online',
            badgeBg: 'bg-emerald-500/15 text-[#10B981] border-emerald-500/30',
          },
        ];
      }
    }
  }, [metricId, dayData, activeInspected, cycleProgressiveOffset]);

  // SVG dimensions for 24-hour charts - Cropped for sleek format
  const svgWidth = 560;
  const svgHeight = 140;

  // Real-time live clock ticking second by second for progressive time sync
  const [liveDetailClock, setLiveDetailClock] = useState<Date>(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setLiveDetailClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentDetailProgHour = useMemo(() => {
    return +(
      liveDetailClock.getHours() +
      liveDetailClock.getMinutes() / 60 +
      liveDetailClock.getSeconds() / 3600
    ).toFixed(4);
  }, [liveDetailClock]);

  const liveDetailX = useMemo(() => {
    return +((currentDetailProgHour / 24) * svgWidth).toFixed(1);
  }, [currentDetailProgHour, svgWidth]);

  // Chart 1: Time-based Primary Metric Usage (e.g. Electricity, Water, Waste, etc.)
  const primaryMetricScale = useMemo(() => {
    switch (metricId) {
      case 'energy':
        return Math.max(680, ...hourlyChartData.map((d) => d.consumption));
      case 'water':
        return Math.max(25, ...hourlyChartData.map((d) => d.waterKL * 1.3));
      case 'waste':
        return 100;
      case 'air':
        return Math.max(180, ...hourlyChartData.map((d) => d.pm25 * 1.2));
      case 'traffic':
        return Math.max(120, ...hourlyChartData.map((d) => d.trafficCount * 1.2));
      case 'parking':
        return 100;
      case 'equipment':
        return Math.max(500, ...hourlyChartData.map((d) => d.load * 0.9));
      case 'safety':
        return 10;
      case 'emissions':
        return Math.max(500, ...hourlyChartData.map((d) => d.consumption * 0.82));
      case 'climate':
        return 45;
    }
  }, [metricId, hourlyChartData]);

  const getPrimaryValue = (d: typeof hourlyChartData[0]): number => {
    switch (metricId) {
      case 'energy':
        return d.consumption;
      case 'water':
        return d.waterKL;
      case 'waste':
        return d.wasteFillAvg;
      case 'air':
        return d.pm25;
      case 'traffic':
        return d.trafficCount;
      case 'parking':
        return d.parkingOccupancyPercent;
      case 'equipment':
        return +(d.load * 0.75).toFixed(1);
      case 'safety':
        return d.isAnomalyHour ? 2 : 0;
      case 'emissions':
        return +(d.consumption * 0.82).toFixed(1);
      case 'climate':
        return d.temperatureC;
    }
  };

  const getPrimaryY = (val: number) => {
    const clamped = Math.max(0, Math.min(primaryMetricScale, val));
    return svgHeight - (clamped / primaryMetricScale) * (svgHeight - 20) - 10;
  };

  const primaryPointsStr = hourlyChartData
    .map((d, i) => `${((i / 23) * svgWidth).toFixed(1)},${getPrimaryY(getPrimaryValue(d)).toFixed(1)}`)
    .join(' ');
  const primaryPolygonStr = `0,${svgHeight} ${primaryPointsStr} ${svgWidth},${svgHeight}`;

  // Chart 2: Efficiency / Health Score Trend Graph across 24h
  const getEfficiencyScore = (d: typeof hourlyChartData[0]): number => {
    switch (metricId) {
      case 'energy':
        return d.energyEfficiencyScore;
      case 'water':
        return d.waterEfficiencyScore;
      case 'waste':
        return d.wasteScore;
      case 'air':
        return d.airScore;
      case 'traffic':
        return d.trafficScore;
      case 'parking':
        return d.parkingScore;
      case 'equipment':
        return d.equipmentScore;
      case 'safety':
        return d.safetyScore;
      case 'emissions':
        return d.emissionsScore;
      case 'climate':
        return d.climateScore;
    }
  };

  const getEfficiencyY = (score: number) => {
    const minScore = 50;
    const maxScore = 100;
    const clamped = Math.max(minScore, Math.min(maxScore, score));
    return svgHeight - ((clamped - minScore) / (maxScore - minScore)) * (svgHeight - 24) - 12;
  };

  const efficiencyPointsStr = hourlyChartData
    .map((d, i) => `${((i / 23) * svgWidth).toFixed(1)},${getEfficiencyY(getEfficiencyScore(d)).toFixed(1)}`)
    .join(' ');
  const efficiencyPolygonStr = `0,${svgHeight} ${efficiencyPointsStr} ${svgWidth},${svgHeight}`;

  // Chart 3: Supply vs. Consumption vs. Solar (for Energy, and adapted for other domains)
  const maxThreeSeries = Math.max(
    680,
    ...hourlyChartData.map((d) => Math.max(d.supply, d.consumption, d.solar))
  );
  const getThreeSeriesY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxThreeSeries, val));
    return svgHeight - (clamped / maxThreeSeries) * (svgHeight - 20) - 10;
  };

  const supplyPointsStr = hourlyChartData
    .map((d, i) => `${((i / 23) * svgWidth).toFixed(1)},${getThreeSeriesY(d.supply).toFixed(1)}`)
    .join(' ');
  const supplyPolygonStr = `0,${svgHeight} ${supplyPointsStr} ${svgWidth},${svgHeight}`;

  const consumptionPointsStr = hourlyChartData
    .map((d, i) => `${((i / 23) * svgWidth).toFixed(1)},${getThreeSeriesY(d.consumption).toFixed(1)}`)
    .join(' ');
  const consumptionPolygonStr = `0,${svgHeight} ${consumptionPointsStr} ${svgWidth},${svgHeight}`;

  const solarPointsStr = hourlyChartData
    .map((d, i) => `${((i / 23) * svgWidth).toFixed(1)},${getThreeSeriesY(d.solar).toFixed(1)}`)
    .join(' ');
  const solarPolygonStr = `0,${svgHeight} ${solarPointsStr} ${svgWidth},${svgHeight}`;

  return (
    <div ref={topRef} className={`space-y-4 sm:space-y-5 animate-fade-in ${isModal ? 'pb-2' : 'pb-12'}`}>
      {/* 1. Header & Navigation Bar */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-3 ${
          isModal
            ? 'p-3.5 sm:p-4 rounded-2xl bg-white/95 border border-teal-200/90 shadow-md backdrop-blur-xl'
            : 'p-5 sm:p-6 rounded-[22px] bg-white/95 border border-teal-200/90 shadow-lg backdrop-blur-xl'
        }`}
      >
        <div className="flex items-center gap-3">
          {isModal && (
            <button
              onClick={onBack}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 flex items-center gap-1.5 text-slate-800 transition-all shadow-sm group cursor-pointer"
              title="Close Detail Modal"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-teal-600" />
              <span className="text-xs font-bold">Close</span>
            </button>
          )}

          <div>
            <h1 className={`${isModal ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'} font-black text-slate-900 tracking-tight flex items-center gap-2.5`}>
              <div
                className={`${isModal ? 'w-7 h-7 rounded-lg' : 'w-9 h-9 rounded-xl'} flex items-center justify-center border shadow-sm`}
                style={{
                  backgroundColor: `${currentPillar.color}15`,
                  borderColor: `${currentPillar.color}40`,
                  color: currentPillar.color,
                }}
              >
                <CurrentIcon className={isModal ? 'w-4 h-4' : 'w-5 h-5'} />
              </div>
              <span>{currentPillar.title}</span>
            </h1>
          </div>
        </div>

        {/* Selected Campus & Live Telemetry Badge */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 shadow-xs">
            <Building2 className="w-3.5 h-3.5 text-teal-600" />
            <div className="text-left">
              <div className="text-[9px] uppercase font-bold text-slate-500 leading-none">
                Inspected Campus
              </div>
              <div className="text-xs font-bold text-slate-900 font-mono leading-tight">
                {selectedCampus}
              </div>
            </div>
            {selectedCampusProfile?.id === 'south' ? (
              <span className="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-black flex items-center gap-1 animate-pulse">
                <AlertTriangle className="w-3 h-3 text-rose-600" />
                (Warning action required)
              </span>
            ) : (
              <span className="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-600" />
                (Healthy Campus)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 shadow-xs text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-slate-600 font-mono text-[11px]">
              {lastUpdatedTime || 'Live'}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-100 text-teal-800 border border-teal-300">
              Simulated Data
            </span>
          </div>
        </div>
      </div>

      {/* South Campus Active Telemetry Warning Banner (Action Required) */}
      {selectedCampusProfile?.id === 'south' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-50 via-rose-100/70 to-amber-50/80 border-2 border-rose-500 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 text-left animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm animate-pulse mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-rose-950 font-mono">
                  South Campus :-
                </span>
                <span className="text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded-md bg-rose-600 text-white shadow-2xs">
                  (Warning action required)
                </span>
              </div>
              <div className="text-sm font-black text-rose-950 mt-0.5 leading-snug">
                WARNING — WATER CONSUMPTION ANOMALY UNDER INVESTIGATION
              </div>
              <p className="text-xs text-rose-900 mt-1 leading-relaxed">
                A reported <strong className="font-bold text-rose-950">35% increase</strong> in South Campus water consumption requires prompt investigation.
              </p>
            </div>
          </div>
          <a
            href="/ai-facility-copilot"
            onClick={(e) => {
              e.preventDefault();
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/ai-facility-copilot');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-purple-950 hover:bg-purple-900 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Open AI Facility Copilot SOP</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Primary Starting Parameters (8 Key Metric Cards) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-teal-600" />
              <span>{currentPillar.title} — Starting Key Parameters</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
              Live Stream
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
            Upper Side Overview • 8 Real-Time Indicators
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {summaryCards.map((card, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-white hover:bg-teal-50/40 border-2 border-slate-300 hover:border-teal-400 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs text-slate-900 font-black uppercase tracking-wider">
                    {card.label}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-full border shadow-2xs ${card.badgeBg}`}
                  >
                    {card.badge}
                  </span>
                </div>
                <div
                  className={`text-2xl sm:text-3xl font-black font-mono tracking-tight text-slate-950 tabular-nums`}
                >
                  {card.value}
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-slate-200 text-xs text-slate-700 font-mono font-semibold">
                {card.subValue}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Interactive Workable Real-Time Telemetry & Progressive Graphs Section */}
      <div className="space-y-6">
        {/* Workable Real-Time Progressive SCADA Graph */}
        <LiveTelemetryWorkableGraph
          metricId={metricId}
          title={`Real-Time ${currentPillar.title.includes('Efficiency') ? currentPillar.title : `${currentPillar.title} Efficiency`} Graph`}
          subtitle={`Interactive progressive SCADA efficiency stream · ${selectedCampus}`}
          color={currentPillar.color}
          unit="%"
          onNavigateDomain={onSelectMetric}
        />

        {/* Diurnal Efficiency Score Trend Graph with Live Time Sync */}
        <div className="p-6 rounded-[22px] bg-white border border-teal-200/90 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-teal-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    {currentPillar.title} Score Trend &amp; Efficiency Benchmark
                  </h3>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-mono font-semibold">
                    Target: 80%+
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Diurnal efficiency score progression synchronized with current live facility clock
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="font-mono text-emerald-700 text-xs">Efficiency Index (%)</span>
              </div>
            </div>

            {/* SVG Efficiency Score Chart - Cropped Format */}
            <div className="relative w-full h-[130px] sm:h-[150px] select-none my-1.5">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="effScoreGrad" x1="0%" y1="0%" x2="0%" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines & Benchmark Target Line */}
                <line x1="0" y1="20" x2={svgWidth} y2="20" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
                <line x1="0" y1="65" x2={svgWidth} y2="65" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
                <line x1="0" y1="110" x2={svgWidth} y2="110" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
                {/* 80% Benchmark Line */}
                <line
                  x1="0"
                  y1={getEfficiencyY(80)}
                  x2={svgWidth}
                  y2={getEfficiencyY(80)}
                  stroke="#0D9488"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <text
                  x={svgWidth - 95}
                  y={getEfficiencyY(80) - 5}
                  fill="#0D9488"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  Target 80%
                </text>

                {/* Fill Area & Polyline */}
                <polygon points={efficiencyPolygonStr} fill="url(#effScoreGrad)" />
                <polyline
                  points={efficiencyPointsStr}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Live Vertical Time Cursor */}
                <line
                  x1={liveDetailX}
                  y1={0}
                  x2={liveDetailX}
                  y2={svgHeight}
                  stroke="#FDE047"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                  className="animate-pulse"
                />

                {/* Live Pulsing Beacon at current hour */}
                <circle
                  cx={liveDetailX}
                  cy={getEfficiencyY(getEfficiencyScore(hourlyChartData[Math.min(23, Math.floor(currentDetailProgHour))]))}
                  r="10"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="1.5"
                  className="animate-ping"
                />
                <circle
                  cx={liveDetailX}
                  cy={getEfficiencyY(getEfficiencyScore(hourlyChartData[Math.min(23, Math.floor(currentDetailProgHour))]))}
                  r="4.5"
                  fill="#FDE047"
                  stroke="#000"
                  strokeWidth="1"
                />

                {/* Top Live Beacon Badge Label */}
                <g transform={`translate(${liveDetailX}, 14)`}>
                  <rect x="-35" y="-10" width="70" height="16" rx="4" fill="#0F172A" stroke="#FDE047" strokeWidth="1" />
                  <text x="0" y="2" textAnchor="middle" fill="#FDE047" fontSize="8" fontFamily="monospace" fontWeight="bold">
                    ● LIVE NOW
                  </text>
                </g>

                {/* Hourly Points */}
                {hourlyChartData.map((d, i) => {
                  const cx = (i / 23) * svgWidth;
                  const score = getEfficiencyScore(d);
                  const cy = getEfficiencyY(score);
                  const isHovered = hoveredHourIndex === i;

                  return (
                    <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredHourIndex(i)}>
                      {isHovered && (
                        <line x1={cx} y1="0" x2={cx} y2={svgHeight} stroke="#0D9488" strokeDasharray="2 2" strokeWidth="1" />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered ? '5' : i % 3 === 0 ? '2.5' : '1.5'}
                        fill={score >= 80 ? '#10B981' : '#F59E0B'}
                        stroke={isHovered ? '#FFFFFF' : 'none'}
                        strokeWidth={isHovered ? '2' : '0'}
                      />
                      <rect
                        x={cx - 10}
                        y={0}
                        width={20}
                        height={svgHeight}
                        fill="transparent"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1 pt-1 border-t border-slate-200">
                <span>00:00 (78%)</span>
                <span>04:00 (81%)</span>
                <span>08:00 (76%)</span>
                <span>12:00 (72%)</span>
                <span>16:00 (79%)</span>
                <span>20:00 (84%)</span>
                <span>23:00 (87%)</span>
              </div>
            </div>
          </div>

          <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              Inspected Time: <strong className="text-slate-900 font-mono">{activeInspected?.time}</strong>
            </span>
            <span className="font-mono font-bold flex items-center gap-1.5">
              <span className="text-slate-500">Efficiency Score:</span>
              <span className="text-emerald-600 text-sm font-black">
                {getEfficiencyScore(activeInspected || hourlyChartData[0])}%
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* 5. Supply vs. Consumption vs. Rooftop Solar Generation Graph - ONLY for Energy Efficiency Domain */}
      {metricId === 'energy' && (
        <div className="p-6 rounded-[22px] bg-white border border-teal-200/90 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-teal-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Multi-Source Balance & Grid Headroom
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Energy Supply vs. Energy Consumption vs. Rooftop Solar</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comprehensive 3-tier power telemetry comparison across 24 hours at {selectedCampus}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs flex-wrap">
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_6px_#10B981]" />
                <span className="font-semibold text-emerald-800">Energy Supply (kW)</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-1.5 rounded-full bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]" />
                <span className="font-semibold text-amber-800">Energy Consumption (kW)</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-1.5 rounded-full bg-[#0284C7] shadow-[0_0_6px_#0284C7]" />
                <span className="font-semibold text-sky-800">Rooftop Solar (kW)</span>
              </div>
            </div>
          </div>

          {/* 3-Series Multi-Curve SVG - Cropped Format */}
          <div className="relative w-full h-[140px] sm:h-[160px] select-none my-2">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="supGradDetail" x1="0%" y1="0%" x2="0%" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="conGradDetail" x1="0%" y1="0%" x2="0%" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="solGradDetail" x1="0%" y1="0%" x2="0%" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="20" x2={svgWidth} y2="20" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
              <line x1="0" y1="65" x2={svgWidth} y2="65" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
              <line x1="0" y1="110" x2={svgWidth} y2="110" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />
              <line x1="0" y1="155" x2={svgWidth} y2="155" stroke="#E2E8F0" strokeDasharray="3 3" opacity="0.8" />

              {/* Supply (Emerald) */}
              <polygon points={supplyPolygonStr} fill="url(#supGradDetail)" />
              <polyline
                points={supplyPointsStr}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Rooftop Solar (Sky Blue) */}
              <polygon points={solarPolygonStr} fill="url(#solGradDetail)" />
              <polyline
                points={solarPointsStr}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Consumption (Solar Gold) */}
              <polygon points={consumptionPolygonStr} fill="url(#conGradDetail)" />
              <polyline
                points={consumptionPointsStr}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Live Vertical Time Cursor Line */}
              <line
                x1={liveDetailX}
                y1={0}
                x2={liveDetailX}
                y2={svgHeight}
                stroke="#FDE047"
                strokeWidth="2"
                strokeDasharray="3 2"
                className="animate-pulse"
              />

              {/* Live Pulsing Radar Beacon on Consumption Curve */}
              <circle
                cx={liveDetailX}
                cy={getThreeSeriesY(hourlyChartData[Math.min(23, Math.floor(currentDetailProgHour))]?.consumption || 400)}
                r="12"
                fill="none"
                stroke="#FDE047"
                strokeWidth="1.5"
                className="animate-ping"
              />
              <circle
                cx={liveDetailX}
                cy={getThreeSeriesY(hourlyChartData[Math.min(23, Math.floor(currentDetailProgHour))]?.consumption || 400)}
                r="5"
                fill="#F59E0B"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />

              {/* Top Live Beacon Badge Label */}
              <g transform={`translate(${liveDetailX}, 14)`}>
                <rect x="-35" y="-10" width="70" height="16" rx="4" fill="#0F172A" stroke="#FDE047" strokeWidth="1" />
                <text x="0" y="2" textAnchor="middle" fill="#FDE047" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  ● LIVE NOW
                </text>
              </g>

              {/* Hover Circles */}
              {hourlyChartData.map((d, i) => {
                const cx = (i / 23) * svgWidth;
                const isHovered = hoveredHourIndex === i;

                return (
                  <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredHourIndex(i)}>
                    {isHovered && (
                      <line x1={cx} y1="0" x2={cx} y2={svgHeight} stroke="#0D9488" strokeDasharray="2 2" strokeWidth="1" />
                    )}
                    {/* Supply node */}
                    <circle cx={cx} cy={getThreeSeriesY(d.supply)} r={isHovered ? '4.5' : '1.5'} fill="#10B981" />
                    {/* Solar node */}
                    {d.solar > 0 && (
                      <circle cx={cx} cy={getThreeSeriesY(d.solar)} r={isHovered ? '4.5' : '1.5'} fill="#38BDF8" />
                    )}
                    {/* Consumption node */}
                    <circle cx={cx} cy={getThreeSeriesY(d.consumption)} r={isHovered ? '5.5' : '2'} fill="#F59E0B" />
                    <rect x={cx - 10} y={0} width={20} height={svgHeight} fill="transparent" />
                  </g>
                );
              })}
            </svg>

            <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1 pt-1 border-t border-slate-200">
              <span>00:00</span>
              <span>04:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
              <span>23:00</span>
            </div>
          </div>

          {/* Real-time Inspected Hour 4-Value Card */}
          <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">
                Inspected Time
              </span>
              <span className="font-bold text-slate-900 font-mono text-sm">
                {activeInspected?.time} ({activeInspected?.hour})
              </span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-700 uppercase tracking-wider block font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span>Energy Supply</span>
              </span>
              <span className="font-bold text-emerald-700 font-mono text-sm">
                {activeInspected?.supply} kW
              </span>
            </div>
            <div>
              <span className="text-[10px] text-amber-700 uppercase tracking-wider block font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5C542]" />
                <span>Energy Consumption</span>
              </span>
              <span className="font-bold text-amber-700 font-mono text-sm">
                {activeInspected?.consumption} kW
              </span>
            </div>
            <div>
              <span className="text-[10px] text-sky-700 uppercase tracking-wider block font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                <span>Rooftop Solar PV</span>
              </span>
              <span className="font-bold text-sky-700 font-mono text-sm">
                {activeInspected?.solar} kW
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 6. Zone Breakdown & Sub-System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Campus Building & Micro-Zone Allocation */}
        <div className="lg:col-span-7 p-6 rounded-[22px] bg-white border border-teal-200/90 shadow-lg">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-teal-100">
            <div>
              <h4 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-600" />
                <span>Zone Sub-Meter Telemetry at {selectedCampus}</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Active sensor distribution and status across primary estate buildings
              </p>
            </div>
            <span className="text-xs font-mono text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded font-bold">
              {dayData.allBuildingsStatus.length} Buildings Monitored
            </span>
          </div>

          <div className="space-y-3">
            {dayData.allBuildingsStatus.slice(0, 5).map((bldg) => {
              const bldgEnergy = bldg.energyTodayKWh;
              const pctOfTotal = Math.round((bldgEnergy / Math.max(1, dayData.summary.energyTodayKWh)) * 100);
              const isAttention = bldg.status === 'ATTENTION';

              return (
                <div
                  key={bldg.id}
                  className="p-3.5 rounded-xl bg-slate-50/80 hover:bg-teal-50/60 border border-slate-200 hover:border-teal-300 transition-all flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isAttention ? 'bg-amber-400 shadow-[0_0_8px_#F59E0B]' : 'bg-emerald-400 shadow-[0_0_8px_#10B981]'
                      }`}
                    />
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{bldg.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {bldg.category} • Current Draw: {bldg.energyCurrentKW} kW
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900 text-sm">
                      {bldgEnergy.toLocaleString()} kWh
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {pctOfTotal}% of Campus Total
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Facility Copilot Advisory - Decision-Support Protocol */}
        <div className="lg:col-span-5 p-6 rounded-[22px] bg-white border border-teal-200/90 hover:border-teal-300 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-3 border-b border-teal-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                    AI Facility Copilot Advisory
                  </h4>
                  <span className="text-[10px] text-teal-700 font-mono font-semibold">
                    Decision-Support Protocol for {currentPillar.title}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Protocol Engine
              </span>
            </div>

            {/* Sub-header Filter & Count Bar */}
            <div className="flex items-center justify-between gap-2 mb-3 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setFilterTickMode('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    filterTickMode === 'all'
                      ? 'bg-white text-teal-800 shadow-xs border border-teal-300'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Telemetry ({pillarTickData.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterTickMode('issues')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    filterTickMode === 'issues'
                      ? 'bg-amber-100 text-amber-900 shadow-xs border border-amber-300'
                      : 'text-amber-700 hover:text-amber-900'
                  }`}
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  <span>Issues ({issueCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterTickMode('efficient')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    filterTickMode === 'efficient'
                      ? 'bg-emerald-100 text-emerald-900 shadow-xs border border-emerald-300'
                      : 'text-emerald-700 hover:text-emerald-900'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Efficient ({efficientCount})</span>
                </button>
              </div>

              <span className="text-[10px] font-mono text-slate-500 shrink-0 font-medium">
                {issueCount > 0 ? `${issueCount} Actions Required` : 'All Optimal'}
              </span>
            </div>

            {/* Decision-Support Telemetry Protocol in Clean Tick Format */}
            {isAiLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-teal-600">
                <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-slate-500">Compiling real-time telemetry protocol...</span>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {visibleTickItems.map((item) => {
                  const isTicked = Boolean(acknowledgedTicks[item.id]);

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        item.isIssue
                          ? isTicked
                            ? 'bg-amber-50/40 border-amber-200'
                            : 'bg-amber-50/80 border-amber-300 shadow-xs ring-1 ring-amber-300/60'
                          : isTicked
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : 'bg-emerald-50/50 border-emerald-200/90'
                      }`}
                    >
                      {/* Header Row with Clean Tick Box */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {/* Interactive Tick Box */}
                          <button
                            type="button"
                            onClick={() => toggleTick(item.id)}
                            className="mt-0.5 shrink-0 cursor-pointer focus:outline-none"
                            title={item.isIssue ? "Click to acknowledge or resolve" : "Verified optimal"}
                          >
                            {item.isIssue ? (
                              isTicked ? (
                                <div className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                              ) : (
                                <div className="w-5 h-5 rounded-md bg-amber-500 text-white flex items-center justify-center shadow-xs">
                                  <AlertTriangle className="w-3 h-3" />
                                </div>
                              )
                            ) : (
                              <div className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="text-xs font-bold text-slate-900 truncate">
                                {item.name}
                              </h5>
                              <span className="text-[10px] font-mono text-slate-500">
                                • {item.category}
                              </span>
                            </div>

                            {/* Measured Telemetry Value Pill */}
                            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                              <span className="text-[11px] font-mono font-bold text-slate-800 bg-white/95 px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                                Measured: {item.currentValue}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  item.isIssue
                                    ? isTicked
                                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                                    : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                }`}
                              >
                                {item.isIssue && isTicked ? '✓ Protocol Queued' : item.statusLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tick Format Protocol Details */}
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 text-xs space-y-1.5 pl-7">
                        {item.isIssue && item.issueDescription && (
                          <div className="flex items-start gap-1.5 text-amber-900 font-semibold text-[11px]">
                            <span className="font-bold text-amber-800 shrink-0">[⚠ Efficiency Anomaly]:</span>
                            <span>{item.issueDescription}</span>
                          </div>
                        )}

                        <div className="flex items-start gap-1.5 text-slate-700 text-[11px]">
                          <span className={`font-bold shrink-0 ${item.isIssue ? 'text-amber-800' : 'text-emerald-700'}`}>
                            {item.isIssue ? '[☑ Protocol Resolution]:' : '[✓ Operational Status]:'}
                          </span>
                          <span>{item.protocolAction}</span>
                        </div>

                        {item.isIssue && !isTicked && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => toggleTick(item.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold shadow-xs cursor-pointer transition-colors"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>Dispatch Corrective Protocol</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Audit Standard: ISO 50001 &amp; NAAC Green Campus</span>
            <span className="font-mono text-slate-500 text-[10px]">Real-time Telemetry Continuous Stream</span>
          </div>
        </div>
      </div>
    </div>
  );
};
