import './AppLayout.scss';
import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { OfflineIndicator } from '@/features/billing/components/OfflineIndicator';
import { useBillingStore } from '@/features/billing/services/billingStore';

const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/pos', label: 'Fast POS', icon: ShoppingCart },
  { to: '/app/invoices', label: 'Invoices', icon: FileText },
  { to: '/app/inventory', label: 'Inventory', icon: Package },
  { to: '/app/customers', label: 'Customers', icon: Users },
  { to: '/app/reports', label: 'GST Reports', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<string, string> = {
  '/app': 'Counter Overview',
  '/app/pos': '3-Second Fast POS',
  '/app/invoices': 'Tax Invoices',
  '/app/inventory': 'Inventory & Stock',
  '/app/customers': 'Customers & Credit',
  '/app/reports': 'GST & Revenue Reports',
  '/app/settings': 'Store & Offline Settings',
};

export const AppLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useBillingStore();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'PeakyBiller';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0A0F0D] text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00A859] text-white">
            <Receipt className="h-4 w-4" />
          </div>
          <div className="pb-brand-text">
            <span className="text-base font-bold tracking-tight text-white">PeakyBiller</span>
            <p className="text-[10px] font-medium uppercase tracking-widest text-emerald-400">
              Billing POS
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#00A859] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-white/5 p-3">
          <p className="truncate text-xs font-semibold text-white">{settings.storeName}</p>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">
            GSTIN: {settings.gstin}
          </p>
          <p className="mt-1 text-[11px] text-emerald-400">
            Currency: {settings.currency} | {settings.stateName}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 shrink-0">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="no-print flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold text-[#0F172A] sm:text-lg">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <OfflineIndicator compact />
            {location.pathname !== '/app/pos' && (
              <button
                type="button"
                onClick={() => navigate('/app/pos')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A859] px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#059669]"
              >
                <Zap className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Launch POS</span>
                <span className="sm:hidden">POS</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
