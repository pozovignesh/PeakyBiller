import type { CurrencyCode, CurrencyMetadata } from './types';

export const CURRENCY_META: Record<CurrencyCode, CurrencyMetadata> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    minorUnitDigits: 2,
    defaultLocale: 'en-IN',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    minorUnitDigits: 2,
    defaultLocale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    minorUnitDigits: 2,
    defaultLocale: 'en-IE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    minorUnitDigits: 2,
    defaultLocale: 'en-GB',
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    name: 'UAE Dirham',
    minorUnitDigits: 2,
    defaultLocale: 'en-AE',
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    minorUnitDigits: 2,
    defaultLocale: 'en-SG',
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    minorUnitDigits: 0,
    defaultLocale: 'ja-JP',
  },
};

export function assertSafeMinorUnit(value: number, label = 'amount'): number {
  if (!Number.isInteger(value) || !Number.isSafeInteger(value)) {
    throw new Error(`Invalid minor-unit integer for ${label}: ${value}`);
  }
  return value;
}

export function getMinorFactor(currency: CurrencyCode): bigint {
  const digits = CURRENCY_META[currency].minorUnitDigits;
  return 10n ** BigInt(digits);
}

/**
 * Parses a decimal string (e.g. "199.50") into integer minor units using string
 * arithmetic only (no floating-point conversion).
 */
export function parseToMinorUnits(input: string | number, currency: CurrencyCode): number {
  const raw = typeof input === 'number' ? input.toFixed(CURRENCY_META[currency].minorUnitDigits) : input.trim();
  if (!raw) return 0;

  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const cleaned = unsigned.replace(/,/g, '');

  if (!/^\d*(\.\d*)?$/.test(cleaned) || cleaned === '' || cleaned === '.') {
    throw new Error(`Invalid currency string: "${input}"`);
  }

  const digits = CURRENCY_META[currency].minorUnitDigits;
  const [wholePart = '0', fracPart = ''] = cleaned.split('.');
  const paddedFrac = (fracPart + '0'.repeat(digits)).slice(0, digits);
  const combined = BigInt((wholePart || '0') + paddedFrac);
  const signed = negative ? -combined : combined;

  return Number(signed);
}

export function addMinor(a: number, b: number): number {
  return Number(BigInt(assertSafeMinorUnit(a, 'a')) + BigInt(assertSafeMinorUnit(b, 'b')));
}

export function subMinor(a: number, b: number): number {
  return Number(BigInt(assertSafeMinorUnit(a, 'a')) - BigInt(assertSafeMinorUnit(b, 'b')));
}

export function sumMinor(values: readonly number[]): number {
  let acc = 0n;
  for (const val of values) {
    acc += BigInt(assertSafeMinorUnit(val, 'sumItem'));
  }
  return Number(acc);
}

/**
 * Multiplies an integer minor-unit price by an integer quantity.
 * Supports fractional quantities up to 3 decimal places (e.g. 1.500 kg) via
 * scaled integer arithmetic (thousandths) without float rounding drift.
 */
export function multiplyQuantityMinor(unitPriceMinor: number, quantity: number): number {
  const priceBig = BigInt(assertSafeMinorUnit(unitPriceMinor, 'unitPriceMinor'));
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error(`Invalid quantity: ${quantity}`);
  }
  if (Number.isInteger(quantity)) {
    return Number(priceBig * BigInt(quantity));
  }
  const scaledQty = BigInt(Math.round(quantity * 1000));
  return Number(divideRoundHalfUp(priceBig * scaledQty, 1000n));
}

/**
 * Exact bigint half-up division: round(numerator / denominator).
 */
export function divideRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) {
    throw new Error('Division by zero in minor-unit math');
  }
  const neg = (numerator < 0n) !== (denominator < 0n);
  const absNum = numerator < 0n ? -numerator : numerator;
  const absDen = denominator < 0n ? -denominator : denominator;
  const quotient = absNum / absDen;
  const remainder = absNum % absDen;
  const rounded = remainder * 2n >= absDen ? quotient + 1n : quotient;
  return neg ? -rounded : rounded;
}

/**
 * Applies a basis-point rate (e.g. 1800 = 18.00%) to an integer minor-unit amount.
 */
export function applyBasisPointsMinor(amountMinor: number, bps: number): number {
  const amt = BigInt(assertSafeMinorUnit(amountMinor, 'amountMinor'));
  const rate = BigInt(assertSafeMinorUnit(bps, 'bps'));
  return Number(divideRoundHalfUp(amt * rate, 10000n));
}

/**
 * Formats integer minor units into a human-readable currency string using
 * string/bigint splitting for exactness.
 */
export function formatMinorUnits(
  amountMinor: number,
  currency: CurrencyCode,
  locale?: string
): string {
  const meta = CURRENCY_META[currency];
  const safe = assertSafeMinorUnit(amountMinor, 'formatMinorUnits');
  const negative = safe < 0;
  const absBig = BigInt(negative ? -safe : safe);
  const factor = getMinorFactor(currency);

  const whole = absBig / factor;
  const frac = absBig % factor;

  const targetLocale = locale ?? meta.defaultLocale;
  const wholeFormatted = new Intl.NumberFormat(targetLocale, {
    maximumFractionDigits: 0,
  }).format(Number(whole));

  const sign = negative ? '-' : '';
  if (meta.minorUnitDigits === 0) {
    return `${sign}${meta.symbol}${wholeFormatted}`;
  }

  const fracPadded = frac.toString().padStart(meta.minorUnitDigits, '0');
  return `${sign}${meta.symbol}${wholeFormatted}.${fracPadded}`;
}

/**
 * Converts integer minor units to a plain decimal string (e.g. "1250.50") for inputs/CSVs.
 */
export function minorUnitsToDecimalString(amountMinor: number, currency: CurrencyCode): string {
  const meta = CURRENCY_META[currency];
  const safe = assertSafeMinorUnit(amountMinor, 'minorUnitsToDecimalString');
  const negative = safe < 0;
  const absBig = BigInt(negative ? -safe : safe);
  const factor = getMinorFactor(currency);
  const whole = absBig / factor;
  const frac = absBig % factor;
  const sign = negative ? '-' : '';

  if (meta.minorUnitDigits === 0) {
    return `${sign}${whole.toString()}`;
  }
  return `${sign}${whole.toString()}.${frac.toString().padStart(meta.minorUnitDigits, '0')}`;
}
