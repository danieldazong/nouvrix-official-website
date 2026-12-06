/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { SERVICES, type PageRoute } from './data/nouvrixData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ServicesOverviewPage } from './pages/ServicesOverviewPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { StartProjectPage } from './pages/StartProjectPage';
import {
  CareersPage,
  ContactPage,
  InsightsPage,
  LegalPage,
  PartnershipsPage,
  WorkPage,
} from './pages/SecondaryPages';

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash) return 'home';
  if (hash.startsWith('service/')) {
    const slug = hash.slice('service/'.length);
    if (SERVICES.some((s) => s.slug === slug)) {
      return `service:${slug}`;
    }
  }
  const validRoutes: PageRoute[] = [
    'services',
    'home',
    'products',
    'pricing',
    'about',
    'start-project',
    'work',
    'partnerships',
    'careers',
    'insights',
    'contact',
    'privacy',
    'terms',
  ];
  return validRoutes.includes(hash as PageRoute) ? (hash as PageRoute) : 'home';
}

function getPageTitle(route: PageRoute): string {
  if (route.startsWith('service:')) {
    const slug = route.slice('service:'.length);
    const service = SERVICES.find((s) => s.slug === slug);
    return service ? `${service.title} | Nouvrix` : 'Services | Nouvrix';
  }
  switch (route) {
    case 'services':
      return 'Services | Nouvrix — Software Built Around Your Vision';
    case 'home':
      return 'Nouvrix — Software Product Studio';
    case 'products':
      return 'Our Products | Nouvrix';
    case 'pricing':
      return 'Pricing | Nouvrix';
    case 'about':
      return 'About | Nouvrix';
    case 'start-project':
      return 'Start a Project | Nouvrix';
    case 'work':
      return 'Our Work | Nouvrix';
    case 'partnerships':
      return 'Agency Partnerships | Nouvrix';
    case 'careers':
      return 'Careers & Partnerships | Nouvrix';
    case 'insights':
      return 'Insights | Nouvrix';
    case 'contact':
      return 'Contact | Nouvrix';
    case 'privacy':
      return 'Privacy Policy | Nouvrix';
    case 'terms':
      return 'Terms of Engagement | Nouvrix';
    default:
      return 'Nouvrix — Software Product Studio';
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [prefilledSummary, setPrefilledSummary] = useState<string | undefined>(undefined);
  const [prefilledBudget, setPrefilledBudget] = useState<string | undefined>(undefined);
  const [startProjectKey, setStartProjectKey] = useState<number>(0);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = getPageTitle(route);
  }, [route]);

  const handleNavigate = (
    nextRoute: PageRoute,
    preselectServiceSlug?: string,
    prefill?: { summary?: string; budget?: string }
  ) => {
    if (nextRoute === 'start-project') {
      setStartProjectKey((prev) => prev + 1);
      setPreselectedService(preselectServiceSlug);
      if (prefill) {
        setPrefilledSummary(prefill.summary);
        setPrefilledBudget(prefill.budget);
      } else {
        setPrefilledSummary(undefined);
        setPrefilledBudget(undefined);
      }
    } else if (preselectServiceSlug) {
      setPreselectedService(preselectServiceSlug);
    }
    const targetHash = nextRoute.startsWith('service:')
      ? `#/service/${nextRoute.slice('service:'.length)}`
      : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const renderMainContent = () => {
    if (route.startsWith('service:')) {
      const slug = route.slice('service:'.length);
      return <ServiceDetailPage slug={slug} onNavigate={handleNavigate} />;
    }

    switch (route) {
      case 'services':
        return <ServicesOverviewPage onNavigate={handleNavigate} />;
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'products':
        return <ProductsPage onNavigate={handleNavigate} />;
      case 'pricing':
        return <PricingPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'start-project':
        return (
          <StartProjectPage
            key={startProjectKey}
            initialServiceSlug={preselectedService}
            initialBudget={prefilledBudget}
            initialSummary={prefilledSummary}
            onNavigate={handleNavigate}
          />
        );
      case 'work':
        return <WorkPage onNavigate={handleNavigate} />;
      case 'partnerships':
        return <PartnershipsPage onNavigate={handleNavigate} />;
      case 'careers':
        return <CareersPage onNavigate={handleNavigate} />;
      case 'insights':
        return <InsightsPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <LegalPage mode="privacy" onNavigate={handleNavigate} />;
      case 'terms':
        return <LegalPage mode="terms" onNavigate={handleNavigate} />;
      default:
        return <ServicesOverviewPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased">
      <Navbar currentRoute={route} onNavigate={handleNavigate} />
      <main className="flex-1">{renderMainContent()}</main>
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
