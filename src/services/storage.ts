import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Transaction,
  FinancedExpense,
  Category,
  PaymentAccount,
  Budget,
  AppSettings,
  FinanceDataSnapshot,
} from '../types/finance';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_SETTINGS,
} from '../constants/categories';
import { getTodayString, addMonthsToDate } from '../utils/dateUtils';

const STORAGE_KEYS = {
  TRANSACTIONS: '@finance_transactions_v1',
  FINANCED: '@finance_financed_v1',
  CATEGORIES: '@finance_categories_v1',
  ACCOUNTS: '@finance_accounts_v1',
  BUDGETS: '@finance_budgets_v1',
  SETTINGS: '@finance_settings_v1',
  INITIALIZED: '@finance_initialized_v1',
};

// Initial sample transactions to showcase rich categories, calendar, financing, and budgets immediately on first install
const createInitialSeedData = () => {
  const today = getTodayString();
  const currentMonthYear = today.substring(0, 7);
  
  // Create sample financed expense: Laptop (e.g. 18,000 TL in 6 installments)
  const financedLaptopId = 'fin-seed-laptop';
  const laptopTotal = 18000;
  const laptopInstallmentsCount = 6;
  const monthlyLaptop = laptopTotal / laptopInstallmentsCount;

  const sampleFinanced: FinancedExpense = {
    id: financedLaptopId,
    title: 'MacBook Pro M3',
    totalAmount: laptopTotal,
    totalInstallments: laptopInstallmentsCount,
    remainingInstallments: 4,
    monthlyAmount: monthlyLaptop,
    startDate: addMonthsToDate(today, -2), // Started 2 months ago
    categoryId: 'exp-electronics',
    subcategoryId: 'sub-exp-elec-pc',
    paymentAccountId: 'acc-credit',
    notes: 'Office laptop purchase with 6x installments',
    createdAt: Date.now() - 60 * 86400000,
    installments: [
      {
        id: `${financedLaptopId}-1`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 1,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: addMonthsToDate(today, -2),
        isPaid: true,
        paidDate: addMonthsToDate(today, -2),
      },
      {
        id: `${financedLaptopId}-2`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 2,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: addMonthsToDate(today, -1),
        isPaid: true,
        paidDate: addMonthsToDate(today, -1),
      },
      {
        id: `${financedLaptopId}-3`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 3,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: today,
        isPaid: false,
      },
      {
        id: `${financedLaptopId}-4`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 4,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: addMonthsToDate(today, 1),
        isPaid: false,
      },
      {
        id: `${financedLaptopId}-5`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 5,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: addMonthsToDate(today, 2),
        isPaid: false,
      },
      {
        id: `${financedLaptopId}-6`,
        financedExpenseId: financedLaptopId,
        installmentNumber: 6,
        totalInstallments: 6,
        amount: monthlyLaptop,
        dueDate: addMonthsToDate(today, 3),
        isPaid: false,
      },
    ],
  };

  const sampleTransactions: Transaction[] = [
    {
      id: 'tx-seed-salary',
      type: 'income',
      amount: 48500,
      categoryId: 'inc-salary',
      subcategoryId: 'sub-inc-salary-main',
      paymentAccountId: 'acc-bank',
      date: today.substring(0, 8) + '01',
      note: 'Monthly Salary Deposit',
      createdAt: Date.now() - 25 * 86400000,
    },
    {
      id: 'tx-seed-bonus',
      type: 'income',
      amount: 7500,
      categoryId: 'inc-bonus',
      subcategoryId: 'sub-inc-bonus-perf',
      paymentAccountId: 'acc-bank',
      date: today.substring(0, 8) + '15',
      note: 'Quarterly Performance Bonus',
      createdAt: Date.now() - 10 * 86400000,
    },
    {
      id: 'tx-seed-rent',
      type: 'expense',
      amount: 14000,
      categoryId: 'exp-housing',
      subcategoryId: 'sub-exp-house-rent',
      paymentAccountId: 'acc-bank',
      date: today.substring(0, 8) + '05',
      note: 'Apartment Monthly Rent',
      createdAt: Date.now() - 20 * 86400000,
    },
    {
      id: 'tx-seed-groceries-1',
      type: 'expense',
      amount: 1650,
      categoryId: 'exp-food',
      subcategoryId: 'sub-exp-food-groceries',
      paymentAccountId: 'acc-credit',
      date: today.substring(0, 8) + '08',
      note: 'Weekly Supermarket Shopping',
      createdAt: Date.now() - 18 * 86400000,
    },
    {
      id: 'tx-seed-gas',
      type: 'expense',
      amount: 1200,
      categoryId: 'exp-transport',
      subcategoryId: 'sub-exp-tran-gas',
      paymentAccountId: 'acc-credit',
      date: today.substring(0, 8) + '12',
      note: 'Shell Full Tank Gas',
      createdAt: Date.now() - 14 * 86400000,
    },
    {
      id: 'tx-seed-coffee-today',
      type: 'expense',
      amount: 180,
      categoryId: 'exp-food',
      subcategoryId: 'sub-exp-food-coffee',
      paymentAccountId: 'acc-credit',
      date: today,
      note: 'Starbucks Latte & Croissant',
      createdAt: Date.now() - 3600000,
    },
    {
      id: 'tx-seed-utilities',
      type: 'expense',
      amount: 890,
      categoryId: 'exp-utilities',
      subcategoryId: 'sub-exp-util-electric',
      paymentAccountId: 'acc-bank',
      date: today.substring(0, 8) + '18',
      note: 'Electricity Bill',
      createdAt: Date.now() - 8 * 86400000,
    },
    // Past installment transactions
    {
      id: 'tx-seed-fin-1',
      type: 'expense',
      amount: monthlyLaptop,
      categoryId: 'exp-electronics',
      subcategoryId: 'sub-exp-elec-pc',
      paymentAccountId: 'acc-credit',
      date: addMonthsToDate(today, -2),
      note: 'MacBook Pro Installment 1/6',
      isFinanced: true,
      financedExpenseId: financedLaptopId,
      installmentNumber: 1,
      totalInstallments: 6,
      createdAt: Date.now() - 60 * 86400000,
    },
    {
      id: 'tx-seed-fin-2',
      type: 'expense',
      amount: monthlyLaptop,
      categoryId: 'exp-electronics',
      subcategoryId: 'sub-exp-elec-pc',
      paymentAccountId: 'acc-credit',
      date: addMonthsToDate(today, -1),
      note: 'MacBook Pro Installment 2/6',
      isFinanced: true,
      financedExpenseId: financedLaptopId,
      installmentNumber: 2,
      totalInstallments: 6,
      createdAt: Date.now() - 30 * 86400000,
    },
  ];

  const sampleBudgets: Budget[] = [
    {
      id: 'bgt-total',
      categoryId: 'all',
      limitAmount: 32000,
      monthYear: currentMonthYear,
      period: 'monthly',
    },
    {
      id: 'bgt-food',
      categoryId: 'exp-food',
      limitAmount: 8000,
      monthYear: currentMonthYear,
      period: 'monthly',
    },
    {
      id: 'bgt-transport',
      categoryId: 'exp-transport',
      limitAmount: 4000,
      monthYear: currentMonthYear,
      period: 'monthly',
    },
  ];

  return {
    transactions: sampleTransactions,
    financedExpenses: [sampleFinanced],
    categories: DEFAULT_CATEGORIES,
    paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
    budgets: sampleBudgets,
    settings: DEFAULT_SETTINGS,
  };
};

