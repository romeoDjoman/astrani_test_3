import { useMemo, useState } from 'react';
import {
  ArrowRight,
  LayoutGrid,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CategoryConfig,
  CollectionPageConfig,
  Currency,
  GenderFilter,
  Locale,
  Product,
  ProductCategory,
} from '../types/astrani';
import { DEFAULT_SITE_SETTINGS } from '../data/defaults';
import { formatPrice, getCategoryLabel, getEffectivePriceEur, sanitizeUrl } from '../utils/format';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
type GridCols = 3 | 4;

interface CollectionViewProps {
  products: Product[];
  locale: Locale;
  currency: Currency;
  fxRates: Record<Currency, number>;
  genderFilter: GenderFilter;
  config?: CollectionPageConfig;
  categories?: CategoryConfig[];
  onGenderFilterChange: (gender: GenderFilter) => void;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function CollectionView({
  products,
  locale,
  currency,
  fxRates,
  genderFilter,
  config,
  categories,
  onGenderFilterChange,
  favorites,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
}: CollectionViewProps) {
  const cfg = config || DEFAULT_SITE_SETTINGS.collectionPage!;
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [query, setQuery] = useState('');
  const [gridCols, setGridCols] = useState<GridCols>(3);

  const availableCategories = useMemo(() => {
    const present = new Set(products.map((p) => p.category));
    const orderedIds =
      categories && categories.length > 0
        ? categories.map((c) => c.id)
        : Array.from(present);
    const result = orderedIds.filter((c) => present.has(c));
    for (const pCat of present) {
      if (!result.includes(pCat)) result.push(pCat);
    }
    return result;
  }, [products, categories]);

  const genderCounts = useMemo(() => {
    const counts: Record<GenderFilter, number> = {
      all: products.length,
      homme: 0,
      femme: 0,
      unisex: 0,
    };
    for (const p of products) {
      if (p.gender === 'homme') counts.homme += 1;
      if (p.gender === 'femme') counts.femme += 1;
      if (p.gender === 'unisex') {
        counts.unisex += 1;
        counts.homme += 1;
        counts.femme += 1;
      }
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (genderFilter === 'homme' && p.gender !== 'homme' && p.gender !== 'unisex') return false;
      if (genderFilter === 'femme' && p.gender !== 'femme' && p.gender !== 'unisex') return false;
      if (genderFilter === 'unisex' && p.gender !== 'unisex') return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.name[locale]} ${p.subtitle[locale]} ${p.sku} ${p.collection}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => getEffectivePriceEur(a) - getEffectivePriceEur(b));
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => getEffectivePriceEur(b) - getEffectivePriceEur(a));
    } else if (sortMode === 'name-asc') {
      sorted.sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, genderFilter, categoryFilter, query, locale, sortMode]);

  const activeGenderCopy = cfg.byGender[genderFilter] || cfg.byGender.all;

  // Dynamic campaign photo per active universe (honors custom URL override, then configured SKU)
  const heroVisual = useMemo(() => {
    const sku = activeGenderCopy.heroSku;
    if (sku) {
      const bySku = products.find((p) => p.sku === sku && (p.lifestyleImage || p.image));
      if (bySku) return bySku;
    }
    return products.find((p) => p.lifestyleImage || p.image) || null;
  }, [activeGenderCopy.heroSku, products]);

  const heroImageUrl =
    sanitizeUrl(activeGenderCopy.heroImage) ||
    heroVisual?.lifestyleImage ||
    heroVisual?.image ||
    '';

  // Editorial interlude product inside full unfiltered collection view
  const interludeProduct = useMemo(() => {
    const targetSku = cfg.interludeSku || (genderFilter === 'femme' ? 'AST-66' : 'AST-93');
    return (
      products.find((p) => p.sku === targetSku && (p.lifestyleImage || p.image)) ||
      filtered[0] ||
      null
    );
  }, [cfg.interludeSku, genderFilter, products, filtered]);

  const interludeImageUrl =
    sanitizeUrl(cfg.interludeImage) ||
    interludeProduct?.lifestyleImage ||
    interludeProduct?.image ||
    '';

  const minPrice = useMemo(() => {
    if (filtered.length === 0) return null;
    return Math.min(...filtered.map((p) => getEffectivePriceEur(p)));
  }, [filtered]);

  const hasActiveFilters =
    genderFilter !== 'all' || categoryFilter !== 'all' || query.trim().length > 0;

  const showInterlude =
    categoryFilter === 'all' &&
    query.trim().length === 0 &&
    sortMode === 'featured' &&
    filtered.length >= 7 &&
    interludeProduct !== null;

  const firstBatch = showInterlude ? filtered.slice(0, 6) : filtered;
  const secondBatch = showInterlude ? filtered.slice(6) : [];

  const gridClass =
    gridCols === 4
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12';

  const resetFilters = () => {
    onGenderFilterChange('all');
    setCategoryFilter('all');
    setQuery('');
    setSortMode('featured');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-10 sm:space-y-12 animate-page-reveal">
      {/* Editorial Split Hero */}
      <Reveal variant="fade-up">
        <header className="rounded-3xl bg-bone/65 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 px-7 sm:px-12 lg:px-14 py-10 sm:py-12 flex flex-col justify-between gap-8">
            <div className="space-y-3.5 max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                {activeGenderCopy.kicker[locale]}
              </p>
              <h1 className="font-display text-[38px] sm:text-[52px] lg:text-[56px] leading-[1.04] text-[#38251A] text-balance">
                {activeGenderCopy.title[locale]}
              </h1>
              <p className="text-[15px] text-[#63554A] leading-relaxed max-w-lg">
                {activeGenderCopy.description[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 border-t border-[#38251A]/10 text-[12.5px] text-[#63554A]">
              <span className="tabular-nums">
                <strong className="text-[#38251A] font-semibold">{filtered.length}</strong>{' '}
                {locale === 'fr'
                  ? filtered.length > 1
                    ? 'modèles'
                    : 'modèle'
                  : filtered.length > 1
                  ? 'styles'
                  : 'style'}
              </span>
              {minPrice !== null && (
                <>
                  <span aria-hidden="true" className="text-[#38251A]/25">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {locale === 'fr' ? 'À partir de' : 'From'}{' '}
                    <strong className="text-[#38251A] font-semibold">
                      {formatPrice(minPrice, currency, locale, fxRates)}
                    </strong>
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[#38251A]/25">
                ·
              </span>
              <span>
                {locale === 'fr' ? 'Cuir pleine fleur · Cousu main' : 'Full-grain leather · Hand-stitched'}
              </span>
            </div>
          </div>

          {heroVisual && (
            <div
              onClick={() => onSelectProduct(heroVisual)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProduct(heroVisual);
                }
              }}
              className="group relative lg:col-span-5 min-h-[260px] sm:min-h-[320px] lg:min-h-0 overflow-hidden bg-[#38251A] cursor-pointer"
            >
              <img
                key={`${genderFilter}-${heroImageUrl}`}
                src={heroImageUrl}
                alt={heroVisual.name[locale]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] animate-hero-fade"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1D120C]/70 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-[#FAF6EE]">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#E6C59C]">
                    {locale === 'fr' ? 'Silhouette mise en avant' : 'Featured silhouette'}
                  </p>
                  <p className="font-display text-[22px] leading-tight truncate">
                    {heroVisual.name[locale]}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </div>
          )}
        </header>
      </Reveal>

      {/* Clean Editorial Hairline Filter & Sort Bar */}
      <Reveal variant="fade-up" delay={1}>
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-y border-[#38251A]/12 py-3.5">
            {/* Gender underline tabs */}
            <div
              role="tablist"
              aria-label={locale === 'fr' ? 'Filtrer par univers' : 'Filter by wardrobe'}
              className="flex flex-wrap items-center gap-6"
            >
              {(
                [
                  ['all', locale === 'fr' ? 'Tout' : 'All'],
                  ['homme', locale === 'fr' ? 'Homme' : 'Men'],
                  ['femme', locale === 'fr' ? 'Femme' : 'Women'],
                  ['unisex', locale === 'fr' ? 'Mixte' : 'Unisex'],
                ] as [GenderFilter, string][]
              ).map(([val, label]) => {
                const active = genderFilter === val;
                return (
                  <button
                    key={val}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => onGenderFilterChange(val)}
                    className={`py-1.5 text-[13.5px] font-medium transition-colors border-b-2 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-baseline gap-1.5 ${
                      active
                        ? 'text-[#38251A] border-[#965A2B]'
                        : 'text-[#63554A] border-transparent hover:text-[#38251A]'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="text-[11px] text-[#8E7F72] tabular-nums">
                      {genderCounts[val]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Minimal Search, Sort & Grid Density Controls */}
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative flex-1 sm:flex-initial min-w-[180px]">
                <Search
                  className="w-3.5 h-3.5 text-[#63554A] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.7}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={locale === 'fr' ? 'Rechercher un modèle…' : 'Search a model…'}
                  className="pl-6 pr-6 py-1.5 text-[13px] bg-transparent border-b border-[#38251A]/18 text-[#38251A] placeholder:text-[#8E7F72] focus:outline-none focus:border-[#965A2B] w-full sm:w-48 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={locale === 'fr' ? 'Effacer' : 'Clear'}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#63554A] hover:text-[#38251A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 text-[13px]">
                <SlidersHorizontal
                  className="w-3.5 h-3.5 text-[#965A2B] shrink-0"
                  strokeWidth={1.7}
                />
                <select
                  aria-label={locale === 'fr' ? 'Trier par' : 'Sort by'}
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="bg-transparent text-[#38251A] font-medium focus:outline-none cursor-pointer pr-1"
                >
                  <option value="featured">{locale === 'fr' ? 'En vedette' : 'Featured'}</option>
                  <option value="price-asc">
                    {locale === 'fr' ? 'Prix croissant' : 'Price: Low to High'}
                  </option>
                  <option value="price-desc">
                    {locale === 'fr' ? 'Prix décroissant' : 'Price: High to Low'}
                  </option>
                  <option value="name-asc">{locale === 'fr' ? 'Nom (A–Z)' : 'Name (A–Z)'}</option>
                </select>
              </div>

              <div className="hidden lg:inline-flex items-center gap-1 pl-3 border-l border-[#38251A]/12 text-[12px] text-[#63554A]">
                <LayoutGrid className="w-3.5 h-3.5 text-[#63554A] mr-1" strokeWidth={1.6} />
                {([3, 4] as GridCols[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setGridCols(n)}
                    aria-label={
                      locale === 'fr' ? `${n} colonnes` : `${n} columns`
                    }
                    className={`w-7 h-7 rounded-md font-medium tabular-nums transition-colors cursor-pointer ${
                      gridCols === n
                        ? 'bg-[#38251A] text-[#FAF6EE]'
                        : 'hover:bg-[#EFE8DC] text-[#63554A]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Unboxed Category Text Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === 'all'
                    ? 'text-[#965A2B] font-semibold underline underline-offset-4'
                    : 'text-[#63554A] hover:text-[#38251A]'
                }`}
              >
                {locale === 'fr' ? 'Toutes catégories' : 'All categories'}
              </button>
              {availableCategories.map((cat) => (
                <span key={cat} className="inline-flex items-center gap-3">
                  <span aria-hidden="true" className="text-[#38251A]/20">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`transition-colors cursor-pointer whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'text-[#965A2B] font-semibold underline underline-offset-4'
                        : 'text-[#63554A] hover:text-[#38251A]'
                    }`}
                  >
                    {getCategoryLabel(cat, locale, categories)}
                  </button>
                </span>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#965A2B] hover:text-[#38251A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>{locale === 'fr' ? 'Réinitialiser' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </Reveal>

      {/* Product Showcase Grid with Optional Editorial Interlude */}
      {filtered.length === 0 ? (
        <div className="border-y border-[#38251A]/12 py-16 text-center space-y-4">
          <p className="font-display text-[30px] text-[#38251A]">
            {locale === 'fr' ? 'Aucun modèle trouvé' : 'No models found'}
          </p>
          <p className="text-[14.5px] text-[#63554A] max-w-md mx-auto">
            {locale === 'fr'
              ? 'Essayez de modifier vos filtres ou votre recherche pour découvrir l’ensemble de la collection.'
              : 'Try adjusting your filters or search query to explore the full collection.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium cursor-pointer hover:bg-[#965A2B] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{locale === 'fr' ? 'Réinitialiser les filtres' : 'Reset filters'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          <div
            key={`batch1-${genderFilter}-${categoryFilter}-${sortMode}-${query}-${gridCols}`}
            className={gridClass}
          >
            {firstBatch.map((product, index) => (
              <Reveal
                key={product.id}
                variant="fade-up"
                delay={index % gridCols}
                className="animate-filter-card h-full"
              >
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

          {/* Editorial Lookbook Interlude */}
          {showInterlude && interludeProduct && (
            <Reveal variant="fade-up">
              <div className="rounded-3xl bg-[#38251A] text-[#FAF6EE] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 px-8 sm:px-12 lg:px-14 py-10 sm:py-12 flex flex-col justify-center space-y-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6C59C] font-semibold">
                    {cfg.interludeKicker[locale]}
                  </p>
                  <h2 className="font-display text-[32px] sm:text-[40px] leading-[1.08] text-balance max-w-lg">
                    {cfg.interludeTitle[locale]}
                  </h2>
                  <p className="text-[14px] text-[#FAF6EE]/80 leading-relaxed max-w-md">
                    {cfg.interludeBody[locale]}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(interludeProduct)}
                      className="group/cta inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF6EE] text-[#38251A] text-[13px] font-semibold hover:bg-[#E6C59C] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {locale === 'fr'
                          ? `Découvrir ${interludeProduct.name.fr}`
                          : `Discover ${interludeProduct.name.en}`}
                      </span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </button>
                  </div>
                </div>

                <div
                  onClick={() => onSelectProduct(interludeProduct)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProduct(interludeProduct);
                    }
                  }}
                  className="group relative lg:col-span-5 min-h-[260px] lg:min-h-0 overflow-hidden cursor-pointer"
                >
                  <img
                    src={interludeImageUrl}
                    alt={interludeProduct.name[locale]}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </Reveal>
          )}

          {secondBatch.length > 0 && (
            <div
              key={`batch2-${genderFilter}-${categoryFilter}-${sortMode}-${query}-${gridCols}`}
              className={gridClass}
            >
              {secondBatch.map((product, index) => (
                <Reveal
                  key={product.id}
                  variant="fade-up"
                  delay={index % gridCols}
                  className="animate-filter-card h-full"
                >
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
          )}
        </div>
      )}
    </div>
  );
}
