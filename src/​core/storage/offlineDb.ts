import { AppSettings, BackupPayload, Debt, MonthlyBudget, Transaction } from '@/src/types/finance';

const DB_NAME = 'DaftarJaybiDB';
const DB_VERSION = 1;

const STORES = {
  TRANSACTIONS: 'transactions',
  DEBTS: 'debts',
  BUDGETS: 'budgets',
  SETTINGS: 'settings',
} as const;

const SETTINGS_KEY = 'app_settings';
const LS_FALLBACK_KEY = 'daftar_jaybi_fallback_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'YER',
  theme: 'light',
  pinEnabled: false,
  pinCode: '',
  monthlyBudgetLimit: 50000,
  hasSeededDemo: false,
  isPro: false,
  proPlan: 'free',
  userName: 'حسابي الشخصي',
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getDemoSeedData(): {
  transactions: Transaction[];
  debts: Debt[];
  budgets: MonthlyBudget[];
} {
  const now = Date.now();
  const fmt = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };
  const fmtFuture = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };
  const monthKey = fmt(0).slice(0, 7);

  const transactions: Transaction[] = [
    {
      id: generateId('tx'),
      type: 'income',
      amount: 7500,
      categoryId: 'salary',
      paymentMethod: 'bank',
      date: fmt(6),
      time: '09:30',
      note: 'الراتب الشهري',
      createdAt: now - 6 * 86400000,
      updatedAt: now - 6 * 86400000,
    },
    {
      id: generateId('tx'),
      type: 'expense',
      amount: 420,
      categoryId: 'groceries',
      paymentMethod: 'card',
      date: fmt(4),
      time: '18:15',
      note: 'مقاضي الأسبوع للبيت',
      createdAt: now - 4 * 86400000,
      updatedAt: now - 4 * 86400000,
    },
    {
      id: generateId('tx'),
      type: 'expense',
      amount: 280,
      categoryId: 'bills',
      paymentMethod: 'wallet',
      date: fmt(3),
      time: '11:45',
      note: 'فاتورة الإنترنت والكهرباء',
      createdAt: now - 3 * 86400000,
      updatedAt: now - 3 * 86400000,
    },
    {
      id: generateId('tx'),
      type: 'income',
      amount: 1200,
      categoryId: 'freelance',
      paymentMethod: 'bank',
      date: fmt(2),
      time: '15:20',
      note: 'تصميم واجهة تطبيق عميل',
      createdAt: now - 2 * 86400000,
      updatedAt: now - 2 * 86400000,
    },
    {
      id: generateId('tx'),
      type: 'expense',
      amount: 95,
      categoryId: 'transport',
      paymentMethod: 'cash',
      date: fmt(1),
      time: '14:10',
      note: 'وقود السيارة',
      createdAt: now - 86400000,
      updatedAt: now - 86400000,
    },
    {
      id: generateId('tx'),
      type: 'expense',
      amount: 64,
      categoryId: 'food',
      paymentMethod: 'card',
      date: fmt(0),
      time: '13:05',
      note: 'غداء وقهوة عمل',
      createdAt: now - 3600000,
      updatedAt: now - 3600000,
    },
  ];

  const debts: Debt[] = [
    {
      id: generateId('debt'),
      direction: 'receivable',
      personName: 'أحمد محمود',
      phone: '0501234567',
      totalAmount: 1500,
      paidAmount: 500,
      dueDate: fmtFuture(5),
      note: 'سلفة شخصية لحين استلام الراتب',
      payments: [
        {
          id: generateId('pay'),
          amount: 500,
          date: fmt(3),
          note: 'الدفعة الأولى نقداً',
          createdAt: now - 3 * 86400000,
        },
      ],
      createdAt: now - 10 * 86400000,
      updatedAt: now - 3 * 86400000,
    },
    {
      id: generateId('debt'),
      direction: 'receivable',
      personName: 'مؤسسة النور للتوريدات',
      phone: '',
      totalAmount: 850,
      paidAmount: 0,
      dueDate: fmt(2), // متأخر بيومين لتوضيح التنبيه
      note: 'مستحقات عمل إضافي',
      payments: [],
      createdAt: now - 14 * 86400000,
      updatedAt: now - 14 * 86400000,
    },
    {
      id: generateId('debt'),
      direction: 'payable',
      personName: 'خالد العتيبي',
      phone: '0559876543',
      totalAmount: 600,
      paidAmount: 200,
      dueDate: fmtFuture(9),
      note: 'قسط مستلزمات مكتبية',
      payments: [
        {
          id: generateId('pay'),
          amount: 200,
          date: fmt(5),
          note: 'تحويل بنكي جزئي',
          createdAt: now - 5 * 86400000,
        },
      ],
      createdAt: now - 12 * 86400000,
      updatedAt: now - 5 * 86400000,
    },
  ];

  const budgets: MonthlyBudget[] = [{ monthKey, limit: 5000 }];

  return { transactions, debts, budgets };
}

