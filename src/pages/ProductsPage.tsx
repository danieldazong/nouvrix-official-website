import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { PRODUCTS, type PageRoute, type ProductItem } from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { BottomCta } from '../components/BottomCta';
import { RouteLink } from '../components/RouteLink';

interface ProductsPageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

const CATEGORIES = ['All Products', 'Consumer Mobile', 'SaaS Platforms', 'AI Systems'] as const;

export function ProductsPage({ onNavigate }: ProductsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All Products');
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(null);

  const filteredProducts =
    selectedCategory === 'All Products'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === selectedCategory);

  return (
    <div>
      {/* Hero */}
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Our Products
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[72px] leading-[1.06] tracking-[-1.7px] font-bold text-on-surface text-balance">
            Independent products built &amp; operated by <span className="text-success">Nouvrix.</span>
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            Because we build, launch, and support our own consumer apps and SaaS platforms, our client engineering draws directly from real production lessons.
          </p>

          {/* Interactive Category Filter */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-surface-container-low border border-outline mt-3">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full font-label text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* New release with its own product page */}
      {(selectedCategory === 'All Products' || selectedCategory === 'Consumer Mobile') && (
        <section aria-labelledby="us-in-words-title" className="bg-surface pt-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="rounded-3xl border border-outline p-7 sm:p-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-8">
              <img
                src="/images/products/us-in-words/icon.png"
                alt=""
                width={96}
                height={96}
                className="w-20 h-20 md:w-24 md:h-24 rounded-[22%] shrink-0"
              />
              <div className="flex-1 flex flex-col gap-2">
                <h2 id="us-in-words-title" className="font-headline text-[26px] md:text-[30px] font-bold tracking-[-0.6px]">
                  Us in Words
                </h2>
                <p className="font-body text-[16px] md:text-[17px] leading-[1.6] text-on-surface-variant max-w-2xl">
                  A conversation and action card game for couples, from the talking stage to married life. Coming soon to
                  the App Store.
                </p>
              </div>
              <RouteLink
                route="us-in-words"
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1.5 w-fit px-7 py-3 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Discover Us in Words</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </RouteLink>
            </div>
          </div>
        </section>
      )}

      {/* Product Showcase List */}
      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-12">
          {filteredProducts.map((product, index) => {
            const isDark = index % 2 === 1;
            const imageLeft = index % 2 === 1;

            return (
              <article
                key={product.id}
                className={`rounded-3xl p-7 sm:p-10 lg:p-12 border grid grid-cols-1 lg:grid-cols-12 gap-10 items-center ${
                  isDark
                    ? 'bg-dark-section text-on-dark-section border-dark-border'
                    : 'bg-surface-container-low text-on-surface border-outline'
                }`}
              >
                <div className={`lg:col-span-6 flex flex-col gap-5 ${imageLeft ? 'lg:order-2' : ''}`}>
                  <div
                    className={`flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] ${
                      isDark ? 'text-accent' : 'text-on-surface-variant'
                    }`}
                  >
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.statusLabel}</span>
                  </div>
                  <h2 className="font-headline text-[30px] md:text-[38px] font-bold tracking-[-0.8px]">
                    {product.name}
                  </h2>
                  <p
                    className={`font-body text-[16px] md:text-[17px] leading-[1.6] ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {product.summary}
                  </p>

                  <ul
                    className={`flex flex-col gap-2 font-body text-[15px] ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {product.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 mt-1 shrink-0 ${
                            isDark ? 'text-accent' : 'text-success'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <button
                      type="button"
                      onClick={() => setInspectedProduct(product)}
                      className={`px-7 py-3 rounded-full font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDark
                          ? 'bg-accent text-on-accent hover:bg-accent-container'
                          : 'bg-primary text-on-primary hover:bg-dark-section'
                      }`}
                    >
                      Inspect Architecture
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('start-project')}
                      className={`inline-flex items-center gap-1.5 font-label text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDark ? 'text-on-dark-section hover:text-accent' : 'text-on-surface hover:underline'
                      }`}
                    >
                      <span>Build Something Similar</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${imageLeft ? 'lg:order-1' : ''}`}>
                  <div
                    className={`rounded-2xl overflow-hidden border ${
                      isDark ? 'border-dark-border bg-near-black' : 'border-outline bg-surface'
                    }`}
                  >
                    <ResilientImage
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      dark={isDark}
                      label={product.name}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Architecture Modal */}
      {inspectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 bg-near-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedProduct(null)}
        >
          <div
            className="bg-surface border border-outline rounded-3xl max-w-xl w-full p-7 md:p-9 flex flex-col gap-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] text-success uppercase tracking-[0.12em]">
                  {inspectedProduct.category} · {inspectedProduct.statusLabel}
                </span>
                <h3 id="product-modal-title" className="font-headline text-[26px] font-bold text-on-surface mt-1">
                  {inspectedProduct.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close architecture details"
                onClick={() => setInspectedProduct(null)}
                className="w-9 h-9 rounded-full border border-outline inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
              {inspectedProduct.tagline}
            </p>

            <div className="p-5 rounded-2xl bg-surface-container-low border border-outline">
              <span className="block font-label text-[13px] font-semibold text-on-surface mb-1.5">
                Technical Architecture
              </span>
              <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">
                {inspectedProduct.architectureNotes}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInspectedProduct(null)}
                className="px-6 py-2.5 rounded-full border border-outline font-label text-[14px] font-medium text-on-surface hover:border-primary cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setInspectedProduct(null);
                  onNavigate('start-project');
                }}
                className="px-7 py-2.5 rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold hover:bg-dark-section cursor-pointer"
              >
                Start a Similar Build →
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomCta
        title="Want a product built with this same discipline?"
        subtitle="We apply the same UX polish, reliability engineering, and launch pragmatism to every client partnership."
        onNavigate={onNavigate}
      />
    </div>
  );
}
