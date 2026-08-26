import { Category, PaymentAccount, AppSettings } from '../types/finance';

export const DEFAULT_CATEGORIES: Category[] = [
  // --- INCOME CATEGORIES ---
  {
    id: 'inc-salary',
    name: 'Salary',
    type: 'income',
    icon: 'Briefcase',
    color: '#111827',
    subcategories: [
      { id: 'sub-inc-salary-main', categoryId: 'inc-salary', name: 'Main Salary', icon: 'Briefcase' },
      { id: 'sub-inc-salary-secondary', categoryId: 'inc-salary', name: 'Secondary Job', icon: 'Building' },
    ],
  },
  {
    id: 'inc-allowance',
    name: 'Allowance',
    type: 'income',
    icon: 'Gift',
    color: '#111827',
    subcategories: [
      { id: 'sub-inc-allow-family', categoryId: 'inc-allowance', name: 'Family Allowance', icon: 'Heart' },
      { id: 'sub-inc-allow-pocket', categoryId: 'inc-allowance', name: 'Pocket Money', icon: 'Wallet' },
    ],
  },
  {
    id: 'inc-bonus',
    name: 'Bonus',
    type: 'income',
    icon: 'Award',
    color: '#111827',
    subcategories: [
      { id: 'sub-inc-bonus-perf', categoryId: 'inc-bonus', name: 'Performance Bonus', icon: 'TrendingUp' },
      { id: 'sub-inc-bonus-holiday', categoryId: 'inc-bonus', name: 'Holiday Bonus', icon: 'Sun' },
      { id: 'sub-inc-bonus-annual', categoryId: 'inc-bonus', name: 'Year-End Bonus', icon: 'Sparkles' },
    ],
  },
  {
    id: 'inc-advance',
    name: 'Advance',
    type: 'income',
    icon: 'Coins',
    color: '#111827',
    subcategories: [
      { id: 'sub-inc-adv-salary', categoryId: 'inc-advance', name: 'Salary Advance', icon: 'Banknote' },
      { id: 'sub-inc-adv-cash', categoryId: 'inc-advance', name: 'Cash Advance', icon: 'Coins' },
    ],
  },
  {
    id: 'inc-other',
    name: 'Other One-Time Income',
    type: 'income',
    icon: 'ArrowDownLeft',
    color: '#111827',
    subcategories: [
      { id: 'sub-inc-oth-freelance', categoryId: 'inc-other', name: 'Freelance & Side Gigs', icon: 'Laptop' },
      { id: 'sub-inc-oth-invest', categoryId: 'inc-other', name: 'Investment Return', icon: 'TrendingUp' },
      { id: 'sub-inc-oth-cashback', categoryId: 'inc-other', name: 'Cashback & Rewards', icon: 'Tag' },
      { id: 'sub-inc-oth-sale', categoryId: 'inc-other', name: 'Sale of Item', icon: 'ShoppingBag' },
      { id: 'sub-inc-oth-gift', categoryId: 'inc-other', name: 'Gift Received', icon: 'Gift' },
    ],
  },

  // --- EXPENSE CATEGORIES ---
  {
    id: 'exp-food',
    name: 'Food & Dining',
    type: 'expense',
    icon: 'Utensils',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-food-coffee', categoryId: 'exp-food', name: 'Coffee & Cafes', icon: 'Coffee' },
      { id: 'sub-exp-food-dessert', categoryId: 'exp-food', name: 'Dessert & Bakery', icon: 'Cake' },
      { id: 'sub-exp-food-groceries', categoryId: 'exp-food', name: 'Groceries & Supermarket', icon: 'ShoppingBag' },
      { id: 'sub-exp-food-dining', categoryId: 'exp-food', name: 'Restaurants & Dining Out', icon: 'Utensils' },
      { id: 'sub-exp-food-fastfood', categoryId: 'exp-food', name: 'Fast Food & Delivery', icon: 'Pizza' },
      { id: 'sub-exp-food-snacks', categoryId: 'exp-food', name: 'Snacks & Drinks', icon: 'Cookie' },
    ],
  },
  {
    id: 'exp-electronics',
    name: 'Electronics & Tech',
    type: 'expense',
    icon: 'Smartphone',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-elec-phone', categoryId: 'exp-electronics', name: 'Phones & Tablets', icon: 'Smartphone' },
      { id: 'sub-exp-elec-pc', categoryId: 'exp-electronics', name: 'PC & Peripherals', icon: 'Monitor' },
      { id: 'sub-exp-elec-sub', categoryId: 'exp-electronics', name: 'Subscriptions & Software', icon: 'Cloud' },
      { id: 'sub-exp-elec-audio', categoryId: 'exp-electronics', name: 'Audio & Gadgets', icon: 'Headphones' },
      { id: 'sub-exp-elec-repairs', categoryId: 'exp-electronics', name: 'Repairs & Upgrades', icon: 'Wrench' },
    ],
  },
  {
    id: 'exp-transport',
    name: 'Transportation',
    type: 'expense',
    icon: 'Car',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-tran-gas', categoryId: 'exp-transport', name: 'Gas & Fuel', icon: 'Fuel' },
      { id: 'sub-exp-tran-transit', categoryId: 'exp-transport', name: 'Public Transit (Bus/Metro)', icon: 'Bus' },
      { id: 'sub-exp-tran-taxi', categoryId: 'exp-transport', name: 'Taxi & Rideshare', icon: 'Car' },
      { id: 'sub-exp-tran-parking', categoryId: 'exp-transport', name: 'Parking & Tolls', icon: 'CircleParking' },
      { id: 'sub-exp-tran-maint', categoryId: 'exp-transport', name: 'Maintenance & Service', icon: 'Wrench' },
    ],
  },
  {
    id: 'exp-housing',
    name: 'Housing & Rent',
    type: 'expense',
    icon: 'Home',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-house-rent', categoryId: 'exp-housing', name: 'Monthly Rent', icon: 'Home' },
      { id: 'sub-exp-house-mortgage', categoryId: 'exp-housing', name: 'Mortgage / Loan', icon: 'Building' },
      { id: 'sub-exp-house-dues', categoryId: 'exp-housing', name: 'Building & HOA Dues', icon: 'Key' },
      { id: 'sub-exp-house-furnish', categoryId: 'exp-housing', name: 'Furniture & Home Goods', icon: 'Bed' },
    ],
  },
  {
    id: 'exp-utilities',
    name: 'Utilities & Bills',
    type: 'expense',
    icon: 'Zap',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-util-electric', categoryId: 'exp-utilities', name: 'Electricity', icon: 'Zap' },
      { id: 'sub-exp-util-water', categoryId: 'exp-utilities', name: 'Water', icon: 'Droplets' },
      { id: 'sub-exp-util-gas', categoryId: 'exp-utilities', name: 'Natural Gas & Heating', icon: 'Flame' },
      { id: 'sub-exp-util-internet', categoryId: 'exp-utilities', name: 'Internet & TV', icon: 'Wifi' },
      { id: 'sub-exp-util-phone', categoryId: 'exp-utilities', name: 'Mobile Phone Plan', icon: 'Phone' },
    ],
  },
  {
    id: 'exp-shopping',
    name: 'Shopping & Personal',
    type: 'expense',
    icon: 'ShoppingBag',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-shop-clothes', categoryId: 'exp-shopping', name: 'Clothing & Shoes', icon: 'Shirt' },
      { id: 'sub-exp-shop-health', categoryId: 'exp-shopping', name: 'Pharmacy & Medical', icon: 'Activity' },
      { id: 'sub-exp-shop-care', categoryId: 'exp-shopping', name: 'Personal Care & Beauty', icon: 'Sparkles' },
      { id: 'sub-exp-shop-fitness', categoryId: 'exp-shopping', name: 'Gym & Sports', icon: 'Dumbbell' },
      { id: 'sub-exp-shop-books', categoryId: 'exp-shopping', name: 'Books & Learning', icon: 'BookOpen' },
    ],
  },
  {
    id: 'exp-leisure',
    name: 'Entertainment & Leisure',
    type: 'expense',
    icon: 'Film',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-lei-cinema', categoryId: 'exp-leisure', name: 'Cinema & Concerts', icon: 'Film' },
      { id: 'sub-exp-lei-games', categoryId: 'exp-leisure', name: 'Gaming & Hobbies', icon: 'Gamepad2' },
      { id: 'sub-exp-lei-travel', categoryId: 'exp-leisure', name: 'Travel & Vacation', icon: 'Plane' },
      { id: 'sub-exp-lei-events', categoryId: 'exp-leisure', name: 'Events & Parties', icon: 'Music' },
    ],
  },
  {
    id: 'exp-financing',
    name: 'Financing & Installments',
    type: 'expense',
    icon: 'CreditCard',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-fin-card', categoryId: 'exp-financing', name: 'Credit Card Installment', icon: 'CreditCard' },
      { id: 'sub-exp-fin-loan', categoryId: 'exp-financing', name: 'Personal Loan', icon: 'Landmark' },
      { id: 'sub-exp-fin-car', categoryId: 'exp-financing', name: 'Vehicle Financing', icon: 'Car' },
    ],
  },
  {
    id: 'exp-other',
    name: 'Other Expenses',
    type: 'expense',
    icon: 'MoreHorizontal',
    color: '#DC2626',
    subcategories: [
      { id: 'sub-exp-oth-general', categoryId: 'exp-other', name: 'Miscellaneous', icon: 'HelpCircle' },
      { id: 'sub-exp-oth-taxes', categoryId: 'exp-other', name: 'Taxes & Government Fees', icon: 'FileText' },
      { id: 'sub-exp-oth-charity', categoryId: 'exp-other', name: 'Charity & Donations', icon: 'Heart' },
    ],
  },
];

export const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccount[] = [
  {
    id: 'acc-cash',
    name: 'Cash',
    type: 'cash',
    icon: 'Banknote',
    color: '#111827',
  },
  {
    id: 'acc-bank',
    name: 'Bank / Debit Card',
    type: 'bank',
    icon: 'Building2',
    color: '#111827',
  },
  {
    id: 'acc-credit',
    name: 'Credit Card',
    type: 'credit',
    icon: 'CreditCard',
    color: '#DC2626',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: {
    code: 'TRY',
    symbol: '₺',
    name: 'Turkish Lira (₺)',
    placement: 'after',
  },
  theme: 'light', // Primary default
  language: 'en',
  hasCompletedOnboarding: false,
  defaultPaymentAccountId: 'acc-credit',
  soundEnabled: true,
  hapticsEnabled: true,
};
