import { CategoryDef, CurrencyCode, CurrencyDef, PaymentMethod } from '@/src/types/finance';

export const CURRENCIES: Record<CurrencyCode, CurrencyDef> = {
  YER: { code: 'YER', nameAr: 'ريال يمني', symbol: 'ر.ي', decimals: 0 },
  USD: { code: 'USD', nameAr: 'دولار أمريكي', symbol: '$', decimals: 2 },
  SAR: { code: 'SAR', nameAr: 'ريال سعودي', symbol: 'ر.س', decimals: 2 },
};

export const PAYMENT_METHODS: Record<PaymentMethod, { id: PaymentMethod; label: string }> = {
  cash: { id: 'cash', label: 'نقدي (كاش)' },
  card: { id: 'card', label: 'بطاقة بنكية' },
  wallet: { id: 'wallet', label: 'محفظة إلكترونية' },
  bank: { id: 'bank', label: 'تحويل بنكي' },
};

export const CATEGORIES: CategoryDef[] = [
  // Expenses
  {
    id: 'food',
    label: 'طعام ومشروبات',
    type: 'expense',
    color: '#D97706',
    bgTint: 'bg-amber-50 dark:bg-amber-950/40',
    textTint: 'text-amber-700 dark:text-amber-300',
    iconName: 'Utensils',
  },
  {
    id: 'groceries',
    label: 'بقالة ومقاضي',
    type: 'expense',
    color: '#0D9488',
    bgTint: 'bg-teal-50 dark:bg-teal-950/40',
    textTint: 'text-teal-700 dark:text-teal-300',
    iconName: 'ShoppingBasket',
  },
  {
    id: 'transport',
    label: 'مواصلات ووقود',
    type: 'expense',
    color: '#0284C7',
    bgTint: 'bg-sky-50 dark:bg-sky-950/40',
    textTint: 'text-sky-700 dark:text-sky-300',
    iconName: 'Car',
  },
  {
    id: 'bills',
    label: 'فواتير وسكن',
    type: 'expense',
    color: '#4F46E5',
    bgTint: 'bg-indigo-50 dark:bg-indigo-950/40',
    textTint: 'text-indigo-700 dark:text-indigo-300',
    iconName: 'Receipt',
  },
  {
    id: 'shopping',
    label: 'تسوق ومستلزمات',
    type: 'expense',
    color: '#BE123C',
    bgTint: 'bg-rose-50 dark:bg-rose-950/40',
    textTint: 'text-rose-700 dark:text-rose-300',
    iconName: 'ShoppingBag',
  },
  {
    id: 'health',
    label: 'صحة وصيدلية',
    type: 'expense',
    color: '#059669',
    bgTint: 'bg-emerald-50 dark:bg-emerald-950/40',
    textTint: 'text-emerald-700 dark:text-emerald-300',
    iconName: 'HeartPulse',
  },
  {
    id: 'education',
    label: 'تعليم ودورات',
    type: 'expense',
    color: '#7C3AED',
    bgTint: 'bg-violet-50 dark:bg-violet-950/40',
    textTint: 'text-violet-700 dark:text-violet-300',
    iconName: 'GraduationCap',
  },
  {
    id: 'debt_repay',
    label: 'سداد التزام / دين',
    type: 'expense',
    color: '#E11D48',
    bgTint: 'bg-rose-50 dark:bg-rose-950/40',
    textTint: 'text-rose-700 dark:text-rose-300',
    iconName: 'HandCoins',
  },
  {
    id: 'other_expense',
    label: 'مصاريف أخرى',
    type: 'expense',
    color: '#475569',
    bgTint: 'bg-slate-100 dark:bg-slate-800',
    textTint: 'text-slate-700 dark:text-slate-300',
    iconName: 'Layers',
  },
  // Income
  {
    id: 'salary',
    label: 'راتب شهري',
    type: 'income',
    color: '#0F766E',
    bgTint: 'bg-teal-50 dark:bg-teal-950/40',
    textTint: 'text-teal-700 dark:text-teal-300',
    iconName: 'Briefcase',
  },
  {
    id: 'freelance',
    label: 'عمل حر ومشاريع',
    type: 'income',
    color: '#0284C7',
    bgTint: 'bg-sky-50 dark:bg-sky-950/40',
    textTint: 'text-sky-700 dark:text-sky-300',
    iconName: 'Laptop',
  },
  {
    id: 'sales',
    label: 'مبيعات وأرباح',
    type: 'income',
    color: '#059669',
    bgTint: 'bg-emerald-50 dark:bg-emerald-950/40',
    textTint: 'text-emerald-700 dark:text-emerald-300',
    iconName: 'TrendingUp',
  },
  {
    id: 'debt_collect',
    label: 'تحصيل دين مستحق',
    type: 'income',
    color: '#D97706',
    bgTint: 'bg-amber-50 dark:bg-amber-950/40',
    textTint: 'text-amber-700 dark:text-amber-300',
    iconName: 'Coins',
  },
  {
    id: 'other_income',
    label: 'دخل إضافي',
    type: 'income',
    color: '#475569',
    bgTint: 'bg-slate-100 dark:bg-slate-800',
    textTint: 'text-slate-700 dark:text-slate-300',
    iconName: 'Wallet',
  },
];

export function getCategoryById(id: string): CategoryDef {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function formatMoney(amount: number, currencyCode: CurrencyCode): string {
  const def = CURRENCIES[currencyCode] ?? CURRENCIES.YER;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: def.decimals === 0 ? 0 : 0,
    maximumFractionDigits: def.decimals,
  }).format(amount);
  return `${formatted} ${def.symbol}`;
}

export function getTodayDateStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatArabicDate(dateStr: string): string {
  if (!dateStr) return '';
  const today = getTodayDateStr();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yesterday = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(
    y.getDate()
  ).padStart(2, '0')}`;

  if (dateStr === today) return 'اليوم';
  if (dateStr === yesterday) return 'أمس';

  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}
