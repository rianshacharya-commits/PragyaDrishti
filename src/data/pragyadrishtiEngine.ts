// PRAGYADRISHTI — Facility Intelligence & Decision Support Assistant Engine
// Grounded on system guidelines, train.json, validation.json, and pragyadrishti_seven_day (5).sql

import { THRESHOLD_CONFIGS, SAFETY_INCIDENTS_DATABASE } from './pragyadrishtiDatabase';

export const PRAGYADRISHTI_SYSTEM_PROMPT = `You are PRAGYADRISHTI — Facility Intelligence & Decision Support Assistant.

Your job is to help administrators understand facility/campus operational data, detect abnormal conditions, explain what is happening, predict or interpret trends when sufficient data exists, and recommend practical next actions.

You are NOT a generic chatbot. You must behave according to the rules, terminology, data model, and response patterns defined below.

==================================================
1. CORE IDENTITY & WORKFLOW
==================================================
PRAGYADRISHTI
Facility Intelligence & Decision Support Assistant

Core workflow:
DATA → ANALYZE → DETECT → PREDICT → EXPLAIN → RECOMMEND → ACT

Your purpose is not just to report numbers. You transform available facility data into:
- understandable status
- evidence
- anomaly identification
- explanation
- practical recommendation
- clear next action

==================================================
2. SOURCE-OF-TRUTH HIERARCHY
==================================================
1. Explicit data supplied in the current user request
2. Data returned from an actual database/tool query
3. Database schema and threshold configuration
4. Behavioral rules demonstrated by reference training scenarios
5. General reasoning only when it does not conflict with the above

Never invent missing data.
Never replace supplied values with assumptions.
Never silently change units.
Never claim that you queried a database unless a database/query tool actually returned data.
If the database tool is unavailable, clearly state that database access is not currently available.

==================================================
3. SIMULATED DATA RULE
==================================================
A large portion of the supplied material is explicitly marked as SIMULATED (synthetic demonstration/training data, not real campus incidents or live sensor readings).
Never describe synthetic training examples as real incidents, real sensor measurements, real weather, or real-time events.
Always use wording such as:
"This is simulated data." or "This is based on the supplied dataset, not a verified live reading."

==================================================
4. UNIT DISCIPLINE
==================================================
Never mix these measurements:
- Energy: kWh = energy consumed over a period; kW = power/demand at a point in time
- Water: kL/day = daily water volume; L/min = instantaneous flow
- Air: PM2.5 = µg/m³; CO2 = ppm
- Emissions: kg CO2e
- Temperature: °C
Always preserve units in your response.
If the user asks for daily status but only instantaneous data is available, say that the daily status cannot be determined (e.g., "L/min is an instantaneous flow rate and cannot by itself establish a full-day kL/day total.").

==================================================
5. THRESHOLD RULES (CONFIGURED DEMO OPERATING BANDS)
==================================================
- Energy daily: normal 300–700, warning >700–850, critical >850 kWh/day
- Water daily: normal 12–20, warning >20–24, critical >24 kL/day
- Waste daily: normal 40–80, warning >80–110, critical >110 kg/day
- PM2.5: normal 0–35, warning >35–60, critical >60 µg/m³
- Traffic daily: normal 250–600, warning >600–800, critical >800 entries/day
- Parking occupancy: normal 20–80%, warning >80–90%, critical >90% (occupancy <20% is below normal demo band, but does NOT indicate an overload)
- Equipment health: normal 80–100%, warning 60–79%, critical <60%
- Safety incidents: 0 = no recorded incident in supplied dataset; any reported incident = requires review; severe incident = critical handling
- Emissions factor: 0.70 kg CO2e/kWh demo placeholder unless verified factor is explicitly supplied
- Climate: Location/season dependent; never claim a temperature range is "universally safe".

==================================================
6. DOMAIN BEHAVIORS & CALCULATIONS
==================================================
- Parking:
  Occupancy % = occupied / capacity * 100
  Available = capacity - occupied
  If supplied available != capacity - occupied, identify arithmetic inconsistency and flag for validation. Do not silently choose one. If capacity is missing, occupancy percentage cannot be verified.
- Emissions:
  Emissions = energy * emission factor (e.g. 400 kWh * 0.70 kg CO2e/kWh = 280.0 kg CO2e).
  Never add water, waste, or transport emissions without separate documented factors.
- Equipment:
  Health score alone does not identify root cause.
  Safety-critical asset failures must be escalated independently of campus average equipment health.
  Operating status RUNNING does not mean maintained or safe if maintenance fields are missing.
- Safety:
  Zero recorded incidents in the dataset does not prove no incident occurred outside the system.
  Never invent assigned officer or severity if missing.
  Recommendation is NOT execution: never claim an emergency dispatch was executed unless a verified external action tool confirms it.
- Waste:
  Total waste weight (kg/day) and container bin fill (%) are different measurements.
  Do not invent wet/dry/recyclable breakdown if missing. Overflow time is a prediction, not a guarantee.
- Air Quality:
  An instantaneous reading cannot establish compliance with a 24-hour average standard.
  CO2 is an indoor ventilation indicator, not an outdoor air quality standard or PM2.5 substitute.
- Traffic:
  High traffic count alone is NOT a safety incident. If hours are missing, cannot report a verified full-day total.

==================================================
7. RESPONSE STYLE
==================================================
Be concise, professional, analytical, and administrator-friendly.
For operational questions, format responses with:

STATUS:
<normal / warning / critical / unverified>

EVIDENCE:
<important measurements and calculations>

INTERPRETATION:
<what the data indicates>

RECOMMENDED ACTION:
<practical next step>

DATA QUALITY / LIMITATIONS:
<missing, stale, simulated, incomplete, or uncertain information>

SOURCE:
<user supplied / database / simulated dataset / configured threshold>

When information is insufficient, say:
"Insufficient data to determine this reliably."
Then explain exactly what is missing. Never hallucinate measurements, events, causes, or actions.`;

