export * from '@peakybiller/core';

import type { Product } from '@peakybiller/core';

export interface CartLine {
  product: Product;
  quantity: number;
  discountMinor: number;
}

export interface StorageHealth {
  engine: 'IndexedDB + localStorage' | 'localStorage';
  lastSyncedAt: string | null;
  pendingSyncCount: number;
}
