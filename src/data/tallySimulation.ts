import { CampusId } from '../types';
import {
  TallySummary,
  TallyExpenseCategory,
  TallyTrendPoint,
  TallyPurchaseVendor,
  TallyPayableReceivableItem,
  TallyTransaction,
  OperationalCostCorrelation,
  TallyAiFinancialInsight,
  CampusFinancialSummary,
} from '../types/tallyTypes';
import { DaySensorData } from './sensorSimulation';

// Multipliers for realistic campus sizing
const CAMPUS_SCALE: Record<CampusId, { name: string; mult: number }> = {
  north: { name: 'North Campus', mult: 1.0 },
  south: { name: 'South Campus', mult: 0.82 },
  east: { name: 'East Campus', mult: 0.68 },
  west: { name: 'West Campus', mult: 0.54 },
};

export function getTallySummaryForCampus(campusId: CampusId | 'all'): TallySummary {
  if (campusId === 'all') {
    const north = getTallySummaryForCampus('north');
    const south = getTallySummaryForCampus('south');
    const east = getTallySummaryForCampus('east');
    const west = getTallySummaryForCampus('west');

    return {
      totalIncomeINR: north.totalIncomeINR + south.totalIncomeINR + east.totalIncomeINR + west.totalIncomeINR,
      totalExpensesINR: north.totalExpensesINR + south.totalExpensesINR + east.totalExpensesINR + west.totalExpensesINR,
      netBalanceINR: north.netBalanceINR + south.netBalanceINR + east.netBalanceINR + west.netBalanceINR,
      totalPurchasesINR: north.totalPurchasesINR + south.totalPurchasesINR + east.totalPurchasesINR + west.totalPurchasesINR,
      totalSalesINR: north.totalSalesINR + south.totalSalesINR + east.totalSalesINR + west.totalSalesINR,
      accountsReceivableINR: north.accountsReceivableINR + south.accountsReceivableINR + east.accountsReceivableINR + west.accountsReceivableINR,
      accountsPayableINR: north.accountsPayableINR + south.accountsPayableINR + east.accountsPayableINR + west.accountsPayableINR,
      cashBalanceINR: north.cashBalanceINR + south.cashBalanceINR + east.cashBalanceINR + west.cashBalanceINR,
      bankBalanceINR: north.bankBalanceINR + south.bankBalanceINR + east.bankBalanceINR + west.bankBalanceINR,
      taxGstPayableINR: north.taxGstPayableINR + south.taxGstPayableINR + east.taxGstPayableINR + west.taxGstPayableINR,
      taxableAmountINR: north.taxableAmountINR + south.taxableAmountINR + east.taxableAmountINR + west.taxableAmountINR,
      gstCollectedINR: north.gstCollectedINR + south.gstCollectedINR + east.gstCollectedINR + west.gstCollectedINR,
      gstPaidINR: north.gstPaidINR + south.gstPaidINR + east.gstPaidINR + west.gstPaidINR,
      inputTaxCreditINR: north.inputTaxCreditINR + south.inputTaxCreditINR + east.inputTaxCreditINR + west.inputTaxCreditINR,
      outputTaxLiabilityINR: north.outputTaxLiabilityINR + south.outputTaxLiabilityINR + east.outputTaxLiabilityINR + west.outputTaxLiabilityINR,
    };
  }

  const { mult } = CAMPUS_SCALE[campusId] || { mult: 1.0 };
  const baseIncome = Math.round(4850000 * mult);
  const baseExpenses = Math.round(3620000 * mult);
  const netBalance = baseIncome - baseExpenses;
  const purchases = Math.round(1840000 * mult);
  const sales = Math.round(4420000 * mult);
  const rec = Math.round(620000 * mult);
  const pay = Math.round(890000 * mult);
  const cash = Math.round(145000 * mult);
  const bank = Math.round(3480000 * mult);
  const taxable = Math.round(3200000 * mult);
  const gstCollected = Math.round(taxable * 0.18);
  const gstPaid = Math.round(purchases * 0.18);
  const taxPayable = Math.max(0, gstCollected - gstPaid);

  return {
    totalIncomeINR: baseIncome,
    totalExpensesINR: baseExpenses,
    netBalanceINR: netBalance,
    totalPurchasesINR: purchases,
    totalSalesINR: sales,
    accountsReceivableINR: rec,
    accountsPayableINR: pay,
    cashBalanceINR: cash,
    bankBalanceINR: bank,
    taxGstPayableINR: taxPayable,
    taxableAmountINR: taxable,
    gstCollectedINR: gstCollected,
    gstPaidINR: gstPaid,
    inputTaxCreditINR: gstPaid,
    outputTaxLiabilityINR: gstCollected,
  };
}

