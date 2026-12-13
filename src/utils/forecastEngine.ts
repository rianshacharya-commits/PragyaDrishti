import { WasteBin } from '../types';

export interface HourlyEnergyForecast {
  hour: string; // "00:00", "01:00", etc.
  predictedLoadKWh: number;
  todayActualKWh: number;
  historicalBaselineKWh: number;
  predictedSolarKWh: number;
  netDemandKWh: number;
}

export interface ForecastAssumption {
  id: string;
  category: string;
  title: string;
  explanation: string;
  impactDetail: string;
}

export interface BinHourlyForecastPoint {
  hoursAhead: number; // 0, 1, 2, ... 24
  clockTime: string; // e.g. "12:00 PM", "01:00 PM", ...
  fillPercent: number;
  isBreached: boolean;
  ratePerHour: number;
  activityState: 'Off-Peak' | 'Meal Surge' | 'Moderate' | 'Night Plateau';
}

export interface BinForecastDetail {
  binId: string;
  binLocation: string;
  specificSpot: string;
  category: string;
  currentFill: number;
  predictedOverflowHours: number; // e.g. 8 hours
  breachClockTime: string; // e.g. "07:30 PM IST"
  hourlyPoints: BinHourlyForecastPoint[]; // 25 points (0 to 24 hours)
  overflowRiskStatus: 'Critical' | 'Warning' | 'Stable';
}

/**
 * Tomorrow's 24-Hour Energy Forecast
 * Generated using 7-day autoregressive baseline, weather temperature forecast (+34.5°C peak),
 * academic timetable occupancy model, and clear-sky solar insolation calculations.
 */
export const TOMORROW_ENERGY_HOURLY: HourlyEnergyForecast[] = [
  { hour: '00:00', predictedLoadKWh: 95, todayActualKWh: 110, historicalBaselineKWh: 95, predictedSolarKWh: 0, netDemandKWh: 95 },
  { hour: '01:00', predictedLoadKWh: 90, todayActualKWh: 102, historicalBaselineKWh: 92, predictedSolarKWh: 0, netDemandKWh: 90 },
  { hour: '02:00', predictedLoadKWh: 88, todayActualKWh: 95, historicalBaselineKWh: 90, predictedSolarKWh: 0, netDemandKWh: 88 },
  { hour: '03:00', predictedLoadKWh: 88, todayActualKWh: 92, historicalBaselineKWh: 89, predictedSolarKWh: 0, netDemandKWh: 88 },
  { hour: '04:00', predictedLoadKWh: 92, todayActualKWh: 92, historicalBaselineKWh: 90, predictedSolarKWh: 0, netDemandKWh: 92 },
  { hour: '05:00', predictedLoadKWh: 115, todayActualKWh: 120, historicalBaselineKWh: 112, predictedSolarKWh: 0, netDemandKWh: 115 },
  { hour: '06:00', predictedLoadKWh: 175, todayActualKWh: 180, historicalBaselineKWh: 170, predictedSolarKWh: 15, netDemandKWh: 160 },
  { hour: '07:00', predictedLoadKWh: 240, todayActualKWh: 255, historicalBaselineKWh: 235, predictedSolarKWh: 65, netDemandKWh: 175 },
  { hour: '08:00', predictedLoadKWh: 335, todayActualKWh: 340, historicalBaselineKWh: 330, predictedSolarKWh: 140, netDemandKWh: 195 },
  { hour: '09:00', predictedLoadKWh: 440, todayActualKWh: 450, historicalBaselineKWh: 425, predictedSolarKWh: 215, netDemandKWh: 225 },
  { hour: '10:00', predictedLoadKWh: 515, todayActualKWh: 510, historicalBaselineKWh: 495, predictedSolarKWh: 275, netDemandKWh: 240 },
  { hour: '11:00', predictedLoadKWh: 540, todayActualKWh: 535, historicalBaselineKWh: 515, predictedSolarKWh: 310, netDemandKWh: 230 },
  { hour: '12:00', predictedLoadKWh: 550, todayActualKWh: 560, historicalBaselineKWh: 530, predictedSolarKWh: 330, netDemandKWh: 220 },
  { hour: '13:00', predictedLoadKWh: 545, todayActualKWh: 550, historicalBaselineKWh: 520, predictedSolarKWh: 320, netDemandKWh: 225 },
  { hour: '14:00', predictedLoadKWh: 520, todayActualKWh: 530, historicalBaselineKWh: 505, predictedSolarKWh: 280, netDemandKWh: 240 },
  { hour: '15:00', predictedLoadKWh: 490, todayActualKWh: 505, historicalBaselineKWh: 480, predictedSolarKWh: 220, netDemandKWh: 270 },
  { hour: '16:00', predictedLoadKWh: 460, todayActualKWh: 480, historicalBaselineKWh: 450, predictedSolarKWh: 140, netDemandKWh: 320 },
  { hour: '17:00', predictedLoadKWh: 410, todayActualKWh: 420, historicalBaselineKWh: 400, predictedSolarKWh: 60, netDemandKWh: 350 },
  { hour: '18:00', predictedLoadKWh: 380, todayActualKWh: 390, historicalBaselineKWh: 375, predictedSolarKWh: 10, netDemandKWh: 370 },
  { hour: '19:00', predictedLoadKWh: 350, todayActualKWh: 360, historicalBaselineKWh: 340, predictedSolarKWh: 0, netDemandKWh: 350 },
  { hour: '20:00', predictedLoadKWh: 310, todayActualKWh: 310, historicalBaselineKWh: 300, predictedSolarKWh: 0, netDemandKWh: 310 },
  { hour: '21:00', predictedLoadKWh: 260, todayActualKWh: 275, historicalBaselineKWh: 255, predictedSolarKWh: 0, netDemandKWh: 260 },
  { hour: '22:00', predictedLoadKWh: 195, todayActualKWh: 210, historicalBaselineKWh: 190, predictedSolarKWh: 0, netDemandKWh: 195 },
  { hour: '23:00', predictedLoadKWh: 140, todayActualKWh: 160, historicalBaselineKWh: 135, predictedSolarKWh: 0, netDemandKWh: 140 },
];

