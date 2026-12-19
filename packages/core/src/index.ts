export * from './types';
export * from './currency';
export * from './tax';

import productsJson from './data/products.json';
import customersJson from './data/customers.json';
import invoicesJson from './data/invoices.json';
import stockMovementsJson from './data/stockMovements.json';
import type {
  Customer,
  Invoice,
  Product,
  StockMovement,
  StoreSettings,
} from './types';

export const MOCK_PRODUCTS: Product[] = productsJson as Product[];
export const MOCK_CUSTOMERS: Customer[] = customersJson as Customer[];
export const MOCK_INVOICES: Invoice[] = invoicesJson as Invoice[];
export const MOCK_STOCK_MOVEMENTS: StockMovement[] = stockMovementsJson as StockMovement[];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  tenantId: 'tenant-blr-01',
  storeName: 'PeakyBiller Flagship Counter',
  legalName: 'PeakyBiller Retail Technologies Pvt Ltd',
  gstin: '29AABCP9981K1Z8',
  stateCode: '29',
  stateName: 'Karnataka',
  address: '100 Feet Road, Indiranagar, Bengaluru 560038',
  phone: '+91 80 4123 9000',
  email: 'counter01@peakybiller.in',
  currency: 'INR',
  taxRegime: 'GST_INDIA',
  defaultSupplyType: 'INTRA_STATE',
  invoicePrefix: 'PB-2026-',
  receiptFooter: 'Thank you for shopping with PeakyBiller. Goods once sold can be exchanged within 7 days with original bill.',
};
