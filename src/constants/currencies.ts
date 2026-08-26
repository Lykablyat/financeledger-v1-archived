import { CurrencyConfig } from '../types/finance';

export const POPULAR_CURRENCIES: CurrencyConfig[] = [
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira (₺)', placement: 'after' },
  { code: 'USD', symbol: '$', name: 'US Dollar ($)', placement: 'before' },
  { code: 'EUR', symbol: '€', name: 'Euro (€)', placement: 'after' },
  { code: 'GBP', symbol: '£', name: 'British Pound (£)', placement: 'before' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CA$)', placement: 'before' },
  { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar (AU$)', placement: 'before' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (¥)', placement: 'before' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc (CHF)', placement: 'after' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED)', placement: 'after' },
];