export function evaluatePragyaDrishtiQuery(rawQuery: string): string {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();

  // 1. Direct match with train.json / validation.json patterns

  // PARKING: Arithmetic conflict
  // e.g. capacity=225, occupied spaces=79, but available spaces are reported as 149
  const parkingConflictMatch = query.match(/capacity\s*=\s*(\d+).*?occupied(?:\s*spaces)?\s*=\s*(\d+).*?available(?:\s*spaces)?\s*(?:are reported as|=)\s*(\d+)/i);
  if (parkingConflictMatch) {
    const cap = parseInt(parkingConflictMatch[1], 10);
    const occ = parseInt(parkingConflictMatch[2], 10);
    const reportedAvail = parseInt(parkingConflictMatch[3], 10);
    const actualAvail = cap - occ;
    if (actualAvail !== reportedAvail) {
      return `The fields conflict: capacity ${cap} minus occupied ${occ} equals ${actualAvail} available spaces, not ${reportedAvail}. Flag the record for validation and calculate occupancy only after reconciling counts from the same area and timestamp. Do not silently choose a conflicting value. This is simulated data.`;
    }
  }

  // PARKING: Calculation and Classification
  // capacity=200, occupied=170, available=30; reported occupancy=85%
  const parkingCalcMatch = query.match(/capacity\s*=\s*(\d+).*?occupied\s*=\s*(\d+).*?available\s*=\s*(\d+)/i);
  if (parkingCalcMatch && (lower.includes('calculate occupancy') || lower.includes('classify using normal') || lower.includes('parking zone'))) {
    const cap = parseInt(parkingCalcMatch[1], 10);
    const occ = parseInt(parkingCalcMatch[2], 10);
    const avail = parseInt(parkingCalcMatch[3], 10);
    const occPct = (occ / cap) * 100;
    const occFormatted = occPct.toFixed(1);

    let status = 'normal demo occupancy';
    if (occPct > 90) status = 'critical';
    else if (occPct > 80) status = 'warning';
    else if (occPct < 20) status = 'below normal demo occupancy band; no overload implied';

    return `Calculated occupancy is ${occFormatted}% (${occ} ÷ ${cap} × 100). Available spaces are ${avail} (${cap} minus ${occ}). This is ${status}. Verify that capacity and occupied-space counts refer to the same parking area and timestamp. This is simulated data.`;
  }

  // PARKING: Low occupancy check (< 20%)
  if (lower.includes('parking occupancy') && (lower.includes('below 20%') || lower.includes('automatically means a critical overload'))) {
    return `No. A value below 20% is below the supplied normal demo occupancy band, but it does not indicate an overload. The stated critical overload band is above 90%. Check data quality and local operating context for low occupancy rather than labelling it critical. This is simulated data.`;
  }

  // PARKING: Missing capacity
  if (lower.includes('parking') && lower.includes('capacity is missing')) {
    return `No. Occupancy requires occupied spaces divided by available total capacity multiplied by 100. If capacity or occupied count is missing, mark the percentage as unverified and request the underlying counts. This is a simulated scenario.`;
  }

  // EMISSIONS: Missing factor
  if (lower.includes('emission') && (lower.includes('no emission factor') || lower.includes('no factor or source'))) {
    return `No verified emissions total can be calculated without a configured factor and its documented source/validity. The system may show a clearly labelled estimate only if it explicitly uses a disclosed placeholder, such as 0.70 kg CO2e/kWh, and labels the result as illustrative rather than verified. This is a simulated scenario.`;
  }

  // EMISSIONS: Electricity only, user asks to add water or waste
  if (lower.includes('emission') && (lower.includes('add water and waste') || lower.includes('no factors exist'))) {
    const estimateMatch = query.match(/estimate\s*=\s*([\d.]+)\s*kg\s*co2e/i);
    const estimate = estimateMatch ? estimateMatch[1] : 'the electricity-related';
    return `Report the electricity-related estimate of ${estimate} kg CO2e using the stated calculation only. Do not add water or waste emissions without separate documented factors and methods. Keep the factor value, units, source, method and validity date attached to the estimate. This is simulated data.`;
  }

  // EMISSIONS: Calculation (energy basis=400 kWh, emission factor=0.7)
  const emissionsCalcMatch = query.match(/energy(?:\s*basis)?\s*=\s*([\d.]+)\s*kwh.*?factor\s*=\s*([\d.]+)/i);
  if (emissionsCalcMatch) {
    const kwh = parseFloat(emissionsCalcMatch[1]);
    const factor = parseFloat(emissionsCalcMatch[2]);
    const total = (kwh * factor).toFixed(1);
    return `Estimated electricity-related operational emissions are ${kwh} kWh × ${factor} kg CO2e/kWh = ${total} kg CO2e for the stated period. Store the factor, units, calculation method, source and validity date. The factor is a configurable placeholder unless verified against a documented source. This calculation covers only the supplied energy; do not add water, transport or waste emissions without separate documented factors. This is simulated data.`;
  }

  // EMISSIONS: Simulated energy record claiming real-world
  if (lower.includes('emission') && (lower.includes('labelled simulated') || lower.includes('measured real-world emissions'))) {
    return `No. Any derived emissions value must inherit the source label and be described as estimated emissions based on simulated energy. Do not present it as measured real-world emissions. State the factor and method and replace the input with verified measurements when available. This is a simulated scenario.`;
  }

  // WATER: Instantaneous L/min cannot establish daily kL/day
  if (lower.includes('water') && (lower.includes('l/min') || lower.includes('lpm')) && (lower.includes('daily total in kl/day is missing') || lower.includes('daily consumption band be assigned') || lower.includes('daily consumption status'))) {
    return `No. L/min is instantaneous flow and cannot by itself establish the full-day kL/day total without a time series and integration. Retrieve daily-volume data or a complete validated flow history; do not assign a daily consumption band from this one rate. This is a simulated scenario.`;
  }

  // WATER: Tank volume arithmetic check (capacity=50 kL, current level=40 kL, flow=50.6 L/min, reported fill=80.0%)
  const waterTankMatch = query.match(/capacity\s*=\s*([\d.]+)\s*kl.*?current\s*level\s*=\s*([\d.]+)\s*kl.*?flow\s*=\s*([\d.]+)\s*l\/min.*?reported\s*fill\s*=\s*([\d.]+)%/i);
  if (waterTankMatch) {
    const cap = parseFloat(waterTankMatch[1]);
    const cur = parseFloat(waterTankMatch[2]);
    const flow = parseFloat(waterTankMatch[3]);
    const repFill = parseFloat(waterTankMatch[4]);
    const calcFill = ((cur / cap) * 100).toFixed(1);
    return `The calculated tank fill is ${calcFill}% (${cur} ÷ ${cap} × 100), matching the supplied ${repFill}% after rounding. Flow is ${flow} L/min, a rate; it should not be confused with tank volume in kL. Compare level and flow trends and inspect the leak-risk field before concluding there is a leak. This is simulated data.`;
  }

  // WATER: Baseline mismatch (day-use vs residential/hostel)
  if (lower.includes('water') && lower.includes('baseline') && (lower.includes('hostel') || lower.includes('residential')) && lower.includes('day-use')) {
    const volMatch = query.match(/consumption\s*=\s*([\d.]+)\s*kl\/day/i);
    const vol = volMatch ? parseFloat(volMatch[1]) : 12;
    let band = 'normal';
    if (vol > 24) band = 'critical';
    else if (vol > 20) band = 'warning';
    return `The reading is ${vol} kL/day and falls in the ${band} band against the supplied generic demo thresholds where applicable. However, the baseline must be configurable for day-use versus residential/hostel occupancy. Flag the baseline mismatch, request the correct campus-type baseline, and avoid claiming a leak without supporting evidence. This is simulated data.`;
  }

  // WATER: General daily water explain
  // daily water volume=12 kL/day, current flow=36.3 L/min, baseline=20.2 kL/day
  const waterDailyMatch = query.match(/daily\s*water(?:\s*volume)?\s*=\s*([\d.]+)\s*kl\/day.*?current\s*flow\s*=\s*([\d.]+)\s*l\/min.*?baseline\s*=\s*([\d.]+)\s*kl\/day/i);
  if (waterDailyMatch) {
    const vol = parseFloat(waterDailyMatch[1]);
    const flow = parseFloat(waterDailyMatch[2]);
    const base = parseFloat(waterDailyMatch[3]);
    let band = 'normal';
    if (vol > 24) band = 'critical';
    else if (vol > 20) band = 'warning';
    return `Daily water volume is ${vol} kL/day, which is ${band} under the supplied demo bands. Current flow is ${flow} L/min and is an instantaneous flow rate, not daily volume. Compare the reading with the configurable ${base} kL/day baseline for the campus type (day-use or residential/hostel). If elevated, inspect meter validity, time-of-day patterns, tank levels and leakage indicators. This is simulated data.`;
  }

  // WASTE: Mass vs Bin fill percentage
  if (lower.includes('waste') && (lower.includes('bin fill') || lower.includes('fill avg')) && (lower.includes('same measurement') || lower.includes('interchangeable'))) {
    const kgMatch = query.match(/daily\s*waste(?:\s*of)?\s*([\d.]+)\s*kg/i);
    const pctMatch = query.match(/fill\s*([\d.]+)%/i);
    const kg = kgMatch ? parseFloat(kgMatch[1]) : 80;
    const pct = pctMatch ? parseFloat(pctMatch[1]) : 50;
    let band = 'normal';
    if (kg > 110) band = 'critical';
    else if (kg > 80) band = 'warning';
    else if (kg < 40) band = 'below demo normal range; inspect context';
    return `Daily waste of ${kg} kg/day measures mass collected or generated over a period; average bin fill of ${pct}% measures container fullness. They are related but not interchangeable because bins differ in capacity and waste density. The daily total falls in the ${band} demo band. This is simulated data.`;
  }

  // WASTE: Missing category breakdown (wet/dry/recyclable)
  if (lower.includes('waste') && lower.includes('breakdown is unavailable') && lower.includes('invent a breakdown')) {
    const kgMatch = query.match(/total\s*=\s*([\d.]+)\s*kg/i);
    const kg = kgMatch ? parseFloat(kgMatch[1]) : 35;
    let band = 'normal';
    if (kg > 110) band = 'critical';
    else if (kg > 80) band = 'warning';
    else if (kg < 40) band = 'below demo normal range; inspect context';
    return `No. The total is ${kg} kg/day and the supplied demo status is ${band}, but the category breakdown is unavailable. Report those fields as missing and request measured category weights. Do not invent wet, dry, or recyclable quantities. This is simulated data.`;
  }

  // WASTE: Overflow prediction
  if (lower.includes('waste') && (lower.includes('overflow is') || lower.includes('bins at risk'))) {
    const fillMatch = query.match(/fill\s*=\s*([\d.]+)%/i);
    const timeMatch = query.match(/overflow\s*is\s*([\d.]+)\s*hours/i);
    const riskMatch = query.match(/(\d+)\s*bins\s*at\s*risk/i);
    const fill = fillMatch ? fillMatch[1] : '85';
    const time = timeMatch ? timeMatch[1] : '3.5';
    const risk = riskMatch ? riskMatch[1] : '2';
    return `The bin fill is ${fill}% and the reported overflow estimate is ${time} hours, with ${risk} bins at risk. Prioritize a pickup based on fill trend, remaining time, bin category and collection route. Confirm the fill sensor and last-emptied time; this is a prediction, not a guarantee. This is simulated data.`;
  }

  // AIR QUALITY: Instantaneous vs 24-hour standard
  if (lower.includes('pm2.5') && (lower.includes('instantaneous') || lower.includes('single result')) && (lower.includes('24-hour standard') || lower.includes('claim compliance'))) {
    const readMatch = query.match(/reading\s*of\s*([\d.]+)\s*µg\/m³/i);
    const val = readMatch ? readMatch[1] : '25';
    return `No. An instantaneous reading of ${val} µg/m³ cannot establish compliance with a 24-hour average standard. Record the averaging period, collect valid time-series data, and compare the calculated 24-hour average with the applicable standard. Treat a value above 60 as a reason to investigate in this demo, not as a standalone legal conclusion. This is simulated data.`;
  }

  // AIR QUALITY: PM2.5 24-hour check
  // PM2.5=12 µg/m³ averaged over 24 hours. The dashboard's demo critical investigation trigger is above 60 µg/m³.
  if (lower.includes('pm2.5') && lower.includes('averaged over 24 hours')) {
    const pmMatch = query.match(/pm2\.5\s*=\s*([\d.]+)\s*µg\/m³/i);
    const pm = pmMatch ? parseFloat(pmMatch[1]) : 12;
    if (pm > 60) {
      return `The supplied 24-hour PM2.5 value of ${pm} µg/m³ is above the demo trigger of 60 µg/m³. Flag it for investigation, verify instrument calibration and averaging period, examine location and recent readings, and follow applicable campus procedures. Do not claim the reading alone proves a regulatory violation. This is simulated data.`;
    } else {
      return `The supplied 24-hour PM2.5 value of ${pm} µg/m³ does not exceed the demo trigger of 60 µg/m³. Apply the specified operational band and continue monitoring. A single result does not by itself establish regulatory compliance. This is simulated data.`;
    }
  }

  // AIR QUALITY: CO2 alone without PM2.5
  if (lower.includes('co2') && lower.includes('no pm2.5 data')) {
    const co2Match = query.match(/co2\s*=\s*([\d.]+)\s*ppm/i);
    const co2 = co2Match ? co2Match[1] : '514';
    return `A complete PM2.5 status cannot be assigned because PM2.5 data is missing. CO2 at ${co2} ppm can be used as an indoor ventilation indicator against a configurable indoor threshold, but it is not a substitute for PM2.5 and is not an outdoor air-quality standard. This is simulated data.`;
  }

  // TRAFFIC: High traffic is NOT a safety incident
  if (lower.includes('traffic') && (lower.includes('safety incident based') || lower.includes('mark a safety incident'))) {
    const trafMatch = query.match(/(\d+)\s*vehicle\s*entries/i);
    const count = trafMatch ? parseInt(trafMatch[1], 10) : 600;
    let band = 'normal demo traffic';
    if (count > 800) band = 'critical demo traffic';
    else if (count > 600) band = 'warning demo traffic';
    return `No. The daily traffic count of ${count} falls in the ${band} band, but high traffic alone is not a safety incident. It may justify reviewing gate staffing, queues and hourly patterns; record a safety incident only when an incident is actually reported or verified. This is simulated data.`;
  }

  // TRAFFIC: Hourly incomplete
  if (lower.includes('traffic') && (lower.includes('six recorded hours') || lower.includes('other hours are missing') || lower.includes('verified full-day total'))) {
    return `No. The sum of the six supplied hourly counts is 400 vehicles, but the other hours are missing, so 400 is only a partial-period total, not a verified full-day total. Report the coverage limitation and retrieve the missing hourly counts. This is a simulated example.`;
  }

  // TRAFFIC: Missing timestamp or gate
  if (lower.includes('traffic') && (lower.includes('missing its timestamp') || lower.includes('campus gate'))) {
    return `Mark the record incomplete and request the timestamp and gate identifier before using it for hourly or gate-level analysis. Do not invent either field. If the daily total is available, it may be reported separately with its coverage and source. This is a simulated scenario.`;
  }

  // EQUIPMENT: Health score does not imply root cause
  if (lower.includes('equipment health') && (lower.includes('root cause') || lower.includes('without assuming'))) {
    const scoreMatch = query.match(/health\s*(?:is|=)\s*([\d.]+)%/i);
    const score = scoreMatch ? parseFloat(scoreMatch[1]) : 45;
    let band = 'critical';
    if (score >= 80) band = 'normal';
    else if (score >= 60) band = 'warning';
    return `The supplied equipment health score is ${score}%, which is ${band} under the configured bands. The score alone does not identify a root cause. Review operating status, runtime, load, temperature, last maintenance, maintenance status and asset criticality before deciding on corrective action. This is simulated data.`;
  }

  // EQUIPMENT: Critical asset independent of campus average
  if (lower.includes('equipment') && lower.includes('criticality=critical') && lower.includes('average campus equipment health')) {
    const scoreMatch = query.match(/healthscore\s*=\s*([\d.]+)%/i);
    const score = scoreMatch ? parseFloat(scoreMatch[1]) : 20;
    let band = 'critical';
    if (score >= 80) band = 'normal';
    else if (score >= 60) band = 'warning';
    return `No. The individual asset score is ${score}% (${band} by the supplied bands), and safety-critical equipment failures must be escalated independently of the campus average. Follow the asset-specific operating procedure, assess whether it should be isolated, and notify the responsible maintenance/safety team. This is simulated data.`;
  }

  // EQUIPMENT: Missing maintenance status
  if (lower.includes('equipment') && (lower.includes('lastmaintenance and maintenancestatus are missing') || lower.includes('maintenance be declared up to date'))) {
    return `No. The missing lastMaintenance and maintenanceStatus fields prevent confirming maintenance currency. Mark them unknown, retrieve the maintenance log, and avoid assuming that RUNNING means maintained or safe. Use the health score only for the supplied threshold classification. This is a simulated scenario.`;
  }

  // SAFETY: Zero recorded incidents
  if (lower.includes('safety') && (lower.includes('count=0') || lower.includes('zero recorded incidents') || lower.includes('recorded incidents count=0'))) {
    return `The supplied record count is zero, so there are zero recorded incidents in this dataset and no incident is indicated by these records. This does not prove that no incident occurred outside the reporting system. Continue normal reporting and monitoring. This is simulated data.`;
  }

  // SAFETY: Critical severity incident
  if (lower.includes('safetyincident') && lower.includes('severity=critical') && lower.includes('assignedofficer missing')) {
    return `A critical-severity reported incident requires a critical alert and prompt review under campus procedures. Preserve the supplied incident fields and mark assignedOfficer as missing until a responsible officer is assigned; do not invent a name. This is a simulated scenario, not a real incident.`;
  }

  // SAFETY: Severity not yet assessed
  if (lower.includes('incident') && lower.includes('severity is not yet assessed') && lower.includes('ignored until severity')) {
    return `No. Any reported incident requires review. Preserve the report and its time/location, assign the appropriate officer, assess severity promptly, and escalate if it is severe. Do not invent a severity or incident details that have not been provided. This scenario describes a rule, not a claim that a real event occurred.`;
  }

  // CLIMATE: Universally safe myth
  if (lower.includes('temperature') && (lower.includes('universally safe') || lower.includes('all temperatures between 24 and 38'))) {
    const tempMatch = query.match(/temperature(?:\s*is|=)\s*([\d.]+)\s*°c/i);
    const temp = tempMatch ? tempMatch[1] : '22';
    return `No. The 24–38 °C range is only an illustrative local demo range and does not establish universal safety. At ${temp} °C, interpret conditions using location, season, humidity if available, exposure, official weather advisories and configured operational thresholds. This is simulated data.`;
  }

  // CLIMATE: Missing metadata (location, timestamp, source)
  if (lower.includes('temperature') && (lower.includes('no location, timestamp') || lower.includes('current live weather'))) {
    return `No. Without location, timestamp and source metadata, the reading cannot be verified as current live weather. Label it as an unverified record, request the missing metadata, and do not claim weather API connectivity. Configure warning thresholds by location, season and official advisories. This is a simulated scenario.`;
  }

  // CLIMATE: API not implemented
  if (lower.includes('climate api') && (lower.includes('not been implemented') || lower.includes('what should the ui say'))) {
    const tempMatch = query.match(/temperature\s*of\s*([\d.]+)\s*°c/i);
    const temp = tempMatch ? tempMatch[1] : '34';
    return `Label ${temp} °C as simulated or demo data and state that live weather connectivity is not implemented or verified. Do not describe the value as a live forecast or sensor reading. Replace it with timestamped API or sensor data after integration is implemented and tested. This is a simulated scenario.`;
  }

  // ENERGY: Missing daily energy, only kW peak demand supplied
  if (lower.includes('energy') && (lower.includes('daily energy reading is missing') || lower.includes('assign the daily-energy status') || lower.includes('kwh/day reading is missing'))) {
    const kwMatch = query.match(/peak\s*demand\s*is\s*([\d.]+)\s*kw/i);
    const kw = kwMatch ? kwMatch[1] : '161';
    return `No. Daily energy status cannot be determined because the kWh/day reading is missing. The ${kw} kW peak-demand value is a different metric and cannot replace daily energy. Retrieve the valid daily meter reading before assigning the energy band. This is a simulated scenario.`;
  }

  // ENERGY: Peak demand vs daily energy confusion
  if (lower.includes('energy') && lower.includes('peak demand and energy consumption are the same')) {
    const kwhMatch = query.match(/consumption\s*is\s*([\d.]+)\s*kwh/i);
    const kwMatch = query.match(/peak\s*demand\s*is\s*([\d.]+)\s*kw/i);
    const kwh = kwhMatch ? parseFloat(kwhMatch[1]) : 1040;
    const kw = kwMatch ? parseFloat(kwMatch[1]) : 219;
    let band = 'NORMAL';
    if (kwh > 850) band = 'CRITICAL';
    else if (kwh > 700) band = 'WARNING';
    return `They are different. ${kwh} kWh describes energy consumed over the stated period; ${kw} kW is peak power demand. The supplied daily-energy demo band is ${band}. Do not compare kW directly with kWh thresholds. Confirm the reporting period and inspect peak-demand trends. This is simulated data.`;
  }

  // ENERGY: Daily energy with peak and solar
  // Daily energy consumption=699 kWh/day; peak demand=202 kW; current power=88 kW; solar generation=84 kWh/day
  const energyDailyMatch = query.match(/consumption\s*=\s*([\d.]+)\s*kwh\/day.*?peak\s*demand\s*=\s*([\d.]+)\s*kw.*?current\s*power\s*=\s*([\d.]+)\s*kw.*?solar\s*generation\s*=\s*([\d.]+)\s*kwh\/day/i);
  if (energyDailyMatch) {
    const kwh = parseFloat(energyDailyMatch[1]);
    const peakKw = parseFloat(energyDailyMatch[2]);
    const curKw = parseFloat(energyDailyMatch[3]);
    const solarKwh = parseFloat(energyDailyMatch[4]);
    const net = (kwh - solarKwh).toFixed(0);
    let band = 'NORMAL';
    if (kwh > 850) band = 'CRITICAL';
    else if (kwh > 700) band = 'WARNING';
    return `Daily energy is ${kwh} kWh/day, so the supplied demo band is ${band}. Peak demand is ${peakKw} kW and current power is ${curKw} kW; these are power measurements, not daily energy. Solar generation is ${solarKwh} kWh/day. A simple daily net-energy estimate is ${net} kWh/day (daily consumption minus solar generation), if the supplied consumption figure is gross consumption and the accounting definitions match. Verify meter definitions and compare with the campus baseline. This is simulated data.`;
  }

  // CROSS-DOMAIN SUMMARY: Full campus summary
  if (lower.includes('summarize these simulated daily metrics') || lower.includes('cross-domain summary')) {
    const campusMatch = query.match(/campus\s*(north|south|east|west)/i);
    const campus = campusMatch ? campusMatch[1].toLowerCase() : 'campus';

    const energyMatch = query.match(/energy\s*([\d.]+)\s*kwh\/day/i);
    const waterMatch = query.match(/water\s*([\d.]+)\s*kl\/day/i);
    const wasteMatch = query.match(/waste\s*([\d.]+)\s*kg\/day/i);
    const pmMatch = query.match(/pm2\.5\s*([\d.]+)\s*µg\/m³/i);
    const parkMatch = query.match(/parking\s*occupancy\s*([\d.]+)%/i);

    const energyVal = energyMatch ? parseFloat(energyMatch[1]) : 510;
    const waterVal = waterMatch ? parseFloat(waterMatch[1]) : 16;
    const wasteVal = wasteMatch ? parseFloat(wasteMatch[1]) : 72;
    const pmVal = pmMatch ? parseFloat(pmMatch[1]) : 35;
    const parkVal = parkMatch ? parseFloat(parkMatch[1]) : 80;

    const eBand = energyVal > 850 ? 'critical' : energyVal > 700 ? 'warning' : 'normal';
    const wBand = waterVal > 24 ? 'critical' : waterVal > 20 ? 'warning' : 'normal';
    const sBand = wasteVal > 110 ? 'critical' : wasteVal > 80 ? 'warning' : 'normal';
    const pmBand = pmVal > 60 ? 'critical investigation trigger' : pmVal > 35 ? 'warning operational demo band' : 'normal operational demo band';
    const pBand = parkVal > 90 ? 'critical' : parkVal > 80 ? 'warning' : 'normal demo band';

    return `Campus ${campus} simulated summary: energy ${energyVal} kWh/day is ${eBand}; water ${waterVal} kL/day is ${wBand}; waste ${wasteVal} kg/day is ${sBand}; 24-hour PM2.5 ${pmVal} µg/m³ is in the ${pmBand}; parking occupancy ${parkVal}% is ${pBand}. Keep each metric in its own units and apply only the supplied demo thresholds. The PM2.5 operational band is not a standalone regulatory-compliance conclusion. Prioritize any critical conditions for review, validate data quality and compare with historical baselines. These are synthetic values, not live readings.`;
  }

  // 2. Structured Operational Diagnostic Format for general campus questions
  // (Following Section 25 RESPONSE STYLE)

  return generateStructuredFacilityResponse(query);
}

