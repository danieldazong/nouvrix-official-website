import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../data/nouvrixData';
import { RouteLink } from './RouteLink';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Services', route: 'services' },
  { label: 'Our Products', route: 'products' },
  { label: 'Pricing', route: 'pricing' },
  { label: 'About', route: 'about' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isRouteActive = (itemRoute: PageRoute) => {
    if (itemRoute === 'services' && currentRoute.startsWith('service:')) {
      return true;
    }
    return currentRoute === itemRoute;
  };

  return (
    <header className="sticky top-0 z-40 px-3 min-[360px]:px-4 lg:px-8 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto max-w-7xl mx-auto px-3 min-[360px]:px-4 min-[400px]:px-5 min-[820px]:px-7 h-16 md:h-[68px] rounded-full bg-surface/95 backdrop-blur-sm border border-outline shadow-sm flex items-center justify-between gap-2 min-[360px]:gap-3 min-[400px]:gap-4 md:gap-3 lg:gap-8">
        <RouteLink
          route="home"
          onNavigate={onNavigate}
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex items-center gap-2 min-[360px]:gap-2.5 min-[400px]:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="https://tki5i6kepovjdtqi.public.blob.vercel-storage.com/nouvrix-circular-logo.png"
            alt="Nouvrix logo"
            className="w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 rounded-full object-cover shrink-0"
          />
          <span className="font-headline text-[16px] min-[360px]:text-[17px] min-[400px]:text-[18px] font-bold text-on-surface tracking-tight">
            Nouvrix
          </span>
        </RouteLink>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-4 min-[820px]:gap-5 lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.route);
            return (
              <RouteLink
                key={item.route}
                route={item.route}
                onNavigate={onNavigate}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`font-label text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? 'px-4.5 py-1.5 rounded-full bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface py-1.5'
                }`}
              >
                {item.label}
              </RouteLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 min-[360px]:gap-2 shrink-0">
          <RouteLink
            route="start-project"
            onNavigate={onNavigate}
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex items-center justify-center px-3 min-[360px]:px-3.5 min-[400px]:px-5 min-[820px]:px-6 py-3 md:py-2.5 rounded-full bg-accent text-on-accent hover:bg-primary hover:text-on-primary font-label text-[13px] min-[400px]:text-[14px] md:text-[15px] font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Start a Project
          </RouteLink>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-full border border-outline inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="pointer-events-auto md:hidden max-w-6xl mx-auto mt-2 p-3 rounded-2xl bg-surface border border-outline shadow-md flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.route);
            return (
              <RouteLink
                key={item.route}
                route={item.route}
                onNavigate={onNavigate}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`w-full text-left px-4 py-2.5 rounded-xl font-label text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {item.label}
              </RouteLink>
            );
          })}
        </div>
      )}
    </header>
  );
}
