import './HomePage.scss';
import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { TrustBar } from '../components/TrustBar';
import { ScaleStats } from '../components/ScaleStats';
import { ProductShowcase } from '../components/ProductShowcase';
import { BillingVideo } from '../components/BillingVideo';
import { Outcomes } from '../components/Outcomes';
import { UseCases } from '../components/UseCases';
import { Results } from '../components/Results';
import { Blog } from '../components/Blog';
import { CtaBanner } from '../components/CtaBanner';

export const HomePage: React.FC = () => {
  return (
    <div className="pb-landing-page min-h-screen bg-paper text-ink">
      <Navbar />
      <main id="main" className="main-content">
        <HeroSection />
        <TrustBar />
        <ScaleStats />
        <ProductShowcase />
        <BillingVideo />
        <Outcomes />
        <UseCases />
        <Results />
        <Blog />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
};
