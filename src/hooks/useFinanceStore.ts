import { useCallback, useEffect, useMemo, useState } from 'react';
import { getTodayDateStr, getCurrentTimeStr } from '@/src/core/constants/categories';
import { nativeBridge } from '@/src/core/native/capacitorBridge';
import { DEFAULT_SETTINGS, generateId, offlineDb } from '@/src/core/storage/offlineDb';
import {
  AppSettings,
  BackupPayload,
  Debt,
  DebtDirection,
  DebtPayment,
  MonthlyBudget,
  PaymentMethod,
  Transaction,
  TransactionType,
} from '@/src/types/finance';

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  paymentMethod: PaymentMethod;
  date: string;
  time: string;
  note: string;
}

export interface DebtInput {
  direction: DebtDirection;
  personName: string;
  phone?: string;
  totalAmount: number;
  dueDate?: string;
  note: string;
}

export function useFinanceStore() {
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [budgets, setBudgets] = useState<MonthlyBudget[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isUnlocked, setIsUnlocked] = useState(true);

  const reloadAll = useCallback(async () => {
    const data = await offlineDb.initializeAndLoad();
    setTransactions(data.transactions);
    setDebts(data.debts);
    setBudgets(data.budgets);
    setSettings(data.settings);
    if (data.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    nativeBridge.syncStatusBar(data.settings.theme);
    return data.settings;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const loadedSettings = await reloadAll();
        if (mounted && loadedSettings.pinEnabled && loadedSettings.pinCode.length === 4) {
          setIsUnlocked(false);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [reloadAll]);

  const updateSettings = useCallback(
    async (partial: Partial<AppSettings>) => {
      const next = { ...settings, ...partial };
      setSettings(next);
      if (partial.theme) {
        if (partial.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        nativeBridge.syncStatusBar(partial.theme);
      }
      await offlineDb.saveSettings(next);
    },
    [settings]
  );

  const addTransaction = useCallback(async (input: TransactionInput) => {
    const now = Date.now();
    const tx: Transaction = {
      id: generateId('tx'),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    await offlineDb.saveTransaction(tx);
    setTransactions((prev) =>
      [tx, ...prev].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
    );
    nativeBridge.hapticTap('LIGHT');
    return tx;
  }, []);

  const updateTransaction = useCallback(async (id: string, input: TransactionInput) => {
    const existing = transactions.find((t) => t.id === id);
    if (!existing) return;
    const updated: Transaction = {
      ...existing,
      ...input,
      updatedAt: Date.now(),
    };
    await offlineDb.saveTransaction(updated);
    setTransactions((prev) =>
      prev
        .map((t) => (t.id === id ? updated : t))
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
    );
    nativeBridge.hapticTap('LIGHT');
  }, [transactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    await offlineDb.deleteTransaction(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    nativeBridge.hapticTap('MEDIUM');
  }, []);

  const addDebt = useCallback(async (input: DebtInput) => {
    const now = Date.now();
    const debt: Debt = {
      id: generateId('debt'),
      direction: input.direction,
      personName: input.personName,
      phone: input.phone?.trim() || '',
      totalAmount: input.totalAmount,
      paidAmount: 0,
      dueDate: input.dueDate || '',
      note: input.note,
      payments: [],
      createdAt: now,
      updatedAt: now,
    };
    await offlineDb.saveDebt(debt);
    setDebts((prev) => [debt, ...prev]);
    nativeBridge.hapticTap('LIGHT');
    return debt;
  }, []);

  const updateDebt = useCallback(
    async (id: string, input: DebtInput) => {
      const existing = debts.find((d) => d.id === id);
      if (!existing) return;
      const updated: Debt = {
        ...existing,
        ...input,
        phone: input.phone?.trim() || '',
        dueDate: input.dueDate || '',
        updatedAt: Date.now(),
      };
      await offlineDb.saveDebt(updated);
      setDebts((prev) => prev.map((d) => (d.id === id ? updated : d)));
      nativeBridge.hapticTap('LIGHT');
    },
    [debts]
  );

  const deleteDebt = useCallback(async (id: string) => {
    await offlineDb.deleteDebt(id);
    setDebts((prev) => prev.filter((d) => d.id !== id));
    nativeBridge.hapticTap('MEDIUM');
  }, []);

  const recordDebtPayment = useCallback(
    async (
      debtId: string,
      amount: number,
      date: string,
      note: string,
      logAsTransaction: boolean
    ) => {
      const target = debts.find((d) => d.id === debtId);
      if (!target) return;

      const remaining = Math.max(0, target.totalAmount - target.paidAmount);
      const safeAmount = Math.min(amount, remaining);
      if (safeAmount <= 0) return;

      const payment: DebtPayment = {
        id: generateId('pay'),
        amount: safeAmount,
        date,
        note: note || (target.direction === 'receivable' ? 'تحصيل دفعة' : 'سداد دفعة'),
        createdAt: Date.now(),
      };

      const updatedDebt: Debt = {
        ...target,
        paidAmount: Number((target.paidAmount + safeAmount).toFixed(3)),
        payments: [payment, ...target.payments],
        updatedAt: Date.now(),
      };

      await offlineDb.saveDebt(updatedDebt);
      setDebts((prev) => prev.map((d) => (d.id === debtId ? updatedDebt : d)));

      if (logAsTransaction) {
        const tx: Transaction = {
          id: generateId('tx'),
          type: target.direction === 'receivable' ? 'income' : 'expense',
          amount: safeAmount,
          categoryId: target.direction === 'receivable' ? 'debt_collect' : 'debt_repay',
          paymentMethod: 'cash',
          date: date || getTodayDateStr(),
          time: getCurrentTimeStr(),
          note: `${target.direction === 'receivable' ? 'تحصيل من' : 'سداد إلى'} ${target.personName}${
            note ? ` - ${note}` : ''
          }`,
          linkedDebtId: target.id,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await offlineDb.saveTransaction(tx);
        setTransactions((prev) =>
          [tx, ...prev].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
        );
      }
      nativeBridge.hapticTap('MEDIUM');
    },
    [debts]
  );

  const exportBackup = useCallback(async () => {
    return offlineDb.exportBackup();
  }, []);

  const importBackup = useCallback(
    async (payload: BackupPayload) => {
      await offlineDb.importBackup(payload);
      await reloadAll();
    },
    [reloadAll]
  );

  const resetData = useCallback(
    async (withDemo: boolean) => {
      await offlineDb.resetAllData(withDemo);
      await reloadAll();
    },
    [reloadAll]
  );

  const summary = useMemo(() => {
    const today = getTodayDateStr();
    const currentMonth = today.slice(0, 7);

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthIncome = 0;
    let monthExpenses = 0;
    let todayExpenses = 0;

    for (const tx of transactions) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (tx.date.startsWith(currentMonth)) monthIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
        if (tx.date.startsWith(currentMonth)) monthExpenses += tx.amount;
        if (tx.date === today) todayExpenses += tx.amount;
      }
    }

    let receivablesRemaining = 0;
    let payablesRemaining = 0;
    let overdueCount = 0;

    for (const d of debts) {
      const rem = Math.max(0, d.totalAmount - d.paidAmount);
      if (rem > 0) {
        if (d.direction === 'receivable') receivablesRemaining += rem;
        else payablesRemaining += rem;

        if (d.dueDate && d.dueDate < today) {
          overdueCount += 1;
        }
      }
    }

    const currentBalance = totalIncome - totalExpenses;
    const netDebts = receivablesRemaining - payablesRemaining;
    const budgetLimit = settings.monthlyBudgetLimit || 5000;
    const budgetPercent = budgetLimit > 0 ? Math.min(100, Math.round((monthExpenses / budgetLimit) * 100)) : 0;

    return {
      currentBalance,
      totalIncome,
      totalExpenses,
      monthIncome,
      monthExpenses,
      todayExpenses,
      receivablesRemaining,
      payablesRemaining,
      netDebts,
      overdueCount,
      budgetLimit,
      budgetPercent,
      currentMonth,
    };
  }, [transactions, debts, settings.monthlyBudgetLimit]);

  return {
    isLoading,
    transactions,
    debts,
    budgets,
    settings,
    summary,
    isUnlocked,
    setIsUnlocked,
    updateSettings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addDebt,
    updateDebt,
    deleteDebt,
    recordDebtPayment,
    exportBackup,
    importBackup,
    resetData,
  };
}
