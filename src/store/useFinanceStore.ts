import { create } from 'zustand';
import {
  Transaction,
  FinancedExpense,
  Installment,
  Category,
  PaymentAccount,
  Budget,
  AppSettings,
  FinanceDataSnapshot,
} from '../types/finance';
import {
  loadInitialData,
  persistTransactions,
  persistFinancedExpenses,
  persistCategories,
  persistPaymentAccounts,
  persistBudgets,
  persistSettings,
  clearAllData,
} from '../services/storage';
import { generateInstallmentDates, getTodayString } from '../utils/dateUtils';
import { DEFAULT_SETTINGS, DEFAULT_CATEGORIES, DEFAULT_PAYMENT_ACCOUNTS } from '../constants/categories';

interface FinanceState {
  transactions: Transaction[];
  financedExpenses: FinancedExpense[];
  categories: Category[];
  paymentAccounts: PaymentAccount[];
  budgets: Budget[];
  settings: AppSettings;
  isLoading: boolean;

  // Actions
  init: () => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  updateTransaction: (tx: Transaction) => Promise<void>;

  // Financing Actions
  addFinancedExpense: (params: {
    title: string;
    totalAmount: number;
    totalInstallments: number;
    startDate: string;
    categoryId: string;
    subcategoryId?: string;
    paymentAccountId: string;
    notes?: string;
  }) => Promise<FinancedExpense>;
  deleteFinancedExpense: (id: string) => Promise<void>;
  payInstallment: (installmentId: string) => Promise<void>;
  unpayInstallment: (installmentId: string) => Promise<void>;

  // Category Actions
  addCategory: (category: Omit<Category, 'id'>) => Promise<Category>;
  addSubcategory: (categoryId: string, sub: { name: string; icon: string }) => Promise<void>;

  // Budget Actions
  setBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  // Settings & Sync
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  exportDataSnapshot: () => string;
  importDataSnapshot: (jsonStr: string) => Promise<{ success: boolean; message: string }>;
  resetToDefaults: () => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  financedExpenses: [],
  categories: [],
  paymentAccounts: [],
  budgets: [],
  settings: DEFAULT_SETTINGS,
  isLoading: true,

  init: async () => {
    try {
      const data = await loadInitialData();
      set({
        transactions: data.transactions,
        financedExpenses: data.financedExpenses,
        categories: data.categories,
        paymentAccounts: data.paymentAccounts,
        budgets: data.budgets,
        settings: data.settings,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to initialize store:', error);
      set({ isLoading: false });
    }
  },

  addTransaction: async (txData) => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: Date.now(),
    };

    const updated = [newTx, ...get().transactions];
    set({ transactions: updated });
    await persistTransactions(updated);
    return newTx;
  },

  deleteTransaction: async (id) => {
    const target = get().transactions.find((t) => t.id === id);
    const updated = get().transactions.filter((t) => t.id !== id);
    set({ transactions: updated });
    await persistTransactions(updated);

    // If this transaction was part of an installment, update the installment state
    if (target?.financedExpenseId && target?.installmentNumber) {
      const financedList = get().financedExpenses.map((fe) => {
        if (fe.id === target.financedExpenseId) {
          const updatedInsts = fe.installments.map((inst) => {
            if (inst.installmentNumber === target.installmentNumber) {
              return { ...inst, isPaid: false, paidDate: undefined };
            }
            return inst;
          });
          const remaining = updatedInsts.filter((i) => !i.isPaid).length;
          return { ...fe, installments: updatedInsts, remainingInstallments: remaining };
        }
        return fe;
      });
      set({ financedExpenses: financedList });
      await persistFinancedExpenses(financedList);
    }
  },

  updateTransaction: async (tx) => {
    const updated = get().transactions.map((t) => (t.id === tx.id ? tx : t));
    set({ transactions: updated });
    await persistTransactions(updated);
  },

