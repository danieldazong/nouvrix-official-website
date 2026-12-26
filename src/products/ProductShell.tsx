import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import type { PageRoute } from '../data/nouvrixData';
import { routeToPath } from '../routes';

/**
 * Everything that makes one product look like itself. The shared product components only read
 * these values (as CSS variables), so another product can reuse them with its own palette.
 */
export interface ProductTheme {
  background: string;
  surface: string;
  soft: string;
  line: string;
  /** Main brand colour: headings, dark sections, buttons. */
  brand: string;
  onBrand: string;
  onBrandMuted: string;
  /** Decorative accent. May be too light for small text. */
  accent: string;
  /** Darker accent that is readable as small text on `background`. */
  accentText: string;
  text: string;
  muted: string;
  headingFont: string;
}

export interface ProductBrand {
  name: string;
  iconUrl: string;
  tagline: string;
  theme: ProductTheme;
  routes: { home: PageRoute; privacy: PageRoute; support: PageRoute };
  /** Short legal line for the footer, for example trademark credits. */
  legalNote?: string;
}

function themeVars(theme: ProductTheme): CSSProperties {
  return {
    '--p-bg': theme.background,
    '--p-surface': theme.surface,
    '--p-soft': theme.soft,
    '--p-line': theme.line,
    '--p-brand': theme.brand,
    '--p-on-brand': theme.onBrand,
    '--p-on-brand-muted': theme.onBrandMuted,
    '--p-accent': theme.accent,
    '--p-accent-text': theme.accentText,
    '--p-text': theme.text,
    '--p-muted': theme.muted,
    '--p-heading': theme.headingFont,
  } as CSSProperties;
}

export function ProductLink({
  route,
  className,
  children,
  current,
}: {
  route: PageRoute;
  className?: string;
  children: ReactNode;
  current?: boolean;
}) {
  return (
    <Link to={routeToPath(route)} className={className} aria-current={current ? 'page' : undefined}>
      {children}
    </Link>
  );
}

/** Page frame for a product: its own header and footer, in place of the Nouvrix site chrome. */
export function ProductShell({
  brand,
  currentRoute,
  children,
}: {
  brand: ProductBrand;
  currentRoute: PageRoute;
  children: ReactNode;
}) {
  const { home, privacy, support } = brand.routes;
  const headerLink =
    'inline-flex items-center min-h-11 px-3 rounded-full text-[15px] font-medium hover:bg-(--p-soft) aria-[current=page]:underline underline-offset-8 decoration-2 decoration-(--p-accent)';
  const footerLink = 'inline-flex items-center min-h-11 text-[15px] text-(--p-on-brand) underline-offset-4 hover:underline';

  return (
    <div
      style={themeVars(brand.theme)}
      className="product-shell min-h-screen flex flex-col bg-(--p-bg) text-(--p-text) font-body antialiased"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-3 focus:left-3 focus:px-5 focus:py-3 focus:rounded-full focus:bg-(--p-brand) focus:text-(--p-on-brand)"
      >
        Skip to content
      </a>

      <header className="text-(--p-brand)">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-4 flex items-center justify-between gap-3">
          <ProductLink route={home} className="inline-flex items-center gap-3 min-h-11 rounded-xl">
            <img src={brand.iconUrl} alt="" width={40} height={40} className="w-10 h-10 rounded-[10px]" />
            <span className="product-heading text-[19px] sm:text-[21px] whitespace-nowrap">{brand.name}</span>
          </ProductLink>
          <nav aria-label={brand.name} className="flex items-center -mr-3">
            <ProductLink route={privacy} current={currentRoute === privacy} className={headerLink}>
              Privacy
            </ProductLink>
            <ProductLink route={support} current={currentRoute === support} className={headerLink}>
              Support
            </ProductLink>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <footer className="bg-(--p-brand) text-(--p-on-brand)">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src={brand.iconUrl}
                alt=""
                width={44}
                height={44}
                className="w-11 h-11 rounded-[11px] ring-1 ring-(--p-on-brand-muted)/40"
              />
              <div>
                <p className="product-heading text-[22px] leading-[1.3]">{brand.name}</p>
                <p className="text-[15px] text-(--p-on-brand-muted)">{brand.tagline}</p>
              </div>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-1">
              <ProductLink route={privacy} className={footerLink}>
                Privacy Policy
              </ProductLink>
              <ProductLink route={support} className={footerLink}>
                Support
              </ProductLink>
              <ProductLink route="home" className={footerLink}>
                Return to Nouvrix website
              </ProductLink>
            </nav>
          </div>
          <div className="pt-6 border-t border-(--p-on-brand-muted)/30 text-[14px] leading-[1.6] text-(--p-on-brand-muted) flex flex-col gap-1">
            <p>© 2026 Nouvrix LLC. {brand.name} is developed and operated by Nouvrix LLC.</p>
            {brand.legalNote ? <p>{brand.legalNote}</p> : null}
          </div>
        </div>
      </footer>
    </div>
  );
}
