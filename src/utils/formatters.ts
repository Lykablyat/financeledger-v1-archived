import { CurrencyConfig } from '../types/finance';

export const formatCurrency = (
  amount: number,
  currency: CurrencyConfig,
  showDecimals: boolean = true
): string => {
  const absAmount = Math.abs(amount);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absAmount);

  const sign = amount < 0 ? '-' : '';

  if (currency.placement === 'before') {
    return `${sign}${currency.symbol}${formattedNumber}`;
  }
  return `${sign}${formattedNumber} ${currency.symbol}`;
};

export const formatPercent = (value: number): string => {
  return `${Math.round(value)}%`;
};
