import './LandingRoutes.scss';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './styles/landing.scss';
import { Loader } from './components/ui/Loader';
import { HomePage } from './pages/HomePage';
import { FeaturesPage } from './pages/FeaturesPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { PricingPage } from './pages/PricingPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';

const routeTitles: Record<string, string> = {
  '/': 'PeakyBiller | Fast Bills, Every Time â€” GST Billing & POS for Indian Counters',
  '/features': 'Features | PeakyBiller â€” Billing, Inventory, GST & UPI POS',
  '/solutions': 'Solutions | PeakyBiller â€” Built for Kirana, Pharmacy, Cafe & Retail',
  '/pricing': 'Pricing | PeakyBiller â€” Simple Plans Per Counter',
  '/contact': 'Contact Us & Book a Demo | PeakyBiller',
  '/login': 'Login to Your Counter | PeakyBiller',
};

export const LandingRoutes: React.FC = () => {
  const { pathname, hash } = useLocation();
  const prevPathRef = useRef(pathname);
  const [loader, setLoader] = useState<{ key: number; mode: 'initial' | 'transition'; active: boolean }>({
    key: 0,
    mode: 'initial',
    active: true,
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('peaky-theme');
      document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';
    } catch {
      document.documentElement.dataset.theme = 'light';
    }
  }, []);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    if (prev !== pathname && (prev === '/login' || pathname === '/login')) {
      setLoader((s) => ({ key: s.key + 1, mode: 'transition', active: true }));
    }
  }, [pathname]);

  useEffect(() => {
    document.title = routeTitles[pathname] ?? routeTitles['/'];
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  const handleLoaderDone = useCallback(() => {
    setLoader((prev) => ({ ...prev, active: false }));
  }, []);

  return (
    <div className="pb-landing-scope min-h-screen">
      {loader.active ? (
        <Loader key={loader.key} mode={loader.mode} onDone={handleLoaderDone} />
      ) : null}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};
