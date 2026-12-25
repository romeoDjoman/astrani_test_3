import {
  CmsPage,
  Product,
  PromoCode,
  PromotionCampaign,
  SiteSettings,
} from '../types/astrani';
import {
  INITIAL_COMPLIANCE_ITEMS,
  INITIAL_SHIPPING_ZONES,
} from './operations';
import { INITIAL_PRODUCTS } from './catalog';
import { DEFAULT_WHATSAPP_NUMBER, DEFAULT_WHATSAPP_TEMPLATE, FX_RATES } from '../utils/format';

export const BRAND_LOGO_OFFICIAL = '/assets/aistudio/Logo_fond_blanc_da1cbaa7.png';
export const BRAND_FAVICON = '/assets/aistudio/fav_astrani-2_03283910.png';
export const BRAND_LOGO_DARK = BRAND_LOGO_OFFICIAL;
export const BRAND_LOGO_WHITE = '/src/assets/brand/astrani-logo-white.svg';
export const BRAND_LOGO_GOLD = '/src/assets/brand/astrani-logo-gold.svg';
export const BRAND_SYMBOL_GOLD = '/src/assets/brand/astrani-symbol-gold.svg';

export const BRAND_HERO_SAVOIR_FAIRE = '/src/assets/brand/hero-savoir-faire.jpg';
export const BRAND_CRAFT_IMAGE = '/src/assets/brand/craft.jpg';
export const BRAND_HERO_134A0573 = '/src/assets/brand/hero-134A0573.jpg';
export const BRAND_HERO_134A0557 = '/src/assets/brand/hero-134A0557.jpg';
export const BRAND_HERO_MOCCASIN = '/src/assets/brand/hero-moccasin.jpg';
export const BRAND_PHILOSOPHIE_IMAGE = '/src/assets/brand/philosophie-craft.jpg';
export const BRAND_VISION_IMAGE = '/src/assets/brand/vision-craft.jpg';
export const BRAND_HISTOIRE_IMAGE = '/src/assets/brand/histoire-craft.jpg';
export const BRAND_MOC_COGNAC = '/src/assets/brand/moc-cognac.jpg';
export const BRAND_HERO_MOCCASIN_2 = '/src/assets/brand/hero-moccasin2.png';
export const BRAND_LOGO_FOOTER = '/src/assets/brand/logo-footer.png';

export interface MediaAssetItem {
  id: string;
  label: string;
  group: 'hero' | 'collection' | 'maison' | 'marque' | 'studio';
  src: string;
  source: 'repository' | 'studio';
}

export const REPOSITORY_MEDIA_LIBRARY: MediaAssetItem[] = [
  { id: 'hero-1', label: 'Hero 1 — Mocassins noirs', group: 'hero', src: '/src/assets/brand/hero-134A0573.jpg', source: 'repository' },
  { id: 'hero-2', label: 'Hero 2 — Mocassins cognac crantés', group: 'hero', src: '/src/assets/brand/hero-134A0557.jpg', source: 'repository' },
  { id: 'hero-moc', label: 'Mocassins cognac travertin', group: 'hero', src: '/src/assets/brand/hero-moccasin.jpg', source: 'repository' },
  { id: 'hero-moc-2', label: 'Mocassins franges cuir glacé', group: 'collection', src: '/src/assets/brand/hero-moccasin2.png', source: 'repository' },
  { id: 'moc-cognac', label: 'Mocassin pampilles cognac', group: 'collection', src: '/src/assets/brand/moc-cognac.jpg', source: 'repository' },
  { id: 'moc-cafe', label: 'Mocassin cuir café', group: 'collection', src: '/src/assets/brand/moc-cafe.jpg', source: 'repository' },
  { id: 'moc-bordeaux', label: 'Mocassin cuir bordeaux', group: 'collection', src: '/src/assets/brand/moc-bordeaux.jpg', source: 'repository' },
  { id: 'moc-noir', label: 'Mocassin cuir noir', group: 'collection', src: '/src/assets/brand/moc-noir.jpg', source: 'repository' },
  { id: 'craft', label: 'Patine sur bois sculpté', group: 'maison', src: '/src/assets/brand/craft.jpg', source: 'repository' },
  { id: 'savoir-faire', label: 'Savoir-Faire — Richelieus', group: 'maison', src: '/src/assets/brand/hero-savoir-faire.jpg', source: 'repository' },
  { id: 'philosophie', label: 'La Marque — Philosophie', group: 'maison', src: '/src/assets/brand/philosophie-craft.jpg', source: 'repository' },
  { id: 'vision', label: 'La Marque — Vision', group: 'maison', src: '/src/assets/brand/vision-craft.jpg', source: 'repository' },
  { id: 'histoire', label: 'La Marque — Histoire', group: 'maison', src: '/src/assets/brand/histoire-craft.jpg', source: 'repository' },
  { id: 'logo-official', label: 'Logo officiel ASTRANI', group: 'marque', src: '/assets/aistudio/Logo_fond_blanc_da1cbaa7.png', source: 'repository' },
  { id: 'favicon-official', label: 'Favicon officiel ASTRANI', group: 'marque', src: '/assets/aistudio/fav_astrani-2_03283910.png', source: 'repository' },
  { id: 'logo-footer', label: 'Emblème officiel footer', group: 'marque', src: '/src/assets/brand/logo-footer.png', source: 'repository' },
  { id: 'pack-stratege-lisse', label: 'Packshot — Le Stratège Cuir Lisse', group: 'collection', src: '/assets/aistudio/la-stratege-cuir-lisse-packshot-6a89b20032161_6e31be20.jpg', source: 'repository' },
  { id: 'pack-stratege-graine', label: 'Packshot — Le Stratège Cuir Grainé', group: 'collection', src: '/assets/aistudio/la-stratege-cuir-graine-packshot-6a89b33462ed3_f6f14386.jpg', source: 'repository' },
  { id: 'pack-gracieuse-sb', label: 'Packshot — La Gracieuse Sans Boucle', group: 'collection', src: '/assets/aistudio/la-gracieuse-sans-boucle-packshot-6aea27e866614_489846b5.jpg', source: 'repository' },
  { id: 'pack-gracieuse-ab', label: 'Packshot — La Gracieuse à Boucle', group: 'collection', src: '/assets/aistudio/la-gracieuse-avec-boucle-packshot-6aea2a78c94a8_709dc0c8.jpg', source: 'repository' },
  { id: 'pack-prestigieuse', label: 'Packshot — La Prestigieuse Cuir Glacé', group: 'collection', src: '/assets/aistudio/la-prestigieuse-cuir-glace-packshot-6aea29ac01e32_1c591a2d.jpg', source: 'repository' },
  { id: 'pack-passionnee', label: 'Packshot — La Passionnée', group: 'collection', src: '/assets/aistudio/la-passionnee-packshot-6aea2ea69c395_8795dd93.jpg', source: 'repository' },
  { id: 'pack-intemporel-deg', label: 'Packshot — Intemporel Semelle Dégradée', group: 'collection', src: '/assets/aistudio/intemporel-semelle-degradee-packshot-6aea49f2c7a7f_139280ec.jpg', source: 'repository' },
  { id: 'pack-intemporel-unie', label: 'Packshot — Intemporel Semelle Unie', group: 'collection', src: '/assets/aistudio/intemporel-semelle-unie-packshot-6aea323764532_fc7dffb9.jpg', source: 'repository' },
  { id: 'pack-objectif', label: 'Packshot — Objectif Chelsea Boot', group: 'collection', src: '/assets/aistudio/objectif-cuir-lisse-packshot-6a89b785d6287_39eb4340.jpg', source: 'repository' },
  { id: 'pack-orateur', label: 'Packshot — L’Orateur', group: 'collection', src: '/assets/aistudio/orateur-galerie-6afe1f7686f77_6a118f50.jpg', source: 'repository' },
  { id: 'pack-audacieux', label: 'Packshot — L’Audacieux', group: 'collection', src: '/assets/aistudio/audacieux-packshot-6aea668df3110_84e3c2bd.jpg', source: 'repository' },
  { id: 'pack-stratege-boucle', label: 'Packshot — La Stratège à Boucle', group: 'collection', src: '/assets/aistudio/stratege-a-boucle-packshot-6afe11cde95a6_dbe5e4e8.jpg', source: 'repository' },
  { id: 'pack-ballerines', label: 'Packshot — Ballerines Double Boucle', group: 'collection', src: '/assets/aistudio/ballerines-2-boucles-packshot-6afe1330ef353_654d9eae.jpg', source: 'repository' },
  { id: 'pack-richelieu-formel', label: 'Packshot — Richelieu Le Formel', group: 'collection', src: '/assets/aistudio/richelieu-le-formel-packshot-6afe17dbe470d_abff0020.jpg', source: 'repository' },
];