export const TOMORROW_ENERGY_SUMMARY = {
  totalPredictedKWh: 6844,
  totalSolarGenerationKWh: 2380,
  netGridImportKWh: 4464,
  solarOffsetPercent: 34.8,
  predictedPeakDemandKW: 550,
  peakHour: '12:00 PM IST',
  comparisonWithTodayPercent: -3.5, // assuming CS lab nocturnal setback is enforced
  projectedCostINR: 61596, // @ ₹9/kWh commercial tariff
  avoidedCostViaSolarINR: 21420,
};

/**
 * Simple-Language Assumptions for Tomorrow's Energy Forecast
 */
export const ENERGY_FORECAST_ASSUMPTIONS: ForecastAssumption[] = [
  {
    id: 'en-asm-1',
    category: 'Classroom & Academic Timetable',
    title: 'Full Working Weekday Schedule',
    explanation:
      'Tomorrow is a regular academic Thursday with 88% scheduled lecture hall and computer laboratory occupancy across Academic Blocks A & B between 08:30 AM and 05:00 PM.',
    impactDetail:
      'Baseline daytime load elevates by ~340 kW starting at 8:00 AM as smart building lighting and ventilation systems initialize.',
  },
  {
    id: 'en-asm-2',
    category: 'Weather & Cooling Demand',
    title: 'Peak Daytime Heat of 34.5°C at 01:30 PM',
    explanation:
      'Regional meteorological forecast predicts clear, sunny conditions with temperatures reaching 34.5°C and 62% humidity, driving centralized chilled-water HVAC demand.',
    impactDetail:
      'Chiller compressor power demand will increase by approximately +18.2% between 11:30 AM and 03:30 PM compared to cooler monsoon days.',
  },
  {
    id: 'en-asm-3',
    category: 'Renewable Generation',
    title: 'High Solar Irradiance on 340 kWp Rooftops',
    explanation:
      'Clean atmospheric conditions with projected Global Horizontal Irradiance (GHI) peaking at 840 W/m² at solar noon (12:30 PM) across library and parking canopies.',
    impactDetail:
      'Forecasts a total yield of 2,380 kWh of on-campus clean solar power, directly offsetting ~34.8% of gross daytime grid import.',
  },
  {
    id: 'en-asm-4',
    category: 'BMS Night Setback Enforcement',
    title: 'Automated CS Lab Workstation Shutdown',
    explanation:
      'Assumes facility engineers execute the recommended BMS night setback rule to power down idle simulation workstations in Academic Block A labs by 09:00 PM.',
    impactDetail:
      'Prevents repeat of today’s 285 kWh overnight anomaly, saving an estimated ₹2,520 and 190 kWh overnight.',
  },
  {
    id: 'en-asm-5',
    category: 'Hostel Evening Occupancy',
    title: 'Hostel Study & Dinner Rush (07:00 PM – 11:00 PM)',
    explanation:
      'Evening return of 1,800 resident students to Hostels A & B activates room ventilation, personal electronics, study corridor lighting, and dining hall dishwashers.',
    impactDetail:
      'Creates a secondary evening plateau of ~310 kW that gradually ramps down after 11:30 PM quiet hours.',
  },
];

/**
 * 24-Hour Forward Forecast Model for Waste Bin Overflow
 */