export function getTallyExpenseCategories(campusId: CampusId | 'all'): TallyExpenseCategory[] {
  const mult = campusId === 'all' ? 3.04 : (CAMPUS_SCALE[campusId]?.mult || 1.0);

  const rawList: {
    id: string;
    category: string;
    domain: TallyExpenseCategory['operationalDomain'];
    baseCost: number;
    prevCost: number;
    budget: number;
    desc: string;
    link: string;
  }[] = [
    {
      id: 'exp-elec',
      category: 'Electricity & Grid Tariffs',
      domain: 'energy',
      baseCost: 820000,
      prevCost: 760000,
      budget: 900000,
      desc: 'State DISCOM grid tariff + transformer sub-station fixed charges.',
      link: 'Energy Consumption (kWh)',
    },
    {
      id: 'exp-water',
      category: 'Water Supply & Treatment',
      domain: 'water',
      baseCost: 280000,
      prevCost: 245000,
      budget: 320000,
      desc: 'Municipal bulk water tanker delivery + STP aeration pump operating electricity.',
      link: 'Water Consumption (kL)',
    },
    {
      id: 'exp-waste',
      category: 'Waste Management & Disposal',
      domain: 'waste',
      baseCost: 145000,
      prevCost: 152000,
      budget: 180000,
      desc: 'Municipal municipal solid waste haulage + biogas digester consumables.',
      link: 'Waste Diverted (kg)',
    },
    {
      id: 'exp-maint',
      category: 'Facility Maintenance & Repairs',
      domain: 'equipment',
      baseCost: 460000,
      prevCost: 410000,
      budget: 500000,
      desc: 'Plumbing shaft overhaul, hostel flush repair, and civil upkeep.',
      link: 'Equipment Health (%)',
    },
    {
      id: 'exp-equip',
      category: 'HVAC & Machinery Upkeep',
      domain: 'equipment',
      baseCost: 380000,
      prevCost: 395000,
      budget: 420000,
      desc: 'Central Chiller compressor annual service, AHU filter cartridges, elevator AMC.',
      link: 'Machinery Runtime (Hours)',
    },
    {
      id: 'exp-trans',
      category: 'Transport & Campus Transit',
      domain: 'traffic',
      baseCost: 290000,
      prevCost: 310000,
      budget: 350000,
      desc: 'Electric shuttle battery leasing, security barrier boom gate servos, diesel shuttle.',
      link: 'Gate Traffic Transits',
    },
    {
      id: 'exp-sec',
      category: 'Security & Surveillance',
      domain: 'general',
      baseCost: 340000,
      prevCost: 340000,
      budget: 360000,
      desc: 'Gate security marshals, RFID gate scanners, AI CCTV server hosting.',
      link: 'Gate Delay & Safety',
    },
    {
      id: 'exp-staff',
      category: 'Staff & Operational Labor',
      domain: 'general',
      baseCost: 580000,
      prevCost: 570000,
      budget: 620000,
      desc: 'Housekeeping personnel, green audit technicians, on-site estate supervisors.',
      link: 'Work Orders Closed',
    },
    {
      id: 'exp-infra',
      category: 'Infrastructure & Civil Works',
      domain: 'general',
      baseCost: 190000,
      prevCost: 160000,
      budget: 250000,
      desc: 'Rainwater harvesting percolation pit desilting, solar inverter shade pergolas.',
      link: 'Campus Acreage Asset',
    },
    {
      id: 'exp-proc',
      category: 'Estate Procurement & Supplies',
      domain: 'general',
      baseCost: 135000,
      prevCost: 120000,
      budget: 150000,
      desc: 'LED streetlamp fixtures, water flow meters, bio-digester microbial culture.',
      link: 'Supplies Inventory',
    },
  ];

  return rawList.map((item) => {
    const cur = Math.round(item.baseCost * mult);
    const prev = Math.round(item.prevCost * mult);
    const budget = Math.round(item.budget * mult);
    const diff = cur - prev;
    const pct = +( (diff / (prev || 1)) * 100 ).toFixed(1);
    const trend = pct > 2 ? 'up' : pct < -2 ? 'down' : 'stable';
    const util = Math.min(100, Math.round((cur / (budget || 1)) * 100));

    return {
      id: item.id,
      category: item.category,
      operationalDomain: item.domain,
      currentExpenseINR: cur,
      previousExpenseINR: prev,
      percentChange: pct,
      trend,
      budgetINR: budget,
      budgetUtilizationPercent: util,
      description: item.desc,
      linkMetricLabel: item.link,
    };
  });
}

