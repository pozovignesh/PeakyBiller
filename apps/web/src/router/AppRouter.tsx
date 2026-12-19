import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminRoutes } from '@/features/admin/AdminRoutes';
import { BillingRoutes } from '@/features/billing/BillingRoutes';
import { LandingRoutes } from '@/features/landing/LandingRoutes';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/app/*" element={<BillingRoutes />} />
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/*" element={<LandingRoutes />} />
      </Routes>
    </BrowserRouter>
  );
};