export const loadInitialData = async (): Promise<FinanceDataSnapshot> => {
  try {
    const isInitialized = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);
    
    if (!isInitialized) {
      const seed = createInitialSeedData();
      await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(seed.transactions));
      await AsyncStorage.setItem(STORAGE_KEYS.FINANCED, JSON.stringify(seed.financedExpenses));
      await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(seed.categories));
      await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(seed.paymentAccounts));
      await AsyncStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(seed.budgets));
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(seed.settings));
      
      return {
        version: 1,
        timestamp: Date.now(),
        ...seed,
      };
    }

    const [txRaw, finRaw, catRaw, accRaw, bgtRaw, setRaw] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS),
      AsyncStorage.getItem(STORAGE_KEYS.FINANCED),
      AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES),
      AsyncStorage.getItem(STORAGE_KEYS.ACCOUNTS),
      AsyncStorage.getItem(STORAGE_KEYS.BUDGETS),
      AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
    ]);

    return {
      version: 1,
      timestamp: Date.now(),
      transactions: txRaw ? JSON.parse(txRaw) : [],
      financedExpenses: finRaw ? JSON.parse(finRaw) : [],
      categories: catRaw ? JSON.parse(catRaw) : DEFAULT_CATEGORIES,
      paymentAccounts: accRaw ? JSON.parse(accRaw) : DEFAULT_PAYMENT_ACCOUNTS,
      budgets: bgtRaw ? JSON.parse(bgtRaw) : [],
      settings: setRaw ? JSON.parse(setRaw) : DEFAULT_SETTINGS,
    };
  } catch (error) {
    console.error('Error loading finance data from storage:', error);
    const fallback = createInitialSeedData();
    return {
      version: 1,
      timestamp: Date.now(),
      ...fallback,
    };
  }
};

export const persistTransactions = async (transactions: Transaction[]) => {
  await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const persistFinancedExpenses = async (expenses: FinancedExpense[]) => {
  await AsyncStorage.setItem(STORAGE_KEYS.FINANCED, JSON.stringify(expenses));
};

export const persistCategories = async (categories: Category[]) => {
  await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
};

export const persistPaymentAccounts = async (accounts: PaymentAccount[]) => {
  await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
};

export const persistBudgets = async (budgets: Budget[]) => {
  await AsyncStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
};

export const persistSettings = async (settings: AppSettings) => {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const clearAllData = async () => {
  await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
};
