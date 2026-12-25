export type Locale = 'fr' | 'en';
export type Currency = 'EUR' | 'XOF' | 'USD' | 'GBP';

export type GenderFilter = 'all' | 'homme' | 'femme' | 'unisex';

export type ProductCategory =
  | 'mocassins'
  | 'richelieus'
  | 'bottes'
  | 'escarpins'
  | 'sandales'
  | 'sacs_accessoires'
  | (string & {});

export type RouteView =
  | 'boutique'
  | 'collection'
  | 'promotions'
  | 'maison'
  | 'partenaires'
  | 'livraison'
  | 'conseil'
  | 'compte'
  | 'page'
  | 'gestion';

export type WarehouseMode = 'abidjan' | 'europe_hub' | 'hybrid';

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface ProductColorway {
  id: string;
  name: LocalizedText;
  hex: string;
  image?: string;
}

export type AtelierSilhouette =
  | 'sandale_homme'
  | 'mocassin_femme'
  | 'sandale_femme'
  | 'porte_cartes';

export interface Product {
  id: string;
  sku: string;
  slug?: string;
  collection: string;
  gender: Exclude<GenderFilter, 'all'>;
  category: ProductCategory;
  subCategory?: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  material: LocalizedText;
  construction: LocalizedText;
  originNote: LocalizedText;
  priceEur: number;
  salePriceEur?: number | null;
  image?: string;
  imagePosition?: string;
  lifestyleImage?: string;
  atelierSilhouette?: AtelierSilhouette;
  colorways: ProductColorway[];
  sizes: string[];
  perks?: LocalizedText[];
  whatsappLink?: string;
  stock: number;
  featured: boolean;
  tag?: LocalizedText;
  hsCode: string;
  weightGrams: number;
}