export function getTallyTrendPoints(
  campusId: CampusId | 'all',
  timeframe: 'Daily' | 'Weekly' | 'Monthly' | 'Yearly'
): TallyTrendPoint[] {
  const mult = campusId === 'all' ? 3.04 : (CAMPUS_SCALE[campusId]?.mult || 1.0);

  if (timeframe === 'Daily') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const incBase = [160000, 175000, 190000, 185000, 210000, 95000, 80000];
    const expBase = [120000, 130000, 142000, 138000, 155000, 78000, 65000];

    return days.map((day, idx) => {
      const inc = Math.round(incBase[idx] * mult);
      const exp = Math.round(expBase[idx] * mult);
      return {
        period: day,
        incomeINR: inc,
        expensesINR: exp,
        netBalanceINR: inc - exp,
      };
    });
  }

  if (timeframe === 'Weekly') {
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const incBase = [1150000, 1280000, 1190000, 1230000];
    const expBase = [860000, 920000, 910000, 930000];

    return weeks.map((w, idx) => {
      const inc = Math.round(incBase[idx] * mult);
      const exp = Math.round(expBase[idx] * mult);
      return {
        period: w,
        incomeINR: inc,
        expensesINR: exp,
        netBalanceINR: inc - exp,
      };
    });
  }

  if (timeframe === 'Yearly') {
    const years = ['FY 2022-23', 'FY 2023-24', 'FY 2024-25', 'FY 2025-26'];
    const incBase = [42000000, 48500000, 54000000, 58200000];
    const expBase = [34000000, 38200000, 42100000, 43440000];

    return years.map((y, idx) => {
      const inc = Math.round(incBase[idx] * mult);
      const exp = Math.round(expBase[idx] * mult);
      return {
        period: y,
        incomeINR: inc,
        expensesINR: exp,
        netBalanceINR: inc - exp,
      };
    });
  }

  // Monthly Default (FY Apr to Mar)
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const incBase = [380000, 395000, 410000, 460000, 485000, 470000, 450000, 430000, 410000, 440000, 465000, 490000];
  const expBase = [310000, 325000, 340000, 370000, 385000, 365000, 350000, 340000, 330000, 355000, 360000, 380000];

  return months.map((m, idx) => {
    const inc = Math.round(incBase[idx] * mult);
    const exp = Math.round(expBase[idx] * mult);
    return {
      period: m,
      incomeINR: inc,
      expensesINR: exp,
      netBalanceINR: inc - exp,
    };
  });
}

