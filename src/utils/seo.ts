import { CmsPage, GenderFilter, Locale, Product, RouteView } from '../types/astrani';
import { getEffectivePriceEur, sanitizeUrl } from './format';

export const SITE_ORIGIN = 'https://www.group-astrani.com';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/aistudio/Logo_fond_blanc_da1cbaa7.png`;

function setMetaTag(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function setJsonLd(data: Record<string, unknown> | null) {
  const id = 'astrani-dynamic-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!data) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function toAbsoluteImageUrl(raw?: string | null): string {
  const safe = sanitizeUrl(raw);
  if (!safe) return DEFAULT_OG_IMAGE;
  if (safe.startsWith('http://') || safe.startsWith('https://')) return safe;
  return `${SITE_ORIGIN}${safe.startsWith('/') ? safe : `/${safe}`}`;
}

export function buildPathForRoute(
  route: RouteView,
  opts?: { gender?: GenderFilter; pageSlug?: string; productSlug?: string }
): string {
  if (opts?.productSlug) return `/produit/${encodeURIComponent(opts.productSlug)}`;
  switch (route) {
    case 'collection':
      if (opts?.gender === 'homme') return '/collection/homme';
      if (opts?.gender === 'femme') return '/collection/femme';
      if (opts?.gender === 'unisex') return '/collection/unisex';
      return '/collection';
    case 'maison':
      return '/la-marque';
    case 'livraison':
      return '/livraison';
    case 'conseil':
      return '/contact';
    case 'compte':
      return '/compte';
    case 'gestion':
      return '/gestion';
    case 'promotions':
      return '/promotions';
    case 'partenaires':
      return '/partenaires';
    case 'page':
      return `/page/${encodeURIComponent(opts?.pageSlug || 'mentions-legales')}`;
    default:
      return '/';
  }
}

export function parseLocationToRoute(pathname: string): {
  route: RouteView;
  gender?: GenderFilter;
  pageSlug?: string;
  productSlug?: string;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { route: 'boutique' };
  if (clean === '/collection') return { route: 'collection', gender: 'all' };
  if (clean === '/collection/homme') return { route: 'collection', gender: 'homme' };
  if (clean === '/collection/femme') return { route: 'collection', gender: 'femme' };
  if (clean === '/collection/unisex') return { route: 'collection', gender: 'unisex' };
  if (clean.startsWith('/produit/')) {
    return { route: 'collection', productSlug: decodeURIComponent(clean.slice('/produit/'.length)) };
  }
  if (clean === '/la-marque' || clean === '/maison') return { route: 'maison' };
  if (clean === '/livraison') return { route: 'livraison' };
  if (clean === '/contact' || clean === '/conseil') return { route: 'conseil' };
  if (clean === '/compte') return { route: 'compte' };
  if (clean === '/gestion' || clean === '/admin') return { route: 'gestion' };
  if (clean === '/promotions') return { route: 'promotions' };
  if (clean === '/partenaires') return { route: 'partenaires' };
  if (clean.startsWith('/page/')) {
    return { route: 'page', pageSlug: decodeURIComponent(clean.slice('/page/'.length)) };
  }
  return { route: 'boutique' };
}

export function applyRouteSeo(params: {
  route: RouteView;
  locale: Locale;
  genderFilter: GenderFilter;
  activePage: CmsPage | null;
  selectedProduct: Product | null;
}) {
  if (typeof document === 'undefined') return;
  const { route, locale, genderFilter, activePage, selectedProduct } = params;

  document.documentElement.lang = locale;

  let title =
    locale === 'fr'
      ? 'Maison ASTRANI | Souliers & Maroquinerie en Cuir'
      : 'Maison ASTRANI | Handcrafted Footwear & Leather Goods';
  let description =
    locale === 'fr'
      ? 'Découvrez Maison ASTRANI : mocassins, richelieus et maroquinerie cousus main entre Abidjan et Paris. Livraison internationale EUR & XOF.'
      : 'Discover Maison ASTRANI: handcrafted loafers, oxfords, and leather goods designed between Abidjan and Paris. Worldwide shipping in EUR & XOF.';
  let robots = 'index, follow';
  let image = DEFAULT_OG_IMAGE;
  let path = buildPathForRoute(route, {
    gender: genderFilter,
    pageSlug: activePage?.slug,
    productSlug: selectedProduct?.slug || selectedProduct?.sku || selectedProduct?.id,
  });
  let jsonLd: Record<string, unknown> | null = null;

  if (selectedProduct) {
    const effectivePrice = getEffectivePriceEur(selectedProduct);
    image = toAbsoluteImageUrl(selectedProduct.image);
    title = `${selectedProduct.name[locale]} | Astrani`;
    description = (
      selectedProduct.subtitle[locale] ||
      selectedProduct.description[locale] ||
      description
    ).slice(0, 160);
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: selectedProduct.name[locale],
          description: selectedProduct.description[locale] || selectedProduct.subtitle[locale],
          sku: selectedProduct.sku,
          image: [image],
          brand: { '@type': 'Brand', name: 'Maison ASTRANI' },
          offers: {
            '@type': 'Offer',
            url: `${SITE_ORIGIN}${path}`,
            priceCurrency: 'EUR',
            price: effectivePrice.toFixed(2),
            availability:
              selectedProduct.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'ASTRANI', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: locale === 'fr' ? 'Collection' : 'Collection',
              item: `${SITE_ORIGIN}/collection`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: selectedProduct.name[locale],
              item: `${SITE_ORIGIN}${path}`,
            },
          ],
        },
      ],
    };
  } else if (route === 'collection') {
    const gLabel =
      genderFilter === 'homme'
        ? locale === 'fr'
          ? 'Collection Homme'
          : 'Men’s Collection'
        : genderFilter === 'femme'
        ? locale === 'fr'
          ? 'Collection Femme'
          : 'Women’s Collection'
        : locale === 'fr'
        ? 'Toute la collection'
        : 'Full Collection';
    title = `${gLabel} | Astrani`;
    description =
      locale === 'fr'
        ? 'Découvrez nos mocassins, richelieus, escarpins, sandales et pièces de maroquinerie façonnés à la main entre Abidjan et Paris.'
        : 'Explore handcrafted loafers, oxfords, pumps, sandals, and leather goods designed between Abidjan and Paris.';
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ASTRANI', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: gLabel, item: `${SITE_ORIGIN}${path}` },
      ],
    };
  } else if (route === 'maison') {
    title = locale === 'fr' ? 'La Marque & Savoir-Faire | Astrani' : 'The Brand & Craft | Astrani';
    description =
      locale === 'fr'
        ? 'L’histoire de Maison ASTRANI : élégance ivoirienne, cuirs pleine fleur sélectionnés et montage artisanal durable.'
        : 'Discover Maison ASTRANI: Ivorian elegance, selected full-grain leather, and lasting artisanal craftsmanship.';
  } else if (route === 'livraison') {
    title =
      locale === 'fr' ? 'Livraison & Suivi de commande | Astrani' : 'Shipping & Tracking | Astrani';
    description =
      locale === 'fr'
        ? 'Expédition express internationale vers la Côte d’Ivoire, la France, l’Europe et l’Afrique de l’Ouest. Suivez votre commande.'
        : 'Express international shipping to Côte d’Ivoire, France, Europe, and West Africa. Track your order.';
  } else if (route === 'conseil') {
    title = locale === 'fr' ? 'Contact & Conciergerie | Maison ASTRANI' : 'Contact & Concierge | Maison ASTRANI';
    description =
      locale === 'fr'
        ? 'Contactez la conciergerie Maison ASTRANI pour un conseil pointure, une commande privée ou un suivi de livraison à Abidjan et Paris.'
        : 'Reach Maison ASTRANI concierge for sizing advice, private orders, or delivery support between Abidjan and Paris.';
  } else if (route === 'partenaires') {
    title = locale === 'fr' ? 'Partenaires | Maison ASTRANI' : 'Partners | Maison ASTRANI';
    description =
      locale === 'fr'
        ? 'Découvrez les partenaires de Maison ASTRANI : paiement sécurisé, cordonnerie et logistique internationale Abidjan × Paris.'
        : 'Discover Maison ASTRANI partners for secure payments, leather care, and international shipping.';
  } else if (route === 'promotions') {
    title = locale === 'fr' ? 'Offres & Sélection | Maison ASTRANI' : 'Offers & Selection | Maison ASTRANI';
    description =
      locale === 'fr'
        ? 'Consultez les offres exclusives et sélections du moment sur les souliers en cuir pleine fleur Maison ASTRANI.'
        : 'Explore current exclusive offers on Maison ASTRANI full-grain leather footwear.';
  } else if (route === 'page' && activePage) {
    title = `${activePage.title[locale]} | Maison ASTRANI`;
    description = (activePage.subtitle?.[locale] || description).slice(0, 160);
  } else if (route === 'compte') {
    title = locale === 'fr' ? 'Mon compte | Maison ASTRANI' : 'My account | Maison ASTRANI';
    robots = 'noindex, nofollow';
  } else if (route === 'gestion') {
    title = 'Back-Office | Maison ASTRANI';
    path = '/gestion';
    robots = 'noindex, nofollow';
  }

  const canonicalUrl = `${SITE_ORIGIN}${path}`;
  document.title = title;
  setCanonical(canonicalUrl);
  setMetaTag('meta[name="robots"]', { name: 'robots' }, robots);
  setMetaTag('meta[name="description"]', { name: 'description' }, description);
  setMetaTag('meta[property="og:title"]', { property: 'og:title' }, title);
  setMetaTag('meta[property="og:description"]', { property: 'og:description' }, description);
  setMetaTag('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
  setMetaTag('meta[property="og:image"]', { property: 'og:image' }, image);
  setMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
  setMetaTag('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
  setMetaTag('meta[name="twitter:image"]', { name: 'twitter:image' }, image);
  setJsonLd(jsonLd);
}
