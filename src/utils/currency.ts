import { useAuthStore } from '../store/authStore';

const currencySymbols: { [key: string]: string } = {
  UGX: 'UGX',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
};

export const formatCurrency = (amount: number, currency?: string): string => {
  const userCurrency = currency || useAuthStore.getState().user?.currency || 'USD';
  const symbol = currencySymbols[userCurrency] || userCurrency;
  return `${symbol}${amount.toLocaleString()}`;
};

export const getCurrencySymbol = (currency?: string): string => {
  const userCurrency = currency || useAuthStore.getState().user?.currency || 'USD';
  return currencySymbols[userCurrency] || userCurrency;
};