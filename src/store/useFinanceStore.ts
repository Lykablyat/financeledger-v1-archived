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
  Profile,
  ProfileData,
  LocationTag,
  RecurringIncome,
} from '../types/finance';
import { storage } from '../services/storage';
import {
  generateInstallmentDates,
  getTodayString,
  getProjectedDateForDay,
} from '../utils/dateUtils';
import { DEFAULT_SETTINGS, DEFAULT_CATEGORIES, DEFAULT_PAYMENT_ACCOUNTS } from '../constants/categories';

export const DEFAULT_PROFILES: Profile[] = [
  {
    id: 'personal',
    name: 'Personal',
    icon: 'User',
    isDefault: true,
    createdAt: Date.now(),
  },
  {
    id: 'home',
    name: 'Home & Family',
    icon: 'Home',
    createdAt: Date.now() + 1,
  },
];

const STORAGE_KEYS = {
  SETTINGS: 'finance_settings',
  PROFILES: 'finance_profiles',
  ACTIVE_PROFILE: 'active_profile_id',
  CATEGORIES: 'finance_categories',
  ACCOUNTS: 'finance_accounts',
  PROFILE_DATA_PREFIX: 'profile_data_',
};

interface FinanceState {
  // Profiles
  profiles: Profile[];
  activeProfileId: string;

  // Active Profile Data
  transactions: Transaction[];
  financedExpenses: FinancedExpense[];
  recurringIncomes: RecurringIncome[];
  locations: LocationTag[];
  budgets: Budget[];

  // Global Config
  categories: Category[];
  paymentAccounts: PaymentAccount[];
  settings: AppSettings;
  isLoading: boolean;

  // Store Lifecycle
  init: () => void;

  // Profile Management
  switchProfile: (profileId: string) => void;
  createProfile: (name: string, icon?: string) => Profile;
  renameProfile: (profileId: string, newName: string) => void;
  deleteProfile: (profileId: string) => boolean;

  // Active Profile Actions: Transactions
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  deleteTransaction: (id: string) => void;
  updateTransaction: (tx: Transaction) => void;

  // Active Profile Actions: Recurring Income (Salary, etc.)
  addRecurringIncome: (rec: Omit<RecurringIncome, 'id' | 'createdAt'>) => RecurringIncome;
  deleteRecurringIncome: (id: string) => void;
  getProjectedTransactionsForMonth: (monthYear: string) => Transaction[];

  // Active Profile Actions: Locations
  addLocation: (name: string, icon?: string, color?: string) => LocationTag;
  deleteLocation: (id: string) => void;

  // Active Profile Actions: Financing
  addFinancedExpense: (params: {
    title: string;
    totalAmount: number;
    totalInstallments: number;
    startDate: string;
    categoryId: string;
    subcategoryId?: string;
    paymentAccountId: string;
    locationId?: string;
    locationName?: string;
    notes?: string;
  }) => FinancedExpense;
  deleteFinancedExpense: (id: string) => void;
  payInstallment: (installmentId: string) => void;
  unpayInstallment: (installmentId: string) => void;

  // Credit Card Debt Calculator
  getCreditCardDebt: (monthYear?: string) => number;

  // Global Actions: Categories & Budgets
  addCategory: (category: Omit<Category, 'id'>) => Category;
  addSubcategory: (categoryId: string, sub: { name: string; icon: string }) => void;
  setBudget: (budget: Omit<Budget, 'id'>) => void;
  deleteBudget: (id: string) => void;

  // Settings & Sync
  updateSettings: (partial: Partial<AppSettings>) => void;
  exportDataSnapshot: () => string;
  importDataSnapshot: (jsonStr: string) => { success: boolean; message: string };
  resetToDefaults: () => void;
}

const saveActiveProfileData = (profileId: string, data: ProfileData) => {
  storage.set(`${STORAGE_KEYS.PROFILE_DATA_PREFIX}${profileId}`, data);
};

