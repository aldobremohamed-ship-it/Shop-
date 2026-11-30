import React, { useState } from 'react';
import { PinLockScreen } from '@/src/components/auth/PinLockScreen';
import { DashboardView } from '@/src/components/dashboard/DashboardView';
import { DebtModal } from '@/src/components/debts/DebtModal';
import { DebtPaymentModal } from '@/src/components/debts/DebtPaymentModal';
import { DebtsView } from '@/src/components/debts/DebtsView';
import { AppShell } from '@/src/components/layout/AppShell';
import { ReportsView } from '@/src/components/reports/ReportsView';
import { TransactionModal } from '@/src/components/transactions/TransactionModal';
import { TransactionsView } from '@/src/components/transactions/TransactionsView';
import { useFinanceStore } from '@/src/hooks/useFinanceStore';
import { AppTab, Debt, Transaction } from '@/src/types/finance';

export default function App() {
  const {
    isLoading,
    transactions,
    debts,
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
  } = useFinanceStore();

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [payingDebt, setPayingDebt] = useState<Debt | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-teal-700 mx-auto" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            جاري فتح دفتر جيبي...
          </p>
        </div>
      </div>
    );
  }

  if (settings.pinEnabled && !isUnlocked && settings.pinCode.length === 4) {
    return (
      <PinLockScreen
        expectedPin={settings.pinCode}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  const handleQuickAdd = () => {
    if (activeTab === 'debts') {
      setEditingDebt(null);
      setDebtModalOpen(true);
    } else {
      setEditingTx(null);
      setTxModalOpen(true);
    }
  };

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onQuickAdd={handleQuickAdd}
      theme={settings.theme}
      onToggleTheme={() =>
        updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
      }
      pinEnabled={settings.pinEnabled}
      onLockNow={() => setIsUnlocked(false)}
      overdueCount={summary.overdueCount}
      isPro={settings.isPro}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          currency={settings.currency}
          summary={summary}
          transactions={transactions}
          debts={debts}
          onNavigate={setActiveTab}
          onAddTransaction={() => {
            setEditingTx(null);
            setTxModalOpen(true);
          }}
          onAddDebt={() => {
            setEditingDebt(null);
            setDebtModalOpen(true);
          }}
          onEditTransaction={(tx) => {
            setEditingTx(tx);
            setTxModalOpen(true);
          }}
          onRecordDebtPayment={(debt) => setPayingDebt(debt)}
          onCurrencyChange={(nextCurrency) => updateSettings({ currency: nextCurrency })}
        />
      )}

      {activeTab === 'transactions' && (
        <TransactionsView
          transactions={transactions}
          currency={settings.currency}
          onAdd={() => {
            setEditingTx(null);
            setTxModalOpen(true);
          }}
          onEdit={(tx) => {
            setEditingTx(tx);
            setTxModalOpen(true);
          }}
          onDelete={deleteTransaction}
        />
      )}

      {activeTab === 'debts' && (
        <DebtsView
          debts={debts}
          currency={settings.currency}
          onAddDebt={() => {
            setEditingDebt(null);
            setDebtModalOpen(true);
          }}
          onEditDebt={(debt) => {
            setEditingDebt(debt);
            setDebtModalOpen(true);
          }}
          onDeleteDebt={deleteDebt}
          onRecordPayment={(debt) => setPayingDebt(debt)}
        />
      )}

      {activeTab === 'reports' && (
        <ReportsView
          transactions={transactions}
          debts={debts}
          settings={settings}
          onUpdateSettings={updateSettings}
          onExportBackup={exportBackup}
          onImportBackup={importBackup}
          onResetData={resetData}
        />
      )}

      {/* Transaction Add / Edit Modal */}
      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        currency={settings.currency}
        initialTransaction={editingTx}
        onSave={async (input, editId) => {
          if (editId) await updateTransaction(editId, input);
          else await addTransaction(input);
        }}
      />

      {/* Debt Add / Edit Modal */}
      <DebtModal
        isOpen={debtModalOpen}
        onClose={() => {
          setDebtModalOpen(false);
          setEditingDebt(null);
        }}
        currency={settings.currency}
        initialDebt={editingDebt}
        onSave={async (input, editId) => {
          if (editId) await updateDebt(editId, input);
          else await addDebt(input);
        }}
      />

      {/* Debt Partial / Full Settlement Modal */}
      <DebtPaymentModal
        debt={payingDebt}
        currency={settings.currency}
        onClose={() => setPayingDebt(null)}
        onRecordPayment={recordDebtPayment}
      />
    </AppShell>
  );
}
