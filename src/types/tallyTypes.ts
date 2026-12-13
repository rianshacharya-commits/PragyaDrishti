import { CampusId } from '../types';

export type TallyDataSource = 'Demo / Simulated Data' | 'Imported Tally Data' | 'Connected Tally Source';

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'PURCHASE' | 'RECEIPT' | 'PAYMENT' | 'JOURNAL';

export type PaymentStatus = 'Paid' | 'Pending' | 'Due Today' | 'Due Soon' | 'Overdue';

export interface TallySummary {
  totalIncomeINR: number;
  totalExpensesINR: number;
  netBalanceINR: number;
  totalPurchasesINR: number;
  totalSalesINR: number;
  accountsReceivableINR: number;
  accountsPayableINR: number;
  cashBalanceINR: number;
  bankBalanceINR: number;
  taxGstPayableINR: number;
  // GST break-up
  taxableAmountINR: number;
  gstCollectedINR: number;
  gstPaidINR: number;
  inputTaxCreditINR: number;
  outputTaxLiabilityINR: number;
}

export interface TallyExpenseCategory {
  id: string;
  category: string;
  operationalDomain?: 'energy' | 'water' | 'waste' | 'equipment' | 'traffic' | 'general';
  currentExpenseINR: number;
  previousExpenseINR: number;
  percentChange: number;
  trend: 'up' | 'down' | 'stable';
  budgetINR: number;
  budgetUtilizationPercent: number;
  description: string;
  linkMetricLabel: string;
}

export interface TallyTrendPoint {
  period: string; // e.g., 'Apr', 'May', or 'Mon', 'Tue'
  incomeINR: number;
  expensesINR: number;
  netBalanceINR: number;
}

export interface TallyPurchaseVendor {
  id: string;
  date: string;
  vendor: string;
  invoiceNumber: string;
  category: string;
  campusId: CampusId;
  campusName: string;
  amountINR: number;
  taxINR: number;
  paymentStatus: PaymentStatus;
  dueDate: string;
  itemsDescription: string;
}

export interface TallyPayableReceivableItem {
  id: string;
  partyName: string;
  partyType: 'Vendor' | 'Customer' | 'Utility' | 'Contractor' | 'Grant Agency';
  type: 'RECEIVABLE' | 'PAYABLE';
  invoiceNumber: string;
  amountINR: number;
  dueDate: string;
  campusId: CampusId;
  campusName: string;
  status: PaymentStatus;
  contactPerson?: string;
  category: string;
}

export interface TallyTransaction {
  id: string;
  date: string;
  voucherNumber: string;
  voucherType: 'Payment' | 'Receipt' | 'Purchase' | 'Sales' | 'Journal' | 'Transfer';
  type: TransactionType;
  account: string;
  particulars: string;
  campusId: CampusId;
  campusName: string;
  debitINR: number;
  creditINR: number;
  amountINR: number;
  reference: string;
  status: PaymentStatus;
  category: string;
}

export interface OperationalCostCorrelation {
  domain: string;
  operationalMetric: string;
  operationalValue: string;
  financialExpenseINR: number;
  unitCostMetric: string;
  efficiencyIndex: string;
  recommendation: string;
}

export interface TallyAiFinancialInsight {
  id: string;
  title: string;
  category: string;
  insight: string;
  whyItMatters: string;
  recommendedAction: string;
  potentialSavingsINR: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface CampusFinancialSummary {
  campusId: CampusId;
  campusName: string;
  incomeINR: number;
  expensesINR: number;
  purchasesINR: number;
  budgetUtilizationPercent: number;
  outstandingPaymentsINR: number;
  operationalCostINR: number;
}
