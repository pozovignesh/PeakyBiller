const CURRENCY_META: Record<string, { locale: string; minorUnits: number; symbol: string }> = {
  INR: { locale: 'en-IN', minorUnits: 2, symbol: 'Rs.' },
  USD: { locale: 'en-US', minorUnits: 2, symbol: '$' },
  GBP: { locale: 'en-GB', minorUnits: 2, symbol: '£' },
  AED: { locale: 'en-AE', minorUnits: 2, symbol: 'AED' },
  SGD: { locale: 'en-SG', minorUnits: 2, symbol: 'S$' },
};

/**
 * Format integer minor-unit money (paise/cents) without floating-point arithmetic.
 */
export function formatMinorCurrency(minorAmount: number, currencyCode: string = 'INR'): string {
  const meta = CURRENCY_META[currencyCode] ?? { locale: 'en-US', minorUnits: 2, symbol: currencyCode };
  const divisor = 10 ** meta.minorUnits;
  const isNegative = minorAmount < 0;
  const abs = Math.abs(Math.trunc(minorAmount));
  const whole = Math.floor(abs / divisor);
  const frac = abs % divisor;

  const wholeFormatted = new Intl.NumberFormat(meta.locale).format(whole);
  const fracFormatted = frac.toString().padStart(meta.minorUnits, '0');
  const sign = isNegative ? '-' : '';

  if (currencyCode === 'INR') {
    return `${sign}INR ${wholeFormatted}${frac > 0 ? `.${fracFormatted}` : ''}`;
  }

  return `${sign}${meta.symbol}${wholeFormatted}${frac > 0 ? `.${fracFormatted}` : ''}`;
}

/**
 * Format basis points (e.g., 1800 -> "18.00%")
 */
export function formatBps(rateBps: number): string {
  const whole = Math.floor(rateBps / 100);
  const frac = Math.abs(rateBps % 100);
  return `${whole}.${frac.toString().padStart(2, '0')}%`;
}

/**
 * Format large integer counts compactly or with locale separators.
 */
export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.trunc(value));
}