export const ENRICHED_INITIAL_PRODUCTS: Product[] = INITIAL_PRODUCTS.map((p) => ({
  ...p,
  perks: p.perks || [
    {
      fr: 'Fabrication & livraison en 3 semaines maximum',
      en: 'Production and delivery within 3 weeks maximum',
    },
    {
      fr: '100 % cuir véritable façonné à la main en Côte d’Ivoire',
      en: "100% genuine leather handcrafted in Côte d'Ivoire",
    },
    {
      fr: 'Service client & conseil pointure 6j/7',
      en: 'Customer service & sizing guidance 6 days/7',
    },
  ],
}));

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroSlides: [
    {
      id: 'slide-1',
      kicker: {
        fr: 'SAVOIR-FAIRE UNIQUE',
        en: 'EXCEPTIONAL CRAFTSMANSHIP',
      },
      title: {
        fr: 'L’art de la Matière.',
        en: 'The art of Material.',
      },
      subtitle: {
        fr: 'Des cuirs pleine fleur rigoureusement sélectionnés et façonnés à la main par nos maîtres artisans en Côte d’Ivoire, pour garantir souplesse, distinction et durabilité absolue.',
        en: 'Full-grain leathers rigorously selected and hand-crafted by our master artisans to guarantee unmatched comfort, distinction and longevity.',
      },
      ctaLabel: {
        fr: 'Découvrir la collection',
        en: 'Explore the collection',
      },
      image: BRAND_HERO_134A0573,
    },
    {
      id: 'slide-2',
      kicker: {
        fr: 'L’Héritage Astrani',
        en: 'The Astrani Heritage',
      },
      title: {
        fr: 'L’incarnation de la Black Excellence.',
        en: 'The embodiment of Black Excellence.',
      },
      subtitle: {
        fr: 'Mocassins, richelieus et souliers d’exception en cuir véritable, façonnés artisanalement en Côte d’Ivoire par nos maîtres artisans, célébrant l’élégance contemporaine et l’artisanat d’art africain.',
        en: "Exceptional loafers, sneakers, and leather footwear crafted by master artisans in Côte d'Ivoire, uniting contemporary elegance and African heritage.",
      },
      ctaLabel: {
        fr: 'Découvrir la collection',
        en: 'Explore the collection',
      },
      image: BRAND_HERO_134A0557,
    },
  ],
  marqueeItems: [
    { fr: 'BLACK EXCELLENCE', en: 'BLACK EXCELLENCE' },
    { fr: 'DESIGN INNOVANT', en: 'INNOVATIVE DESIGN' },
    { fr: 'QUALITÉ SUPÉRIEURE', en: 'SUPERIOR QUALITY' },
    { fr: 'ÉLÉGANCE INTEMPORELLE', en: 'TIMELESS ELEGANCE' },
    { fr: 'ARTISANAT AFRICAIN', en: 'AFRICAN CRAFTSMANSHIP' },
  ],
  flashPromo: {
    isActive: false,
    badge: { fr: '', en: '' },
    title: { fr: '', en: '' },
    ctaLabel: { fr: '', en: '' },
    promoCode: '',
  },
  reassuranceItems: [
    {
      id: 'r-1',
      title: { fr: 'Fabrication & livraison', en: 'Manufacturing & Delivery' },
      description: {
        fr: 'Production et livraison en 3 semaines maximum.',
        en: 'Production and delivery within 3 weeks maximum.',
      },
    },
    {
      id: 'r-2',
      title: { fr: 'Paiement Sécurisé', en: 'Secure Payment' },
      description: {
        fr: 'Transactions protégées à 100 %.',
        en: '100% protected transactions.',
      },
    },
    {
      id: 'r-3',
      title: { fr: 'Service Client', en: 'Customer Service' },
      description: {
        fr: 'Assistance disponible 6j/7.',
        en: 'Support available 6 days/7.',
      },
    },
  ],
  partners: [
    {
      id: 'p-1',
      name: 'African Business Club',
      role: {
        fr: 'Partenaire principal pour la promotion du savoir-faire africain et de nos créations artisanales à l’international.',
        en: 'Main partner promoting African craftsmanship and emerging luxury internationally.',
      },
      location: 'Paris · International',
    },
    {
      id: 'p-2',
      name: 'Atelier Cordonnerie Saint-Honoré',
      role: {
        fr: 'Partenaire entretien & ressemelage conseillé',
        en: 'Recommended care & resoling partner',
      },
      location: 'Paris',
    },
    {
      id: 'p-3',
      name: 'CinetPay',
      role: {
        fr: 'Mobile Money (Wave, Orange, MTN, Moov)',
        en: 'Mobile Money (Wave, Orange, MTN, Moov)',
      },
      location: 'Abidjan · International',
    },
    {
      id: 'p-4',
      name: 'DHL Express Europe–CI',
      role: {
        fr: 'Corridor aérien suivi & dédouanement',
        en: 'Tracked air corridor & customs clearance',
      },
      location: 'Paris / Abidjan',
    },
  ],
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE,
  contactSubjects: [
    'Informations sur un produit',
    'Disponibilité d’un produit',
    'Suivi de commande',
    'Livraison',
    'Retour ou échange',
    'Remboursement',
    'Réclamation',
    'Autre demande',
  ],
  maintenanceMode: false,
  maintenanceMessage: {
    fr: 'La boutique Astrani est momentanément en maintenance. Notre service client reste disponible sur WhatsApp.',
    en: 'The Astrani boutique is temporarily under maintenance. Our concierge team remains reachable via WhatsApp.',
  },
  warehouseMode: 'hybrid',
  shippingZones: INITIAL_SHIPPING_ZONES,
  complianceItems: INITIAL_COMPLIANCE_ITEMS,
  currencyRates: FX_RATES,
  sizeGuides: [
    {
      id: 'sg-chaussures',
      category: 'mocassins',
      title: { fr: 'Guide des pointures — Souliers', en: 'Footwear Size Guide' },
      note: {
        fr: 'Mesurez votre pied du talon au bout du plus long orteil en fin de journée. Entre deux pointures, choisissez la pointure supérieure.',
        en: 'Measure from heel to longest toe at the end of the day. If between sizes, choose the larger size.',
      },
      rows: [
        { eu: '35', uk: '2.5', us: '5 (F)', cm: '22.4' },
        { eu: '36', uk: '3.5', us: '6 (F)', cm: '23.0' },
        { eu: '37', uk: '4', us: '6.5 (F)', cm: '23.7' },
        { eu: '38', uk: '5', us: '7.5 (F)', cm: '24.4' },
        { eu: '39', uk: '6', us: '8.5 (F) / 6.5 (H)', cm: '25.0' },
        { eu: '40', uk: '6.5', us: '7.5 (H)', cm: '25.7' },
        { eu: '41', uk: '7.5', us: '8.5 (H)', cm: '26.4' },
        { eu: '42', uk: '8', us: '9 (H)', cm: '27.0' },
        { eu: '43', uk: '9', us: '10 (H)', cm: '27.7' },
        { eu: '44', uk: '10', us: '11 (H)', cm: '28.4' },
        { eu: '45', uk: '10.5', us: '11.5 (H)', cm: '29.0' },
      ],
    },
  ],
  categories: [
    { id: 'mocassins', label: { fr: 'Mocassins', en: 'Loafers' } },
    { id: 'richelieus', label: { fr: 'Richelieus', en: 'Oxfords' } },
    { id: 'bottes', label: { fr: 'Bottes', en: 'Boots' } },
    { id: 'escarpins', label: { fr: 'Escarpins', en: 'Pumps' } },
    { id: 'sandales', label: { fr: 'Sandales', en: 'Sandals' } },
    { id: 'sacs_accessoires', label: { fr: 'Sacs & accessoires', en: 'Bags & accessories' } },
  ],
  customMedia: [],
  homeShowcase: {
    iconicKicker: { fr: 'Sélection de la Maison', en: 'House Selection' },
    iconicTitle: { fr: 'Les pièces iconiques', en: 'The iconic silhouettes' },
    iconicLinkLabel: { fr: 'Toute la collection', en: 'Full collection' },
    iconicSkusAll: ['AST-64', 'AST-66', 'AST-73', 'AST-67', 'AST-65'],
    iconicSkusMen: ['AST-64', 'AST-73', 'AST-65', 'AST-88', 'AST-76'],
    iconicSkusWomen: ['AST-67', 'AST-66', 'AST-68', 'AST-90', 'AST-69'],
    wardrobesKicker: { fr: 'Vestiaires ASTRANI', en: 'ASTRANI Wardrobes' },
    wardrobesTitle: { fr: 'Explorer par univers', en: 'Explore by wardrobe' },
    wardrobesSubtitle: {
      fr: 'Silhouettes façonnées à la main entre Abidjan et Paris, pour chaque allure du quotidien aux grandes occasions.',
      en: 'Silhouettes handcrafted between Abidjan and Paris, from daily poise to formal evenings.',
    },
    menTitle: { fr: 'Vestiaire Homme', en: 'Men’s Wardrobe' },
    menSubtitle: {
      fr: 'Mocassins cousus main, cuirs lisses, grainés & richelieu formel',
      en: 'Hand-stitched loafers, smooth & grained hides, formal oxford',
    },
    menCta: { fr: 'Explorer Homme', en: 'Shop Men' },
    menImage: '',
    womenTitle: { fr: 'Vestiaire Femme', en: 'Women’s Wardrobe' },
    womenSubtitle: {
      fr: 'Mocassins glacés, boucles joaillerie & ballerines souples',
      en: 'Glazed loafers, jewelry buckles & supple ballet flats',
    },
    womenCta: { fr: 'Explorer Femme', en: 'Shop Women' },
    womenImage: '',
    directoryLinks: [
      {
        id: 'dir-mixte',
        label: { fr: 'Ligne Mixte · Corporate', en: 'Unisex · Corporate Line' },
        meta: { fr: 'Silhouettes partagées', en: 'Shared silhouettes' },
        target: 'unisex',
      },
      {
        id: 'dir-mocassins',
        label: { fr: 'Mocassins cousus main', en: 'Hand-stitched Loafers' },
        meta: { fr: 'Cœur de collection', en: 'Core collection' },
        target: 'all',
      },
      {
        id: 'dir-all',
        label: { fr: 'Voir toute la collection', en: 'View full collection' },
        meta: { fr: 'Catalogue complet', en: 'Full catalog' },
        target: 'all',
      },
    ],
    spotlightKicker: { fr: 'À l’affiche · Édition Formelle', en: 'In Focus · Formal Edition' },
    spotlightSku: 'AST-93',
    spotlightCta: { fr: 'Découvrir le modèle', en: 'Explore model' },
    seasonalKicker: { fr: 'Nouvelles silhouettes', en: 'Latest silhouettes' },
    seasonalTitle: { fr: 'Finitions & détails de saison', en: 'Seasonal finishes & details' },
    seasonalLinkLabel: { fr: 'Voir toute la collection →', en: 'View full collection →' },
    seasonalSkus: ['AST-92', 'AST-91', 'AST-88'],
  },
  collectionPage: {
    byGender: {
      all: {
        kicker: { fr: 'Maison ASTRANI · Collection Permanente', en: 'Maison ASTRANI · Permanent Collection' },
        title: { fr: 'Toute la Collection', en: 'The Full Collection' },
        description: {
          fr: 'Mocassins cousus main, richelieus formels et ballerines façonnées en cuir pleine fleur entre Abidjan et Paris.',
          en: 'Hand-stitched loafers, formal Oxfords, and supple flats crafted in full-grain leather between Abidjan and Paris.',
        },
        heroSku: 'AST-64',
        heroImage: '',
      },
      homme: {
        kicker: { fr: 'Ligne Homme · Cuirs Lisses & Grainés', en: 'Men’s Line · Smooth & Grained Leathers' },
        title: { fr: 'Vestiaire Homme', en: 'Men’s Wardrobe' },
        description: {
          fr: 'Silhouettes structurées au cousu main traditionnel, pensées pour l’allure professionnelle et les grandes occasions.',
          en: 'Structured hand-stitched silhouettes crafted for everyday poise and formal occasions.',
        },
        heroSku: 'AST-93',
        heroImage: '',
      },
      femme: {
        kicker: { fr: 'Ligne Femme · Finitions Glacées & Boucles', en: 'Women’s Line · Glazed Finishes & Buckles' },
        title: { fr: 'Vestiaire Femme', en: 'Women’s Wardrobe' },
        description: {
          fr: 'Des lignes épurées en cuir lumineux, rehaussées de boucles dorées brossées et de semelles souples.',
          en: 'Clean lines in luminous leather, accented with brushed gold buckles and supple outsoles.',
        },
        heroSku: 'AST-67',
        heroImage: '',
      },
      unisex: {
        kicker: { fr: 'Silhouettes Partagées · Corporate', en: 'Shared Silhouettes · Corporate' },
        title: { fr: 'Ligne Mixte', en: 'Unisex Line' },
        description: {
          fr: 'Des formes intemporelles et sobres, imaginées pour accompagner indifféremment le vestiaire féminin et masculin.',
          en: 'Timeless, understated silhouettes designed to cross seamlessly between wardrobes.',
        },
        heroSku: 'AST-73',
        heroImage: '',
      },
    },
    interludeKicker: { fr: 'Savoir-faire · Cousu main', en: 'Craftsmanship · Hand-stitched' },
    interludeTitle: {
      fr: 'Du cuir pleine fleur façonné pour durer.',
      en: 'Full-grain leather shaped to endure.',
    },
    interludeBody: {
      fr: 'Chaque paire est montée et patinée à la main en séries mesurées, puis expédiée dans son pochon coton depuis Abidjan ou Paris.',
      en: 'Each pair is lasted and burnished by hand in measured runs, then shipped in its cotton dust bag from Abidjan or Paris.',
    },
    interludeSku: 'AST-93',
    interludeImage: '',
  },
  brandPage: {
    heroKicker: { fr: 'La Maison ASTRANI', en: 'House of ASTRANI' },
    heroBadge: { fr: 'Manifeste', en: 'Manifesto' },
    heroTitle: { fr: 'Savoir-Faire & Héritage', en: 'Craftsmanship & Heritage' },
    heroSubtitle: {
      fr: 'Votre objectif, votre état d’esprit : Brillez. Des souliers façonnés à la main qui unissent tradition africaine et élégance contemporaine.',
      en: 'Your Goal, Your Mindset: Shine. Handcrafted footwear uniting African heritage and contemporary elegance.',
    },
    heroPrimaryCta: { fr: 'Découvrir la Maison', en: 'Discover the House' },
    heroSecondaryCta: { fr: 'Voir la collection', en: 'Explore collection' },
    heroOriginNote: {
      fr: 'Abidjan · Paris / Cuir pleine fleur / Façonné à la main',
      en: 'Abidjan · Paris / Full-grain leather / Handcrafted',
    },
    heroImage: BRAND_HERO_SAVOIR_FAIRE,
    pillars: [
      { value: '100 %', label: { fr: 'Cuir pleine fleur véritable', en: 'Genuine full-grain leather' } },
      { value: 'Abidjan', label: { fr: 'Savoir-faire artisanal ivoirien', en: 'Ivorian master craftsmanship' } },
      { value: 'Paris', label: { fr: 'Direction artistique & exigence', en: 'Creative direction & precision' } },
      { value: '3 sem.', label: { fr: 'Confection & livraison max.', en: 'Production & delivery max.' } },
    ],
    philosophyKicker: { fr: 'Notre Philosophie', en: 'Our Philosophy' },
    philosophyTitle: { fr: 'L’élégance qui traverse les saisons', en: 'Elegance beyond passing trends' },
    philosophyBody: {
      fr: "Nous croyons que l'excellence réside dans l'authenticité et l'originalité. Pour nos clients, que nous appelons nos « Astres » car ils rayonnent par leur élégance et leur singularité, nous concevons des créations qui transcendent les tendances éphémères et offrent un morceau d'Afrique dans chaque confection. Notre promesse : des souliers d'une qualité supérieure, une histoire inspirante et l'occasion d'incarner la « Black Excellence ».",
      en: 'We believe that true excellence lies in authenticity and originality. For our clients, whom we proudly call our "Stars" as they radiate elegance and distinction, we craft pieces that transcend ephemeral trends and offer a piece of Africa in every creation. Our promise: superior quality footwear, an inspiring story, and the opportunity to embody "Black Excellence".',
    },
    philosophyImage: BRAND_PHILOSOPHIE_IMAGE,
    valuesKicker: { fr: 'Nos Valeurs', en: 'Our Values' },
    valuesTitle: { fr: 'Trois principes fondateurs', en: 'Three guiding principles' },
    valuesSubtitle: {
      fr: 'Chaque décision de création, du choix de la peau jusqu’à la patine finale, répond à la même exigence.',
      en: 'Every design choice, from leather selection to final burnishing, upholds the same standard.',
    },
    values: [
      {
        title: { fr: 'L’Esthétisme Éloquent', en: 'Eloquent Aestheticism' },
        text: {
          fr: "En quête d'excellence et d'élégance authentique, nous avons fait du « 100 % cuir » notre signature, alliant confort absolu, finesse et distinction.",
          en: 'In pursuit of excellence and authentic elegance, we have made "100% leather" our trademark, combining comfort, finesse and grace.',
        },
      },
      {
        title: { fr: 'Engagement durable', en: 'Lasting commitment' },
        text: {
          fr: 'Nous nous engageons dans des méthodes de confection éthiques et durables, respectueuses des artisans et des matériaux nobles, pour un impact positif.',
          en: 'We evolve toward ethical and sustainable production practices, respectful of the environment and local communities, for a positive long-term impact.',
        },
      },
      {
        title: { fr: 'Rigueur artisanale', en: 'Artisanal rigor' },
        text: {
          fr: "Portés par l'exigence du détail et l'audace créative, nous veillons avec une rigueur absolue au respect de nos procédés de fabrication artisanale.",
          en: 'Driven by the desire to lead innovation in African craftsmanship, we meticulously ensure respect for every step of our manufacturing process.',
        },
      },
    ],
    visionKicker: { fr: 'Notre Engagement', en: 'Our Commitment' },
    visionTitle: { fr: 'Notre Vision', en: 'Our Vision' },
    visionBody: {
      fr: "Astrani est le résultat d'une volonté profonde de promouvoir la « Black Excellence », afin de rendre hommage à la Terre Mère, notre chère Afrique, en valorisant son savoir-faire d'exception sur la scène internationale. Nous aspirons à devenir une référence majeure du soulier haut de gamme et un modèle entrepreneurial de « success-story made by Africa ».",
      en: 'ASTRANI is born from a profound desire to champion "Black Excellence", paying tribute to the Motherland, our beloved Africa, by elevating its exceptional craftsmanship on the international stage. We aspire to become a leading reference in premium footwear and an entrepreneurial model of a "success story made by Africa".',
    },
    visionImage: BRAND_VISION_IMAGE,
    storyKicker: { fr: 'Les Origines', en: 'The Origins' },
    storyTitle: { fr: 'Notre Histoire', en: 'Our Story' },
    storyBody: {
      fr: "Astrani est l'histoire de deux juristes africains, Paul et André, qui, animés par leur passion pour l'élégance et leur désir de valoriser l'artisanat africain, ont fondé une maison de souliers mêlant tradition et modernité. De leur parcours académique à Paris est née une amitié solide et une vision partagée.",
      en: 'ASTRANI is the story of two African legal professionals, Paul and André, whose shared passion for elegance and African craftsmanship led them to found a premium footwear house bridging heritage and contemporary design. Their academic journey in Paris fostered an enduring friendship and a unified vision.',
    },
    storySignature: { fr: '— Paul & André, fondateurs', en: '— Paul & André, founders' },
    storyImage: BRAND_HISTOIRE_IMAGE,
    ctaKicker: { fr: 'Maison ASTRANI', en: 'House of ASTRANI' },
    ctaTitle: {
      fr: 'Découvrez nos créations en cuir pleine fleur',
      en: 'Explore our full-grain leather creations',
    },
    ctaBody: {
      fr: 'Besoin d’un conseil pointure ou d’une commande personnalisée ? Notre conciergerie vous accompagne directement.',
      en: 'Need sizing advice or a bespoke order? Our concierge is ready to assist you directly.',
    },
    ctaButton: { fr: 'Voir la collection', en: 'Explore collection' },
    ctaWhatsappMessage: {
      fr: 'Bonjour ASTRANI, je souhaite en savoir plus sur vos créations.',
      en: 'Hello ASTRANI, I would like to learn more about your creations.',
    },
  },
  footerConfig: {
    tagline: {
      fr: 'Votre objectif, votre état d’esprit : Brillez.',
      en: 'Your Goal, Your Mindset : Shine.',
    },
    description: {
      fr: "Souliers et mocassins d'exception en cuir véritable, façonnés à la main en Côte d'Ivoire — incarnant la Black Excellence.",
      en: "Exceptional genuine leather footwear and loafers handcrafted in Côte d'Ivoire — embodying Black Excellence.",
    },
    newsletterHeading: { fr: 'Newsletter', en: 'Newsletter' },
    newsletterDescription: {
      fr: 'Recevez nos nouvelles créations, éditions limitées et récits d’atelier.',
      en: 'Receive our new releases, limited editions, and atelier stories.',
    },
    socialLinks: [
      { id: 'soc-ig', platform: 'Instagram', url: 'https://www.instagram.com/astranishoes?igsh=MTFlczdpZ2hoeTdzZA==' },
      { id: 'soc-fb', platform: 'Facebook', url: 'https://www.facebook.com/share/1GQ6yhrtCD/?mibextid=wwXIfr' },
      { id: 'soc-li', platform: 'LinkedIn', url: 'https://www.linkedin.com/company/astranigroup/' },
    ],
    copyright: {
      fr: '© Astrani SARL. Tous droits réservés.',
      en: '© Astrani SARL. All rights reserved.',
    },
    colBoutiqueTitle: { fr: 'Boutique', en: 'Boutique' },
    colMaisonTitle: { fr: 'La Maison', en: 'The House' },
    colHelpTitle: { fr: 'Aide & Services', en: 'Help & Services' },
    colPreferencesTitle: { fr: 'Préférences', en: 'Preferences' },
  },
  cookieConfig: {
    badge: { fr: 'Cookies & Confidentialité · RGPD', en: 'Cookies & Privacy · GDPR' },
    bannerText: {
      fr: 'Nous utilisons des cookies strictement nécessaires au fonctionnement du site (panier, session, sécurité). Avec votre accord, nous activons aussi les cookies de performance et les cookies fonctionnels.',
      en: 'We use strictly necessary cookies to operate the site (bag, session, security). With your consent, we also enable performance and functional cookies.',
    },
    retentionDays: 30,
    acceptAllLabel: { fr: 'Tout accepter', en: 'Accept all' },
    rejectAllLabel: { fr: 'Tout refuser', en: 'Reject all' },
    customizeLabel: { fr: 'Personnaliser', en: 'Customize' },
    saveLabel: { fr: 'Enregistrer', en: 'Save choices' },
    modalTitle: { fr: 'Gestion des cookies', en: 'Cookie preferences' },
    modalDescription: {
      fr: 'Trois types de cookies peuvent être déposés lors de votre visite : les cookies strictement nécessaires (toujours actifs), les cookies de performance et les cookies fonctionnels (optionnels).',
      en: 'Three types of cookies may be used during your visit: strictly necessary cookies (always active), performance cookies, and functional cookies (optional).',
    },
    essentialTitle: {
      fr: 'A. Cookies strictement nécessaires',
      en: 'A. Strictly necessary cookies',
    },
    essentialDescription: {
      fr: 'Indispensables à la navigation, aux zones sécurisées, au panier et à la protection contre les attaques malveillantes.',
      en: 'Essential for browsing, secure areas, your shopping bag, and protection against malicious attacks.',
    },
    analyticsTitle: {
      fr: 'B. Cookies de performance',
      en: 'B. Performance cookies',
    },
    analyticsDescription: {
      fr: 'Informations agrégées et anonymisées sur les pages consultées, les liens cliqués et l’appareil utilisé afin d’améliorer le site.',
      en: 'Aggregated, anonymized insights on pages viewed, links clicked, and device details to improve the site.',
    },
    marketingTitle: {
      fr: 'C. Cookies fonctionnels',
      en: 'C. Functional cookies',
    },
    marketingDescription: {
      fr: 'Mémorisation de vos choix passés (langue préférée, consentement cookies, préférences de connexion et d’affichage).',
      en: 'Remembers your previous choices (preferred language, cookie consent, login and display preferences).',
    },
  },
};