const getProfileData = (profileId: string): ProfileData => {
  return storage.get<ProfileData>(`${STORAGE_KEYS.PROFILE_DATA_PREFIX}${profileId}`, {
    transactions: [],
    financedExpenses: [],
    recurringIncomes: [],
    locations: [],
    budgets: [],
  });
};

export const useFinanceStore = create<FinanceState>((set, get) => ({
  profiles: DEFAULT_PROFILES,
  activeProfileId: 'personal',
  transactions: [],
  financedExpenses: [],
  recurringIncomes: [],
  locations: [],
  budgets: [],
  categories: DEFAULT_CATEGORIES,
  paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
  settings: DEFAULT_SETTINGS,
  isLoading: true,

  init: () => {
    try {
      // 1. Load Settings
      const savedSettings = storage.get<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);

      // 2. Load Profiles
      let savedProfiles = storage.get<Profile[]>(STORAGE_KEYS.PROFILES, DEFAULT_PROFILES);
      if (!savedProfiles || savedProfiles.length === 0) {
        savedProfiles = DEFAULT_PROFILES;
        storage.set(STORAGE_KEYS.PROFILES, savedProfiles);
      }

      // 3. Load Active Profile ID
      let savedActiveId = storage.getString(STORAGE_KEYS.ACTIVE_PROFILE, 'personal');
      if (!savedProfiles.some((p) => p.id === savedActiveId)) {
        savedActiveId = savedProfiles[0]?.id || 'personal';
        storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, savedActiveId);
      }

      // 4. Load Active Profile Data
      const activeData = getProfileData(savedActiveId);

      // 5. Load Categories & Accounts
      const savedCategories = storage.get<Category[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
      const savedAccounts = storage.get<PaymentAccount[]>(STORAGE_KEYS.ACCOUNTS, DEFAULT_PAYMENT_ACCOUNTS);

      set({
        profiles: savedProfiles,
        activeProfileId: savedActiveId,
        transactions: activeData.transactions || [],
        financedExpenses: activeData.financedExpenses || [],
        recurringIncomes: activeData.recurringIncomes || [],
        locations: activeData.locations || [],
        budgets: activeData.budgets || [],
        categories: savedCategories,
        paymentAccounts: savedAccounts,
        settings: savedSettings,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to init MMKV store:', err);
      set({ isLoading: false });
    }
  },

  switchProfile: (profileId: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets, profiles } = get();
    if (activeProfileId === profileId) return;
    if (!profiles.some((p) => p.id === profileId)) return;

    // Save current active profile data
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets,
    });

    // Load new profile data
    const newData = getProfileData(profileId);
    storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, profileId);

    set({
      activeProfileId: profileId,
      transactions: newData.transactions || [],
      financedExpenses: newData.financedExpenses || [],
      recurringIncomes: newData.recurringIncomes || [],
      locations: newData.locations || [],
      budgets: newData.budgets || [],
    });
  },

  createProfile: (name: string, icon = 'User') => {
    const { profiles, activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();

    // Save current profile data first
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets,
    });

    const newProfile: Profile = {
      id: `prof-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim() || 'Ledger',
      icon,
      createdAt: Date.now(),
    };

    const updatedProfiles = [...profiles, newProfile];
    storage.set(STORAGE_KEYS.PROFILES, updatedProfiles);

    // Initialize new profile with zero empty state
    const emptyData: ProfileData = {
      transactions: [],
      financedExpenses: [],
      recurringIncomes: [],
      locations: [],
      budgets: [],
    };
    saveActiveProfileData(newProfile.id, emptyData);
    storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, newProfile.id);

    set({
      profiles: updatedProfiles,
      activeProfileId: newProfile.id,
      transactions: [],
      financedExpenses: [],
      recurringIncomes: [],
      locations: [],
      budgets: [],
    });

    return newProfile;
  },

  renameProfile: (profileId: string, newName: string) => {
    const { profiles } = get();
    const updated = profiles.map((p) =>
      p.id === profileId ? { ...p, name: newName.trim() || p.name } : p
    );
    storage.set(STORAGE_KEYS.PROFILES, updated);
    set({ profiles: updated });
  },

  deleteProfile: (profileId: string) => {
    const { profiles, activeProfileId } = get();
    if (profiles.length <= 1) {
      return false; // Cannot delete the last profile
    }

    const updatedProfiles = profiles.filter((p) => p.id !== profileId);
    storage.set(STORAGE_KEYS.PROFILES, updatedProfiles);
    storage.remove(`${STORAGE_KEYS.PROFILE_DATA_PREFIX}${profileId}`);

    if (activeProfileId === profileId) {
      const nextActiveId = updatedProfiles[0].id;
      storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, nextActiveId);
      const nextData = getProfileData(nextActiveId);
      set({
        profiles: updatedProfiles,
        activeProfileId: nextActiveId,
        transactions: nextData.transactions || [],
        financedExpenses: nextData.financedExpenses || [],
        recurringIncomes: nextData.recurringIncomes || [],
        locations: nextData.locations || [],
        budgets: nextData.budgets || [],
      });
    } else {
      set({ profiles: updatedProfiles });
    }

    return true;
  },

  addTransaction: (txData) => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: Date.now(),
    };

    const updated = [newTx, ...get().transactions];
    const { activeProfileId, financedExpenses, recurringIncomes, locations, budgets } = get();
    set({ transactions: updated });
    saveActiveProfileData(activeProfileId, {
      transactions: updated,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets,
    });
    return newTx;
  },

  deleteTransaction: (id: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const target = transactions.find((t) => t.id === id);
    const updatedTx = transactions.filter((t) => t.id !== id);

    let updatedFinanced = financedExpenses;
    if (target?.financedExpenseId && target?.installmentNumber) {
      updatedFinanced = financedExpenses.map((fe) => {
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
    }

    // If target was a recurring income record
    let updatedRecurring = recurringIncomes;
    if (target?.recurringIncomeId) {
      updatedRecurring = recurringIncomes.filter((r) => r.id !== target.recurringIncomeId);
    }

    set({
      transactions: updatedTx,
      financedExpenses: updatedFinanced,
      recurringIncomes: updatedRecurring,
    });
    saveActiveProfileData(activeProfileId, {
      transactions: updatedTx,
      financedExpenses: updatedFinanced,
      recurringIncomes: updatedRecurring,
      locations,
      budgets,
    });
  },

  updateTransaction: (tx: Transaction) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updated = transactions.map((t) => (t.id === tx.id ? tx : t));
    set({ transactions: updated });
    saveActiveProfileData(activeProfileId, {
      transactions: updated,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets,
    });
  },

  addRecurringIncome: (recData) => {
    const id = `rec-inc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newRec: RecurringIncome = {
      ...recData,
      id,
      createdAt: Date.now(),
    };

    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedRecurring = [newRec, ...recurringIncomes];
    set({ recurringIncomes: updatedRecurring });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes: updatedRecurring,
      locations,
      budgets,
    });

    return newRec;
  },

  deleteRecurringIncome: (id: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedRecurring = recurringIncomes.filter((r) => r.id !== id);
    const updatedTx = transactions.filter((t) => t.recurringIncomeId !== id);

    set({ recurringIncomes: updatedRecurring, transactions: updatedTx });
    saveActiveProfileData(activeProfileId, {
      transactions: updatedTx,
      financedExpenses,
      recurringIncomes: updatedRecurring,
      locations,
      budgets,
    });
  },

  getProjectedTransactionsForMonth: (monthYear: string) => {
    const { transactions, recurringIncomes } = get();
    const [year, month] = monthYear.split('-').map(Number);

    // 1. Concrete transactions in this month
    const baseTx = transactions.filter((tx) => tx.date.startsWith(monthYear));

    // 2. Projected recurring incomes that cover this month
    const projected: Transaction[] = [];

    for (const rec of recurringIncomes) {
      // Check startMonth and endMonth
      const isAfterStart = monthYear >= rec.startMonth;
      const isBeforeEnd = rec.isIndefinite || !rec.endMonth || monthYear <= rec.endMonth;

      if (isAfterStart && isBeforeEnd) {
        // Check if there is already a concrete transaction generated/edited for this recurring income in this month
        const alreadyExists = baseTx.some((t) => t.recurringIncomeId === rec.id);
        if (!alreadyExists) {
          const date = getProjectedDateForDay(year, month, rec.paymentDay);
          projected.push({
            id: `proj-${rec.id}-${monthYear}`,
            type: 'income',
            amount: rec.amount,
            categoryId: rec.categoryId,
            subcategoryId: rec.subcategoryId,
            paymentAccountId: rec.paymentAccountId,
            date,
            note: rec.note || rec.title,
            locationId: rec.locationId,
            locationName: rec.locationName,
            isRecurring: true,
            recurringIncomeId: rec.id,
            createdAt: rec.createdAt,
          });
        }
      }
    }

    return [...baseTx, ...projected].sort((a, b) => b.date.localeCompare(a.date));
  },

  addLocation: (name: string, icon = 'MapPin', color = '#DC2626') => {
    const id = `loc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newLoc: LocationTag = { id, name: name.trim(), icon, color };

    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedLocs = [...locations, newLoc];

    set({ locations: updatedLocs });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations: updatedLocs,
      budgets,
    });

    return newLoc;
  },

  deleteLocation: (id: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedLocs = locations.filter((l) => l.id !== id);

    set({ locations: updatedLocs });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations: updatedLocs,
      budgets,
    });
  },

  addFinancedExpense: (params) => {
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
      locationId: params.locationId,
      locationName: params.locationName,
      notes: params.notes,
      createdAt: Date.now(),
      installments,
    };

    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedFinanced = [newFinanced, ...financedExpenses];
    set({ financedExpenses: updatedFinanced });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses: updatedFinanced,
      recurringIncomes,
      locations,
      budgets,
    });

    return newFinanced;
  },

  deleteFinancedExpense: (id: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updatedFinanced = financedExpenses.filter((fe) => fe.id !== id);
    const updatedTx = transactions.filter((tx) => tx.financedExpenseId !== id);

    set({ financedExpenses: updatedFinanced, transactions: updatedTx });
    saveActiveProfileData(activeProfileId, {
      transactions: updatedTx,
      financedExpenses: updatedFinanced,
      recurringIncomes,
      locations,
      budgets,
    });
  },

  payInstallment: (installmentId: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    let targetFin: FinancedExpense | undefined;
    let targetInst: Installment | undefined;

    const updatedFinanced = financedExpenses.map((fe) => {
      const inst = fe.installments.find((i) => i.id === installmentId);
      if (inst) {
        targetFin = fe;
        targetInst = inst;
        const updatedInsts = fe.installments.map((i) =>
          i.id === installmentId ? { ...i, isPaid: true, paidDate: getTodayString() } : i
        );
        const remaining = updatedInsts.filter((i) => !i.isPaid).length;
        return { ...fe, installments: updatedInsts, remainingInstallments: remaining };
      }
      return fe;
    });

    if (targetFin && targetInst) {
      const newTx: Transaction = {
        id: `tx-fin-pay-${Date.now()}`,
        type: 'expense',
        amount: targetInst.amount,
        categoryId: targetFin.categoryId,
        subcategoryId: targetFin.subcategoryId,
        paymentAccountId: targetFin.paymentAccountId,
        locationId: targetFin.locationId,
        locationName: targetFin.locationName,
        date: getTodayString(),
        note: `${targetFin.title} (${targetInst.installmentNumber}/${targetInst.totalInstallments})`,
        isFinanced: true,
        financedExpenseId: targetFin.id,
        installmentNumber: targetInst.installmentNumber,
        totalInstallments: targetInst.totalInstallments,
        createdAt: Date.now(),
      };

      const updatedTx = [newTx, ...transactions];
      set({ financedExpenses: updatedFinanced, transactions: updatedTx });
      saveActiveProfileData(activeProfileId, {
        transactions: updatedTx,
        financedExpenses: updatedFinanced,
        recurringIncomes,
        locations,
        budgets,
      });
    }
  },

  unpayInstallment: (installmentId: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    let targetFinId: string | undefined;
    let targetInstNumber: number | undefined;

    const updatedFinanced = financedExpenses.map((fe) => {
      const inst = fe.installments.find((i) => i.id === installmentId);
      if (inst) {
        targetFinId = fe.id;
        targetInstNumber = inst.installmentNumber;
        const updatedInsts = fe.installments.map((i) =>
          i.id === installmentId ? { ...i, isPaid: false, paidDate: undefined } : i
        );
        const remaining = updatedInsts.filter((i) => !i.isPaid).length;
        return { ...fe, installments: updatedInsts, remainingInstallments: remaining };
      }
      return fe;
    });

    if (targetFinId && targetInstNumber) {
      const updatedTx = transactions.filter(
        (tx) =>
          !(tx.financedExpenseId === targetFinId && tx.installmentNumber === targetInstNumber)
      );

      set({ financedExpenses: updatedFinanced, transactions: updatedTx });
      saveActiveProfileData(activeProfileId, {
        transactions: updatedTx,
        financedExpenses: updatedFinanced,
        recurringIncomes,
        locations,
        budgets,
      });
    }
  },

  getCreditCardDebt: (monthYear?: string) => {
    const { transactions, financedExpenses } = get();

    // 1. Direct expenses charged to credit card
    const ccTransactions = transactions.filter(
      (tx) =>
        tx.type === 'expense' &&
        tx.paymentAccountId === 'acc-credit' &&
        (!monthYear || tx.date.startsWith(monthYear))
    );
    const txCcTotal = ccTransactions.reduce((sum, tx) => sum + tx.amount, 0);

    // 2. Unpaid installments on credit cards (or in the month)
    let finCcTotal = 0;
    for (const fe of financedExpenses) {
      if (fe.paymentAccountId === 'acc-credit') {
        const unpaid = fe.installments.filter(
          (i) => !i.isPaid && (!monthYear || i.dueDate.startsWith(monthYear))
        );
        finCcTotal += unpaid.reduce((s, i) => s + i.amount, 0);
      }
    }

    return Math.round((txCcTotal + finCcTotal) * 100) / 100;
  },

  addCategory: (categoryData) => {
    const newCat: Category = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      isCustom: true,
    };
    const updated = [...get().categories, newCat];
    storage.set(STORAGE_KEYS.CATEGORIES, updated);
    set({ categories: updated });
    return newCat;
  },

  addSubcategory: (categoryId, subData) => {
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
    storage.set(STORAGE_KEYS.CATEGORIES, updated);
    set({ categories: updated });
  },

  setBudget: (budgetData) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const existing = budgets.find(
      (b) => b.categoryId === budgetData.categoryId && b.monthYear === budgetData.monthYear
    );

    let updated: Budget[];
    if (existing) {
      updated = budgets.map((b) =>
        b.id === existing.id ? { ...b, limitAmount: budgetData.limitAmount } : b
      );
    } else {
      const newBudget: Budget = {
        ...budgetData,
        id: `bgt-${Date.now()}`,
      };
      updated = [...budgets, newBudget];
    }

    set({ budgets: updated });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets: updated,
    });
  },

  deleteBudget: (id: string) => {
    const { activeProfileId, transactions, financedExpenses, recurringIncomes, locations, budgets } = get();
    const updated = budgets.filter((b) => b.id !== id);
    set({ budgets: updated });
    saveActiveProfileData(activeProfileId, {
      transactions,
      financedExpenses,
      recurringIncomes,
      locations,
      budgets: updated,
    });
  },

  updateSettings: (partial) => {
    const updated = { ...get().settings, ...partial };
    storage.set(STORAGE_KEYS.SETTINGS, updated);
    set({ settings: updated });
  },

  exportDataSnapshot: () => {
    const { profiles, activeProfileId, categories, paymentAccounts, settings } = get();

    // Collect all profiles' data
    const profileData: Record<string, ProfileData> = {};
    for (const p of profiles) {
      profileData[p.id] = getProfileData(p.id);
    }

    const snapshot: FinanceDataSnapshot = {
      version: 2,
      timestamp: Date.now(),
      profiles,
      activeProfileId,
      profileData,
      categories,
      paymentAccounts,
      settings,
    };
    return JSON.stringify(snapshot, null, 2);
  },

  importDataSnapshot: (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, message: 'Invalid backup structure.' };
      }

      // Support v2 multi-profile format
      if (parsed.version === 2 && parsed.profileData) {
        const importedProfiles: Profile[] = parsed.profiles || DEFAULT_PROFILES;
        const importedActiveId = parsed.activeProfileId || importedProfiles[0]?.id || 'personal';
        const importedSettings: AppSettings = parsed.settings || DEFAULT_SETTINGS;
        const importedCategories: Category[] = parsed.categories || DEFAULT_CATEGORIES;
        const importedAccounts: PaymentAccount[] = parsed.paymentAccounts || DEFAULT_PAYMENT_ACCOUNTS;

        // Persist all profile datas
        for (const p of importedProfiles) {
          const pData: ProfileData = parsed.profileData[p.id] || {
            transactions: [],
            financedExpenses: [],
            recurringIncomes: [],
            locations: [],
            budgets: [],
          };
          saveActiveProfileData(p.id, pData);
        }

        storage.set(STORAGE_KEYS.PROFILES, importedProfiles);
        storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, importedActiveId);
        storage.set(STORAGE_KEYS.SETTINGS, importedSettings);
        storage.set(STORAGE_KEYS.CATEGORIES, importedCategories);
        storage.set(STORAGE_KEYS.ACCOUNTS, importedAccounts);

        const currentActiveData = getProfileData(importedActiveId);

        set({
          profiles: importedProfiles,
          activeProfileId: importedActiveId,
          transactions: currentActiveData.transactions || [],
          financedExpenses: currentActiveData.financedExpenses || [],
          recurringIncomes: currentActiveData.recurringIncomes || [],
          locations: currentActiveData.locations || [],
          budgets: currentActiveData.budgets || [],
          categories: importedCategories,
          paymentAccounts: importedAccounts,
          settings: importedSettings,
        });

        return { success: true, message: 'Snapshot restored successfully!' };
      }

      // Legacy v1 single profile fallback
      const currentProfiles = get().profiles;
      const activeId = get().activeProfileId;
      const legacyData: ProfileData = {
        transactions: parsed.transactions || [],
        financedExpenses: parsed.financedExpenses || [],
        recurringIncomes: [],
        locations: [],
        budgets: parsed.budgets || [],
      };
      saveActiveProfileData(activeId, legacyData);

      set({
        transactions: legacyData.transactions,
        financedExpenses: legacyData.financedExpenses,
        recurringIncomes: [],
        locations: [],
        budgets: legacyData.budgets,
      });

      return { success: true, message: 'Legacy v1 snapshot restored to active profile!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Failed to parse backup snapshot.' };
    }
  },

  resetToDefaults: () => {
    try {
      storage.clearAll();

      const initialProfiles = DEFAULT_PROFILES;
      const initialActiveId = 'personal';

      storage.set(STORAGE_KEYS.PROFILES, initialProfiles);
      storage.setString(STORAGE_KEYS.ACTIVE_PROFILE, initialActiveId);
      storage.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      storage.set(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
      storage.set(STORAGE_KEYS.ACCOUNTS, DEFAULT_PAYMENT_ACCOUNTS);

      for (const p of initialProfiles) {
        saveActiveProfileData(p.id, {
          transactions: [],
          financedExpenses: [],
          recurringIncomes: [],
          locations: [],
          budgets: [],
        });
      }

      set({
        profiles: initialProfiles,
        activeProfileId: initialActiveId,
        transactions: [],
        financedExpenses: [],
        recurringIncomes: [],
        locations: [],
        budgets: [],
        categories: DEFAULT_CATEGORIES,
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
        settings: DEFAULT_SETTINGS,
      });
    } catch (err) {
      console.error('Failed to reset MMKV database:', err);
    }
  },
}));
