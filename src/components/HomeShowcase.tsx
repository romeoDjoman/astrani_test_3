import { useMemo, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { CategoryConfig, Currency, GenderFilter, HomeShowcaseConfig, Locale, Product } from '../types/astrani';
import { DEFAULT_SITE_SETTINGS } from '../data/defaults';
import { formatPrice, getCategoryLabel, getEffectivePriceEur, sanitizeUrl } from '../utils/format';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

interface HomeShowcaseProps {
  products: Product[];
  locale: Locale;
  currency: Currency;
  fxRates: Record<Currency, number>;
  favorites: string[];
  config?: HomeShowcaseConfig;
  categories?: CategoryConfig[];
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onExploreCollection: (gender: GenderFilter) => void;
}

type IconicTab = 'all' | 'homme' | 'femme';

function bySkuOrFallback(products: Product[], preferredSkus: string[], fallbackCount: number): Product[] {
  const picked: Product[] = [];
  const used = new Set<string>();
  for (const sku of preferredSkus) {
    const found = products.find((p) => p.sku === sku);
    if (found && !used.has(found.id)) {
      picked.push(found);
      used.add(found.id);
    }
  }
  for (const p of products) {
    if (picked.length >= fallbackCount) break;
    if (!used.has(p.id) && p.image) {
      picked.push(p);
      used.add(p.id);
    }
  }
  return picked;
}

export function HomeShowcase({
  products,
  locale,
  currency,
  fxRates,
  favorites,
  config,
  categories,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
  onExploreCollection,
}: HomeShowcaseProps) {
  const cfg = config || DEFAULT_SITE_SETTINGS.homeShowcase!;
  const [iconicTab, setIconicTab] = useState<IconicTab>('all');

  const menProducts = useMemo(
    () => products.filter((p) => p.gender === 'homme'),
    [products]
  );
  const womenProducts = useMemo(
    () => products.filter((p) => p.gender === 'femme'),
    [products]
  );
  const unisexProducts = useMemo(
    () => products.filter((p) => p.gender === 'unisex'),
    [products]
  );

  const minPriceOf = (list: Product[]) =>
    list.length > 0 ? Math.min(...list.map((p) => getEffectivePriceEur(p))) : 155;

  // Band 1 — Asymmetric Iconic Showcase (1 editorial portrait + 4 cards)
  const iconicSet = useMemo(() => {
    if (iconicTab === 'homme') {
      const list = bySkuOrFallback(menProducts, cfg.iconicSkusMen, 5);
      return { hero: list[0], grid: list.slice(1, 5) };
    }
    if (iconicTab === 'femme') {
      const list = bySkuOrFallback(womenProducts, cfg.iconicSkusWomen, 5);
      return { hero: list[0], grid: list.slice(1, 5) };
    }
    const list = bySkuOrFallback(products, cfg.iconicSkusAll, 5);
    return { hero: list[0], grid: list.slice(1, 5) };
  }, [iconicTab, products, menProducts, womenProducts, cfg.iconicSkusAll, cfg.iconicSkusMen, cfg.iconicSkusWomen]);

  // Band 2 — Dual Editorial Universes (Homme & Femme diptych)
  const menUniversePhoto = useMemo(() => {
    const custom = sanitizeUrl(cfg.menImage);
    if (custom) return custom;
    const p =
      products.find((item) => item.sku === 'AST-85' && item.lifestyleImage) ||
      products.find((item) => item.sku === 'AST-73' && item.lifestyleImage) ||
      menProducts[0];
    return p?.lifestyleImage || p?.image || '';
  }, [products, menProducts, cfg.menImage]);

  const womenUniversePhoto = useMemo(() => {
    const custom = sanitizeUrl(cfg.womenImage);
    if (custom) return custom;
    const p =
      products.find((item) => item.sku === 'AST-69' && item.lifestyleImage) ||
      products.find((item) => item.sku === 'AST-66' && item.lifestyleImage) ||
      womenProducts[0];
    return p?.lifestyleImage || p?.image || '';
  }, [products, womenProducts, cfg.womenImage]);

  // Band 3 — Spotlight Piece + 3 curated seasonal silhouettes
  const spotlightProduct = useMemo(
    () =>
      products.find((p) => p.sku === cfg.spotlightSku) ||
      products.find((p) => p.featured) ||
      products[0],
    [products, cfg.spotlightSku]
  );

  const seasonalRow = useMemo(
    () =>
      bySkuOrFallback(
        products.filter((p) => p.id !== spotlightProduct?.id),
        cfg.seasonalSkus,
        3
      ),
    [products, spotlightProduct, cfg.seasonalSkus]
  );

  if (products.length === 0) return null;

  return (
    <div id="catalogue" className="divide-y divide-[#38251A]/8">
      {/* BAND 1 — LES ICONIQUES (Asymmetric Editorial Showcase) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-16 lg:py-20 space-y-10">
        <Reveal variant="fade-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#38251A]/12 pb-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                {cfg.iconicKicker[locale]}
              </p>
              <h2 className="font-display text-[36px] sm:text-[46px] leading-[1.06] text-[#38251A] text-balance">
                {cfg.iconicTitle[locale]}
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-6">
              <div
                role="tablist"
                aria-label={locale === 'fr' ? 'Filtrer les iconiques' : 'Filter icons'}
                className="flex items-center gap-6"
              >
                {(
                  [
                    ['all', locale === 'fr' ? 'Tout' : 'All'],
                    ['homme', locale === 'fr' ? 'Homme' : 'Men'],
                    ['femme', locale === 'fr' ? 'Femme' : 'Women'],
                  ] as [IconicTab, string][]
                ).map(([val, label]) => {
                  const active = iconicTab === val;
                  return (
                    <button
                      key={val}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setIconicTab(val)}
                      className={`pb-1.5 text-[13.5px] font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                        active
                          ? 'text-[#38251A] border-[#965A2B]'
                          : 'text-[#63554A] border-transparent hover:text-[#38251A]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onExploreCollection(iconicTab === 'all' ? 'all' : iconicTab)
                }
                className="editorial-link text-[13px] font-medium text-[#965A2B] whitespace-nowrap cursor-pointer"
              >
                {`${cfg.iconicLinkLabel[locale]} (${products.length}) →`}
              </button>
            </div>
          </div>
        </Reveal>

        <div
          key={iconicTab}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch animate-filter-card"
        >
          {/* Lead Editorial Portrait */}
          {iconicSet.hero && (
            <div className="lg:col-span-5 flex flex-col">
              <div
                onClick={() => onSelectProduct(iconicSet.hero)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProduct(iconicSet.hero);
                  }
                }}
                className="group relative flex-1 min-h-[420px] lg:min-h-0 rounded-3xl overflow-hidden bg-[#38251A] cursor-pointer"
              >
                <img
                  src={iconicSet.hero.lifestyleImage || iconicSet.hero.image}
                  alt={iconicSet.hero.name[locale]}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1D120C]/88 via-[#1D120C]/28 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative h-full flex flex-col justify-end p-7 sm:p-9 space-y-3 text-[#FAF6EE]">
                  <div className="flex items-center gap-2 text-[11.5px] text-[#E6C59C] tracking-[0.06em]">
                    <span>{getCategoryLabel(iconicSet.hero.category, locale, categories)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {iconicSet.hero.tag?.[locale] ||
                        (locale === 'fr' ? 'Pièce maîtresse' : 'Signature piece')}
                    </span>
                  </div>
                  <h3 className="font-display text-[32px] sm:text-[38px] leading-[1.08] text-balance">
                    {iconicSet.hero.name[locale]}
                  </h3>
                  <p className="text-[13.5px] text-[#FAF6EE]/80 max-w-sm leading-relaxed">
                    {iconicSet.hero.subtitle[locale]}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#FAF6EE]/18">
                    <span className="text-[17px] font-semibold tabular-nums text-[#FAF6EE]">
                      {formatPrice(
                        getEffectivePriceEur(iconicSet.hero),
                        currency,
                        locale,
                        fxRates
                      )}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#FAF6EE] group-hover:text-[#E6C59C] transition-colors whitespace-nowrap">
                      <span>{locale === 'fr' ? 'Découvrir la pièce' : 'Explore piece'}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Curated 2x2 Showcase Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-9">
            {iconicSet.grid.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                currency={currency}
                fxRates={fxRates}
                categories={categories}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>

      {/* BAND 2 — DEUX UNIVERS (Editorial Diptych: Homme & Femme) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-16 lg:py-20 space-y-8">
        <Reveal variant="fade-up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                {cfg.wardrobesKicker[locale]}
              </p>
              <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.08] text-[#38251A]">
                {cfg.wardrobesTitle[locale]}
              </h2>
            </div>
            <p className="text-[13.5px] text-[#63554A] max-w-sm">
              {cfg.wardrobesSubtitle[locale]}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {[
            {
              key: 'homme' as GenderFilter,
              title: cfg.menTitle[locale],
              subtitle: cfg.menSubtitle[locale],
              meta: `${menProducts.length} ${locale === 'fr' ? 'modèles' : 'styles'} · ${
                locale === 'fr' ? 'dès' : 'from'
              } ${formatPrice(minPriceOf(menProducts), currency, locale, fxRates)}`,
              image: menUniversePhoto,
              cta: cfg.menCta[locale],
            },
            {
              key: 'femme' as GenderFilter,
              title: cfg.womenTitle[locale],
              subtitle: cfg.womenSubtitle[locale],
              meta: `${womenProducts.length} ${locale === 'fr' ? 'modèles' : 'styles'} · ${
                locale === 'fr' ? 'dès' : 'from'
              } ${formatPrice(minPriceOf(womenProducts), currency, locale, fxRates)}`,
              image: womenUniversePhoto,
              cta: cfg.womenCta[locale],
            },
          ].map((panel, idx) => (
            <Reveal key={panel.key} variant="curtain" delay={idx}>
              <button
                type="button"
                onClick={() => onExploreCollection(panel.key)}
                className="group relative w-full text-left aspect-square sm:aspect-[5/4] rounded-3xl overflow-hidden bg-[#38251A] cursor-pointer block"
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1D120C]/86 via-[#1D120C]/26 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 space-y-2.5 text-[#FAF6EE]">
                  <p className="text-[11.5px] tracking-[0.06em] text-[#E6C59C] tabular-nums">
                    {panel.meta}
                  </p>
                  <h3 className="font-display text-[32px] sm:text-[40px] leading-[1.05]">
                    {panel.title}
                  </h3>
                  <p className="text-[13.5px] text-[#FAF6EE]/82 max-w-md leading-relaxed">
                    {panel.subtitle}
                  </p>
                  <span className="pt-2 inline-flex items-center gap-2 text-[13px] font-semibold text-[#FAF6EE] border-b border-[#FAF6EE]/50 pb-1 group-hover:border-[#E6C59C] group-hover:text-[#E6C59C] transition-colors whitespace-nowrap">
                    <span>{panel.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {/* Minimal typographic directory strip for Mixte & Full Collection */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#38251A]/10">
          {(cfg.directoryLinks && cfg.directoryLinks.length > 0
            ? cfg.directoryLinks.map((d) => ({
                label: d.label[locale],
                meta: d.meta[locale],
                target: d.target,
              }))
            : [
                {
                  label: locale === 'fr' ? 'Ligne Mixte · Corporate' : 'Unisex · Corporate Line',
                  meta: `${unisexProducts.length} ${locale === 'fr' ? 'silhouettes' : 'styles'}`,
                  target: 'unisex' as GenderFilter,
                },
              ]
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onExploreCollection(item.target)}
              className="group flex items-center justify-between gap-4 py-3 text-left border-b border-[#38251A]/10 hover:border-[#965A2B] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[14.5px] font-medium text-[#38251A] group-hover:text-[#965A2B] transition-colors truncate">
                  {item.label}
                </p>
                <p className="text-[12px] text-[#63554A]">{item.meta}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#965A2B] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          ))}
        </div>
      </section>

      {/* BAND 3 — COUP DE PROJECTEUR & NOUVELLES SILHOUETTES */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-16 lg:py-20 space-y-14">
        {spotlightProduct && (
          <Reveal variant="fade-up">
            <div className="rounded-3xl bg-cream-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6 order-2 lg:order-1">
                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                    {cfg.spotlightKicker[locale]}
                  </p>
                  <h2 className="font-display text-[36px] sm:text-[46px] leading-[1.06] text-[#38251A] text-balance">
                    {spotlightProduct.name[locale]}
                  </h2>
                  <p className="text-[15px] text-[#63554A] leading-relaxed max-w-md">
                    {spotlightProduct.subtitle[locale]}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#38251A]/10 text-[13px] text-[#63554A] max-w-md">
                  <div className="flex justify-between gap-4">
                    <span>{locale === 'fr' ? 'Matière' : 'Material'}</span>
                    <span className="text-[#38251A] font-medium text-right">
                      {spotlightProduct.material[locale]}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>{locale === 'fr' ? 'Confection' : 'Construction'}</span>
                    <span className="text-[#38251A] font-medium text-right">
                      {spotlightProduct.construction[locale]}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 pt-1">
                    <span>{locale === 'fr' ? 'Prix' : 'Price'}</span>
                    <span className="text-[17px] text-[#38251A] font-semibold tabular-nums">
                      {formatPrice(
                        getEffectivePriceEur(spotlightProduct),
                        currency,
                        locale,
                        fxRates
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(spotlightProduct)}
                    className="group/cta inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13.5px] font-medium hover:bg-[#965A2B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{cfg.spotlightCta[locale]}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(spotlightProduct)}
                    className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full border border-[#38251A]/18 text-[#38251A] text-[13.5px] font-medium hover:bg-[#EFE8DC] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{locale === 'fr' ? 'Ajout rapide' : 'Quick add'}</span>
                  </button>
                </div>
              </div>

              <div
                onClick={() => onSelectProduct(spotlightProduct)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProduct(spotlightProduct);
                  }
                }}
                className="group relative lg:col-span-6 min-h-[340px] lg:min-h-0 order-1 lg:order-2 overflow-hidden bg-[#38251A] cursor-pointer"
              >
                <img
                  src={spotlightProduct.lifestyleImage || spotlightProduct.image}
                  alt={spotlightProduct.name[locale]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </div>
            </div>
          </Reveal>
        )}

        {/* Curated Trio Row */}
        <div className="space-y-8">
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#38251A]/12 pb-5">
              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                  {cfg.seasonalKicker[locale]}
                </p>
                <h3 className="font-display text-[28px] sm:text-[34px] leading-tight text-[#38251A]">
                  {cfg.seasonalTitle[locale]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onExploreCollection('all')}
                className="editorial-link text-[13px] font-medium text-[#965A2B] whitespace-nowrap cursor-pointer"
              >
                {cfg.seasonalLinkLabel[locale]}
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {seasonalRow.map((product, idx) => (
              <Reveal key={product.id} variant="fade-up" delay={idx}>
                <ProductCard
                  product={product}
                  locale={locale}
                  currency={currency}
                  fxRates={fxRates}
                  categories={categories}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