export function getTallyPurchasesVendors(campusId: CampusId | 'all'): TallyPurchaseVendor[] {
  const masterList: TallyPurchaseVendor[] = [
    {
      id: 'PV-001',
      date: '2026-09-22',
      vendor: 'Tata Power Solar Systems Ltd',
      invoiceNumber: 'INV-TPS-8841',
      category: 'Solar & Clean Energy',
      campusId: 'north',
      campusName: 'North Campus',
      amountINR: 384000,
      taxINR: 69120,
      paymentStatus: 'Paid',
      dueDate: '2026-09-30',
      itemsDescription: 'Replacement 50kW string solar inverter module & DC combiner box overhaul',
    },
    {
      id: 'PV-002',
      date: '2026-09-21',
      vendor: 'Grundfos Pumps India Pvt Ltd',
      invoiceNumber: 'INV-GF-1049',
      category: 'Water Infrastructure',
      campusId: 'north',
      campusName: 'North Campus',
      amountINR: 142000,
      taxINR: 25560,
      paymentStatus: 'Due Soon',
      dueDate: '2026-09-28',
      itemsDescription: 'Variable frequency booster pumps for OHT-Hostel B water distribution line',
    },
    {
      id: 'PV-003',
      date: '2026-09-20',
      vendor: 'Voltas Facility Engineering',
      invoiceNumber: 'INV-VFE-3921',
      category: 'HVAC & Chiller Plants',
      campusId: 'south',
      campusName: 'South Campus',
      amountINR: 260000,
      taxINR: 46800,
      paymentStatus: 'Paid',
      dueDate: '2026-09-25',
      itemsDescription: 'Quarterly refrigerant descaling and condensing coil pressure testing',
    },
    {
      id: 'PV-004',
      date: '2026-09-18',
      vendor: 'Waste Ventures India Green Solutions',
      invoiceNumber: 'INV-WVI-552',
      category: 'Waste Management',
      campusId: 'north',
      campusName: 'North Campus',
      amountINR: 68000,
      taxINR: 12240,
      paymentStatus: 'Paid',
      dueDate: '2026-09-24',
      itemsDescription: 'Organic food compost bacterial inoculum & dry recyclables baling dispatch',
    },
    {
      id: 'PV-005',
      date: '2026-09-17',
      vendor: 'Honeywell Building Technologies',
      invoiceNumber: 'INV-HBT-9904',
      category: 'Safety & Sensors',
      campusId: 'east',
      campusName: 'East Campus',
      amountINR: 195000,
      taxINR: 35100,
      paymentStatus: 'Due Soon',
      dueDate: '2026-09-29',
      itemsDescription: 'Optical smoke sensor heads & laboratory fume hood face velocity meters',
    },
    {
      id: 'PV-006',
      date: '2026-09-15',
      vendor: 'Schneider Electric Infrastructure',
      invoiceNumber: 'INV-SEI-1201',
      category: 'Electricity & Panels',
      campusId: 'west',
      campusName: 'West Campus',
      amountINR: 180000,
      taxINR: 32400,
      paymentStatus: 'Pending',
      dueDate: '2026-09-27',
      itemsDescription: 'Main LT Panel breaker contactors & automated power factor controller',
    },
    {
      id: 'PV-007',
      date: '2026-09-12',
      vendor: 'Kirloskar Integrated Systems',
      invoiceNumber: 'INV-KIS-4402',
      category: 'Water Infrastructure',
      campusId: 'north',
      campusName: 'North Campus',
      amountINR: 115000,
      taxINR: 20700,
      paymentStatus: 'Overdue',
      dueDate: '2026-09-10',
      itemsDescription: 'STP Raw Sewage Submersible cutter pump assembly & float telemetry',
    },
    {
      id: 'PV-008',
      date: '2026-09-10',
      vendor: 'Ather Energy Commercial Infrastructure',
      invoiceNumber: 'INV-AEC-772',
      category: 'Transport & EV',
      campusId: 'south',
      campusName: 'South Campus',
      amountINR: 210000,
      taxINR: 37800,
      paymentStatus: 'Paid',
      dueDate: '2026-09-20',
      itemsDescription: 'Dual 7.4 kW solar-buffered smart EV charging pedestals for Parking P1',
    },
  ];

  if (campusId === 'all') return masterList;
  return masterList.filter((item) => item.campusId === campusId);
}