  addFinancedExpense: async (params) => {
    const id = `fin-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const monthlyAmount = Math.round((params.totalAmount / params.totalInstallments) * 100) / 100;
    const dates = generateInstallmentDates(params.startDate, params.totalInstallments);

    const installments: Installment[] = dates.map((dueDate, idx) => ({
      id: `${id}-inst-${idx + 1}`,
      financedExpenseId: id,
      installmentNumber: idx + 1,
      totalInstallments: params.totalInstallments,
      amount: monthlyAmount,
      dueDate,
      isPaid: false,
    }));

    const newFinanced: FinancedExpense = {
      id,
      title: params.title,
      totalAmount: params.totalAmount,
      totalInstallments: params.totalInstallments,
      remainingInstallments: params.totalInstallments,
      monthlyAmount,
      startDate: params.startDate,
      categoryId: params.categoryId,
      subcategoryId: params.subcategoryId,
      paymentAccountId: params.paymentAccountId,
      notes: params.notes,
      createdAt: Date.now(),
      installments,
    };

    const updatedFinanced = [newFinanced, ...get().financedExpenses];
    set({ financedExpenses: updatedFinanced });
    await persistFinancedExpenses(updatedFinanced);

    return newFinanced;
  },

  deleteFinancedExpense: async (id) => {
    const updated = get().financedExpenses.filter((fe) => fe.id !== id);
    // Also remove related transactions
    const updatedTx = get().transactions.filter((tx) => tx.financedExpenseId !== id);
    set({ financedExpenses: updated, transactions: updatedTx });
    await Promise.all([
      persistFinancedExpenses(updated),
      persistTransactions(updatedTx),
    ]);
  },

  payInstallment: async (installmentId: string) => {
    let targetFin: FinancedExpense | undefined;
    let targetInst: Installment | undefined;

    const updatedFinanced = get().financedExpenses.map((fe) => {
      const inst = fe.installments.find((i) => i.id === installmentId);
      if (inst) {
        targetFin = fe;
        targetInst = inst;
        const updatedInsts = fe.installments.map((i) =>
          i.id === installmentId
            ? { ...i, isPaid: true, paidDate: getTodayString() }
            : i
        );
        const remaining = updatedInsts.filter((i) => !i.isPaid).length;
        return {
          ...fe,
          installments: updatedInsts,
          remainingInstallments: remaining,
        };
      }
      return fe;
    });

    if (targetFin && targetInst) {
      // Create a corresponding transaction
      const newTx: Transaction = {
        id: `tx-fin-pay-${Date.now()}`,
        type: 'expense',
        amount: targetInst.amount,
        categoryId: targetFin.categoryId,
        subcategoryId: targetFin.subcategoryId,
        paymentAccountId: targetFin.paymentAccountId,
        date: getTodayString(),
        note: `${targetFin.title} (${targetInst.installmentNumber}/${targetInst.totalInstallments})`,
        isFinanced: true,
        financedExpenseId: targetFin.id,
        installmentNumber: targetInst.installmentNumber,
        totalInstallments: targetInst.totalInstallments,
        createdAt: Date.now(),
      };

      const updatedTransactions = [newTx, ...get().transactions];
      set({ financedExpenses: updatedFinanced, transactions: updatedTransactions });
      await Promise.all([
        persistFinancedExpenses(updatedFinanced),
        persistTransactions(updatedTransactions),
      ]);
    }
  },

  unpayInstallment: async (installmentId: string) => {
    let targetFinId: string | undefined;
    let targetInstNumber: number | undefined;

    const updatedFinanced = get().financedExpenses.map((fe) => {
      const inst = fe.installments.find((i) => i.id === installmentId);
      if (inst) {
        targetFinId = fe.id;
        targetInstNumber = inst.installmentNumber;
        const updatedInsts = fe.installments.map((i) =>
          i.id === installmentId
            ? { ...i, isPaid: false, paidDate: undefined }
            : i
        );
        const remaining = updatedInsts.filter((i) => !i.isPaid).length;
        return {
          ...fe,
          installments: updatedInsts,
          remainingInstallments: remaining,
        };
      }
      return fe;
    });

    if (targetFinId && targetInstNumber) {
      // Remove the generated transaction
      const updatedTransactions = get().transactions.filter(
        (tx) =>
          !(
            tx.financedExpenseId === targetFinId &&
            tx.installmentNumber === targetInstNumber
          )
      );

      set({ financedExpenses: updatedFinanced, transactions: updatedTransactions });
      await Promise.all([
        persistFinancedExpenses(updatedFinanced),
        persistTransactions(updatedTransactions),
      ]);
    }
  },

  addCategory: async (categoryData) => {
    const newCat: Category = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      isCustom: true,
    };
    const updated = [...get().categories, newCat];
    set({ categories: updated });
    await persistCategories(updated);
    return newCat;
  },

  addSubcategory: async (categoryId, subData) => {
    const newSub = {
      id: `sub-${Date.now()}`,
      categoryId,
      name: subData.name,
      icon: subData.icon,
    };
    const updated = get().categories.map((c) => {
      if (c.id === categoryId) {
        return { ...c, subcategories: [...c.subcategories, newSub] };
      }
      return c;
    });
    set({ categories: updated });
    await persistCategories(updated);
  },

  setBudget: async (budgetData) => {
    // Check if budget for this category and month exists
    const existing = get().budgets.find(
      (b) =>
        b.categoryId === budgetData.categoryId &&
        b.monthYear === budgetData.monthYear
    );

    let updated: Budget[];
    if (existing) {
      updated = get().budgets.map((b) =>
        b.id === existing.id ? { ...b, limitAmount: budgetData.limitAmount } : b
      );
    } else {
      const newBudget: Budget = {
        ...budgetData,
        id: `bgt-${Date.now()}`,
      };
      updated = [...get().budgets, newBudget];
    }

    set({ budgets: updated });
    await persistBudgets(updated);
  },

  deleteBudget: async (id) => {
    const updated = get().budgets.filter((b) => b.id !== id);
    set({ budgets: updated });
    await persistBudgets(updated);
  },

  updateSettings: async (partial) => {
    const updated = { ...get().settings, ...partial };
    set({ settings: updated });
    await persistSettings(updated);
  },

  exportDataSnapshot: () => {
    const snapshot: FinanceDataSnapshot = {
      version: 1,
      timestamp: Date.now(),
      transactions: get().transactions,
      financedExpenses: get().financedExpenses,
      categories: get().categories,
      paymentAccounts: get().paymentAccounts,
      budgets: get().budgets,
      settings: get().settings,
    };
    return JSON.stringify(snapshot, null, 2);
  },

  importDataSnapshot: async (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as FinanceDataSnapshot;
      if (!parsed.version || !Array.isArray(parsed.transactions)) {
        return { success: false, message: 'Invalid backup file structure.' };
      }

      set({
        transactions: parsed.transactions || [],
        financedExpenses: parsed.financedExpenses || [],
        categories: parsed.categories || DEFAULT_CATEGORIES,
        paymentAccounts: parsed.paymentAccounts || DEFAULT_PAYMENT_ACCOUNTS,
        budgets: parsed.budgets || [],
        settings: parsed.settings || DEFAULT_SETTINGS,
      });

      await Promise.all([
        persistTransactions(parsed.transactions || []),
        persistFinancedExpenses(parsed.financedExpenses || []),
        persistCategories(parsed.categories || DEFAULT_CATEGORIES),
        persistPaymentAccounts(parsed.paymentAccounts || DEFAULT_PAYMENT_ACCOUNTS),
        persistBudgets(parsed.budgets || []),
        persistSettings(parsed.settings || DEFAULT_SETTINGS),
      ]);

      return { success: true, message: 'Data restored successfully!' };
    } catch (err: any) {
      return { success: false, message: `Import error: ${err.message}` };
    }
  },

  resetToDefaults: async () => {
    await clearAllData();
    await get().init();
  },
}));
