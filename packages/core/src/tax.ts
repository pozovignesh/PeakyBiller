import {
  addMinor,
  applyBasisPointsMinor,
  divideRoundHalfUp,
  multiplyQuantityMinor,
  subMinor,
  sumMinor,
} from './currency';
import type {
  GstSupplyType,
  InvoiceItem,
  LineTaxBreakdown,
  TaxRegime,
} from './types';

export interface CalculateLineTaxParams {
  unitPriceMinor: number;
  quantity: number;
  discountMinor?: number;
  taxRateBps: number;
  taxInclusive: boolean;
  taxRegime: TaxRegime;
  supplyType: GstSupplyType;
}

export function calculateLineTax(params: CalculateLineTaxParams): LineTaxBreakdown {
  const {
    unitPriceMinor,
    quantity,
    discountMinor = 0,
    taxRateBps,
    taxInclusive,
    taxRegime,
    supplyType,
  } = params;

  const grossMinor = multiplyQuantityMinor(unitPriceMinor, quantity);
  const netAfterDiscount = Math.max(0, subMinor(grossMinor, discountMinor));

  if (taxRegime === 'NONE' || taxRateBps <= 0 || netAfterDiscount === 0) {
    return {
      taxableAmountMinor: netAfterDiscount,
      cgstMinor: 0,
      sgstMinor: 0,
      igstMinor: 0,
      vatMinor: 0,
      totalTaxMinor: 0,
      lineTotalMinor: netAfterDiscount,
    };
  }

  let taxableAmountMinor: number;
  let totalTaxMinor: number;
  let lineTotalMinor: number;

  if (taxInclusive) {
    // taxable = net * 10000 / (10000 + taxRateBps)
    const netBig = BigInt(netAfterDiscount);
    const rateBig = BigInt(taxRateBps);
    const taxableBig = divideRoundHalfUp(netBig * 10000n, 10000n + rateBig);
    taxableAmountMinor = Number(taxableBig);
    totalTaxMinor = subMinor(netAfterDiscount, taxableAmountMinor);
    lineTotalMinor = netAfterDiscount;
  } else {
    taxableAmountMinor = netAfterDiscount;
    totalTaxMinor = applyBasisPointsMinor(taxableAmountMinor, taxRateBps);
    lineTotalMinor = addMinor(taxableAmountMinor, totalTaxMinor);
  }

  if (taxRegime === 'VAT') {
    return {
      taxableAmountMinor,
      cgstMinor: 0,
      sgstMinor: 0,
      igstMinor: 0,
      vatMinor: totalTaxMinor,
      totalTaxMinor,
      lineTotalMinor,
    };
  }

  // GST_INDIA
  if (supplyType === 'INTER_STATE') {
    return {
      taxableAmountMinor,
      cgstMinor: 0,
      sgstMinor: 0,
      igstMinor: totalTaxMinor,
      vatMinor: 0,
      totalTaxMinor,
      lineTotalMinor,
    };
  }

  // INTRA_STATE: split 50/50 between CGST and SGST, ensuring cgst + sgst === totalTaxMinor
  const cgstMinor = Number(BigInt(totalTaxMinor) / 2n);
  const sgstMinor = subMinor(totalTaxMinor, cgstMinor);

  return {
    taxableAmountMinor,
    cgstMinor,
    sgstMinor,
    igstMinor: 0,
    vatMinor: 0,
    totalTaxMinor,
    lineTotalMinor,
  };
}

export interface InvoiceTotals {
  subtotalMinor: number;
  discountMinor: number;
  taxableTotalMinor: number;
  cgstTotalMinor: number;
  sgstTotalMinor: number;
  igstTotalMinor: number;
  vatTotalMinor: number;
  taxTotalMinor: number;
  grandTotalMinor: number;
}

export function calculateInvoiceTotals(
  items: readonly InvoiceItem[],
  invoiceDiscountMinor = 0
): InvoiceTotals {
  const subtotalMinor = sumMinor(
    items.map((item) => multiplyQuantityMinor(item.unitPriceMinor, item.quantity))
  );
  const lineDiscountsMinor = sumMinor(items.map((item) => item.discountMinor));
  const discountMinor = addMinor(lineDiscountsMinor, invoiceDiscountMinor);

  const taxableTotalMinor = sumMinor(items.map((item) => item.taxableAmountMinor));
  const cgstTotalMinor = sumMinor(items.map((item) => item.cgstMinor));
  const sgstTotalMinor = sumMinor(items.map((item) => item.sgstMinor));
  const igstTotalMinor = sumMinor(items.map((item) => item.igstMinor));
  const vatTotalMinor = sumMinor(items.map((item) => item.vatMinor));
  const taxTotalMinor = sumMinor(items.map((item) => item.totalTaxMinor));
  const rawGrandTotal = sumMinor(items.map((item) => item.lineTotalMinor));
  const grandTotalMinor = Math.max(0, subMinor(rawGrandTotal, invoiceDiscountMinor));

  return {
    subtotalMinor,
    discountMinor,
    taxableTotalMinor,
    cgstTotalMinor,
    sgstTotalMinor,
    igstTotalMinor,
    vatTotalMinor,
    taxTotalMinor,
    grandTotalMinor,
  };
}

export function formatTaxRateBps(taxRateBps: number): string {
  const pct = taxRateBps / 100;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(2)}%`;
}