export function getTallyReceivablesPayables(campusId: CampusId | 'all'): {
  receivables: TallyPayableReceivableItem[];
  payables: TallyPayableReceivableItem[];
} {
  const allReceivables: TallyPayableReceivableItem[] = [
    {
      id: 'REC-01',
      partyName: 'State Council of Science & Technology',
      partyType: 'Grant Agency',
      type: 'RECEIVABLE',
      invoiceNumber: 'GRNT-SCST-2026',
      amountINR: 350000,
      dueDate: '2026-09-30',
      campusId: 'north',
      campusName: 'North Campus',
      status: 'Due Soon',
      contactPerson: 'Dr. R. Venkatraman',
      category: 'Research Grant / Solar Subvention',
    },
    {
      id: 'REC-02',
      partyName: 'Campus Food Court & Canteen Vendor Corp',
      partyType: 'Customer',
      type: 'RECEIVABLE',
      invoiceNumber: 'UTIL-CANT-09',
      amountINR: 145000,
      dueDate: '2026-09-25',
      campusId: 'north',
      campusName: 'North Campus',
      status: 'Due Today',
      contactPerson: 'M. S. Oberoi',
      category: 'Utility Recovery (Power + Gas)',
    },
    {
      id: 'REC-03',
      partyName: 'Hostel Commercial Laundry Concessionaire',
      partyType: 'Customer',
      type: 'RECEIVABLE',
      invoiceNumber: 'UTIL-LND-09',
      amountINR: 75000,
      dueDate: '2026-09-22',
      campusId: 'south',
      campusName: 'South Campus',
      status: 'Overdue',
      contactPerson: 'A. K. Sharma',
      category: 'Water & Electricity Sub-metering',
    },
    {
      id: 'REC-04',
      partyName: 'MNRE Rooftop Solar Net Metering DISCOM Credit',
      partyType: 'Utility',
      type: 'RECEIVABLE',
      invoiceNumber: 'DISC-CRED-88',
      amountINR: 210000,
      dueDate: '2026-10-05',
      campusId: 'east',
      campusName: 'East Campus',
      status: 'Due Soon',
      contactPerson: 'DISCOM Chief Engineer',
      category: 'Surplus Solar Wheeling Tariff',
    },
  ];

  const allPayables: TallyPayableReceivableItem[] = [
    {
      id: 'PAY-01',
      partyName: 'State Electricity Distribution Co Ltd (DISCOM)',
      partyType: 'Utility',
      type: 'PAYABLE',
      invoiceNumber: 'DISCOM-AUG-991',
      amountINR: 420000,
      dueDate: '2026-09-26',
      campusId: 'north',
      campusName: 'North Campus',
      status: 'Due Soon',
      contactPerson: 'Accounts Officer, DISCOM Sub-division',
      category: 'High-Tension Grid Energy Billing',
    },
    {
      id: 'PAY-02',
      partyName: 'Kirloskar Integrated Systems',
      partyType: 'Vendor',
      type: 'PAYABLE',
      invoiceNumber: 'INV-KIS-4402',
      amountINR: 115000,
      dueDate: '2026-09-10',
      campusId: 'north',
      campusName: 'North Campus',
      status: 'Overdue',
      contactPerson: 'P. Nair (Service Manager)',
      category: 'Pumping Infrastructure AMC',
    },
    {
      id: 'PAY-03',
      partyName: 'Municipal Water Supply & Sewerage Board',
      partyType: 'Utility',
      type: 'PAYABLE',
      invoiceNumber: 'BWSSB-WATER-09',
      amountINR: 185000,
      dueDate: '2026-09-24',
      campusId: 'south',
      campusName: 'South Campus',
      status: 'Due Today',
      contactPerson: 'Divisional Revenue Officer',
      category: 'Potable Water Tanker & Sump Supply',
    },
    {
      id: 'PAY-04',
      partyName: 'Schneider Electric Infrastructure',
      partyType: 'Vendor',
      type: 'PAYABLE',
      invoiceNumber: 'INV-SEI-1201',
      amountINR: 180000,
      dueDate: '2026-09-27',
      campusId: 'west',
      campusName: 'West Campus',
      status: 'Pending',
      contactPerson: 'K. Deshmukh',
      category: 'Substation Switchgear AMC',
    },
  ];

  if (campusId === 'all') {
    return { receivables: allReceivables, payables: allPayables };
  }

  return {
    receivables: allReceivables.filter((item) => item.campusId === campusId),
    payables: allPayables.filter((item) => item.campusId === campusId),
  };
}

