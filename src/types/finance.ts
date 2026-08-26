export type TransactionType = 'income' | 'expense';

export type PaymentMethodType = 'cash' | 'bank' | 'credit' | 'other';

export interface Subcategory {
  id: string;
  categoryId: string;
  name: string;
  icon: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  subcategories: Subcategory[];
  isCustom?: boolean;
}

export interface PaymentAccount {
  id: string;
  name: string;
  type: PaymentMethodType;
  icon: string;
  color: string;
  balance?: number;
}

export interface Installment {
  id: string;
  financedExpenseId: string;
  installmentNumber: number;
  totalInstallments: number;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  isPaid: boolean;
  paidDate?: string;
  note?: string;
}

export interface FinancedExpense {
  id: string;
  title: string;
  totalAmount: number;
  totalInstallments: number;
  remainingInstallments: number;
  monthlyAmount: number;
  startDate: string; // YYYY-MM-DD
  categoryId: string;
  subcategoryId?: string;
  paymentAccountId: string;
  notes?: string;
  createdAt: number;
  installments: Installment[];
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  subcategoryId?: string;
  paymentAccountId: string;
  date: string; // YYYY-MM-DD
  note?: string;
  isFinanced?: boolean;
  financedExpenseId?: string;
  installmentNumber?: number;
  totalInstallments?: number;
  createdAt: number;
}

export interface Budget {
  id: string;
  categoryId: string; // 'all' or specific category ID
  limitAmount: number;
  monthYear: string; // YYYY-MM
  period: 'monthly';
}

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  placement: 'before' | 'after';
}

export interface AppSettings {
  currency: CurrencyConfig;
  theme: 'dark' | 'light';
  defaultPaymentAccountId: string;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface FinanceDataSnapshot {
  version: number;
  timestamp: number;
  transactions: Transaction[];
  financedExpenses: FinancedExpense[];
  categories: Category[];
  paymentAccounts: PaymentAccount[];
  budgets: Budget[];
  settings: AppSettings;
}
