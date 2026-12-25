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
    title: { fr: 'Gestion des cookies', en: 'Cookie Management' },
    subtitle: {
      fr: 'Utilisation des cookies et traceurs lors de votre visite sur notre site',
      en: 'Use of cookies and trackers during your visit to our site',
    },
    sections: [
      {
        heading: { fr: '1. Qu’est-ce qu’un cookie ?', en: '1. What is a cookie?' },
        body: {
          fr: "Le terme « cookie » recouvre différents traceurs déposés ou lus sur votre ordinateur, tablette ou smartphone afin de reconnaître votre navigateur pendant leur durée de validité (cookies de session supprimés à la fermeture ou cookies permanents). Les données concernées incluent l'identifiant unique de session, l'adresse IP et l'identifiant de l'Espace Client.",
          en: 'Cookies are small trackers stored on your device to recognize your browser during their validity period (session cookies deleted on close or persistent cookies). Collected categories include session identifiers, IP address, and client account identifiers.',
        },
      },
      {
        heading: { fr: '2. Finalités des cookies', en: '2. Purpose of cookies' },
        body: {
          fr: "• Assurer le fonctionnement essentiel du site (panier, devise, langue, connexion sécurisée) ;\n• Mesurer et analyser la fréquentation pour améliorer l'ergonomie ;\n• Mémoriser vos préférences d'affichage et vos formulaires ;\n• Avec votre accord, personnaliser les offres et communications.",
          en: '• Enable essential site features (cart, currency, language, secure login);\n• Measure and analyze traffic to improve usability;\n• Remember display preferences and form inputs;\n• With your consent, personalize offers and communications.',
        },
      },
      {
        heading: { fr: '3. Exercer ou modifier vos choix', en: '3. Manage your choices' },
        body: {
          fr: "Lors de votre première visite, vous pouvez accepter ou refuser les cookies non essentiels. Vos choix sont conservés pendant 1 mois à compter du dépôt et peuvent être modifiés à tout moment depuis le lien « Gérer mes cookies » en pied de page.",
          en: 'On your first visit, you may accept or decline non-essential cookies. Your preferences are retained for 1 month and can be changed anytime via the "Manage cookies" link in the footer.',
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