export function getTallyTransactions(campusId: CampusId | 'all'): TallyTransaction[] {
  const masterList: TallyTransaction[] = [
    {
      id: 'TXN-01',
      date: '2026-09-24',
      voucherNumber: 'VCH-PMT-1082',
      voucherType: 'Payment',
      type: 'EXPENSE',
      account: 'State Bank of India (Operating A/c)',
      particulars: 'Emergency plumbing repairs - Hostel B valve replacement & seal packing',
      campusId: 'north',
      campusName: 'North Campus',
      debitINR: 24500,
      creditINR: 0,
      amountINR: 24500,
      reference: 'CHQ-882190',
      status: 'Paid',
      category: 'Water Maintenance',
    },
    {
      id: 'TXN-02',
      date: '2026-09-23',
      voucherNumber: 'VCH-RCPT-2041',
      voucherType: 'Receipt',
      type: 'INCOME',
      account: 'HDFC Institutional Fund A/c',
      particulars: 'Canteen concessionaire utility reimbursement for August billing cycle',
      campusId: 'north',
      campusName: 'North Campus',
      debitINR: 0,
      creditINR: 145000,
      amountINR: 145000,
      reference: 'NEFT-HDFC-99120',
      status: 'Paid',
      category: 'Utility Recovery',
    },
    {
      id: 'TXN-03',
      date: '2026-09-22',
      voucherNumber: 'VCH-PUR-3011',
      voucherType: 'Purchase',
      type: 'PURCHASE',
      account: 'Sundry Creditors (Tata Power Solar)',
      particulars: 'Procurement of 50kW solar inverter spares for rooftop block A',
      campusId: 'north',
      campusName: 'North Campus',
      debitINR: 384000,
      creditINR: 0,
      amountINR: 384000,
      reference: 'INV-TPS-8841',
      status: 'Paid',
      category: 'Solar Equipment',
    },
    {
      id: 'TXN-04',
      date: '2026-09-21',
      voucherNumber: 'VCH-JRNL-409',
      voucherType: 'Journal',
      type: 'EXPENSE',
      account: 'Accrued Electricity Tariff Reserve',
      particulars: 'Monthly provisional grid energy expense accrual for high tension load',
      campusId: 'south',
      campusName: 'South Campus',
      debitINR: 310000,
      creditINR: 0,
      amountINR: 310000,
      reference: 'JRNL-DISCOM-AUG',
      status: 'Pending',
      category: 'Electricity Tariff',
    },
    {
      id: 'TXN-05',
      date: '2026-09-20',
      voucherNumber: 'VCH-TRF-501',
      voucherType: 'Transfer',
      type: 'TRANSFER',
      account: 'SBI Main to SBI Petty Cash (Estate)',
      particulars: 'Petty cash replenishment for urgent campus sanitation and bin maintenance',
      campusId: 'north',
      campusName: 'North Campus',
      debitINR: 25000,
      creditINR: 25000,
      amountINR: 25000,
      reference: 'TRF-INT-0941',
      status: 'Paid',
      category: 'Estate Petty Cash',
    },
    {
      id: 'TXN-06',
      date: '2026-09-19',
      voucherNumber: 'VCH-SLS-611',
      voucherType: 'Sales',
      type: 'INCOME',
      account: 'Sundry Debtors (State Discom Net Metering)',
      particulars: 'Solar surplus feed-in tariff bill submitted for 14,200 kWh fed back',
      campusId: 'east',
      campusName: 'East Campus',
      debitINR: 0,
      creditINR: 78100,
      amountINR: 78100,
      reference: 'BILL-SOLAR-08',
      status: 'Pending',
      category: 'Solar Export Revenue',
    },
    {
      id: 'TXN-07',
      date: '2026-09-18',
      voucherNumber: 'VCH-PMT-1083',
      voucherType: 'Payment',
      type: 'EXPENSE',
      account: 'State Bank of India (Operating A/c)',
      particulars: 'Biogas plant microbial digestant refill & organic waste compost labor',
      campusId: 'north',
      campusName: 'North Campus',
      debitINR: 32000,
      creditINR: 0,
      amountINR: 32000,
      reference: 'CHQ-882191',
      status: 'Paid',
      category: 'Waste Treatment',
    },
    {
      id: 'TXN-08',
      date: '2026-09-17',
      voucherNumber: 'VCH-PMT-1084',
      voucherType: 'Payment',
      type: 'EXPENSE',
      account: 'State Bank of India (Operating A/c)',
      particulars: 'Electric shuttle battery maintenance contract quarterly installment',
      campusId: 'south',
      campusName: 'South Campus',
      debitINR: 48000,
      creditINR: 0,
      amountINR: 48000,
      reference: 'CHQ-882192',
      status: 'Paid',
      category: 'Campus Transit',
    },
  ];

  if (campusId === 'all') return masterList;
  return masterList.filter((item) => item.campusId === campusId);
}