class OfflineFinanceDatabase {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private isIndexedDBSupported(): boolean {
    return typeof window !== 'undefined' && 'indexedDB' in window;
  }

  private openDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (!this.isIndexedDBSupported()) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORES.TRANSACTIONS)) {
          const txStore = db.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id' });
          txStore.createIndex('date', 'date', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.DEBTS)) {
          db.createObjectStore(STORES.DEBTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.BUDGETS)) {
          db.createObjectStore(STORES.BUDGETS, { keyPath: 'monthKey' });
        }
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
    });

    return this.dbPromise;
  }

  private readFallback(): {
    transactions: Transaction[];
    debts: Debt[];
    budgets: MonthlyBudget[];
    settings: AppSettings;
  } {
    try {
      const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // ignore parse errors
    }
    return {
      transactions: [],
      debts: [],
      budgets: [],
      settings: { ...DEFAULT_SETTINGS },
    };
  }

  private writeFallback(data: {
    transactions: Transaction[];
    debts: Debt[];
    budgets: MonthlyBudget[];
    settings: AppSettings;
  }) {
    try {
      window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }

  private async getAllFromStore<T>(storeName: string): Promise<T[]> {
    try {
      const db = await this.openDB();
      return await new Promise<T[]>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as T[]) ?? []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const fb = this.readFallback();
      if (storeName === STORES.TRANSACTIONS) return fb.transactions as unknown as T[];
      if (storeName === STORES.DEBTS) return fb.debts as unknown as T[];
      if (storeName === STORES.BUDGETS) return fb.budgets as unknown as T[];
      return [];
    }
  }

  private async putInStore<T>(storeName: string, value: T): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // fallback handled by caller or synced in loadAll
    }
  }

  private async deleteFromStore(storeName: string, key: string): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }

  private async clearStore(storeName: string): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }

  private normalizeCurrency(code: unknown): AppSettings['currency'] {
    return code === 'YER' || code === 'USD' || code === 'SAR' ? code : 'YER';
  }

  async getSettings(): Promise<AppSettings> {
    try {
      const db = await this.openDB();
      const record = await new Promise<{ id: string; data: AppSettings } | undefined>((resolve, reject) => {
        const tx = db.transaction(STORES.SETTINGS, 'readonly');
        const req = tx.objectStore(STORES.SETTINGS).get(SETTINGS_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (record?.data) {
        return {
          ...DEFAULT_SETTINGS,
          ...record.data,
          currency: this.normalizeCurrency(record.data.currency),
        };
      }
      return { ...DEFAULT_SETTINGS };
    } catch {
      const fbSettings = this.readFallback().settings;
      return {
        ...DEFAULT_SETTINGS,
        ...fbSettings,
        currency: this.normalizeCurrency(fbSettings?.currency),
      };
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await this.putInStore(STORES.SETTINGS, { id: SETTINGS_KEY, data: settings });
    const fb = this.readFallback();
    this.writeFallback({ ...fb, settings });
  }

  async initializeAndLoad(): Promise<{
    transactions: Transaction[];
    debts: Debt[];
    budgets: MonthlyBudget[];
    settings: AppSettings;
  }> {
    let settings = await this.getSettings();
    let transactions = await this.getAllFromStore<Transaction>(STORES.TRANSACTIONS);
    let debts = await this.getAllFromStore<Debt>(STORES.DEBTS);
    let budgets = await this.getAllFromStore<MonthlyBudget>(STORES.BUDGETS);

    if (!settings.hasSeededDemo && transactions.length === 0 && debts.length === 0) {
      const seed = getDemoSeedData();
      transactions = seed.transactions;
      debts = seed.debts;
      budgets = seed.budgets;
      settings = { ...settings, hasSeededDemo: true };

      for (const tx of transactions) {
        await this.putInStore(STORES.TRANSACTIONS, tx);
      }
      for (const d of debts) {
        await this.putInStore(STORES.DEBTS, d);
      }
      for (const b of budgets) {
        await this.putInStore(STORES.BUDGETS, b);
      }
      await this.saveSettings(settings);
      this.writeFallback({ transactions, debts, budgets, settings });
    }

    transactions.sort((a, b) => {
      const dtA = `${a.date} ${a.time}`;
      const dtB = `${b.date} ${b.time}`;
      if (dtA !== dtB) return dtB.localeCompare(dtA);
      return b.createdAt - a.createdAt;
    });

    debts.sort((a, b) => b.updatedAt - a.updatedAt);

    return { transactions, debts, budgets, settings };
  }

  async saveTransaction(tx: Transaction): Promise<void> {
    await this.putInStore(STORES.TRANSACTIONS, tx);
    const fb = this.readFallback();
    const filtered = fb.transactions.filter((item) => item.id !== tx.id);
    this.writeFallback({ ...fb, transactions: [tx, ...filtered] });
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.deleteFromStore(STORES.TRANSACTIONS, id);
    const fb = this.readFallback();
    this.writeFallback({
      ...fb,
      transactions: fb.transactions.filter((item) => item.id !== id),
    });
  }

  async saveDebt(debt: Debt): Promise<void> {
    await this.putInStore(STORES.DEBTS, debt);
    const fb = this.readFallback();
    const filtered = fb.debts.filter((item) => item.id !== debt.id);
    this.writeFallback({ ...fb, debts: [debt, ...filtered] });
  }

  async deleteDebt(id: string): Promise<void> {
    await this.deleteFromStore(STORES.DEBTS, id);
    const fb = this.readFallback();
    this.writeFallback({
      ...fb,
      debts: fb.debts.filter((item) => item.id !== id),
    });
  }

  async saveBudget(budget: MonthlyBudget): Promise<void> {
    await this.putInStore(STORES.BUDGETS, budget);
    const fb = this.readFallback();
    const filtered = fb.budgets.filter((b) => b.monthKey !== budget.monthKey);
    this.writeFallback({ ...fb, budgets: [...filtered, budget] });
  }

  async exportBackup(): Promise<BackupPayload> {
    const data = await this.initializeAndLoad();
    return {
      app: 'DaftarJaybi',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: data.settings,
      transactions: data.transactions,
      debts: data.debts,
      budgets: data.budgets,
    };
  }

  async importBackup(payload: BackupPayload): Promise<void> {
    if (payload.app !== 'DaftarJaybi' || !Array.isArray(payload.transactions) || !Array.isArray(payload.debts)) {
      throw new Error('ملف النسخة الاحتياطية غير صالح');
    }

    await this.clearStore(STORES.TRANSACTIONS);
    await this.clearStore(STORES.DEBTS);
    await this.clearStore(STORES.BUDGETS);

    for (const tx of payload.transactions) {
      await this.putInStore(STORES.TRANSACTIONS, tx);
    }
    for (const debt of payload.debts) {
      await this.putInStore(STORES.DEBTS, debt);
    }
    for (const budget of payload.budgets ?? []) {
      await this.putInStore(STORES.BUDGETS, budget);
    }
    const mergedSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...(payload.settings ?? {}),
      currency: this.normalizeCurrency(payload.settings?.currency),
      hasSeededDemo: true,
    };
    await this.saveSettings(mergedSettings);
    this.writeFallback({
      transactions: payload.transactions,
      debts: payload.debts,
      budgets: payload.budgets ?? [],
      settings: mergedSettings,
    });
  }

  async resetAllData(withDemo: boolean): Promise<void> {
    await this.clearStore(STORES.TRANSACTIONS);
    await this.clearStore(STORES.DEBTS);
    await this.clearStore(STORES.BUDGETS);

    const currentSettings = await this.getSettings();
    const nextSettings: AppSettings = {
      ...currentSettings,
      hasSeededDemo: !withDemo,
    };

    if (withDemo) {
      const seed = getDemoSeedData();
      nextSettings.hasSeededDemo = true;
      for (const tx of seed.transactions) await this.putInStore(STORES.TRANSACTIONS, tx);
      for (const d of seed.debts) await this.putInStore(STORES.DEBTS, d);
      for (const b of seed.budgets) await this.putInStore(STORES.BUDGETS, b);
      await this.saveSettings(nextSettings);
      this.writeFallback({ ...seed, settings: nextSettings });
    } else {
      nextSettings.hasSeededDemo = true;
      await this.saveSettings(nextSettings);
      this.writeFallback({ transactions: [], debts: [], budgets: [], settings: nextSettings });
    }
  }
}

export const offlineDb = new OfflineFinanceDatabase();
export { generateId };
