export type TransactionType = 'expense' | 'income';

export type PaymentMethod = 'cash' | 'card' | 'wallet' | 'bank';

export type DebtDirection = 'receivable' | 'payable';

export type CurrencyCode = 'YER' | 'USD' | 'SAR';

export type AppTab = 'dashboard' | 'transactions' | 'debts' | 'reports';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  note: string;
  linkedDebtId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface DebtPayment {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
}

export interface Debt {
  id: string;
  direction: DebtDirection; // 'receivable' = لي عند الغير | 'payable' = عليّ للغير
  personName: string;
  phone?: string;
  totalAmount: number;
  paidAmount: number;
  dueDate?: string; // YYYY-MM-DD
  note: string;
  payments: DebtPayment[];
  createdAt: number;
  updatedAt: number;
}

export interface MonthlyBudget {
  monthKey: string; // YYYY-MM
  limit: number;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  pinEnabled: boolean;
  pinCode: string; // 4-digit PIN stored locally
  monthlyBudgetLimit: number;
  hasSeededDemo: boolean;
  isPro: boolean;
  proPlan: 'free' | 'monthly' | 'lifetime';
  userName: string;
}

export interface BackupPayload {
  app: 'DaftarJaybi';
  version: number;
  exportedAt: string;
  settings: AppSettings;
  transactions: Transaction[];
  debts: Debt[];
  budgets: MonthlyBudget[];
}

export interface CategoryDef {
  id: string;
  label: string;
  type: TransactionType;
  color: string;
  bgTint: string;
  textTint: string;
  iconName: string;
}

export interface CurrencyDef {
  code: CurrencyCode;
  nameAr: string;
  symbol: string;
  decimals: number;
}