export function getCampusFinancialSummaries(): CampusFinancialSummary[] {
  return [
    {
      campusId: 'north',
      campusName: 'North Campus',
      incomeINR: 4850000,
      expensesINR: 3620000,
      purchasesINR: 1840000,
      budgetUtilizationPercent: 88,
      outstandingPaymentsINR: 890000,
      operationalCostINR: 2480000,
    },
    {
      campusId: 'south',
      campusName: 'South Campus',
      incomeINR: 3980000,
      expensesINR: 2970000,
      purchasesINR: 1510000,
      budgetUtilizationPercent: 82,
      outstandingPaymentsINR: 640000,
      operationalCostINR: 1980000,
    },
    {
      campusId: 'east',
      campusName: 'East Campus',
      incomeINR: 3300000,
      expensesINR: 2460000,
      purchasesINR: 1250000,
      budgetUtilizationPercent: 76,
      outstandingPaymentsINR: 420000,
      operationalCostINR: 1620000,
    },
    {
      campusId: 'west',
      campusName: 'West Campus',
      incomeINR: 2620000,
      expensesINR: 1950000,
      purchasesINR: 990000,
      budgetUtilizationPercent: 71,
      outstandingPaymentsINR: 310000,
      operationalCostINR: 1240000,
    },
  ];
}

// Link Tally Financial Intelligence with PragyaDrishti Live Telemetry
export function getOperationalCostCorrelations(dayData: DaySensorData): OperationalCostCorrelation[] {
  const energyKWh = dayData.summary.energyTodayKWh;
  const solarKWh = dayData.summary.solarGeneratedKWh;
  const waterKL = dayData.summary.waterTodayKL;
  const wasteDivertedKg = dayData.summary.wasteDivertedKg;
  const vehicles = dayData.trafficDomain.vehiclesToday;
  const equipmentHealth = dayData.equipmentDomain.avgHealthScore;

  // Approx financial costs based on commercial unit tariffs (₹9/kWh, ₹45/kL water tanker, etc.)
  const electricityCost = Math.round(energyKWh * 9.2);
  const waterCost = Math.round(waterKL * 48);
  const wasteCost = Math.round(wasteDivertedKg * 14);
  const transportCost = Math.round(vehicles * 8.5);
  const maintenanceCost = Math.round((100 - equipmentHealth) * 2400 + 12000);

  return [
    {
      domain: 'ENERGY',
      operationalMetric: 'Electricity Consumed + Solar Offset',
      operationalValue: `${energyKWh} kWh (${dayData.summary.solarOffsetPercent}% Solar Offset via ${solarKWh} kWh)`,
      financialExpenseINR: electricityCost,
      unitCostMetric: `₹${(electricityCost / (energyKWh || 1)).toFixed(2)} / kWh`,
      efficiencyIndex: dayData.summary.solarOffsetPercent >= 30 ? 'HIGH (Solar Yield Positive)' : 'MODERATE',
      recommendation:
        'Midday solar peak offsets ₹16,928 of daytime DISCOM demand. Maintain inverter power factor > 0.98 to avoid reactive penalty.',
    },
    {
      domain: 'WATER',
      operationalMetric: 'Bulk Potable Water + Greywater Recycling',
      operationalValue: `${waterKL} kL (${dayData.summary.waterLeakActive ? 'Hostel B Anomaly Active' : 'Normal Flow'})`,
      financialExpenseINR: waterCost,
      unitCostMetric: `₹${(waterCost / (waterKL || 1)).toFixed(1)} / kL`,
      efficiencyIndex: dayData.summary.waterLeakActive ? 'WARNING (Unmetered Discharges)' : 'OPTIMAL',
      recommendation:
        dayData.summary.waterLeakActive
          ? 'Hostel B 42 LPM nocturnal leak inflates water billing by ~₹660/day. Immediate isolation recoups costs within 48 hours.'
          : 'STP treated greywater saves ₹3,840/day in municipal landscaping tanker procurement.',
    },
    {
      domain: 'WASTE',
      operationalMetric: 'Organic Waste Diverted to Biogas',
      operationalValue: `${wasteDivertedKg} kg Diverted (Feedstock for 500kg/day digester)`,
      financialExpenseINR: wasteCost,
      unitCostMetric: `₹${(wasteCost / (wasteDivertedKg || 1)).toFixed(1)} / kg processing`,
      efficiencyIndex: 'HIGH (LPG Cylinder Savings)',
      recommendation:
        'Canteen food scrap processing produces clean methane equivalent to 0.6 LPG commercial cylinders (~₹1,150 daily fuel offset).',
    },
    {
      domain: 'EQUIPMENT',
      operationalMetric: 'Facility Assets Reliability & HVAC Chiller Health',
      operationalValue: `${equipmentHealth}% Health (${dayData.equipmentDomain.healthyCount} Optimal / ${dayData.equipmentDomain.attentionCount} Watch)`,
      financialExpenseINR: maintenanceCost,
      unitCostMetric: `₹${(maintenanceCost / dayData.equipmentDomain.totalAssets).toFixed(0)} / asset / month`,
      efficiencyIndex: equipmentHealth >= 90 ? 'OPTIMAL' : 'ATTENTION REQUIRED',
      recommendation:
        'Proactive descaling on Chiller Compressor #2 prevents an estimated ₹18,000 monthly cooling inefficiency penalty.',
    },
    {
      domain: 'TRANSPORT',
      operationalMetric: 'Campus Shuttle Fleet & Gate Traffic Gate Latency',
      operationalValue: `${vehicles} Vehicles Logged (${dayData.trafficDomain.avgWaitTimeMinutes}m Avg Wait Time)`,
      financialExpenseINR: transportCost,
      unitCostMetric: `₹${(transportCost / (vehicles || 1)).toFixed(2)} / vehicle entry`,
      efficiencyIndex: 'MODERATE',
      recommendation:
        'Solar EV charging bays in Parking P1 powered 12 vehicles cleanly today, reducing internal combustion fuel subsidies.',
    },
  ];
}

