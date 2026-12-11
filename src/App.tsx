/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useNavigationType } from 'react-router';
import type { PageRoute } from './data/nouvrixData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ServicesOverviewPage } from './pages/ServicesOverviewPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { StartProjectPage } from './pages/StartProjectPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { InsightsListingPage } from './pages/InsightsListingPage';
import { InsightArticlePage } from './pages/InsightArticlePage';
import { INSIGHTS_PLATFORM_ENABLED, getArticle } from './content/insights/catalog';
import {
  CareersPage,
  ContactPage,
  InsightsPage,
  LegalPage,
  PartnershipsPage,
  WorkPage,
} from './pages/SecondaryPages';
import { isServiceSlug, legacyHashToPath, pathToRoute, routeToPath } from './routes';
import { applyRouteHead } from './seo';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [prefilledSummary, setPrefilledSummary] = useState<string | undefined>(undefined);
  const [prefilledBudget, setPrefilledBudget] = useState<string | undefined>(undefined);
  const [startProjectKey, setStartProjectKey] = useState<number>(0);

  // Bookmarks from the old hash router (`/#/services`) and the old `/home` path
  // are redirected to their clean URL, keeping any query parameters.
  const legacyTarget =
    legacyHashToPath(location.hash, location.search) ??
    (location.pathname.replace(/\/+$/, '') === '/home' ? `/${location.search}` : null);

  const route = pathToRoute(location.pathname);

  useEffect(() => {
    if (legacyTarget) return;
    applyRouteHead(route);
  }, [route, legacyTarget]);

  // Scroll to the top on forward navigation. Back/forward keep the browser's own behaviour.
  useEffect(() => {
    if (legacyTarget || navigationType === 'POP') return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.key, legacyTarget, navigationType]);

  if (legacyTarget) {
    return <Navigate to={legacyTarget} replace />;
  }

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
    navigate(routeToPath(nextRoute, preselectServiceSlug));
  };

  const renderMainContent = () => {
    if (route.startsWith('service:')) {
      const slug = route.slice('service:'.length);
      return <ServiceDetailPage slug={slug} onNavigate={handleNavigate} />;
    }

    if (route.startsWith('insight:')) {
      const article = getArticle(route.slice('insight:'.length));
      return article ? <InsightArticlePage article={article} onNavigate={handleNavigate} /> : <NotFoundPage />;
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
      case 'start-project': {
        const queryService = new URLSearchParams(location.search).get('service');
        return (
          <StartProjectPage
            key={startProjectKey}
            initialServiceSlug={isServiceSlug(queryService) ? queryService : preselectedService}
            initialBudget={prefilledBudget}
            initialSummary={prefilledSummary}
            onNavigate={handleNavigate}
          />
        );
      }
      case 'work':
        return <WorkPage onNavigate={handleNavigate} />;
      case 'partnerships':
        return <PartnershipsPage onNavigate={handleNavigate} />;
      case 'careers':
        return <CareersPage onNavigate={handleNavigate} />;
      case 'insights':
        // The article-based experience replaces the legacy notes page only once there is content to show
        // (any article in this build). Until then the existing page is served unchanged.
        return INSIGHTS_PLATFORM_ENABLED ? (
          <InsightsListingPage onNavigate={handleNavigate} />
        ) : (
          <InsightsPage onNavigate={handleNavigate} />
        );
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <LegalPage mode="privacy" onNavigate={handleNavigate} />;
      case 'terms':
        return <LegalPage mode="terms" onNavigate={handleNavigate} />;
      default:
        return <NotFoundPage />;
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