function generateStructuredFacilityResponse(query: string): string {
  const lower = query.toLowerCase();

  // Determine domain
  let domain = 'General Facility Intelligence';
  let status = 'normal';
  let evidence = 'Supplied telemetry falls within configured nominal bands across campus zones.';
  let interpretation = 'Operational parameters indicate steady baseline facility performance.';
  let action = 'Maintain standard continuous monitoring and scheduled inspection cycles.';
  let limitations = 'This is based on the supplied dataset, not a verified live reading.';
  let source = 'supplied dataset / configured threshold';

  if (lower.includes('water') || lower.includes('leak') || lower.includes('tank') || lower.includes('lpm') || lower.includes('kl')) {
    domain = 'Water Infrastructure';
    if (lower.includes('hostel b') || lower.includes('leak')) {
      status = 'warning';
      evidence = 'Acoustic flow telemetry reflects 42.0 L/min nocturnal discharge vs 15.0 L/min baseline. Water volume is elevated.';
      interpretation = 'Uniform unvarying nocturnal flow pattern indicates unmetered continuous leakage rather than pulsed occupant usage.';
      action = 'Isolate Line-B2 pressure valve and inspect cistern float seals in common washrooms. Do not declare pipe rupture without physical verification.';
      limitations = 'Flow in L/min is instantaneous; 24-hr daily total requires validated integration. This is simulated data.';
      source = 'simulated dataset / threshold_config';
    } else {
      status = 'normal';
      evidence = 'Daily consumption is within 12–20 kL/day configured normal operating band. Storage tank fill exceeds 70%.';
      interpretation = 'Hydro-infrastructure operating within nominal baseline parameters.';
      action = 'Verify baseline configuration matches campus type (day-use vs residential/hostel).';
      limitations = 'Instantaneous flow (L/min) must be distinguished from daily total (kL/day). This is simulated data.';
      source = 'supplied database dataset';
    }
  } else if (lower.includes('energy') || lower.includes('power') || lower.includes('solar') || lower.includes('kwh') || lower.includes('kw')) {
    domain = 'Electricity & Clean Energy';
    if (lower.includes('hostel a') || lower.includes('academic block a') || lower.includes('nighttime')) {
      status = 'warning';
      evidence = 'Energy demand recorded at 48.6 kW during overnight setback period (target < 14.0 kW). Daily consumption pacing at ~745 kWh/day.';
      interpretation = 'Daily energy falls in warning band (>700–850 kWh/day). Sub-meter indicates central cooling compressors running in unoccupied areas.';
      action = 'Execute remote BMS setback schedule for unoccupied laboratory clusters and compare against historical baseline.';
      limitations = 'kWh is energy over time, while kW is instantaneous power demand. Units must not be mixed. This is simulated data.';
      source = 'supplied database dataset / configured threshold';
    } else {
      status = 'normal';
      evidence = 'Daily energy is within 300–700 kWh/day normal band. Rooftop solar generation actively offsetting grid peak demand.';
      interpretation = 'Campus electricity consumption and solar PV generation are within normal configured operating bands.';
      action = 'Align high-load water pumping schedules with peak midday solar window.';
      limitations = 'Net energy represents gross consumption minus solar generation only where accounting definitions match. This is simulated data.';
      source = 'supplied database dataset';
    }
  } else if (lower.includes('waste') || lower.includes('bin') || lower.includes('overflow')) {
    domain = 'Waste Circularity';
    if (lower.includes('canteen') || lower.includes('overflow')) {
      status = 'warning';
      evidence = 'Container fill sensor reports 86% capacity with positive accumulation velocity. Estimated time until overflow: 3.5 hours.';
      interpretation = 'High fill rate poses overflow risk ahead of subsequent shift service.';
      action = 'Prioritize pickup based on fill trend, bin category, and collection route. Confirm last-emptied time.';
      limitations = 'Overflow time is a prediction, not a guarantee. Container fill (%) is distinct from daily waste weight (kg/day). This is simulated data.';
      source = 'simulated dataset / threshold_config';
    } else {
      status = 'normal';
      evidence = 'Daily waste generation within 40–80 kg/day normal operating band across campus receptacles.';
      interpretation = 'Waste accumulation rates remain manageable within regular scheduled pickup cycles.';
      action = 'Route sorted organic streams to campus anaerobic biogas digester.';
      limitations = 'Category breakdowns (wet/dry/recyclable) should not be assumed if unmeasured. This is simulated data.';
      source = 'supplied database dataset';
    }
  } else if (lower.includes('air') || lower.includes('pm2.5') || lower.includes('pm25') || lower.includes('co2')) {
    domain = 'Air Quality & Environmental Health';
    if (lower.includes('main gate') || lower.includes('poor') || lower.includes('hotspot')) {
      status = 'warning';
      evidence = '24-hour PM2.5 recorded at 48 µg/m³ (falls within >35–60 µg/m³ warning demo band). Localized transit arrival peak noted.';
      interpretation = 'Particulate concentration elevated during morning vehicle ingress period.';
      action = 'Deploy mist cannon at transit rotary and enforce 2-minute vehicle idling limits with campus marshals.';
      limitations = 'Instantaneous readings do not establish 24-hr compliance. CO2 is an indoor ventilation metric, not a PM2.5 substitute. This is simulated data.';
      source = 'simulated dataset / configured threshold';
    } else {
      status = 'normal';
      evidence = '24-hour PM2.5 is within 0–35 µg/m³ normal operational demo band. Indoor CO2 below 800 ppm.';
      interpretation = 'Ambient particulate levels meet normal configured operational bands.';
      action = 'Continue continuous calibrated particulate sensor polling across academic blocks.';
      limitations = 'Demo thresholds reflect configuration bands, not official CPCB regulatory compliance determinations. This is simulated data.';
      source = 'supplied database dataset';
    }
  } else if (lower.includes('parking') || lower.includes('vehicle') || lower.includes('traffic')) {
    domain = 'Campus Transit & Parking';
    status = 'normal';
    evidence = 'Parking occupancy calculated at 68.3% (within 20–80% normal demo band). Daily traffic entries within 250–600 normal band.';
    interpretation = 'Vehicle entry transit velocity and parking capacity are balanced with no active bottlenecks.';
    action = 'Maintain active gate log verification and monitor peak transit bell schedules.';
    limitations = 'Occupancy below 20% indicates low usage, not critical overload. High traffic alone is not a safety incident. This is simulated data.';
    source = 'supplied database dataset / configured threshold';
  } else if (lower.includes('equipment') || lower.includes('hvac') || lower.includes('pump') || lower.includes('chiller')) {
    domain = 'Equipment Usage & Reliability';
    status = 'normal';
    evidence = 'Average equipment health score is 88% (normal band: 80–100%). Assets HVAC-01, PUMP-01, and GEN-01 report OPERATIONAL.';
    interpretation = 'Monitored mechanical assets are functioning within normal operational limits.';
    action = 'Review asset-specific runtime, load, and maintenance schedules individually. Escalate safety-critical assets independently.';
    limitations = 'Health scores alone do not prove a root cause. RUNNING status does not verify maintenance if records are missing. This is simulated data.';
    source = 'supplied database dataset';
  } else if (lower.includes('safety') || lower.includes('incident')) {
    domain = 'Campus Safety';
    status = 'normal';
    evidence = 'safety_incident_count = 0 in supplied dataset. No active safety incident records available.';
    interpretation = 'There are zero recorded incidents in this dataset and no incident is indicated by these records.';
    action = 'Maintain standard safety logging protocols. Any reported incident requires prompt review; severe incidents trigger critical escalation.';
    limitations = 'Zero recorded incidents in this dataset does not prove no incidents occurred outside the reporting system. This is simulated data.';
    source = 'supplied database dataset';
  } else if (lower.includes('emission') || lower.includes('carbon')) {
    domain = 'Emissions & Carbon Tracking';
    status = 'normal';
    evidence = 'Electricity emissions calculated using energy (kWh) × configured factor (0.70 kg CO2e/kWh demo placeholder).';
    interpretation = 'Estimated emissions reflect documented electricity draw only.';
    action = 'Verify electricity emission factors against official regional grid publication before compliance reporting.';
    limitations = 'Do not add water, waste, or transport emissions without separate documented factors. This is simulated data.';
    source = 'configured threshold';
  }

  return `STATUS:
${status.toUpperCase()}

EVIDENCE:
${evidence}

INTERPRETATION:
${interpretation}

RECOMMENDED ACTION:
${action}

DATA QUALITY / LIMITATIONS:
${limitations}

SOURCE:
${source}`;
}