export function getTallyAiFinancialInsights(dayData: DaySensorData): TallyAiFinancialInsight[] {
  return [
    {
      id: 'AI-FIN-01',
      title: 'Peak-Hour Electricity Demand Cost Optimization',
      category: 'Energy & Grid Tariffs',
      insight: 'Campus electricity tariff spending rose by 7.9% compared to the prior billing cycle.',
      whyItMatters:
        'Thermal pumping and CS lab computer clusters operating during the 06:00 PM - 09:30 PM grid surcharge window incurred TOD peak rate charges (1.25x base tariff).',
      recommendedAction:
        'Shift STP aeration pumps and water reservoir filling to the 11:30 AM - 02:30 PM solar peak window to consume zero-cost rooftop solar electricity.',
      potentialSavingsINR: '₹42,000 / month',
      priority: 'High',
    },
    {
      id: 'AI-FIN-02',
      title: 'Hostel B Nocturnal Leak Direct Financial Bleed',
      category: 'Water Conservation & Utility Bills',
      insight: 'Water expenditure exceeded historical baseline by 14.3% in Hostel B West Wing.',
      whyItMatters:
        'A continuous 42 LPM nocturnal discharge between 02:00 AM and 05:00 AM wastes 18.4 kL daily, translating into direct municipal water tanker and booster electricity costs.',
      recommendedAction:
        'Isolate Sectional Gate Valve B-2 and replace deteriorated flush valve flapper assemblies. Issue maintenance work order WO-PLUMB-44.',
      potentialSavingsINR: '₹19,800 / month',
      priority: 'High',
    },
    {
      id: 'AI-FIN-03',
      title: 'Predictive HVAC Chiller Tube Descaling Savings',
      category: 'Equipment Maintenance & Upkeep',
      insight: 'Central Chiller Plant energy consumption rose 8.4% relative to ambient wet-bulb conditions.',
      whyItMatters:
        'Condenser tube scaling reduces heat transfer efficiency, forcing compressors to operate at higher lift and drawing excess kWh.',
      recommendedAction:
        'Execute scheduled mechanical brushing and descaling during the upcoming Saturday shutdown rather than waiting for scheduled quarterly AMC.',
      potentialSavingsINR: '₹26,500 / month',
      priority: 'Medium',
    },
    {
      id: 'AI-FIN-04',
      title: 'Vendor Payment Aging & Early-Payment Rebates',
      category: 'Accounts Payable & Cashflow',
      insight: '3 utility and equipment AMC invoices are approaching due date within 4 days.',
      whyItMatters:
        'Tata Power Solar and Grundfos offer 1.5% prompt settlement cash rebates if cleared within 7 business days of invoice verification.',
      recommendedAction:
        'Authorize electronic payment batch via SBI Operating Account to secure prompt rebate and maintain vendor priority SLA status.',
      potentialSavingsINR: '₹7,890 this cycle',
      priority: 'Low',
    },
  ];
}
