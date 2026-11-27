import type { LocalizedString, SupportedLanguage } from '../types';
import i18n from './index';

/**
 * Resolves a LocalizedString safely to the current active language,
 * with graceful fallback to English or the first non-empty string.
 */
export function getLocalizedText(
  localized?: LocalizedString | string,
  lang?: SupportedLanguage
): string {
  if (!localized) return '';
  if (typeof localized === 'string') return localized;

  const currentLang = (lang || i18n.language || 'en') as SupportedLanguage;

  if (localized[currentLang]) {
    return localized[currentLang];
  }

  return localized.en || localized.ta || localized.hi || '';
}

/**
 * Returns formatted currency string with Indian formatting (e.g. ₹1,450.00)
 */
export function formatCurrency(amount: number, currencySymbol: string = '₹'): string {
  return `${currencySymbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