export const INITIAL_PROMO_CODES: PromoCode[] = [
  {
    id: 'ALUMNISABC1',
    code: 'ALUMNISABC1',
    description: 'ASTRANI ABC — -15 % Alumni',
    type: 'percentage',
    value: 15,
    minCartEur: 0,
    expiryDate: '2027-04-30',
    isActive: true,
  },
  {
    id: 'ACTIFSABC1',
    code: 'ACTIFSABC1',
    description: 'ABC — -20 % Membres actifs',
    type: 'percentage',
    value: 20,
    minCartEur: 0,
    expiryDate: '2027-04-30',
    isActive: true,
  },
  {
    id: 'ADHERENTSABC1',
    code: 'ADHERENTSABC1',
    description: 'ABC ASTRANI — -20 % Adhérents',
    type: 'percentage',
    value: 20,
    minCartEur: 0,
    expiryDate: '2027-04-30',
    isActive: true,
  },
];

export const INITIAL_PROMOTIONS: PromotionCampaign[] = [];

export const INITIAL_CMS_PAGES: CmsPage[] = [
  {
    id: 'mentions-legales',
    slug: 'mentions-legales',
    title: { fr: 'Mentions légales', en: 'Legal Notice' },
    subtitle: {
      fr: 'Informations d’identification de la société ASTRANI SARL',
      en: 'Corporate identification for ASTRANI SARL',
    },
    sections: [
      {
        heading: { fr: '1. Éditeur du site', en: '1. Website Publisher' },
        body: {
          fr: "Le site internet group-astrani.com est édité par la société ASTRANI, Société à Responsabilité Limitée (SARL) au capital social de 5 000 000 F CFA.\n\n• Dénomination sociale : ASTRANI\n• Forme juridique : SARL\n• Capital social : 5 000 000 F CFA\n• N° RCCM : CI-ABJ-03-2024-B12-00479 (Tribunal de Commerce d'Abidjan)\n• Siège social : Abidjan, Commune de Yopougon Niangon Lokoa, Lot 1003, Ilot 116, Section LP, Titre Foncier 21161, 21 BP 1831 Abidjan 21, Côte d'Ivoire\n• Activité : Création, confection et commercialisation de souliers, mocassins et accessoires d'exception\n• Email : contact@group-astrani.com\n• Téléphone & WhatsApp : +225 07 78 09 87 10",
          en: "The website group-astrani.com is published by ASTRANI SARL, a limited liability company with a share capital of 5,000,000 F CFA.\n\n• Legal name: ASTRANI\n• Legal form: SARL\n• Share capital: 5,000,000 F CFA\n• RCCM Registration: CI-ABJ-03-2024-B12-00479 (Abidjan Commercial Court)\n• Head Office: Abidjan, Yopougon Niangon Lokoa, Lot 1003, Ilot 116, Section LP, Land Title 21161, 21 BP 1831 Abidjan 21, Côte d'Ivoire\n• Activity: Design, manufacturing and sale of exceptional loafers, footwear and accessories\n• Email: contact@group-astrani.com\n• Phone & WhatsApp: +225 07 78 09 87 10",
        },
      },
      {
        heading: { fr: '2. Direction de la publication', en: '2. Publishing Director' },
        body: {
          fr: "Directeur de la publication : M. KOUAKOU Kouassi Simon, en sa qualité de Gérant d'ASTRANI SARL.",
          en: 'Publishing Director: Mr. KOUAKOU Kouassi Simon, Managing Director of ASTRANI SARL.',
        },
      },
      {
        heading: { fr: '3. Propriété intellectuelle', en: '3. Intellectual property' },
        body: {
          fr: "L'intégralité du site group-astrani.com (structure, charte graphique, textes, logos, photographies, vidéos, identité visuelle et modèles de souliers) constitue une œuvre de l'esprit protégée par les législations relatives à la propriété intellectuelle et aux droits d'auteur. Toute reproduction ou exploitation sans l'accord préalable écrit d'ASTRANI SARL est strictement interdite.",
          en: 'All content on this site (structure, graphic design, texts, logos, photographs, videos, visual identity and shoe designs) is protected by intellectual property and copyright laws. Any reproduction or exploitation without prior written consent from ASTRANI SARL is strictly prohibited.',
        },
      },
      {
        heading: { fr: '4. Droit applicable', en: '4. Applicable Law' },
        body: {
          fr: "Le présent site et ses mentions légales sont régis par le droit en vigueur en République de Côte d'Ivoire et les dispositions de l'OHADA. Tout litige relève de la compétence exclusive des juridictions d'Abidjan.",
          en: "This website and its legal notice are governed by the laws of the Republic of Côte d'Ivoire and OHADA provisions. Any dispute falls under the exclusive jurisdiction of the courts of Abidjan.",
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'politique-confidentialite',
    slug: 'politique-confidentialite',
    title: { fr: 'Politique de confidentialité', en: 'Privacy Policy' },
    subtitle: {
      fr: 'Protection des données personnelles — Loi ivoirienne N°2013-450 & RGPD',
      en: 'Personal data protection — Ivorian Law No. 2013-450 & GDPR',
    },
    sections: [
      {
        heading: { fr: 'I. Cadre réglementaire', en: 'I. Regulatory framework' },
        body: {
          fr: "ASTRANI met tout en œuvre pour assurer le respect de votre vie privée conformément à la loi ivoirienne N°2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel et au Règlement Général sur la Protection des Données (RGPD) du 27 avril 2016.",
          en: 'ASTRANI is committed to protecting your privacy in compliance with Ivorian Law No. 2013-450 of June 19, 2013 on personal data protection and the European General Data Protection Regulation (GDPR) of April 27, 2016.',
        },
      },
      {
        heading: { fr: 'II. Données collectées & finalités', en: 'II. Data collected & purposes' },
        body: {
          fr: "Nous collectons vos données directement auprès de vous (client, ancien client, prospect, partenaire) pour :\n• La gestion des commandes, livraisons, retours et demandes de renseignements (intérêt légitime / exécution du contrat) ;\n• L'amélioration de la connaissance client et de nos créations (intérêt légitime) ;\n• La prospection commerciale par voie électronique (consentement explicite, conservé 3 ans après la fin de la relation commerciale).",
          en: 'We collect your data directly from you (customer, former customer, prospect, partner) for:\n• Order management, shipping, returns, and support inquiries (contract execution / legitimate interest);\n• Improving customer experience and product quality (legitimate interest);\n• Electronic commercial outreach (explicit consent, retained up to 3 years after the last interaction).',
        },
      },
      {
        heading: { fr: 'III. Sécurité & vos droits', en: 'III. Security & your rights' },
        body: {
          fr: "ASTRANI prend toutes les mesures nécessaires pour renforcer la sécurité de vos données personnelles. Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation et d'opposition à la prospection commerciale en écrivant à : contact@group-astrani.com.",
          en: 'ASTRANI implements technical and organizational safeguards to protect your personal data. You may exercise your rights of access, rectification, erasure, restriction, and objection by contacting: contact@group-astrani.com.',
        },
      },
      {
        heading: { fr: 'IV. Réclamation auprès de l’ARTCI', en: 'IV. Complaint to ARTCI' },
        body: {
          fr: "Si vous estimez que vos droits ne sont pas respectés après nous avoir contactés, vous pouvez adresser une réclamation à l'ARTCI : Abidjan – Marcory Anoumanbo, 18 BP 2203 Abidjan 18 – Côte d'Ivoire · +225 20 34 43 73 · courrier@artci.ci · www.artci.ci.",
          en: "If you believe your rights are not respected after contacting us, you may file a complaint with ARTCI: Abidjan – Marcory Anoumanbo, 18 BP 2203 Abidjan 18 – Côte d'Ivoire · +225 20 34 43 73 · courrier@artci.ci · www.artci.ci.",
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'cookies',
    slug: 'cookies',
    title: { fr: 'Politique de cookies', en: 'Cookie Policy' },
    subtitle: {
      fr: 'Utilisation des cookies et autres traceurs lors de votre visite sur notre site',
      en: 'Use of cookies and other trackers during your visit to our website',
    },
    sections: [
      {
        heading: {
          fr: 'Utilisation des cookies et autres traceurs lors de votre visite sur notre site',
          en: 'Use of cookies and other trackers during your visit',
        },
        body: {
          fr: "Pour permettre aux utilisateurs du site de bénéficier des services proposés par le site tels que la consultation de produits, l'inscription à certains services (newsletters, création de compte personnel, etc.), de l’optimisation de son utilisation, le site utilise des cookies et autres traceurs.\n\nVous pouvez à tout moment désactiver les cookies auxquels vous avez consenti, et ce gratuitement, à partir des possibilités de désactivation qui vous sont offertes et rappelées ci-après.",
          en: 'To allow visitors to benefit from the services offered on the website — such as browsing products, subscribing to services (newsletters, creating a personal account, etc.), and optimizing site usage — the site uses cookies and other trackers.\n\nYou may disable cookies to which you have consented at any time, free of charge, using the opt-out options provided and outlined below.',
        },
      },
      {
        heading: { fr: 'Qu’est-ce qu’un cookie ?', en: 'What is a cookie?' },
        body: {
          fr: "Le terme « cookie » recouvre différents traceurs pouvant être déposés ou lus sur votre ordinateur, tablette ou smartphone lors de la consultation d'un site internet, d’une publicité ou de l'utilisation d'un logiciel par exemple.\n\nLes cookies vont être utilisés pour reconnaître votre navigateur pendant la durée de validité du cookie concerné et renvoyer au site certaines informations (par exemple un identifiant de session ou le choix d’une langue).\n\nSeul l'émetteur du cookie concerné est susceptible de lire ou de modifier les informations qui y sont contenues.\n\nIl existe différents types de cookies :\n\n• des cookies de session qui disparaissent dès que vous quittez le site ;\n• des cookies permanents qui demeurent sur votre équipement terminal jusqu’à expiration de leur durée de vie ou jusqu’à ce que vous les supprimiez à l’aide des fonctionnalités de votre navigateur.\n\nVous êtes informé que, lors de vos visites sur ce site, des cookies peuvent être installés sur votre équipement terminal.\n\nLes catégories de données collectées par l’intermédiaire de ces cookies sont les suivantes :\n\n• Identifiant unique associé à la session de navigation sur notre Site,\n• Adresse IP et identifiant de l’Espace Client.",
          en: 'The term "cookie" covers various trackers that may be stored on or read from your computer, tablet, or smartphone when visiting a website, viewing an advertisement, or using software.\n\nCookies are used to recognize your browser during the validity period of the cookie concerned and send certain information back to the site (for example, a session identifier or language preference).\n\nOnly the issuer of the cookie is able to read or modify the information contained in it.\n\nThere are different types of cookies:\n\n• session cookies, which disappear as soon as you leave the site;\n• persistent cookies, which remain on your device until they expire or until you delete them using your browser settings.\n\nPlease note that during your visits to this website, cookies may be installed on your device.\n\nThe categories of data collected through these cookies are:\n\n• Unique identifier associated with your browsing session on our Site,\n• IP address and Customer Account identifier.',
        },
      },
      {
        heading: { fr: 'Comment utilisons-nous les cookies ?', en: 'How do we use cookies?' },
        body: {
          fr: "Actuellement, trois types de cookies peuvent être générés lorsque vous naviguez sur notre site : les cookies strictement nécessaires, les cookies de performance, les cookies fonctionnels.\n\nA. Cookies strictement nécessaires.\nCes cookies sont indispensables pour vous permettre de naviguer sur le site Internet et d’utiliser ses fonctionnalités, telles que l’accès aux zones sécurisées du site. Les cookies qui permettent aux boutiques en ligne de conserver vos articles dans votre panier pendant vos achats constituent un exemple de cookies strictement nécessaires, tout comme ceux qui protègent le site contre les attaques malveillantes.\nCes cookies étant nécessaires au fonctionnement du site Internet, l’outil de gestion des cookies ne vous permet pas de les refuser. Vous pouvez toutefois les désactiver dans les paramètres de votre navigateur. Ces cookies sont essentiels au bon fonctionnement du site. Si vous choisissez de désactiver ces cookies pour ce site, les fonctionnalités de celui-ci peuvent être considérablement réduites.\n\nB. Cookies de performance.\nCes cookies recueillent des informations sur la manière dont vous utilisez un site Internet, par exemple les pages que vous avez consultées et les liens sur lesquels vous avez cliqué. Aucune de ces informations ne peut être utilisée pour vous identifier. Elles sont toutes agrégées et, par conséquent, anonymisées. Leur seul objectif est d’améliorer les fonctionnalités du site Internet. Cela inclut les cookies provenant de services d’analyse tiers, à condition que ces cookies soient destinés à l’usage exclusif du propriétaire du site Internet consulté.\nLes informations statistiques sont utilisées pour améliorer notre site. Nous suivons, par exemple :\n\n• le nombre de visiteurs de chaque page ;\n• les données techniques relatives à l’appareil utilisé pour naviguer sur le site (telles que la version du navigateur et du système d’exploitation, et la taille de l’écran) : de mémoriser les préférences d'affichage de votre navigateur (langue utilisée, paramètres d'affichage, système d’exploitation utilisé, etc.) et d’adapter la présentation du site lors de vos visites, selon les matériels et logiciels de visualisation ou de lecture que comporte votre équipement terminal et qui sont utilisés pour la navigation sur notre site.\n\nCes cookies n’étant pas strictement nécessaires au fonctionnement du site Internet, l’outil de gestion des cookies vous permet de les refuser à tout moment. Cela peut toutefois limiter notre capacité à offrir la meilleure expérience possible aux clients.\n\nC. Cookies fonctionnels.\nCes cookies permettent à un site Internet de mémoriser les choix que vous avez faits par le passé, tels que votre langue préférée, le fait que vous ayez accepté les cookies, votre nom d’utilisateur et votre mot de passe afin que vous puissiez vous connecter automatiquement.\nCes cookies n’étant pas strictement nécessaires au fonctionnement du site Internet, l’outil de gestion des cookies vous permet de les refuser à tout moment. Cela peut toutefois nuire à votre expérience du site Internet.",
          en: 'Currently, three types of cookies may be generated when you browse our website: strictly necessary cookies, performance cookies, and functional cookies.\n\nA. Strictly necessary cookies.\nThese cookies are essential to allow you to browse the website and use its features, such as accessing secure areas of the site. Cookies that allow online stores to keep items in your shopping bag while you shop are an example of strictly necessary cookies, as are those that protect the site against malicious attacks.\nBecause these cookies are required for the website to operate, the cookie management tool does not allow you to refuse them. However, you may disable them in your browser settings. If you choose to disable these cookies, site functionality may be significantly reduced.\n\nB. Performance cookies.\nThese cookies collect information about how you use a website, such as which pages you visit and which links you click. None of this information can be used to identify you; it is all aggregated and therefore anonymized. Its sole purpose is to improve website functionality. This includes cookies from third-party analytics services, provided they are exclusively used by the website owner.\nStatistical data is used to improve our website. For example, we track:\n\n• the number of visitors to each page;\n• technical data relating to the device used to browse the site (such as browser and operating system version, and screen size), to remember your browser display preferences (language, display settings, operating system, etc.) and adapt the presentation of the site during your visits.\n\nBecause these cookies are not strictly necessary for the website to function, the cookie management tool lets you decline them at any time. However, doing so may limit our ability to provide the best possible customer experience.\n\nC. Functional cookies.\nThese cookies allow a website to remember choices you have made in the past, such as your preferred language, whether you accepted cookies, and your login preferences so you can sign in automatically.\nBecause these cookies are not strictly necessary for the website to function, the cookie management tool lets you decline them at any time. However, doing so may affect your experience on the website.',
        },
      },
      {
        heading: {
          fr: 'Comment exercer ou modifier mes choix quant à l’utilisation des cookies ?',
          en: 'How can I exercise or change my cookie choices?',
        },
        body: {
          fr: "Lors de votre première visite sur nos sites Internet, il vous sera demandé d’accepter ou de refuser les cookies. L’objectif est de permettre au site de mémoriser vos préférences (telles que votre nom d’utilisateur, votre langue, etc.) pendant une certaine durée. Ainsi, vous n’avez pas à les saisir de nouveau lorsque vous parcourez le site au cours de la même visite.\n\nVous pouvez modifier vos préférences à tout moment en cliquant sur le lien « Gérer les cookies » en bas de chaque page ou supprimer les cookies à l’aide de l’outil fourni par votre navigateur. Vous êtes informés, qu’en cas de refus exprimé pour le dépôt de certains cookies, nous ne pouvons être en mesure de vous proposer des services personnalisés.\n\nSachez que si vous acceptez l’utilisation des cookies, cette acceptation sera déposée sur votre équipement.\n\nSi vous ne souhaitez pas que des cookies soient installés ou lus sur votre équipement terminal, un cookie de refus sera déposé sur votre équipement, afin que ASTRANI enregistre l’information selon laquelle vous vous êtes opposé à l’utilisation de cookies. Si vous supprimez ce cookie de refus, il ne sera plus possible de vous identifier comme ayant refusé l’utilisation de cookies. Nous vous demanderons alors d’exprimer à nouveau vos préférences en matière de cookies.\n\nDe même, lorsque vous acceptez le dépôt de cookies, un cookie de consentement est installé.\n\nVos choix en matière de cookies sont enregistrés pendant 1 mois à compter du dépôt de cookie considéré sur votre terminal. Passé ce délai, ASTRANI sollicitera de nouveau votre accord pour le dépôt de cookies.",
          en: 'During your first visit to our website, you will be asked to accept or refuse cookies. The goal is to allow the site to remember your preferences (such as username, language, etc.) for a set period so you do not have to re-enter them during the same visit.\n\nYou can change your preferences at any time by clicking the "Manage cookies" link at the bottom of each page, or delete cookies using your browser tools. Please note that if you refuse certain cookies, we may not be able to provide personalized services.\n\nIf you accept cookies, your consent will be stored on your device.\n\nIf you do not want cookies installed or read on your device, a refusal cookie will be stored so that ASTRANI records your objection. If you delete that refusal cookie, it will no longer be possible to recognize that you opted out, and we will ask you to express your preferences again.\n\nLikewise, when you accept cookies, a consent cookie is stored.\n\nYour cookie choices are saved for 1 month from the date the cookie is stored on your device. After that period, ASTRANI will request your consent again.',
        },
      },
      {
        heading: {
          fr: 'Partage de l’utilisation de votre terminal avec d’autres personnes',
          en: 'Sharing your device with other people',
        },
        body: {
          fr: "Si votre terminal est utilisé par plusieurs personnes et lorsqu'un même terminal dispose de plusieurs logiciels de navigation, nous ne pouvons pas nous assurer de manière certaine que les services correspondent bien à votre propre utilisation de cet équipement terminal et non à celle d'un autre utilisateur de cet équipement terminal.\n\nLe partage avec d'autres personnes de l'utilisation de votre équipement terminal et la configuration des paramètres de votre navigateur à l'égard des cookies et autres traceurs, relèvent de votre libre choix et de votre responsabilité.",
          en: 'If your device is used by multiple people or has multiple web browsers installed, we cannot guarantee that the services provided correspond specifically to your own use rather than that of another user of that device.\n\nSharing your device with others and configuring your browser settings regarding cookies and other trackers are solely your choice and responsibility.',
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'cgv',
    slug: 'cgv',
    title: { fr: 'Conditions Générales de Vente', en: 'Terms & Conditions of Sale' },
    subtitle: {
      fr: 'Modalités de commande, paiement, fabrication, livraison et garanties — ASTRANI SARL',
      en: 'Ordering, payment, crafting, delivery and warranty terms — ASTRANI SARL',
    },
    sections: [
      {
        heading: { fr: 'Préambule & Objet', en: 'Preamble & Purpose' },
        body: {
          fr: "Les présentes Conditions Générales de Vente régissent les relations entre ASTRANI SARL (capital 5 000 000 F CFA, Abidjan, Yopougon Niangon Lokoa, RCCM CI-ABJ-03-2024-B12-00479) et toute personne commandant sur https://group-astrani.com/ ou via WhatsApp Business.",
          en: 'These Terms of Sale govern all transactions between ASTRANI SARL (share capital 5,000,000 F CFA, Abidjan, Yopougon Niangon Lokoa, RCCM CI-ABJ-03-2024-B12-00479) and any customer ordering via https://group-astrani.com/ or WhatsApp Business.',
        },
      },
      {
        heading: { fr: 'Caractéristiques, Prix & Paiement', en: 'Products, Pricing & Payment' },
        body: {
          fr: "Chaque modèle est présenté avec ses caractéristiques essentielles (cuir, semelle, fabrication artisanale). Les prix sont affichés en FCFA, EUR, USD ou GBP. La validation d'une commande entraîne l'obligation de paiement par carte bancaire, Mobile Money ou lien sécurisé.",
          en: 'Each model lists essential characteristics (leather, sole, handcrafted construction). Prices are shown in FCFA, EUR, USD or GBP. Placing an order entails a payment obligation via card, Mobile Money, or secure payment link.',
        },
      },
      {
        heading: { fr: 'Fabrication, Retrait & Livraison', en: 'Crafting, Pickup & Delivery' },
        body: {
          fr: "Nos souliers étant façonnés avec le plus grand soin, le délai de fabrication et de livraison est de 3 semaines maximum selon la zone géographique. Les commandes peuvent être livrées à l'adresse indiquée par le Client ou mises à disposition en point de retrait.",
          en: 'Because our footwear is crafted with great care, production and delivery take up to 3 weeks maximum depending on destination. Orders can be shipped to your address or collected at an approved pickup point.',
        },
      },
      {
        heading: { fr: 'Droit de rétractation & Garanties', en: 'Right of Withdrawal & Warranties' },
        body: {
          fr: "Conformément aux CGV ASTRANI, le Client dispose d'un délai de dix (10) jours (porté à 14 jours calendaires pour les consommateurs résidant dans l'Union européenne) pour exercer son droit de rétractation sur tout article non porté dans son emballage d'origine. Le Vendeur demeure tenu des garanties légales de conformité et contre les vices cachés.",
          en: 'Customers have ten (10) days (extended to 14 calendar days for consumers residing in the European Union) to return unworn items in original packaging. The Seller remains bound by statutory conformity and hidden defect warranties.',
        },
      },
      {
        heading: { fr: 'Relation Client & Droit applicable', en: 'Customer Service & Governing Law' },
        body: {
          fr: "Service Client : +225 07 78 09 87 10 / +225 01 03 06 86 05 · Email : contact@group-astrani.com.\nLes présentes CGV sont soumises au droit ivoirien. À défaut d'accord amiable, tout litige sera soumis aux tribunaux compétents du siège social d'ASTRANI à Abidjan.",
          en: "Customer Service: +225 07 78 09 87 10 / +225 01 03 06 86 05 · Email: contact@group-astrani.com.\nThese Terms of Sale are governed by Ivorian law. Failing amicable settlement, disputes fall under the competent courts of Abidjan.",
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'cgu',
    slug: 'cgu',
    title: { fr: 'Conditions Générales d’Utilisation', en: 'Terms of Use' },
    subtitle: {
      fr: 'Règles d’accès et d’utilisation de la plateforme ASTRANI',
      en: 'Access and usage rules for the ASTRANI platform',
    },
    sections: [
      {
        heading: { fr: '1. Compte client', en: '1. Customer account' },
        body: {
          fr: "Chaque utilisateur est responsable de la confidentialité de ses identifiants de connexion et de l’exactitude des informations transmises lors de ses commandes.",
          en: 'Each user is responsible for keeping account credentials confidential and providing accurate order information.',
        },
      },
      {
        heading: { fr: '2. Contenu & disponibilité', en: '2. Content & availability' },
        body: {
          fr: "Le site est accessible 24h/24 et 7j/7 sauf opérations de maintenance. Les avis publiés sont modérés afin de garantir leur authenticité et leur respect.",
          en: 'The site is accessible 24/7 except during maintenance windows. Published reviews are moderated for authenticity and courtesy.',
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'guide-des-tailles',
    slug: 'guide-des-tailles',
    title: { fr: 'Guide des tailles', en: 'Size Guide' },
    subtitle: {
      fr: 'Comment bien choisir votre pointure ASTRANI',
      en: 'How to choose your perfect ASTRANI fit',
    },
    sections: [
      {
        heading: { fr: '1. Mesurer votre pied', en: '1. Measure your foot' },
        body: {
          fr: "Posez une feuille contre un mur et placez votre talon bien à plat contre celui-ci. Tracez un trait devant votre orteil le plus long, puis mesurez la distance en centimètres. Effectuez la mesure en fin de journée, moment où le pied est légèrement plus large.",
          en: 'Place a sheet of paper against a wall and rest your heel flat against it. Mark the tip of your longest toe and measure the distance in centimeters. Measure at the end of the day when your feet are naturally slightly wider.',
        },
      },
      {
        heading: { fr: '2. Conseil de nos artisans', en: '2. Artisan advice' },
        body: {
          fr: "Nos mocassins sont confectionnés en cuir pleine fleur souple qui s'adapte progressivement à la morphologie de votre pied. Si vous hésitez entre deux pointures, choisissez la pointure supérieure ou contactez notre service client sur WhatsApp (+225 07 78 09 87 10).",
          en: 'Our loafers are handcrafted in supple full-grain leather that molds comfortably to your foot over time. If you are between two sizes, opt for the larger one or reach our concierge on WhatsApp (+225 07 78 09 87 10).',
        },
      },
    ],
    isPublished: true,
  },
  {
    id: 'notre-histoire',
    slug: 'notre-histoire',
    title: { fr: 'Notre Histoire', en: 'Our Story' },
    subtitle: {
      fr: 'Deux juristes africains, Paul et André, unis par la passion de l’élégance et de l’artisanat',
      en: 'Two African legal professionals, Paul and André, united by elegance and craftsmanship',
    },
    sections: [
      {
        heading: { fr: 'Les Origines', en: 'The Origins' },
        body: {
          fr: "Astrani est l'histoire de deux juristes africains, Paul et André, qui, animés par leur passion pour l'élégance et leur désir de valoriser l'artisanat africain, ont fondé une maison de souliers mêlant tradition et modernité. De leur parcours académique à Paris est née une amitié solide et une vision partagée.",
          en: 'ASTRANI is the story of two African legal professionals, Paul and André, whose shared passion for elegance and African craftsmanship led them to found a premium footwear house bridging heritage and contemporary design. Their academic journey in Paris fostered an enduring friendship and a unified vision.',
        },
      },
      {
        heading: { fr: 'Notre Philosophie — Nos « Astres »', en: 'Our Philosophy — Our "Stars"' },
        body: {
          fr: "Nous croyons que l'excellence réside dans l'authenticité et l'originalité. Pour nos clients, que nous appelons nos « Astres » car ils rayonnent par leur élégance et leur singularité, nous concevons des créations qui transcendent les tendances éphémères et offrent un morceau d'Afrique dans chaque confection.",
          en: 'We believe that true excellence lies in authenticity and originality. For our clients, whom we proudly call our "Stars" as they radiate elegance and distinction, we craft pieces that transcend ephemeral trends and offer a piece of Africa in every creation.',
        },
      },
      {
        heading: { fr: 'Notre Vision — Black Excellence', en: 'Our Vision — Black Excellence' },
        body: {
          fr: "Astrani est le résultat d'une volonté profonde de promouvoir la « Black Excellence », afin de rendre hommage à la Terre Mère, notre chère Afrique, en valorisant son savoir-faire d'exception sur la scène internationale. Nous aspirons à devenir une référence majeure du soulier haut de gamme et un modèle entrepreneurial de « success-story made by Africa ».",
          en: 'ASTRANI is born from a profound desire to champion "Black Excellence", paying tribute to the Motherland, our beloved Africa, by elevating its exceptional craftsmanship on the international stage. We aspire to become a leading reference in premium footwear and an entrepreneurial model of a "success story made by Africa".',
        },
      },
    ],
    isPublished: true,
  },
];