export interface CartItem {
  key: string;
  productId: string;
  colorwayId: string;
  size: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface AddressEntry {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  countryCode: string;
  isDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  firstname: string;
  lastname: string;
  phone: string;
  addresses: AddressEntry[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderRecord {
  id: string;
  userId?: string;
  reference: string;
  createdAt: string;
  updatedAt?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress?: {
    fullName: string;
    address: string;
    postalCode: string;
    city: string;
    countryCode: string;
    phone: string;
  };
  shippingAddress?: {
    fullName: string;
    address: string;
    postalCode: string;
    city: string;
    countryCode: string;
    phone: string;
  };
  countryCode: string;
  city: string;
  address: string;
  currency: Currency;
  subtotalEur: number;
  discountEur?: number;
  promoCode?: string | null;
  shippingEur: number;
  vatIncludedEur: number;
  totalEur: number;
  paymentMethod: string;
  paymentRail: string;
  dispatchHub: WarehouseMode;
  status: OrderStatus;
  trackingCode: string;
  items: {
    sku: string;
    name: string;
    size: string;
    colorway: string;
    quantity: number;
    unitEur: number;
  }[];
  statusHistory?: OrderStatusHistoryEntry[];
  incoterm: 'DDP' | 'IOSS' | 'DAP' | 'LOCAL';
}

export interface OrderReturn {
  id: string;
  userId: string;
  orderId: string;
  orderReference: string;
  customerEmail?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'refunded';
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minCartEur: number;
  expiryDate?: string | null;
  isActive: boolean;
}

export interface PromotionCampaign {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  badge: LocalizedText;
  promoCode?: string | null;
  imageUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  locale: Locale;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
  createdAt: string;
}

export interface CmsSection {
  heading: LocalizedText;
  body: LocalizedText;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  sections: CmsSection[];
  isPublished: boolean;
}

export interface HeroSlide {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaLabel: LocalizedText;
  image: string;
}

export interface PartnerEntry {
  id: string;
  name: string;
  role: LocalizedText;
  location: string;
}

export interface ReassuranceItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface SizeGuideRow {
  eu: string;
  uk: string;
  us: string;
  cm: string;
}

export interface SizeGuideConfig {
  id: string;
  category: ProductCategory;
  title: LocalizedText;
  note: LocalizedText;
  rows: SizeGuideRow[];
}

export interface CategoryConfig {
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
}

export interface CustomMediaItem {
  id: string;
  label: string;
  group: 'hero' | 'collection' | 'maison' | 'marque' | 'studio';
  src: string;
}

export interface HomeShowcaseConfig {
  iconicKicker: LocalizedText;
  iconicTitle: LocalizedText;
  iconicLinkLabel: LocalizedText;
  iconicSkusAll: string[];
  iconicSkusMen: string[];
  iconicSkusWomen: string[];
  wardrobesKicker: LocalizedText;
  wardrobesTitle: LocalizedText;
  wardrobesSubtitle: LocalizedText;
  menTitle: LocalizedText;
  menSubtitle: LocalizedText;
  menCta: LocalizedText;
  menImage: string;
  womenTitle: LocalizedText;
  womenSubtitle: LocalizedText;
  womenCta: LocalizedText;
  womenImage: string;
  directoryLinks: {
    id: string;
    label: LocalizedText;
    meta: LocalizedText;
    target: GenderFilter;
  }[];
  spotlightKicker: LocalizedText;
  spotlightSku: string;
  spotlightCta: LocalizedText;
  seasonalKicker: LocalizedText;
  seasonalTitle: LocalizedText;
  seasonalLinkLabel: LocalizedText;
  seasonalSkus: string[];
}

export interface CollectionGenderCopy {
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  heroSku?: string;
  heroImage?: string;
}

export interface CollectionPageConfig {
  byGender: Record<GenderFilter, CollectionGenderCopy>;
  interludeKicker: LocalizedText;
  interludeTitle: LocalizedText;
  interludeBody: LocalizedText;
  interludeSku: string;
  interludeImage?: string;
}

export interface BrandPageConfig {
  heroKicker: LocalizedText;
  heroBadge: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroPrimaryCta: LocalizedText;
  heroSecondaryCta: LocalizedText;
  heroOriginNote: LocalizedText;
  heroImage: string;
  pillars: { value: string; label: LocalizedText }[];
  philosophyKicker: LocalizedText;
  philosophyTitle: LocalizedText;
  philosophyBody: LocalizedText;
  philosophyImage: string;
  valuesKicker: LocalizedText;
  valuesTitle: LocalizedText;
  valuesSubtitle: LocalizedText;
  values: { title: LocalizedText; text: LocalizedText }[];
  visionKicker: LocalizedText;
  visionTitle: LocalizedText;
  visionBody: LocalizedText;
  visionImage: string;
  storyKicker: LocalizedText;
  storyTitle: LocalizedText;
  storyBody: LocalizedText;
  storySignature: LocalizedText;
  storyImage: string;
  ctaKicker: LocalizedText;
  ctaTitle: LocalizedText;
  ctaBody: LocalizedText;
  ctaButton: LocalizedText;
  ctaWhatsappMessage: LocalizedText;
}

export interface FooterSocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface FooterConfig {
  tagline: LocalizedText;
  description: LocalizedText;
  newsletterHeading: LocalizedText;
  newsletterDescription: LocalizedText;
  socialLinks: FooterSocialLink[];
  copyright: LocalizedText;
  colBoutiqueTitle: LocalizedText;
  colMaisonTitle: LocalizedText;
  colHelpTitle: LocalizedText;
  colPreferencesTitle: LocalizedText;
}

export interface CookieBannerConfig {
  badge: LocalizedText;
  bannerText: LocalizedText;
  retentionDays: number;
  acceptAllLabel: LocalizedText;
  rejectAllLabel: LocalizedText;
  customizeLabel: LocalizedText;
  saveLabel: LocalizedText;
  modalTitle: LocalizedText;
  modalDescription: LocalizedText;
  essentialTitle: LocalizedText;
  essentialDescription: LocalizedText;
  analyticsTitle: LocalizedText;
  analyticsDescription: LocalizedText;
  marketingTitle: LocalizedText;
  marketingDescription: LocalizedText;
}

export interface SiteSettings {
  heroSlides: HeroSlide[];
  marqueeItems: LocalizedText[];
  flashPromo: {
    isActive: boolean;
    badge: LocalizedText;
    title: LocalizedText;
    ctaLabel: LocalizedText;
    promoCode: string;
  };
  reassuranceItems: ReassuranceItem[];
  partners: PartnerEntry[];
  whatsappNumber: string;
  whatsappTemplate: string;
  contactSubjects: string[];
  maintenanceMode: boolean;
  maintenanceMessage: LocalizedText;
  warehouseMode: WarehouseMode;
  shippingZones: ShippingZoneConfig[];
  complianceItems: ComplianceItem[];
  currencyRates: Record<Currency, number>;
  sizeGuides: SizeGuideConfig[];
  categories?: CategoryConfig[];
  customMedia?: CustomMediaItem[];
  homeShowcase?: HomeShowcaseConfig;
  collectionPage?: CollectionPageConfig;
  brandPage?: BrandPageConfig;
  footerConfig?: FooterConfig;
  cookieConfig?: CookieBannerConfig;
}

export interface ShippingZoneConfig {
  id: string;
  label: LocalizedText;
  countries: LocalizedText;
  codes: string[];
  vatRate: number;
  carrierFromAbidjan: string;
  carrierFromEu: string;
  feeFromAbidjanEur: number;
  feeFromEuEur: number;
  freeThresholdEur: number;
  etaFromAbidjan: LocalizedText;
  etaFromEu: LocalizedText;
  customsRegime: LocalizedText;
}

export interface PaymentProviderSpec {
  id: string;
  name: string;
  category: 'regional_psp' | 'local_aggregator' | 'international_psp' | 'mobile_money';
  ciEligibility: LocalizedText;
  eligibilityStatus: 'direct' | 'indirect' | 'restricted';
  acceptedMethods: string;
  buyerCurrencies: string;
  settlementCurrency: string;
  feesSummary: LocalizedText;
  payoutDelay: LocalizedText;
  refundSupport: LocalizedText;
  recommendedRole: LocalizedText;
  note: LocalizedText;
}

export interface ComplianceItem {
  id: string;
  domain: LocalizedText;
  title: LocalizedText;
  requirement: LocalizedText;
  priority: 'critique' | 'elevee' | 'standard';
  requiresValidation: 'juridique' | 'comptable_fiscal' | 'technique';
  checked: boolean;
}

export interface BuyerPersona {
  id: string;
  name: string;
  archetype: LocalizedText;
  location: LocalizedText;
  age: string;
  income: LocalizedText;
  triggers: LocalizedText;
  barriers: LocalizedText;
  channels: string[];
  avgOrderEur: string;
}

export interface GDPRPreferences {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt?: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  createdAt?: string;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'product_view'
  | 'add_to_cart'
  | 'checkout_start'
  | 'purchase';

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  path: string;
  productId?: string | null;
  productName?: string | null;
  locale: Locale;
  sessionId: string;
  createdAt: string;
}