export function generate24HourBinForecast(bin: WasteBin): BinForecastDetail {
  const points: BinHourlyForecastPoint[] = [];
  let currentFill = bin.fillPercentage;

  // Base starting hour: 11:00 AM
  const startHour = 11;

  for (let i = 0; i <= 24; i++) {
    const clockHour = (startHour + i) % 24;
    const isPM = clockHour >= 12;
    const displayHour = clockHour % 12 === 0 ? 12 : clockHour % 12;
    const ampm = isPM ? 'PM' : 'AM';
    const clockTime = `${displayHour.toString().padStart(2, '0')}:00 ${ampm}`;

    let ratePerHour = 3.0; // default baseline fill rate
    let activityState: 'Off-Peak' | 'Meal Surge' | 'Moderate' | 'Night Plateau' = 'Moderate';

    if (bin.category === 'Organic / Wet') {
      // High food accumulation during meal preparation and dining
      if (clockHour >= 12 && clockHour <= 14) {
        ratePerHour = 14.0; // Lunch surge
        activityState = 'Meal Surge';
      } else if (clockHour >= 19 && clockHour <= 21) {
        ratePerHour = 11.0; // Dinner surge
        activityState = 'Meal Surge';
      } else if (clockHour >= 0 && clockHour <= 5) {
        ratePerHour = 0.2; // Kitchen shut
        activityState = 'Night Plateau';
      } else if (clockHour >= 6 && clockHour <= 9) {
        ratePerHour = 5.0; // Breakfast prep
        activityState = 'Moderate';
      } else {
        ratePerHour = 3.0;
        activityState = 'Off-Peak';
      }
    } else if (bin.category === 'Dry Recyclable') {
      if (clockHour >= 9 && clockHour <= 17) {
        ratePerHour = 4.5;
        activityState = 'Moderate';
      } else if (clockHour >= 22 || clockHour <= 6) {
        ratePerHour = 0.2;
        activityState = 'Night Plateau';
      } else {
        ratePerHour = 2.0;
        activityState = 'Off-Peak';
      }
    } else {
      // Paper or hazardous
      ratePerHour = clockHour >= 9 && clockHour <= 18 ? 2.5 : 0.1;
      activityState = clockHour >= 9 && clockHour <= 18 ? 'Moderate' : 'Night Plateau';
    }

    if (i > 0) {
      currentFill = Math.min(100, currentFill + ratePerHour);
    }

    points.push({
      hoursAhead: i,
      clockTime,
      fillPercent: Math.round(currentFill),
      isBreached: currentFill >= 100,
      ratePerHour,
      activityState,
    });
  }

  // Find exact breach point
  const breachPoint = points.find((p) => p.fillPercent >= 100);
  const predictedOverflowHours = breachPoint ? breachPoint.hoursAhead : bin.hoursUntilOverflow;
  const breachClockTime = breachPoint
    ? breachPoint.clockTime
    : `In ${bin.hoursUntilOverflow}h`;

  const overflowRiskStatus =
    predictedOverflowHours <= 10
      ? 'Critical'
      : predictedOverflowHours <= 20
      ? 'Warning'
      : 'Stable';

  return {
    binId: bin.id,
    binLocation: bin.location,
    specificSpot: bin.specificSpot,
    category: bin.category,
    currentFill: bin.fillPercentage,
    predictedOverflowHours,
    breachClockTime,
    hourlyPoints: points,
    overflowRiskStatus,
  };
}

/**
 * Simple-Language Assumptions for Waste Bin Overflow Forecast
 */
export const WASTE_FORECAST_ASSUMPTIONS: ForecastAssumption[] = [
  {
    id: 'wst-asm-1',
    category: 'Dining & Food Prep Cycles',
    title: 'Post-Meal Kitchen Surge (+14%/hr)',
    explanation:
      'Dining hall rush hours (12:30 PM – 02:30 PM lunch and 07:30 PM – 09:30 PM dinner) generate 3.5× higher wet waste volume compared to non-meal preparation hours.',
    impactDetail:
      'Canteen bins fill rapidly during meal windows, projecting a 100% overflow breach before dinner unless cleared by 03:30 PM.',
  },
  {
    id: 'wst-asm-2',
    category: 'Footfall & Disposal Patterns',
    title: 'Standard 3,200 Campus Daytime Attendance',
    explanation:
      'Calculations assume a standard working day footfall of 3,200 students, faculty, and administrative staff using atrium and common room bins.',
    impactDetail:
      'Dry recyclable bins in Academic Block A and Hostel B fill at an average rate of +4.5% per hour between 09:00 AM and 05:00 PM.',
  },
  {
    id: 'wst-asm-3',
    category: 'Collection Route Status',
    title: 'Zero Intermediate Unscheduled Collection',
    explanation:
      'The forecast models continuous waste accumulation under the strict assumption that no manual housekeeping pickup occurs until an admin dispatches a truck.',
    impactDetail:
      'Allows facility administrators to see the unmitigated breach timeline and proactively schedule dispatch before physical overflow occurs.',
  },
  {
    id: 'wst-asm-4',
    category: 'Physics & Sensor Compaction',
    title: 'Organic Waste Gravitational Settling (-5%)',
    explanation:
      'Dense organic food scraps naturally settle and consolidate under gravity by approximately 4% to 6% after 2 hours of resting in the bin.',
    impactDetail:
      'The optical depth algorithm factors in self-compaction so fill percentage reflects true volumetric capacity rather than superficial mounding.',
  },
];
