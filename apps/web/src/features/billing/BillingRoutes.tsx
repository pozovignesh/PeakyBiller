import './BillingRoutes.scss';
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/features/billing/layouts/AppLayout';
import { CustomersPage } from '@/features/billing/pages/CustomersPage';
import { DashboardPage } from '@/features/billing/pages/DashboardPage';
import { InventoryPage } from '@/features/billing/pages/InventoryPage';
import { InvoicesPage } from '@/features/billing/pages/InvoicesPage';
import { PosPage } from '@/features/billing/pages/PosPage';
import { ReportsPage } from '@/features/billing/pages/ReportsPage';
import { SettingsPage } from '@/features/billing/pages/SettingsPage';
import { BillingStoreProvider } from '@/features/billing/services/billingStore';
import '@/features/billing/styles/billing.scss';

export const BillingRoutes: React.FC = () => {
  return (
    <BillingStoreProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
      </Routes>
    </BillingStoreProvider>
  );
};
