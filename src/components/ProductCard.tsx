import { Heart, Plus } from 'lucide-react';
import { useState } from 'react';
import { CategoryConfig, Currency, Locale, Product } from '../types/astrani';
import { formatPrice, getCategoryLabel, getEffectivePriceEur } from '../utils/format';
import { AtelierPlate } from './AtelierPlate';

interface ProductCardProps {
  product: Product;
  locale: Locale;
  currency: Currency;
  fxRates: Record<Currency, number>;
  categories?: CategoryConfig[];
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  locale,
  currency,
  fxRates,
  categories,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [lifeFailed, setLifeFailed] = useState(false);

  const activeColor = product.colorways[activeColorIdx] || product.colorways[0];
  const displayImage = activeColor?.image || product.image;
  const hoverImage =
    activeColorIdx === 0 &&
    product.lifestyleImage &&
    product.lifestyleImage !== displayImage &&
    !lifeFailed
      ? product.lifestyleImage
      : null;
  const effectivePrice = getEffectivePriceEur(product);
  const hasSale = effectivePrice < product.priceEur;

  return (
    <article className="group flex flex-col h-full">
      <div
        onClick={() => onSelect(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-bone cursor-pointer"
      >
        {displayImage && !imgFailed ? (
          <>
            <img
              key={displayImage}
              src={displayImage}
              alt={product.name[locale]}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={
                product.imagePosition && !activeColor?.image
                  ? { objectPosition: product.imagePosition }
                  : undefined
              }
              className={`w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
                hoverImage ? 'group-hover:opacity-0' : ''
              }`}
            />
            {hoverImage && (
              <img
                src={hoverImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setLifeFailed(true)}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-[1.02] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:scale-100"
              />
            )}
          </>
        ) : (
          <AtelierPlate
            silhouette={product.atelierSilhouette || 'mocassin_femme'}
            colorHex={activeColor.hex}
            sku={product.sku}
            label={getCategoryLabel(product.category, locale, categories)}
          />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-label={
            isFavorite
              ? locale === 'fr'
                ? 'Retirer des favoris'
                : 'Remove from wishlist'
              : locale === 'fr'
              ? 'Ajouter aux favoris'
              : 'Add to wishlist'
          }
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-cream/90 backdrop-blur-sm flex items-center justify-center text-espresso hover:bg-cream transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? 'fill-[#965A2B] text-[#965A2B]' : 'text-[#38251A]'}`}
            strokeWidth={1.6}
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          className="opacity-100 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200 absolute bottom-3 left-3 right-3 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-espresso/95 backdrop-blur-sm text-cream text-[12px] font-medium hover:bg-cognac cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>{locale === 'fr' ? 'Ajout rapide' : 'Quick add'}</span>
        </button>
      </div>

      <div className="pt-3.5 flex flex-col flex-1 gap-1">
        <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#63554A]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate">{getCategoryLabel(product.category, locale, categories)}</span>
            {product.tag?.[locale] && !hasSale && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate text-[#965A2B] font-medium">{product.tag[locale]}</span>
              </>
            )}
          </div>
          {product.colorways.length > 1 && (
            <div className="flex items-center gap-1.5 shrink-0">
              {product.colorways.map((color, idx) => (
                <button
                  key={color.id}
                  type="button"
                  aria-label={color.name[locale]}
                  onClick={() => {
                    setActiveColorIdx(idx);
                    setImgFailed(false);
                  }}
                  className={`w-3.5 h-3.5 rounded-full transition-all cursor-pointer ${
                    activeColorIdx === idx
                      ? 'ring-2 ring-[#965A2B] ring-offset-2 ring-offset-[#FAF6EE]'
                      : 'border border-black/15 hover:scale-110'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left text-[16px] font-semibold text-[#241913] group-hover:text-[#965A2B] transition-colors cursor-pointer leading-snug"
        >
          {product.name[locale]}
        </button>

        <p className="text-[13px] text-[#63554A] line-clamp-1">{product.subtitle[locale]}</p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-[#38251A] tabular-nums">
              {formatPrice(effectivePrice, currency, locale, fxRates)}
            </span>
            {hasSale && (
              <span className="text-[12.5px] line-through text-[#8E7F72] tabular-nums">
                {formatPrice(product.priceEur, currency, locale, fxRates)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-[12px] font-medium text-[#965A2B] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {locale === 'fr' ? 'Découvrir →' : 'Discover →'}
          </button>
        </div>
      </div>
    </article>
  );
}
