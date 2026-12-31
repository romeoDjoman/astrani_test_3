import { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Cookie,
  Copy,
  Database,
  Download,
  FileText,
  Globe2,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShoppingBag,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadProductImageFromDevice } from '../utils/mediaUpload';
import { fetchPaymentApi } from '../utils/paymentApi';
import {
  addAdminInDb,
  adjustStockForOrderInDb,
  deleteCmsPageInDb,
  deleteNewsletterSubscriberInDb,
  deleteProductInDb,
  deletePromoCodeInDb,
  deletePromotionInDb,
  deleteReviewInDb,
  deleteUserProfileForAdmin,
  fetchAllAdminsForAdmin,
  fetchAllOrdersForAdmin,
  fetchAllPagesForAdmin,
  fetchAllPromoCodesFromDb,
  fetchAllReturnsForAdmin,
  fetchAllReviewsForAdmin,
  fetchAllUsersForAdmin,
  fetchAnalyticsEventsForAdmin,
  fetchContactMessagesForAdmin,
  fetchNewsletterForAdmin,
  fetchPromotionsFromDb,
  removeAdminInDb,
  saveCmsPageToDb,
  savePromoCodeToDb,
  savePromotionToDb,
  saveSiteSettingsToDb,
  seedDefaultsToFirestore,
  setReviewApprovalInDb,
  syncCatalogPricesToFirestore,
  updateContactStatusInDb,
  updateOrderReturnInDb,
  updateOrderStatusInDb,
  upsertProductInDb,
} from '../lib/firestoreService';
import { AnalyticsPanel } from './admin/AnalyticsPanel';
import { UsersAdminsPanel } from './admin/UsersAdminsPanel';
import { formatAdminError, tr } from './admin/adminI18n';
import {
  BrandPageEditor,
  CategoriesEditor,
  CollectionPageEditor,
  CookieConfigEditor,
  FooterEditor,
  getAllMediaOptions,
  HomeShowcaseEditor,
} from './admin/ContentEditors';
import {
  BUYER_PERSONAS,
  COMPETITIVE_BENCHMARK,
  PAYMENT_PROVIDERS,
  SEO_KEYWORDS,
} from '../data/operations';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_CMS_PAGES,
  INITIAL_PROMO_CODES,
  INITIAL_PROMOTIONS,
  MediaAssetItem,
  REPOSITORY_MEDIA_LIBRARY,
} from '../data/defaults';
import {
  AdminRecord,
  AnalyticsEvent,
  CmsPage,
  ContactMessage,
  Currency,
  CustomMediaItem,
  Locale,
  NewsletterSubscriber,
  OrderRecord,
  OrderReturn,
  OrderStatus,
  Product,
  ProductCategory,
  ProductReview,
  PromoCode,
  PromotionCampaign,
  SiteSettings,
  UserProfile,
  WarehouseMode,
} from '../types/astrani';
import {
  CATEGORY_LABELS,
  formatPrice,
  getCategoryLabel,
  ORDER_STATUS_LABELS,
  slugify,
  WAREHOUSE_LABELS,
} from '../utils/format';

interface BackOfficeViewProps {
  locale: Locale;
  onLocaleChange?: (next: Locale) => void;
  currency: Currency;
  products: Product[];
  settings: SiteSettings;
  onProductsChanged: (next: Product[]) => void;
  onSettingsChanged: (next: SiteSettings) => void;
  onPagesChanged: (next: CmsPage[]) => void;
  onPromotionsChanged: (next: PromotionCampaign[]) => void;
  onOpenInvoice: (order: OrderRecord) => void;
  onRefreshStorefront: () => Promise<void>;
}

type AdminSection =
  | 'overview'
  | 'analytics'
  | 'catalog'
  | 'media'
  | 'pagesContent'
  | 'cookies'
  | 'orders'
  | 'returns'
  | 'marketing'
  | 'reviews'
  | 'users'
  | 'community'
  | 'cms'
  | 'settings'
  | 'international';

const NAV_ITEMS: { id: AdminSection; labelFr: string; labelEn: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', labelFr: 'Vue d’ensemble', labelEn: 'Overview', icon: LayoutDashboard },
  { id: 'analytics', labelFr: 'Analytiques', labelEn: 'Analytics', icon: BarChart3 },
  { id: 'catalog', labelFr: 'Catalogue & Catégories', labelEn: 'Catalog & Categories', icon: ShoppingBag },
  { id: 'media', labelFr: 'Hero & Médias', labelEn: 'Hero & Media', icon: ImageIcon },
  { id: 'pagesContent', labelFr: 'Vitrine, Marque & Footer', labelEn: 'Showcase, Brand & Footer', icon: Layers },
  { id: 'cookies', labelFr: 'Cookies & RGPD', labelEn: 'Cookies & GDPR', icon: Cookie },
  { id: 'orders', labelFr: 'Commandes', labelEn: 'Orders', icon: Package },
  { id: 'returns', labelFr: 'Retours clients', labelEn: 'Returns', icon: RotateCcw },
  { id: 'marketing', labelFr: 'Promos & Codes', labelEn: 'Promotions & Codes', icon: Megaphone },
  { id: 'reviews', labelFr: 'Modération avis', labelEn: 'Reviews', icon: Star },
  { id: 'users', labelFr: 'Comptes & Admins', labelEn: 'Accounts & Admins', icon: Users },
  { id: 'community', labelFr: 'Newsletter & Messages', labelEn: 'Newsletter & Messages', icon: Mail },
  { id: 'cms', labelFr: 'Pages CMS', labelEn: 'CMS Pages', icon: FileText },
  { id: 'settings', labelFr: 'Paramètres du site', labelEn: 'Site Settings', icon: Settings },
  { id: 'international', labelFr: 'Paiements, Logistique & Stratégie', labelEn: 'Payments, Logistics & Strategy', icon: Globe2 },
];

const RETURN_STATUS_LABELS: Record<OrderReturn['status'], { fr: string; en: string }> = {
  pending: { fr: 'En attente', en: 'Pending' },
  approved: { fr: 'Approuvé', en: 'Approved' },
  refunded: { fr: 'Remboursé', en: 'Refunded' },
  rejected: { fr: 'Refusé', en: 'Rejected' },
};

const PROMO_CODE_REGEX = /^[A-Z0-9_-]{2,40}$/;

export function BackOfficeView({
  locale,
  onLocaleChange,
  currency,
  products,
  settings,
  onProductsChanged,
  onSettingsChanged,
  onPagesChanged,
  onPromotionsChanged,
  onOpenInvoice,
  onRefreshStorefront,
}: BackOfficeViewProps) {
  const { user, isAdmin, authReady, authError, signIn } = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [returnsList, setReturnsList] = useState<OrderReturn[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(INITIAL_PROMO_CODES);
  const [promotions, setPromotions] = useState<PromotionCampaign[]>(INITIAL_PROMOTIONS);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [pages, setPages] = useState<CmsPage[]>(INITIAL_CMS_PAGES);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [syncingPrices, setSyncingPrices] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<'all' | Product['gender']>('all');
  const [mediaGroup, setMediaGroup] = useState<'all' | MediaAssetItem['group']>('all');
  const [newMedia, setNewMedia] = useState<{ label: string; group: CustomMediaItem['group']; src: string }>({
    label: '',
    group: 'collection',
    src: '',
  });
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [contentTab, setContentTab] = useState<'home' | 'collection' | 'brand' | 'footer'>('home');
  const [newSubject, setNewSubject] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newPromo, setNewPromo] = useState<PromoCode>({
    id: '',
    code: '',
    description: '',
    type: 'percentage',
    value: 10,
    minCartEur: 150,
    expiryDate: '2027-12-31',
    isActive: true,
  });
  const [newCampaign, setNewCampaign] = useState({
    titleFr: '',
    titleEn: '',
    descFr: '',
    descEn: '',
    badgeFr: 'Offre limitée',
    badgeEn: 'Limited offer',
    promoCode: '',
    imageUrl: '/src/assets/brand/hero-134A0573.jpg',
    endDate: '2027-06-30',
  });
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [editingPageIsExisting, setEditingPageIsExisting] = useState(false);
  const [intlTab, setIntlTab] = useState<'payments' | 'logistics' | 'compliance' | 'strategy'>('payments');
  const [gatewayStatus, setGatewayStatus] = useState<{
    stripeConfigured: boolean;
    stripeMode: 'live' | 'test' | 'unconfigured';
    stripeWebhookConfigured: boolean;
    cinetpayConfigured: boolean;
    cinetpayMode?: 'live' | 'test' | 'unconfigured';
    cinetpayWebhookSecretConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const dateLocale = locale === 'fr' ? 'fr-FR' : 'en-GB';
  const allMediaOptions = getAllMediaOptions(draftSettings);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  const fail = (err: unknown) => {
    setErrorMsg(formatAdminError(err, locale));
  };

  const uploadHelper = async (file: File): Promise<string> => {
    if (!user) {
      throw new Error(tr(locale, 'Connexion administrateur requise.', 'Administrator sign-in required.'));
    }
    return uploadProductImageFromDevice(file, user);
  };

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const results = await Promise.allSettled([
        fetchAllOrdersForAdmin(),
        fetchAllReturnsForAdmin(),
        fetchAllPromoCodesFromDb(),
        fetchPromotionsFromDb(),
        fetchAllReviewsForAdmin(),
        fetchNewsletterForAdmin(),
        fetchContactMessagesForAdmin(),
        fetchAllPagesForAdmin(),
        fetchAllUsersForAdmin(),
        fetchAllAdminsForAdmin(),
        fetchAnalyticsEventsForAdmin(500),
      ]);

      const [ordsR, retsR, pcsR, campsR, revsR, subsR, msgsR, pgsR, usrsR, admsR, evtsR] = results;
      const errors: string[] = [];
      const captureErr = (label: string, r: PromiseRejectedResult) => {
        errors.push(`${label}: ${formatAdminError(r.reason, locale)}`);
      };

      if (ordsR.status === 'fulfilled') setOrders(ordsR.value);
      else captureErr(tr(locale, 'Commandes', 'Orders'), ordsR);

      if (retsR.status === 'fulfilled') setReturnsList(retsR.value);
      else captureErr(tr(locale, 'Retours', 'Returns'), retsR);

      if (pcsR.status === 'fulfilled') {
        setPromoCodes(pcsR.value);
      } else {
        setPromoCodes(INITIAL_PROMO_CODES);
        captureErr(tr(locale, 'Codes promo', 'Promo codes'), pcsR);
      }

      if (campsR.status === 'fulfilled') {
        setPromotions(campsR.value);
        onPromotionsChanged(campsR.value);
      } else {
        setPromotions(INITIAL_PROMOTIONS);
        onPromotionsChanged(INITIAL_PROMOTIONS);
        captureErr(tr(locale, 'Campagnes', 'Campaigns'), campsR);
      }

      if (revsR.status === 'fulfilled') setReviews(revsR.value);
      else captureErr(tr(locale, 'Avis', 'Reviews'), revsR);

      if (subsR.status === 'fulfilled') setSubscribers(subsR.value);
      else captureErr('Newsletter', subsR);

      if (msgsR.status === 'fulfilled') setMessages(msgsR.value);
      else captureErr('Messages', msgsR);

      if (pgsR.status === 'fulfilled') {
        const mergedPagesMap = new Map<string, CmsPage>();
        for (const p of INITIAL_CMS_PAGES) mergedPagesMap.set(p.slug, p);
        for (const p of pgsR.value) mergedPagesMap.set(p.slug, p);
        const mergedPages = Array.from(mergedPagesMap.values());
        setPages(mergedPages);
        onPagesChanged(mergedPages);
      } else {
        captureErr('CMS', pgsR);
      }

      if (usrsR.status === 'fulfilled') setUsersList(usrsR.value);
      if (admsR.status === 'fulfilled') setAdminsList(admsR.value);
      if (evtsR.status === 'fulfilled') setAnalyticsEvents(evtsR.value);

      if (errors.length > 0) {
        setErrorMsg(errors.join(' · '));
      }
    } catch (err) {
      fail(err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
      fetchPaymentApi<{
        stripeConfigured: boolean;
        stripeMode: 'live' | 'test' | 'unconfigured';
        stripeWebhookConfigured: boolean;
        cinetpayConfigured: boolean;
        cinetpayMode?: 'live' | 'test' | 'unconfigured';
        cinetpayWebhookSecretConfigured: boolean;
      }>('/api/payments/status.php', '/api/payments/status')
        .then(({ ok, data }) => {
          if (ok && data && typeof data === 'object' && 'cinetpayConfigured' in data) {
            setGatewayStatus(data);
          } else {
            setGatewayStatus(null);
          }
        })
        .catch(() => setGatewayStatus(null));
    }
  }, [isAdmin]);

  if (!authReady) {
    return (
      <div className="max-w-lg mx-auto py-24 px-6 text-center text-[#63554A]">
        {tr(locale, 'Chargement de l’espace Gestion…', 'Loading back-office…')}
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <section className="max-w-[600px] mx-auto px-6 py-20 animate-page-reveal">
        <div className="bg-cream-soft rounded-3xl border border-transparent p-8 sm:p-12 text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#EFE8DC] flex items-center justify-center text-[#965A2B]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
              {tr(locale, 'Back-Office Sécurisé', 'Secured Back-Office')}
            </p>
            <h1 className="font-display text-[32px] text-[#38251A] leading-tight">
              {tr(locale, 'Accès réservé aux administrateurs', 'Administrator access only')}
            </h1>
            <p className="text-[14px] text-[#63554A] leading-relaxed">
              {user
                ? tr(
                    locale,
                    `Connecté en tant que ${user.email}, ce compte ne dispose pas des droits d’administration Firestore. Connectez-vous avec un compte Google administrateur autorisé ou demandez l’ajout de votre UID dans la collection admins.`,
                    `Signed in as ${user.email}, this account does not have Firestore admin rights. Sign in with an authorized Google administrator account or ask to add your UID to the admins collection.`
                  )
                : tr(
                    locale,
                    'Connectez-vous avec un compte Google administrateur autorisé pour gérer le catalogue, les commandes, les promotions et les paramètres.',
                    'Sign in with an authorized Google administrator account to manage the catalog, orders, promotions, and settings.'
                  )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signIn()}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[14px] font-medium hover:bg-[#965A2B] transition-colors cursor-pointer"
          >
            <span>
              {user
                ? tr(locale, 'Changer de compte Google', 'Switch Google account')
                : tr(locale, 'Se connecter avec Google', 'Sign in with Google')}
            </span>
          </button>
          {authError && (
            <div
              role="alert"
              className="rounded-2xl border border-[#965A2B]/30 bg-[#FAF6EE] px-4 py-3 text-left text-[12.5px] leading-relaxed text-[#38251A]"
            >
              {authError.code === 'auth/unauthorized-domain' ? (
                <p>
                  {tr(
                    locale,
                    `Connexion Google bloquée sur ce domaine. Ajoutez « ${authError.domain} » dans Firebase Console → Authentication → Settings → Authorized domains (projet ${authError.projectId}).`,
                    `Google Sign-In is blocked on this domain. Add "${authError.domain}" in Firebase Console → Authentication → Settings → Authorized domains (project ${authError.projectId}).`
                  )}
                </p>
              ) : (
                <p>
                  {tr(
                    locale,
                    `Impossible de vous connecter pour le moment (${authError.code}).`,
                    `Unable to sign in right now (${authError.code}).`
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  const totalRevenueEur = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalEur, 0);
  const pendingReviewsCount = reviews.filter((r) => !r.isApproved).length;
  const openReturnsCount = returnsList.filter((r) => r.status === 'pending').length;

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setConfirmSeed(false);
    try {
      await seedDefaultsToFirestore();
      await onRefreshStorefront();
      await loadAdminData();
      notify(
        tr(
          locale,
          'Base Firestore initialisée avec succès (catalogue, promos, pages CMS et paramètres).',
          'Firestore database initialized successfully (catalog, promos, CMS pages, and settings).'
        )
      );
    } catch (err) {
      fail(err);
    } finally {
      setSeeding(false);
    }
  };

  const handleSyncCatalogPrices = async () => {
    setSyncingPrices(true);
    try {
      const count = await syncCatalogPricesToFirestore();
      await onRefreshStorefront();
      await loadAdminData();
      notify(
        count > 0
          ? tr(
              locale,
              `${count} prix produits mis à jour dans Firestore (sans modifier vos textes, stocks ni paramètres).`,
              `${count} product prices updated in Firestore (texts, stock, and settings untouched).`
            )
          : tr(
              locale,
              'Aucun produit correspondant trouvé dans Firestore. Utilisez « Initialiser la base Firestore » si la base est vide.',
              'No matching products found in Firestore. Use "Initialize Firestore" if the database is empty.'
            )
      );
    } catch (err) {
      fail(err);
    } finally {
      setSyncingPrices(false);
    }
  };

  const handleDeviceImageUpload = async (
    file: File | undefined,
    target: string,
    slideIndex?: number
  ) => {
    if (!file || !user) return;
    setUploadingSlot(target);
    setErrorMsg(null);
    try {
      const uploadedUrl = await uploadProductImageFromDevice(file, user);
      if (target === 'image') {
        setEditingProduct((prev) => (prev ? { ...prev, image: uploadedUrl } : prev));
        notify(
          tr(
            locale,
            'Photo principale importée depuis votre appareil. Cliquez sur « Enregistrer » pour valider.',
            'Main photo uploaded from your device. Click "Save" to confirm.'
          )
        );
      } else if (target === 'lifestyle') {
        setEditingProduct((prev) => (prev ? { ...prev, lifestyleImage: uploadedUrl } : prev));
        notify(
          tr(
            locale,
            'Photo portée importée depuis votre appareil. Cliquez sur « Enregistrer » pour valider.',
            'Lifestyle photo uploaded from your device. Click "Save" to confirm.'
          )
        );
      } else if (target === 'campaign') {
        setNewCampaign((prev) => ({ ...prev, imageUrl: uploadedUrl }));
        notify(
          tr(
            locale,
            'Visuel de campagne importé. Cliquez sur « Publier la campagne » pour enregistrer.',
            'Campaign visual uploaded. Click "Publish campaign" to save.'
          )
        );
      } else if (target.startsWith('slide-') && typeof slideIndex === 'number') {
        setDraftSettings((prev) => {
          const next = [...prev.heroSlides];
          if (next[slideIndex]) next[slideIndex] = { ...next[slideIndex], image: uploadedUrl };
          return { ...prev, heroSlides: next };
        });
        notify(
          tr(
            locale,
            'Image Hero importée. Cliquez sur « Enregistrer les modifications » pour publier.',
            'Hero image uploaded. Click "Save changes" to publish.'
          )
        );
      } else {
        setNewMedia((prev) => ({
          ...prev,
          src: uploadedUrl,
          label: prev.label || file.name.replace(/\.[^.]+$/, '').slice(0, 60),
        }));
        notify(
          tr(
            locale,
            'Image importée ! Cliquez sur « + Ajouter » pour l’enregistrer dans la médiathèque.',
            'Image uploaded! Click "+ Add" to save it to the media library.'
          )
        );
      }
    } catch (err) {
      fail(err);
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSaveSettings = async (next: SiteSettings = draftSettings) => {
    try {
      await saveSiteSettingsToDb(next);
      setDraftSettings(next);
      onSettingsChanged(next);
      notify(tr(locale, 'Paramètres du site enregistrés dans Firestore.', 'Site settings saved to Firestore.'));
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.fr.trim() && !editingProduct.name.en.trim()) {
      setErrorMsg(tr(locale, 'Veuillez saisir au moins un nom de produit.', 'Please enter a product name.'));
      return;
    }
    if (!Number.isFinite(editingProduct.priceEur) || editingProduct.priceEur < 1) {
      setErrorMsg(tr(locale, 'Le prix EUR doit être supérieur ou égal à 1 €.', 'EUR price must be at least €1.'));
      return;
    }
    if (
      editingProduct.salePriceEur !== null &&
      editingProduct.salePriceEur !== undefined &&
      editingProduct.salePriceEur >= editingProduct.priceEur
    ) {
      setErrorMsg(
        tr(
          locale,
          'Le prix promotionnel doit être strictement inférieur au prix normal.',
          'Sale price must be strictly lower than the regular price.'
        )
      );
      return;
    }
    try {
      const baseNameFr = editingProduct.name.fr.trim() || editingProduct.name.en.trim();
      const baseNameEn = editingProduct.name.en.trim() || baseNameFr;
      const prepared: Product = {
        ...editingProduct,
        id: editingProduct.id || slugify(baseNameFr),
        slug: slugify(editingProduct.slug || baseNameFr),
        name: { fr: baseNameFr, en: baseNameEn },
        subtitle: {
          fr: editingProduct.subtitle.fr.trim() || editingProduct.subtitle.en.trim(),
          en: editingProduct.subtitle.en.trim() || editingProduct.subtitle.fr.trim(),
        },
        description: {
          fr: editingProduct.description.fr.trim() || editingProduct.description.en.trim(),
          en: editingProduct.description.en.trim() || editingProduct.description.fr.trim(),
        },
        material: {
          fr: editingProduct.material.fr.trim() || editingProduct.material.en.trim(),
          en: editingProduct.material.en.trim() || editingProduct.material.fr.trim(),
        },
        construction: {
          fr: editingProduct.construction.fr.trim() || editingProduct.construction.en.trim(),
          en: editingProduct.construction.en.trim() || editingProduct.construction.fr.trim(),
        },
        originNote: {
          fr: editingProduct.originNote.fr.trim() || editingProduct.originNote.en.trim(),
          en: editingProduct.originNote.en.trim() || editingProduct.originNote.fr.trim(),
        },
        tag:
          editingProduct.tag?.fr.trim() || editingProduct.tag?.en.trim()
            ? {
                fr: editingProduct.tag.fr.trim() || editingProduct.tag.en.trim(),
                en: editingProduct.tag.en.trim() || editingProduct.tag.fr.trim(),
              }
            : undefined,
      };
      await upsertProductInDb(prepared);
      const exists = products.some((p) => p.id === prepared.id);
      const next = exists
        ? products.map((p) => (p.id === prepared.id ? prepared : p))
        : [prepared, ...products];
      onProductsChanged(next);
      setEditingProduct(null);
      notify(tr(locale, 'Produit sauvegardé dans Firestore.', 'Product saved to Firestore.'));
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProductInDb(id);
      onProductsChanged(products.filter((p) => p.id !== id));
      notify(tr(locale, 'Produit supprimé.', 'Product deleted.'));
    } catch (err) {
      fail(err);
    }
  };

  const downloadCsvFile = (filename: string, headers: string[], rows: (string | number | null | undefined)[][]) => {
    const safeCell = (val: string | number | null | undefined) => {
      const str = String(val ?? '');
      // Mitigate CSV formula injection in spreadsheet tools
      const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const csv = [headers.map(safeCell).join(';'), ...rows.map((r) => r.map(safeCell).join(';'))].join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCatalogCsv = () => {
    downloadCsvFile(
      `astrani-catalogue-${new Date().toISOString().slice(0, 10)}.csv`,
      locale === 'fr'
        ? ['SKU', 'Nom', 'Catégorie', 'Collection', 'Genre', 'Prix EUR', 'Promo EUR', 'Stock']
        : ['SKU', 'Name', 'Category', 'Collection', 'Gender', 'Price EUR', 'Sale EUR', 'Stock'],
      products.map((p) => [
        p.sku,
        p.name[locale] || p.name.fr,
        getCategoryLabel(p.category, locale, draftSettings.categories),
        p.collection,
        p.gender,
        p.priceEur,
        p.salePriceEur ?? '',
        p.stock,
      ])
    );
    notify(tr(locale, 'Catalogue exporté en CSV.', 'Catalog exported as CSV.'));
  };

  const handleExportOrdersCsv = () => {
    downloadCsvFile(
      `astrani-commandes-${new Date().toISOString().slice(0, 10)}.csv`,
      locale === 'fr'
        ? ['Référence', 'Date', 'Client', 'Email', 'Téléphone', 'Ville', 'Pays', 'Sous-total EUR', 'Remise EUR', 'Code promo', 'Livraison EUR', 'Total EUR', 'Devise', 'Paiement', 'Statut', 'Suivi']
        : ['Reference', 'Date', 'Customer', 'Email', 'Phone', 'City', 'Country', 'Subtotal EUR', 'Discount EUR', 'Promo Code', 'Shipping EUR', 'Total EUR', 'Currency', 'Payment', 'Status', 'Tracking'],
      orders.map((o) => [
        o.reference,
        o.createdAt.slice(0, 10),
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.city,
        o.countryCode,
        o.subtotalEur,
        o.discountEur ?? 0,
        o.promoCode ?? '',
        o.shippingEur,
        o.totalEur,
        o.currency,
        o.paymentMethod,
        ORDER_STATUS_LABELS[o.status][locale],
        o.trackingCode,
      ])
    );
    notify(tr(locale, 'Commandes exportées en CSV.', 'Orders exported as CSV.'));
  };

  const handleOrderStatus = async (order: OrderRecord, status: OrderStatus) => {
    try {
      await updateOrderStatusInDb(
        order,
        status,
        tr(
          locale,
          `Statut mis à jour : ${ORDER_STATUS_LABELS[status].fr}`,
          `Status updated: ${ORDER_STATUS_LABELS[status].en}`
        )
      );
      const prevCommitted = ['paid', 'preparing', 'shipped', 'delivered'].includes(order.status);
      const nextCommitted = ['paid', 'preparing', 'shipped', 'delivered'].includes(status);
      let stockNote = '';
      if (!prevCommitted && nextCommitted) {
        const { products: updatedProducts, failedCount } = await adjustStockForOrderInDb(order, -1, products);
        onProductsChanged(updatedProducts);
        stockNote = failedCount > 0
          ? tr(locale, ` (stock ajusté, ${failedCount} erreur(s))`, ` (stock adjusted, ${failedCount} error(s))`)
          : tr(locale, ' (stock décrémenté)', ' (stock deducted)');
      } else if (prevCommitted && status === 'cancelled') {
        const { products: updatedProducts, failedCount } = await adjustStockForOrderInDb(order, 1, products);
        onProductsChanged(updatedProducts);
        stockNote = failedCount > 0
          ? tr(locale, ` (stock réintégré, ${failedCount} erreur(s))`, ` (stock restored, ${failedCount} error(s))`)
          : tr(locale, ' (stock réintégré)', ' (stock restored)');
      }
      await loadAdminData();
      notify(
        tr(
          locale,
          `Commande ${order.reference} passée en « ${ORDER_STATUS_LABELS[status].fr} »${stockNote}.`,
          `Order ${order.reference} updated to "${ORDER_STATUS_LABELS[status].en}"${stockNote}.`
        )
      );
    } catch (err) {
      fail(err);
    }
  };

  const handleReturnDecision = async (
    ret: OrderReturn,
    status: OrderReturn['status'],
    adminNotes: string
  ) => {
    try {
      await updateOrderReturnInDb(ret.id, status, adminNotes);
      setReturnsList((prev) =>
        prev.map((r) => (r.id === ret.id ? { ...r, status, adminNotes } : r))
      );
      notify(
        tr(locale, `Retour ${ret.orderReference} mis à jour.`, `Return ${ret.orderReference} updated.`)
      );
    } catch (err) {
      fail(err);
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = newPromo.code.trim().toUpperCase();
    if (!PROMO_CODE_REGEX.test(code)) {
      setErrorMsg(
        tr(
          locale,
          'Le code promo doit contenir 2 à 40 caractères (lettres A-Z, chiffres, - ou _).',
          'Promo code must be 2–40 characters (A-Z, digits, - or _).'
        )
      );
      return;
    }
    if (!Number.isFinite(newPromo.value) || newPromo.value <= 0) {
      setErrorMsg(tr(locale, 'La valeur de remise doit être positive.', 'Discount value must be positive.'));
      return;
    }
    try {
      await savePromoCodeToDb({ ...newPromo, id: code, code });
      await loadAdminData();
      setNewPromo({
        id: '',
        code: '',
        description: '',
        type: 'percentage',
        value: 10,
        minCartEur: 150,
        expiryDate: '2027-12-31',
        isActive: true,
      });
      notify(tr(locale, `Code promo ${code} enregistré.`, `Promo code ${code} saved.`));
    } catch (err) {
      fail(err);
    }
  };

  const handleTogglePromo = async (pc: PromoCode) => {
    try {
      await savePromoCodeToDb({ ...pc, isActive: !pc.isActive });
      await loadAdminData();
      notify(
        tr(
          locale,
          `Code promo ${pc.code} ${!pc.isActive ? 'activé' : 'désactivé'}.`,
          `Promo code ${pc.code} ${!pc.isActive ? 'enabled' : 'disabled'}.`
        )
      );
    } catch (err) {
      fail(err);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const titleFr = newCampaign.titleFr.trim();
    const titleEn = newCampaign.titleEn.trim() || titleFr;
    if (!titleFr) return;
    try {
      const id = slugify(titleFr);
      await savePromotionToDb({
        id,
        slug: id,
        title: { fr: titleFr, en: titleEn },
        description: { fr: newCampaign.descFr.trim(), en: newCampaign.descEn.trim() || newCampaign.descFr.trim() },
        badge: { fr: newCampaign.badgeFr.trim() || 'Offre limitée', en: newCampaign.badgeEn.trim() || newCampaign.badgeFr.trim() || 'Limited offer' },
        promoCode: newCampaign.promoCode.trim().toUpperCase() || null,
        imageUrl: newCampaign.imageUrl || '/src/assets/brand/hero-134A0573.jpg',
        endDate: newCampaign.endDate || null,
        isActive: true,
      });
      await loadAdminData();
      setNewCampaign({
        titleFr: '',
        titleEn: '',
        descFr: '',
        descEn: '',
        badgeFr: 'Offre limitée',
        badgeEn: 'Limited offer',
        promoCode: '',
        imageUrl: '/src/assets/brand/hero-134A0573.jpg',
        endDate: '2027-06-30',
      });
      notify(tr(locale, 'Campagne promotionnelle créée.', 'Promotion campaign created.'));
    } catch (err) {
      fail(err);
    }
  };

  const handleToggleCampaign = async (camp: PromotionCampaign) => {
    try {
      await savePromotionToDb({ ...camp, isActive: !camp.isActive });
      await loadAdminData();
      notify(
        tr(
          locale,
          `Campagne ${!camp.isActive ? 'activée' : 'masquée'}.`,
          `Campaign ${!camp.isActive ? 'activated' : 'hidden'}.`
        )
      );
    } catch (err) {
      fail(err);
    }
  };

  const handleCopyNewsletterCsv = () => {
    const csv = ['email,locale,date', ...subscribers.map((s) => `${s.email},${s.locale},${s.createdAt}`)].join('\n');
    navigator.clipboard?.writeText(csv).catch(() => {});
    notify(tr(locale, 'Liste des abonnés copiée au format CSV.', 'Subscribers list copied as CSV.'));
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;
    if (!editingPage.slug.trim()) {
      setErrorMsg(tr(locale, 'Le slug URL est requis.', 'URL slug is required.'));
      return;
    }
    try {
      const normalizedPage: CmsPage = {
        ...editingPage,
        title: {
          fr: editingPage.title.fr.trim() || editingPage.title.en.trim(),
          en: editingPage.title.en.trim() || editingPage.title.fr.trim(),
        },
        subtitle: {
          fr: editingPage.subtitle.fr.trim() || editingPage.subtitle.en.trim(),
          en: editingPage.subtitle.en.trim() || editingPage.subtitle.fr.trim(),
        },
        sections: editingPage.sections.map((s) => ({
          heading: {
            fr: s.heading.fr.trim() || s.heading.en.trim(),
            en: s.heading.en.trim() || s.heading.fr.trim(),
          },
          body: {
            fr: s.body.fr.trim() || s.body.en.trim(),
            en: s.body.en.trim() || s.body.fr.trim(),
          },
        })),
      };
      await saveCmsPageToDb(normalizedPage);
      await loadAdminData();
      setEditingPage(null);
      setEditingPageIsExisting(false);
      notify(tr(locale, 'Page CMS enregistrée.', 'CMS page saved.'));
    } catch (err) {
      fail(err);
    }
  };

  const startNewProduct = () => {
    setEditingProduct({
      id: `prod_${Date.now()}`,
      sku: `AST-NEW-${Math.floor(100 + Math.random() * 899)}`,
      collection: 'Collection 01',
      gender: 'homme',
      category: 'mocassins',
      name: { fr: '', en: '' },
      subtitle: { fr: '', en: '' },
      description: { fr: '', en: '' },
      material: { fr: 'Cuir de veau pleine fleur', en: 'Full-grain calfskin' },
      construction: { fr: 'Cousu Blake', en: 'Blake stitched' },
      originNote: { fr: 'Conception Abidjan / Atelier partenaire', en: 'Abidjan design / Partner atelier' },
      priceEur: 320,
      salePriceEur: null,
      stock: 12,
      featured: false,
      hsCode: '6403.59',
      weightGrams: 820,
      image: '/src/assets/brand/moc-noir.jpg',
      lifestyleImage: '',
      colorways: [{ id: 'noir', name: { fr: 'Noir intense', en: 'Obsidian black' }, hex: '#141413' }],
      sizes: ['40', '41', '42', '43', '44'],
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 animate-page-reveal">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="flex items-center justify-between lg:hidden mb-3">
            <span className="font-display text-[22px] text-[#38251A]">
              {tr(locale, 'Espace Gestion', 'Back-Office')}
            </span>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="p-2 rounded-full bg-white border border-[#38251A]/10 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
          <div
            className={`${
              mobileNavOpen ? 'block' : 'hidden'
            } lg:block bg-[#38251A] text-[#FAF6EE] rounded-3xl p-4 space-y-1 shadow-md sticky top-24`}
          >
            <div className="px-3 py-3 border-b border-white/10 mb-2 space-y-2">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#D9B24C] font-semibold">
                  Maison Astrani
                </p>
                <p className="font-display text-[22px] leading-tight">Back-Office</p>
                <p className="text-[11.5px] text-[#D6C9B8] truncate mt-0.5">{user.email}</p>
              </div>
              {onLocaleChange && (
                <div className="inline-flex rounded-full bg-white/10 p-0.5 text-[11px] font-semibold">
                  {(['fr', 'en'] as Locale[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onLocaleChange(l)}
                      className={`px-3 py-1 rounded-full uppercase transition-colors cursor-pointer ${
                        locale === l
                          ? 'bg-[#FAF6EE] text-[#38251A]'
                          : 'text-[#E5DACB] hover:text-white'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-[13px] font-medium transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#FAF6EE] text-[#38251A]'
                      : 'text-[#E5DACB] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                  <span className="truncate">{tr(locale, item.labelFr, item.labelEn)}</span>
                  {item.id === 'reviews' && pendingReviewsCount > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 rounded-full bg-[#D9B24C] text-[#241913] text-[10px] font-bold">
                      {pendingReviewsCount}
                    </span>
                  )}
                  {item.id === 'returns' && openReturnsCount > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 rounded-full bg-[#D9B24C] text-[#241913] text-[10px] font-bold">
                      {openReturnsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          {notice && (
            <div className="rounded-2xl bg-[#EFE8DC] border border-[#965A2B]/30 px-5 py-3 text-[13.5px] text-[#38251A] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#965A2B] shrink-0" />
                <span>{notice}</span>
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-1 text-[#63554A] hover:text-[#38251A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {errorMsg && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-3 text-[13.5px] text-red-800 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-1 text-red-700 hover:text-red-900 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-cream-soft rounded-3xl border border-transparent p-6">
                <div>
                  <h1 className="font-display text-[30px] text-[#38251A]">
                    {tr(locale, 'Tableau de bord', 'Dashboard')}
                  </h1>
                  <p className="text-[13.5px] text-[#63554A]">
                    {tr(
                      locale,
                      'Données temps réel synchronisées avec Cloud Firestore.',
                      'Real-time data synced with Cloud Firestore.'
                    )}
                  </p>
                </div>
                {!confirmSeed ? (
                  <button
                    type="button"
                    onClick={() => setConfirmSeed(true)}
                    disabled={seeding}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#965A2B] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#38251A] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    <span>
                      {seeding
                        ? tr(locale, 'Initialisation…', 'Initializing…')
                        : tr(locale, 'Initialiser la base Firestore', 'Initialize Firestore')}
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#FAF6EE] border border-[#965A2B]/30 px-4 py-2.5 text-[12.5px]">
                    <span className="text-[#38251A] font-medium">
                      {tr(
                        locale,
                        'Réinitialiser le catalogue et paramètres par défaut ?',
                        'Overwrite catalog and default settings?'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={handleSeedDatabase}
                      disabled={seeding}
                      className="px-3.5 py-1 rounded-full bg-red-700 text-white font-medium hover:bg-red-800 cursor-pointer"
                    >
                      {tr(locale, 'Confirmer', 'Confirm')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSeed(false)}
                      className="px-3.5 py-1 rounded-full border border-[#38251A]/15 text-[#38251A] cursor-pointer"
                    >
                      {tr(locale, 'Annuler', 'Cancel')}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    label: tr(locale, 'Chiffre d’affaires', 'Revenue'),
                    value: formatPrice(totalRevenueEur, currency, locale, settings.currencyRates),
                  },
                  { label: tr(locale, 'Commandes', 'Orders'), value: String(orders.length) },
                  { label: tr(locale, 'Produits actifs', 'Active products'), value: String(products.length) },
                  { label: tr(locale, 'Avis à modérer', 'Reviews pending'), value: String(pendingReviewsCount) },
                  { label: tr(locale, 'Retours en attente', 'Open returns'), value: String(openReturnsCount) },
                  { label: tr(locale, 'Abonnés newsletter', 'Newsletter subscribers'), value: String(subscribers.length) },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-cream-soft rounded-2xl border border-transparent p-5 space-y-1"
                  >
                    <p className="text-[12px] text-[#63554A]">{kpi.label}</p>
                    <p className="font-display text-[28px] text-[#38251A] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[22px] text-[#38251A]">
                  {tr(locale, 'Dernières commandes', 'Latest orders')}
                </h2>
                {loadingData ? (
                  <p className="text-[13px] text-[#63554A]">{tr(locale, 'Chargement…', 'Loading…')}</p>
                ) : orders.length === 0 ? (
                  <p className="text-[13px] text-[#63554A]">
                    {tr(locale, 'Aucune commande enregistrée.', 'No orders recorded yet.')}
                  </p>
                ) : (
                  <div className="divide-y divide-[#38251A]/8 text-[13.5px]">
                    {orders.slice(0, 6).map((ord) => (
                      <div key={ord.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-mono font-semibold text-[#38251A]">{ord.reference}</p>
                          <p className="text-[12px] text-[#63554A]">
                            {ord.customerName} · {ord.city} ({ord.countryCode})
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-full bg-[#EFE8DC] text-[11.5px] font-medium text-[#38251A]">
                            {ORDER_STATUS_LABELS[ord.status][locale]}
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatPrice(ord.totalEur, currency, locale, settings.currencyRates)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ANALYTICS */}
          {section === 'analytics' && (
            <AnalyticsPanel
              locale={locale}
              currency={currency}
              currencyRates={settings.currencyRates}
              events={analyticsEvents}
              orders={orders}
              products={products}
              users={usersList}
              loading={loadingData}
              onRefresh={loadAdminData}
            />
          )}

          {/* PAGES CONTENT: HOME SHOWCASE, COLLECTION, BRAND & FOOTER */}
          {section === 'pagesContent' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-[30px] text-[#38251A]">
                  {tr(locale, 'Vitrine, Collection, Marque & Footer', 'Showcase, Collection, Brand & Footer')}
                </h1>
                <p className="text-[13px] text-[#63554A]">
                  {tr(
                    locale,
                    'Éditez tous les textes bilingues (FR/EN), images et sélections produits affichés sur la boutique.',
                    'Edit all bilingual (FR/EN) text, images, and product selections displayed on the storefront.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  ['home', tr(locale, 'Accueil (Vitrine)', 'Home (Showcase)')],
                  ['collection', tr(locale, 'Page Collection', 'Collection Page')],
                  ['brand', tr(locale, 'Page La Marque', 'Brand Page')],
                  ['footer', tr(locale, 'Pied de page (Footer)', 'Footer')],
                ] as [typeof contentTab, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setContentTab(id)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
                      contentTab === id
                        ? 'bg-[#38251A] text-[#FAF6EE]'
                        : 'bg-[#EFE8DC] text-[#38251A] hover:bg-[#E4D9C7]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {contentTab === 'home' && (
                <HomeShowcaseEditor
                  locale={locale}
                  settings={draftSettings}
                  products={products}
                  allMedia={allMediaOptions}
                  onUploadImage={uploadHelper}
                  onChange={(homeShowcase) => setDraftSettings({ ...draftSettings, homeShowcase })}
                  onSave={() => handleSaveSettings()}
                />
              )}
              {contentTab === 'collection' && (
                <CollectionPageEditor
                  locale={locale}
                  config={draftSettings.collectionPage || DEFAULT_SITE_SETTINGS.collectionPage!}
                  allMedia={allMediaOptions}
                  onUploadImage={uploadHelper}
                  onChange={(collectionPage) => setDraftSettings({ ...draftSettings, collectionPage })}
                  onSave={() => handleSaveSettings()}
                />
              )}
              {contentTab === 'brand' && (
                <BrandPageEditor
                  locale={locale}
                  config={draftSettings.brandPage || DEFAULT_SITE_SETTINGS.brandPage!}
                  allMedia={allMediaOptions}
                  onUploadImage={uploadHelper}
                  onChange={(brandPage) => setDraftSettings({ ...draftSettings, brandPage })}
                  onSave={() => handleSaveSettings()}
                />
              )}
              {contentTab === 'footer' && (
                <FooterEditor
                  locale={locale}
                  config={draftSettings.footerConfig || DEFAULT_SITE_SETTINGS.footerConfig!}
                  onChange={(footerConfig) => setDraftSettings({ ...draftSettings, footerConfig })}
                  onSave={() => handleSaveSettings()}
                />
              )}
            </div>
          )}

          {/* COOKIES & GDPR */}
          {section === 'cookies' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-[30px] text-[#38251A]">
                  {tr(locale, 'Cookies & RGPD', 'Cookies & GDPR')}
                </h1>
                <p className="text-[13px] text-[#63554A]">
                  {tr(
                    locale,
                    'Personnalisez le bandeau affiché à la première visite et la fenêtre de préférences cookies.',
                    'Customize the first-visit banner and cookie preferences modal.'
                  )}
                </p>
              </div>
              <CookieConfigEditor
                locale={locale}
                config={draftSettings.cookieConfig || DEFAULT_SITE_SETTINGS.cookieConfig!}
                onChange={(cookieConfig) => setDraftSettings({ ...draftSettings, cookieConfig })}
                onSave={() => handleSaveSettings()}
              />
            </div>
          )}

          {/* USERS & ADMINS */}
          {section === 'users' && (
            <UsersAdminsPanel
              locale={locale}
              currency={currency}
              currencyRates={settings.currencyRates}
              users={usersList}
              admins={adminsList}
              orders={orders}
              currentUserEmail={user.email}
              onDeleteUser={async (uid) => {
                try {
                  await deleteUserProfileForAdmin(uid);
                  setUsersList((prev) => prev.filter((u) => u.uid !== uid));
                  notify(tr(locale, 'Profil utilisateur supprimé.', 'User profile deleted.'));
                } catch (err) {
                  fail(err);
                }
              }}
              onAddAdmin={async (uid, email) => {
                try {
                  await addAdminInDb(uid, email);
                  await loadAdminData();
                  notify(tr(locale, `Administrateur ajouté : ${email}`, `Administrator added: ${email}`));
                } catch (err) {
                  fail(err);
                }
              }}
              onRemoveAdmin={async (uid) => {
                try {
                  await removeAdminInDb(uid);
                  await loadAdminData();
                  notify(tr(locale, 'Droits administrateur révoqués.', 'Administrator privileges revoked.'));
                } catch (err) {
                  fail(err);
                }
              }}
            />
          )}

          {/* CATALOG */}
          {section === 'catalog' && (() => {
            const visibleCatalog = products.filter(
              (p) => catalogFilter === 'all' || p.gender === catalogFilter
            );
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display text-[30px] text-[#38251A]">
                      {tr(locale, 'Catalogue & Stocks', 'Catalog & Stock')}
                    </h1>
                    <p className="text-[13px] text-[#63554A]">
                      {tr(
                        locale,
                        `${products.length} modèles chargés depuis la collection ASTRANI.`,
                        `${products.length} models loaded from the ASTRANI collection.`
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportCatalogCsv}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#38251A]/15 text-[#38251A] text-[13px] font-medium hover:bg-[#EFE8DC] cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{tr(locale, 'Export CSV', 'Export CSV')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSyncCatalogPrices}
                      disabled={syncingPrices}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#965A2B] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#38251A] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      <span>
                        {syncingPrices
                          ? tr(locale, 'Mise à jour…', 'Updating…')
                          : tr(locale, 'Appliquer les prix réels', 'Apply default prices')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('media')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#EFE8DC] text-[#38251A] text-[13px] font-medium hover:bg-[#E4D9C7] cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>{tr(locale, 'Galerie du dépôt', 'Media library')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={startNewProduct}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{tr(locale, 'Nouveau produit', 'New product')}</span>
                    </button>
                  </div>
                </div>

                {/* Gender Filter Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['all', `${tr(locale, 'Tout', 'All')} (${products.length})`],
                      ['homme', `${tr(locale, 'Homme', 'Men')} (${products.filter((p) => p.gender === 'homme').length})`],
                      ['femme', `${tr(locale, 'Femme', 'Women')} (${products.filter((p) => p.gender === 'femme').length})`],
                      ['unisex', `${tr(locale, 'Mixte', 'Unisex')} (${products.filter((p) => p.gender === 'unisex').length})`],
                    ] as ['all' | Product['gender'], string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCatalogFilter(val)}
                      className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                        catalogFilter === val
                          ? 'bg-[#38251A] text-[#FAF6EE]'
                          : 'bg-bone/65 text-[#38251A] hover:bg-bone'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {editingProduct && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-[22px] text-[#38251A]">
                        {tr(locale, 'Éditer le modèle', 'Edit product')}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="p-2 rounded-full hover:bg-[#EFE8DC] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Live Studio & Lifestyle Preview + Device Upload */}
                    <div className="flex flex-wrap items-start gap-6">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-bone shrink-0">
                          {editingProduct.image ? (
                            <img
                              src={editingProduct.image}
                              alt={editingProduct.name[locale] || editingProduct.name.fr || 'Preview'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#63554A] text-[11px]">
                              {tr(locale, 'Aucune', 'None')}
                            </div>
                          )}
                        </div>
                        <div className="text-[12px] text-[#63554A] space-y-1.5">
                          <p className="font-medium text-[#38251A]">
                            {tr(locale, 'Photo principale (studio)', 'Main photo (studio)')}
                          </p>
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12px] font-medium hover:bg-[#965A2B] transition-colors cursor-pointer">
                            {uploadingSlot === 'image' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {uploadingSlot === 'image'
                                ? tr(locale, 'Envoi…', 'Uploading…')
                                : tr(locale, 'Importer depuis l’appareil', 'Upload from device')}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/*"
                              className="hidden"
                              disabled={uploadingSlot !== null}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                void handleDeviceImageUpload(file, 'image');
                              }}
                            />
                          </label>
                          <p className="font-mono text-[10.5px] truncate max-w-[220px]">
                            {editingProduct.image || '—'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-bone shrink-0">
                          {editingProduct.lifestyleImage ? (
                            <img
                              src={editingProduct.lifestyleImage}
                              alt="Lifestyle"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#63554A] text-[11px] text-center px-1">
                              {tr(locale, 'Optionnelle', 'Optional')}
                            </div>
                          )}
                        </div>
                        <div className="text-[12px] text-[#63554A] space-y-1.5">
                          <p className="font-medium text-[#38251A]">
                            {tr(locale, 'Photo portée / lifestyle', 'Lifestyle / worn photo')}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#38251A]/20 bg-white text-[#38251A] text-[12px] font-medium hover:bg-[#EFE8DC] transition-colors cursor-pointer">
                              {uploadingSlot === 'lifestyle' ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {uploadingSlot === 'lifestyle'
                                  ? tr(locale, 'Envoi…', 'Uploading…')
                                  : tr(locale, 'Importer', 'Upload')}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/*"
                                className="hidden"
                                disabled={uploadingSlot !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  void handleDeviceImageUpload(file, 'lifestyle');
                                }}
                              />
                            </label>
                            {editingProduct.lifestyleImage && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingProduct({ ...editingProduct, lifestyleImage: '' })
                                }
                                className="px-2.5 py-1.5 rounded-full text-[11.5px] text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                {tr(locale, 'Retirer', 'Remove')}
                              </button>
                            )}
                          </div>
                          <p className="font-mono text-[10.5px] truncate max-w-[220px]">
                            {editingProduct.lifestyleImage || '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[13px]">
                      <input
                        required
                        placeholder={tr(locale, 'Nom (FR)', 'Name (FR)')}
                        value={editingProduct.name.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            name: { ...editingProduct.name, fr: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Nom (EN)', 'Name (EN)')}
                        value={editingProduct.name.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            name: { ...editingProduct.name, en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        required
                        placeholder="SKU"
                        value={editingProduct.sku}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, sku: e.target.value.toUpperCase() })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
                      />
                      <input
                        placeholder={tr(locale, 'Sous-titre (FR)', 'Subtitle (FR)')}
                        value={editingProduct.subtitle.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            subtitle: { ...editingProduct.subtitle, fr: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Sous-titre (EN)', 'Subtitle (EN)')}
                        value={editingProduct.subtitle.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            subtitle: { ...editingProduct.subtitle, en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Collection', 'Collection')}
                        value={editingProduct.collection}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, collection: e.target.value })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <select
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as ProductCategory,
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      >
                        {(draftSettings.categories && draftSettings.categories.length > 0
                          ? draftSettings.categories.map((c) => ({
                              id: c.id,
                              label: c.label[locale] || c.label.fr,
                            }))
                          : Object.keys(CATEGORY_LABELS).map((cat) => ({
                              id: cat,
                              label: CATEGORY_LABELS[cat][locale] || CATEGORY_LABELS[cat].fr,
                            }))
                        ).map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editingProduct.gender}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            gender: e.target.value as Product['gender'],
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      >
                        <option value="homme">{tr(locale, 'Homme', 'Men')}</option>
                        <option value="femme">{tr(locale, 'Femme', 'Women')}</option>
                        <option value="unisex">{tr(locale, 'Mixte', 'Unisex')}</option>
                      </select>
                      <label className="flex items-center gap-2 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.featured}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, featured: e.target.checked })
                          }
                          className="accent-[#965A2B]"
                        />
                        <span>{tr(locale, 'Produit vedette (Featured)', 'Featured product')}</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        placeholder={tr(locale, 'Prix EUR', 'Price EUR')}
                        value={editingProduct.priceEur}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, priceEur: Number(e.target.value) })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder={tr(locale, 'Prix promo EUR (optionnel)', 'Sale price EUR (optional)')}
                        value={editingProduct.salePriceEur ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            salePriceEur: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={editingProduct.stock}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Badge / Tag (FR, ex: Édition limitée)', 'Badge / Tag (FR)')}
                        value={editingProduct.tag?.fr || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            tag: { fr: e.target.value, en: editingProduct.tag?.en || '' },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Badge / Tag (EN, ex: Limited edition)', 'Badge / Tag (EN)')}
                        value={editingProduct.tag?.en || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            tag: { fr: editingProduct.tag?.fr || '', en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Matière (FR)', 'Material (FR)')}
                        value={editingProduct.material.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            material: { ...editingProduct.material, fr: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Matière (EN)', 'Material (EN)')}
                        value={editingProduct.material.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            material: { ...editingProduct.material, en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Montage / Construction (FR)', 'Construction (FR)')}
                        value={editingProduct.construction.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            construction: { ...editingProduct.construction, fr: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Montage / Construction (EN)', 'Construction (EN)')}
                        value={editingProduct.construction.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            construction: { ...editingProduct.construction, en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Origine (FR)', 'Origin note (FR)')}
                        value={editingProduct.originNote.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            originNote: { ...editingProduct.originNote, fr: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'Origine (EN)', 'Origin note (EN)')}
                        value={editingProduct.originNote.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            originNote: { ...editingProduct.originNote, en: e.target.value },
                          })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                      />
                      <input
                        placeholder={tr(locale, 'URL photo studio', 'Studio photo URL')}
                        value={editingProduct.image || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, image: e.target.value })
                        }
                        className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono text-[12px]"
                      />
                      <input
                        placeholder={tr(locale, 'URL photo portée / lifestyle', 'Lifestyle photo URL')}
                        value={editingProduct.lifestyleImage || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, lifestyleImage: e.target.value })
                        }
                        className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono text-[12px]"
                      />
                    </div>

                    {/* Visual Media Picker (custom uploads + repository) */}
                    <div className="space-y-2">
                      <p className="text-[12px] font-medium text-[#38251A]">
                        {tr(
                          locale,
                          'Choisir rapidement une photo principale (vos imports + dépôt) :',
                          'Quick-pick a main photo (your uploads + repository):'
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                        {allMediaOptions.map((asset) => {
                          const selected = editingProduct.image === asset.src;
                          return (
                            <button
                              key={asset.id}
                              type="button"
                              title={asset.label}
                              onClick={() =>
                                setEditingProduct({ ...editingProduct, image: asset.src })
                              }
                              className={`w-14 h-14 rounded-xl overflow-hidden cursor-pointer transition-opacity ${
                                selected
                                  ? 'ring-2 ring-[#965A2B] opacity-100'
                                  : 'opacity-70 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={asset.src}
                                alt={asset.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <textarea
                        rows={3}
                        placeholder={tr(locale, 'Description (FR)', 'Description (FR)')}
                        value={editingProduct.description.fr}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: { ...editingProduct.description, fr: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3 text-[13px]"
                      />
                      <textarea
                        rows={3}
                        placeholder={tr(locale, 'Description (EN)', 'Description (EN)')}
                        value={editingProduct.description.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: { ...editingProduct.description, en: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3 text-[13px]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 rounded-full border border-[#38251A]/15 text-[13px] cursor-pointer"
                      >
                        {tr(locale, 'Annuler', 'Cancel')}
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        {tr(locale, 'Enregistrer', 'Save')}
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-cream-soft rounded-3xl border border-transparent overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-[#FAF6EE] text-[11.5px] uppercase tracking-wider text-[#63554A]">
                        <tr>
                          <th className="px-4 py-3 font-medium">{tr(locale, 'Produit', 'Product')}</th>
                          <th className="px-4 py-3 font-medium">{tr(locale, 'Collection', 'Collection')}</th>
                          <th className="px-4 py-3 font-medium">{tr(locale, 'Prix', 'Price')}</th>
                          <th className="px-4 py-3 font-medium">{tr(locale, 'Stock', 'Stock')}</th>
                          <th className="px-4 py-3 font-medium text-right">{tr(locale, 'Actions', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#38251A]/8">
                        {visibleCatalog.map((p) => (
                          <tr key={p.id} className="hover:bg-bone/45 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-bone shrink-0">
                                  {p.image && (
                                    <img
                                      src={p.image}
                                      alt={p.name[locale] || p.name.fr}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#38251A] truncate max-w-[260px]">
                                    {p.name[locale] || p.name.fr}
                                  </p>
                                  <p className="text-[11px] font-mono text-[#63554A]">
                                    {p.sku} · {getCategoryLabel(p.category, locale, draftSettings.categories)}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[#63554A] text-[12.5px]">
                              {p.collection}
                            </td>
                            <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                              {p.salePriceEur && p.salePriceEur < p.priceEur ? (
                                <span>
                                  <strong className="text-[#965A2B]">{p.salePriceEur} €</strong>{' '}
                                  <span className="line-through text-[#63554A]">{p.priceEur} €</span>
                                </span>
                              ) : (
                                `${p.priceEur} €`
                              )}
                            </td>
                            <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                              <span
                                className={
                                  p.stock <= 0
                                    ? 'font-semibold text-red-700'
                                    : p.stock <= 3
                                    ? 'font-semibold text-[#965A2B]'
                                    : 'text-[#38251A]'
                                }
                              >
                                {p.stock}
                              </span>
                              {p.stock <= 0 ? (
                                <span className="ml-2 text-[10.5px] uppercase tracking-wider font-semibold text-red-700">
                                  {tr(locale, 'Rupture', 'Out of stock')}
                                </span>
                              ) : p.stock <= 3 ? (
                                <span className="ml-2 text-[10.5px] uppercase tracking-wider font-semibold text-[#965A2B]">
                                  {tr(locale, 'Faible', 'Low')}
                                </span>
                              ) : null}
                            </td>
                            <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                className="px-3 py-1 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                              >
                                {tr(locale, 'Modifier', 'Edit')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                title={tr(locale, 'Supprimer', 'Delete')}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <CategoriesEditor
                  locale={locale}
                  categories={draftSettings.categories || DEFAULT_SITE_SETTINGS.categories || []}
                  onChange={(categories) => setDraftSettings({ ...draftSettings, categories })}
                  onSave={() => handleSaveSettings()}
                />
              </div>
            );
          })()}

          {/* COLLECTIONS & MEDIA */}
          {section === 'media' && (() => {
            const visibleAssets = REPOSITORY_MEDIA_LIBRARY.filter(
              (a) => mediaGroup === 'all' || a.group === mediaGroup
            );
            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-[30px] text-[#38251A]">
                      {tr(locale, 'Collections, Contenus & Médias', 'Collections, Content & Media')}
                    </h1>
                    <p className="text-[13px] text-[#63554A]">
                      {tr(
                        locale,
                        'Visuels authentiques, diapositives Hero, bandeau défilant, réassurance et partenaires.',
                        'Authentic visuals, Hero slides, scrolling marquee, reassurance strip, and partners.'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveSettings()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{tr(locale, 'Enregistrer les modifications', 'Save changes')}</span>
                  </button>
                </div>

                {/* Hero Slides Editor */}
                <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-[22px] text-[#38251A]">
                      {tr(
                        locale,
                        `Diapositives Hero (${draftSettings.heroSlides.length})`,
                        `Hero Slides (${draftSettings.heroSlides.length})`
                      )}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({
                          ...draftSettings,
                          heroSlides: [
                            ...draftSettings.heroSlides,
                            {
                              id: `slide-${Date.now()}`,
                              kicker: { fr: 'NOUVELLE ÉDITION', en: 'NEW EDITION' },
                              title: { fr: 'Nouvelle Silhouette.', en: 'New Silhouette.' },
                              subtitle: {
                                fr: 'Cuirs pleine fleur façonnés à la main en Côte d’Ivoire.',
                                en: "Full-grain leather handcrafted in Côte d'Ivoire.",
                              },
                              ctaLabel: { fr: 'Découvrir la collection', en: 'Explore the collection' },
                              image: '/src/assets/brand/hero-moccasin.jpg',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12.5px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {tr(locale, 'Ajouter', 'Add')}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draftSettings.heroSlides.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="rounded-2xl bg-[#FAF6EE] p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                      >
                        <div className="md:col-span-3 space-y-2">
                          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-bone">
                            <img
                              src={slide.image}
                              alt={slide.title[locale] || slide.title.fr}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-bottom"
                            />
                          </div>
                          <label className="inline-flex w-full items-center justify-center gap-1.5 px-3 py-1.5 rounded-full border border-[#38251A]/20 bg-white text-[#38251A] text-[11.5px] font-medium hover:bg-[#EFE8DC] cursor-pointer">
                            {uploadingSlot === `slide-${idx}` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {uploadingSlot === `slide-${idx}`
                                ? tr(locale, 'Envoi…', 'Uploading…')
                                : tr(locale, 'Importer photo', 'Upload photo')}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/*"
                              className="hidden"
                              disabled={uploadingSlot !== null}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                void handleDeviceImageUpload(file, `slide-${idx}`, idx);
                              }}
                            />
                          </label>
                          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                            {allMediaOptions.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                title={m.label}
                                onClick={() => {
                                  const next = [...draftSettings.heroSlides];
                                  next[idx] = { ...slide, image: m.src };
                                  setDraftSettings({ ...draftSettings, heroSlides: next });
                                }}
                                className={`w-9 h-9 rounded-lg overflow-hidden cursor-pointer ${
                                  slide.image === m.src
                                    ? 'ring-2 ring-[#965A2B]'
                                    : 'opacity-65 hover:opacity-100'
                                }`}
                              >
                                <img
                                  src={m.src}
                                  alt={m.label}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                          <input
                            value={slide.kicker.fr}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                kicker: { ...slide.kicker, fr: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Surtitre (FR)', 'Kicker (FR)')}
                            className="rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                          />
                          <input
                            value={slide.ctaLabel.fr}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                ctaLabel: { ...slide.ctaLabel, fr: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Label bouton (FR)', 'Button label (FR)')}
                            className="rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                          />
                          <input
                            value={slide.title.fr}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                title: { ...slide.title, fr: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Titre principal (FR)', 'Main title (FR)')}
                            className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={slide.subtitle.fr}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                subtitle: { ...slide.subtitle, fr: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Description (FR)', 'Description (FR)')}
                            className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white p-3"
                          />
                          <input
                            value={slide.kicker.en}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                kicker: { ...slide.kicker, en: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Surtitre (EN)', 'Kicker (EN)')}
                            className="rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                          />
                          <input
                            value={slide.ctaLabel.en}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                ctaLabel: { ...slide.ctaLabel, en: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Label bouton (EN)', 'Button label (EN)')}
                            className="rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                          />
                          <input
                            value={slide.title.en}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                title: { ...slide.title, en: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Titre principal (EN)', 'Main title (EN)')}
                            className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                          />
                          <textarea
                            rows={2}
                            value={slide.subtitle.en}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = {
                                ...slide,
                                subtitle: { ...slide.subtitle, en: e.target.value },
                              };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'Description (EN)', 'Description (EN)')}
                            className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white p-3"
                          />
                          <input
                            value={slide.image}
                            onChange={(e) => {
                              const next = [...draftSettings.heroSlides];
                              next[idx] = { ...slide, image: e.target.value };
                              setDraftSettings({ ...draftSettings, heroSlides: next });
                            }}
                            placeholder={tr(locale, 'URL image Hero (https://... ou /src/...)', 'Hero image URL (https://... or /src/...)')}
                            className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-mono text-[12px]"
                          />
                          <div className="sm:col-span-2 flex justify-between items-center">
                            <span className="font-mono text-[11px] text-[#63554A] truncate">
                              {slide.image}
                            </span>
                            {draftSettings.heroSlides.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftSettings({
                                    ...draftSettings,
                                    heroSlides: draftSettings.heroSlides.filter(
                                      (s) => s.id !== slide.id
                                    ),
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[12px] text-red-700 hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {tr(locale, 'Retirer', 'Remove')}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Marquee Phrases (FR/EN) */}
                <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-[22px] text-[#38251A]">
                      {tr(locale, 'Bandeau défilant (Marquee)', 'Scrolling Marquee')}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings({
                          ...draftSettings,
                          marqueeItems: [
                            ...draftSettings.marqueeItems,
                            { fr: 'NOUVELLE PHRASE', en: 'NEW PHRASE' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12px] font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {tr(locale, 'Phrase', 'Phrase')}
                    </button>
                  </div>
                  <div className="space-y-2.5 text-[13px]">
                    {draftSettings.marqueeItems.map((m, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          placeholder="FR"
                          value={m.fr}
                          onChange={(e) => {
                            const next = [...draftSettings.marqueeItems];
                            next[idx] = { ...m, fr: e.target.value };
                            setDraftSettings({ ...draftSettings, marqueeItems: next });
                          }}
                          className="sm:col-span-5 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 uppercase tracking-wide text-[12px]"
                        />
                        <input
                          placeholder="EN"
                          value={m.en}
                          onChange={(e) => {
                            const next = [...draftSettings.marqueeItems];
                            next[idx] = { ...m, en: e.target.value };
                            setDraftSettings({ ...draftSettings, marqueeItems: next });
                          }}
                          className="sm:col-span-6 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 uppercase tracking-wide text-[12px]"
                        />
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setDraftSettings({
                                ...draftSettings,
                                marqueeItems: draftSettings.marqueeItems.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-2 text-[#63554A] hover:text-red-700 cursor-pointer"
                            title={tr(locale, 'Supprimer', 'Delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reassurance & Partners (FR/EN) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                    <h2 className="font-display text-[22px] text-[#38251A]">
                      {tr(locale, 'Réassurance Accueil', 'Home Reassurance')}
                    </h2>
                    <div className="space-y-3 text-[13px]">
                      {draftSettings.reassuranceItems.map((item, idx) => (
                        <div key={item.id} className="rounded-2xl bg-[#FAF6EE] p-4 space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              placeholder={tr(locale, 'Titre (FR)', 'Title (FR)')}
                              value={item.title.fr}
                              onChange={(e) => {
                                const next = [...draftSettings.reassuranceItems];
                                next[idx] = {
                                  ...item,
                                  title: { ...item.title, fr: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, reassuranceItems: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 font-semibold"
                            />
                            <input
                              placeholder={tr(locale, 'Titre (EN)', 'Title (EN)')}
                              value={item.title.en}
                              onChange={(e) => {
                                const next = [...draftSettings.reassuranceItems];
                                next[idx] = {
                                  ...item,
                                  title: { ...item.title, en: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, reassuranceItems: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              placeholder={tr(locale, 'Description (FR)', 'Description (FR)')}
                              value={item.description.fr}
                              onChange={(e) => {
                                const next = [...draftSettings.reassuranceItems];
                                next[idx] = {
                                  ...item,
                                  description: { ...item.description, fr: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, reassuranceItems: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[12.5px]"
                            />
                            <input
                              placeholder={tr(locale, 'Description (EN)', 'Description (EN)')}
                              value={item.description.en}
                              onChange={(e) => {
                                const next = [...draftSettings.reassuranceItems];
                                next[idx] = {
                                  ...item,
                                  description: { ...item.description, en: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, reassuranceItems: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[12.5px]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-[22px] text-[#38251A]">
                        {tr(locale, 'Partenaires', 'Partners')}
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings({
                            ...draftSettings,
                            partners: [
                              ...draftSettings.partners,
                              {
                                id: `p-${Date.now()}`,
                                name: tr(locale, 'Nouveau partenaire', 'New partner'),
                                role: { fr: 'Partenaire stratégique', en: 'Strategic partner' },
                                location: 'Abidjan',
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12px] font-medium cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {tr(locale, 'Ajouter', 'Add')}
                      </button>
                    </div>
                    <div className="space-y-3 text-[13px]">
                      {draftSettings.partners.map((partner, idx) => (
                        <div key={partner.id} className="rounded-2xl bg-[#FAF6EE] p-4 space-y-2">
                          <div className="flex gap-2">
                            <input
                              value={partner.name}
                              onChange={(e) => {
                                const next = [...draftSettings.partners];
                                next[idx] = { ...partner, name: e.target.value };
                                setDraftSettings({ ...draftSettings, partners: next });
                              }}
                              className="flex-1 rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 font-semibold"
                            />
                            <input
                              value={partner.location}
                              onChange={(e) => {
                                const next = [...draftSettings.partners];
                                next[idx] = { ...partner, location: e.target.value };
                                setDraftSettings({ ...draftSettings, partners: next });
                              }}
                              className="w-32 rounded-xl border border-[#38251A]/15 bg-white px-2.5 py-1.5 text-[12px]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setDraftSettings({
                                  ...draftSettings,
                                  partners: draftSettings.partners.filter(
                                    (p) => p.id !== partner.id
                                  ),
                                })
                              }
                              className="p-2 text-[#63554A] hover:text-red-700 cursor-pointer"
                              title={tr(locale, 'Supprimer', 'Delete')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              placeholder={tr(locale, 'Rôle (FR)', 'Role (FR)')}
                              value={partner.role.fr}
                              onChange={(e) => {
                                const next = [...draftSettings.partners];
                                next[idx] = {
                                  ...partner,
                                  role: { ...partner.role, fr: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, partners: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[12.5px]"
                            />
                            <input
                              placeholder={tr(locale, 'Rôle (EN)', 'Role (EN)')}
                              value={partner.role.en}
                              onChange={(e) => {
                                const next = [...draftSettings.partners];
                                next[idx] = {
                                  ...partner,
                                  role: { ...partner.role, en: e.target.value },
                                };
                                setDraftSettings({ ...draftSettings, partners: next });
                              }}
                              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[12.5px]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Real Repository Media Library */}
                <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="font-display text-[22px] text-[#38251A]">
                        {tr(
                          locale,
                          `Médiathèque du dépôt (${REPOSITORY_MEDIA_LIBRARY.length} visuels)`,
                          `Repository Media Library (${REPOSITORY_MEDIA_LIBRARY.length} visuals)`
                        )}
                      </h2>
                      <p className="text-[12.5px] text-[#63554A] max-w-2xl">
                        {tr(
                          locale,
                          'Importez de nouvelles photos depuis votre appareil ou sélectionnez les visuels inclus dans le dépôt.',
                          'Upload new photos from your device or pick visuals bundled in the repository.'
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['all', tr(locale, 'Tout', 'All')],
                          ['hero', 'Hero'],
                          ['collection', tr(locale, 'Collections', 'Collections')],
                          ['maison', tr(locale, 'La Marque', 'Brand')],
                          ['marque', tr(locale, 'Identité', 'Identity')],
                          ['studio', 'Studio'],
                        ] as ['all' | MediaAssetItem['group'], string][]
                      ).map(([g, label]) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setMediaGroup(g)}
                          className={`px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer ${
                            mediaGroup === g
                              ? 'bg-[#38251A] text-[#FAF6EE]'
                              : 'bg-[#EFE8DC] text-[#38251A] hover:bg-[#E4D9C7]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add Custom Media URL / Upload */}
                  <div className="rounded-2xl bg-[#FAF6EE] p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-[12.5px]">
                    <input
                      placeholder={tr(locale, 'Libellé du média', 'Media label')}
                      value={newMedia.label}
                      onChange={(e) => setNewMedia({ ...newMedia, label: e.target.value })}
                      className="sm:col-span-3 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                    />
                    <select
                      value={newMedia.group}
                      onChange={(e) =>
                        setNewMedia({ ...newMedia, group: e.target.value as CustomMediaItem['group'] })
                      }
                      className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2"
                    >
                      <option value="hero">Hero</option>
                      <option value="collection">{tr(locale, 'Collections', 'Collections')}</option>
                      <option value="maison">{tr(locale, 'La Marque', 'Brand')}</option>
                      <option value="marque">{tr(locale, 'Identité', 'Identity')}</option>
                      <option value="studio">Studio</option>
                    </select>
                    <div className="sm:col-span-5 flex items-center gap-2">
                      <input
                        placeholder={tr(locale, 'URL de l’image ou importer →', 'Image URL or upload →')}
                        value={newMedia.src}
                        onChange={(e) => setNewMedia({ ...newMedia, src: e.target.value })}
                        className="flex-1 min-w-0 rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-mono"
                      />
                      <label
                        title={tr(locale, 'Importer depuis l’appareil', 'Upload from device')}
                        className="inline-flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-xl border border-[#38251A]/20 bg-white text-[#38251A] font-medium hover:bg-[#EFE8DC] cursor-pointer"
                      >
                        {uploadingSlot === 'media' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">{tr(locale, 'Appareil', 'Upload')}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/*"
                          className="hidden"
                          disabled={uploadingSlot !== null}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            void handleDeviceImageUpload(file, 'media');
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newMedia.label.trim() || !newMedia.src.trim()) return;
                        const nextCustom: CustomMediaItem[] = [
                          {
                            id: `media_${Date.now()}`,
                            label: newMedia.label.trim(),
                            group: newMedia.group,
                            src: newMedia.src.trim(),
                          },
                          ...(draftSettings.customMedia || []),
                        ];
                        const next = { ...draftSettings, customMedia: nextCustom };
                        setDraftSettings(next);
                        setNewMedia({ label: '', group: 'collection', src: '' });
                        void handleSaveSettings(next);
                      }}
                      className="sm:col-span-2 rounded-full bg-[#38251A] text-[#FAF6EE] px-4 py-2 font-medium hover:bg-[#965A2B] cursor-pointer"
                    >
                      {tr(locale, '+ Ajouter', '+ Add')}
                    </button>
                  </div>

                  {(draftSettings.customMedia || []).length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(draftSettings.customMedia || []).map((asset) => (
                        <div key={asset.id} className="rounded-2xl bg-[#FAF6EE] overflow-hidden p-2 space-y-2">
                          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-bone">
                            <img src={asset.src} alt={asset.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span className="text-[11.5px] font-medium truncate text-[#38251A]">{asset.label}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = {
                                  ...draftSettings,
                                  customMedia: (draftSettings.customMedia || []).filter((m) => m.id !== asset.id),
                                };
                                setDraftSettings(next);
                                void handleSaveSettings(next);
                              }}
                              className="text-[#63554A] hover:text-red-700 cursor-pointer shrink-0"
                              title={tr(locale, 'Supprimer', 'Delete')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {visibleAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="rounded-2xl bg-[#FAF6EE] overflow-hidden flex flex-col hover:bg-bone/65 transition-colors"
                      >
                        <div className="aspect-[4/3] bg-bone overflow-hidden">
                          <img
                            src={asset.src}
                            alt={asset.label}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              asset.group === 'marque'
                                ? 'object-contain p-3 bg-[#32231A]'
                                : 'object-cover'
                            }`}
                          />
                        </div>
                        <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-[12px] font-semibold text-[#38251A] leading-snug">
                              {asset.label}
                            </p>
                            <p className="text-[10.5px] uppercase tracking-wider text-[#965A2B]">
                              {asset.source === 'repository'
                                ? tr(locale, 'Dépôt GitHub', 'GitHub Repo')
                                : tr(locale, 'Visuel studio', 'Studio Visual')}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                const url = asset.src;
                                const filename =
                                  asset.id === 'favicon-official'
                                    ? 'ASTRANI_favicon.png'
                                    : url.split('/').pop() || 'astrani-media.png';
                                try {
                                  const response = await fetch(url);
                                  if (!response.ok) throw new Error('HTTP ' + response.status);
                                  const blob = await response.blob();
                                  const objectUrl = URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.href = objectUrl;
                                  link.download = filename;
                                  document.body.appendChild(link);
                                  link.click();
                                  link.remove();
                                  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
                                  notify(tr(locale, `Téléchargement lancé : ${filename}`, `Download started: ${filename}`));
                                } catch {
                                  window.location.href = url;
                                }
                              }}
                              className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl bg-[#38251A] text-[#FAF6EE] text-[11px] font-medium hover:bg-[#965A2B] transition-colors cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              {tr(locale, 'Télécharger', 'Download')}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(asset.src).catch(() => {});
                                notify(tr(locale, `Chemin copié : ${asset.src}`, `Path copied: ${asset.src}`));
                              }}
                              className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl bg-[#EFE8DC] text-[#38251A] text-[11px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] transition-colors cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              {tr(locale, 'Copier le chemin', 'Copy path')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ORDERS */}
          {section === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-[30px] text-[#38251A]">
                  {tr(locale, 'Commandes & Statuts', 'Orders & Statuses')}
                </h1>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#38251A]/15 text-[#38251A] text-[13px] font-medium hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{tr(locale, `Export CSV (${orders.length})`, `Export CSV (${orders.length})`)}</span>
                </button>
              </div>
              <div className="bg-cream-soft rounded-3xl border border-transparent overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#FAF6EE] text-[11.5px] uppercase tracking-wider text-[#63554A]">
                      <tr>
                        <th className="px-4 py-3 font-medium">{tr(locale, 'Référence', 'Reference')}</th>
                        <th className="px-4 py-3 font-medium">{tr(locale, 'Client', 'Customer')}</th>
                        <th className="px-4 py-3 font-medium">{tr(locale, 'Total', 'Total')}</th>
                        <th className="px-4 py-3 font-medium">{tr(locale, 'Statut', 'Status')}</th>
                        <th className="px-4 py-3 font-medium text-right">{tr(locale, 'Facture', 'Invoice')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#38251A]/8">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="px-4 py-3">
                            <p className="font-mono font-semibold text-[#38251A]">{ord.reference}</p>
                            <p className="text-[11px] text-[#63554A]">
                              {new Date(ord.createdAt).toLocaleDateString(dateLocale)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#38251A]">{ord.customerName}</p>
                            <p className="text-[11.5px] text-[#63554A]">
                              {ord.city} ({ord.countryCode}) · {ord.paymentMethod}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums">
                            {formatPrice(ord.totalEur, currency, locale, settings.currencyRates)}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={ord.status}
                              onChange={(e) => handleOrderStatus(ord, e.target.value as OrderStatus)}
                              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-2.5 py-1.5 text-[12px] font-medium"
                            >
                              {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                                <option key={st} value={st}>
                                  {ORDER_STATUS_LABELS[st][locale]}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onOpenInvoice(ord)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-[#63554A]">
                            {tr(locale, 'Aucune commande enregistrée.', 'No orders recorded yet.')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* RETURNS */}
          {section === 'returns' && (
            <div className="space-y-5">
              <h1 className="font-display text-[30px] text-[#38251A]">
                {tr(locale, 'Retours clients', 'Customer returns')}
              </h1>
              {returnsList.length === 0 ? (
                <div className="bg-cream-soft rounded-3xl border border-transparent p-10 text-center text-[#63554A] text-[14px]">
                  {tr(locale, 'Aucune demande de retour pour le moment.', 'No return requests yet.')}
                </div>
              ) : (
                <div className="space-y-4">
                  {returnsList.map((ret) => (
                    <div
                      key={ret.id}
                      className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono font-semibold text-[#38251A]">
                            {ret.orderReference}
                          </p>
                          <p className="text-[12.5px] text-[#63554A]">{ret.customerEmail}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#EFE8DC] text-[12px] font-medium text-[#38251A]">
                          {RETURN_STATUS_LABELS[ret.status]?.[locale] || ret.status}
                        </span>
                      </div>
                      <p className="text-[13.5px] text-[#38251A] bg-[#FAF6EE] rounded-2xl p-4">
                        {ret.reason}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleReturnDecision(
                              ret,
                              'approved',
                              tr(locale, 'Retour accepté', 'Return approved')
                            )
                          }
                          className="px-3.5 py-1.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12px] cursor-pointer"
                        >
                          {tr(locale, 'Approuver', 'Approve')}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleReturnDecision(
                              ret,
                              'refunded',
                              tr(locale, 'Remboursement effectué', 'Refund completed')
                            )
                          }
                          className="px-3.5 py-1.5 rounded-full bg-[#965A2B] text-[#FAF6EE] text-[12px] cursor-pointer"
                        >
                          {tr(locale, 'Marquer remboursé', 'Mark refunded')}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleReturnDecision(
                              ret,
                              'rejected',
                              tr(locale, 'Conditions non réunies', 'Conditions not met')
                            )
                          }
                          className="px-3.5 py-1.5 rounded-full border border-[#38251A]/15 text-[12px] text-[#63554A] cursor-pointer"
                        >
                          {tr(locale, 'Refuser', 'Reject')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MARKETING */}
          {section === 'marketing' && (
            <div className="space-y-6">
              <h1 className="font-display text-[30px] text-[#38251A]">
                {tr(locale, 'Promotions & Codes promo', 'Promotions & Promo Codes')}
              </h1>

              {/* Flash Promo (FR/EN) */}
              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[21px] text-[#38251A]">
                    {tr(locale, 'Bandeau Flash Promo', 'Flash Promo Banner')}
                  </h2>
                  <label className="flex items-center gap-2 text-[13px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftSettings.flashPromo.isActive}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          flashPromo: { ...draftSettings.flashPromo, isActive: e.target.checked },
                        })
                      }
                      className="accent-[#965A2B]"
                    />
                    {tr(locale, 'Actif', 'Active')}
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <input
                    value={draftSettings.flashPromo.badge.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          badge: { ...draftSettings.flashPromo.badge, fr: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Badge (FR)', 'Badge (FR)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.badge.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          badge: { ...draftSettings.flashPromo.badge, en: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Badge (EN)', 'Badge (EN)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.title.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          title: { ...draftSettings.flashPromo.title, fr: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Texte bandeau (FR)', 'Banner text (FR)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.title.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          title: { ...draftSettings.flashPromo.title, en: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Texte bandeau (EN)', 'Banner text (EN)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.ctaLabel.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          ctaLabel: { ...draftSettings.flashPromo.ctaLabel, fr: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Libellé bouton (FR)', 'CTA label (FR)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.ctaLabel.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          ctaLabel: { ...draftSettings.flashPromo.ctaLabel, en: e.target.value },
                        },
                      })
                    }
                    placeholder={tr(locale, 'Libellé bouton (EN)', 'CTA label (EN)')}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    value={draftSettings.flashPromo.promoCode}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        flashPromo: {
                          ...draftSettings.flashPromo,
                          promoCode: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    placeholder={tr(locale, 'Code associé', 'Linked promo code')}
                    className="sm:col-span-2 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveSettings()}
                  className="px-5 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                >
                  {tr(locale, 'Enregistrer le bandeau', 'Save banner')}
                </button>
              </div>

              {/* Promo Codes */}
              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[21px] text-[#38251A]">
                  {tr(locale, 'Codes promo', 'Promo codes')}
                </h2>
                <form onSubmit={handleCreatePromo} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-[13px]">
                  <input
                    required
                    placeholder="CODE"
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
                  />
                  <select
                    value={newPromo.type}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, type: e.target.value as 'percentage' | 'fixed' })
                    }
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  >
                    <option value="percentage">%</option>
                    <option value="fixed">{tr(locale, '€ fixe', '€ fixed')}</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder={tr(locale, 'Valeur', 'Value')}
                    value={newPromo.value}
                    onChange={(e) => setNewPromo({ ...newPromo, value: Number(e.target.value) })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder={tr(locale, 'Min. panier €', 'Min. cart €')}
                    value={newPromo.minCartEur}
                    onChange={(e) =>
                      setNewPromo({ ...newPromo, minCartEur: Number(e.target.value) })
                    }
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    type="date"
                    value={newPromo.expiryDate || ''}
                    onChange={(e) => setNewPromo({ ...newPromo, expiryDate: e.target.value || null })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#38251A] text-[#FAF6EE] px-4 py-2 font-medium hover:bg-[#965A2B] cursor-pointer"
                  >
                    {tr(locale, 'Créer', 'Create')}
                  </button>
                  <input
                    placeholder={tr(locale, 'Description (optionnel)', 'Description (optional)')}
                    value={newPromo.description}
                    onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                    className="sm:col-span-6 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                </form>

                <div className="divide-y divide-[#38251A]/8 text-[13px]">
                  {promoCodes.map((pc) => (
                    <div key={pc.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono font-semibold text-[#38251A]">
                          {pc.code} — {pc.type === 'percentage' ? `−${pc.value}%` : `−${pc.value} €`}
                        </p>
                        <p className="text-[12px] text-[#63554A]">
                          {tr(locale, 'Min.', 'Min.')} {pc.minCartEur} €
                          {pc.expiryDate ? ` · ${tr(locale, 'Expire', 'Expires')} ${pc.expiryDate}` : ''}
                          {' · '}
                          {pc.description || tr(locale, 'Sans description', 'No description')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePromo(pc)}
                          className={`px-3 py-1 rounded-full text-[11.5px] font-medium cursor-pointer ${
                            pc.isActive
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-[#EFE8DC] text-[#63554A]'
                          }`}
                        >
                          {pc.isActive ? tr(locale, 'Actif', 'Active') : tr(locale, 'Inactif', 'Inactive')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deletePromoCodeInDb(pc.code);
                              await loadAdminData();
                              notify(tr(locale, 'Code promo supprimé.', 'Promo code deleted.'));
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className="p-2 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title={tr(locale, 'Supprimer', 'Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {promoCodes.length === 0 && (
                    <p className="py-4 text-[13px] text-[#63554A]">
                      {tr(locale, 'Aucun code promo enregistré.', 'No promo codes yet.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Campaigns (/promotions) */}
              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[21px] text-[#38251A]">
                  {tr(locale, 'Campagnes affichées (/promotions)', 'Displayed Campaigns (/promotions)')}
                </h2>
                <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <input
                    required
                    placeholder={tr(locale, 'Titre campagne (FR)', 'Campaign title (FR)')}
                    value={newCampaign.titleFr}
                    onChange={(e) => setNewCampaign({ ...newCampaign, titleFr: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    placeholder={tr(locale, 'Titre campagne (EN)', 'Campaign title (EN)')}
                    value={newCampaign.titleEn}
                    onChange={(e) => setNewCampaign({ ...newCampaign, titleEn: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    placeholder={tr(locale, 'Badge (FR)', 'Badge (FR)')}
                    value={newCampaign.badgeFr}
                    onChange={(e) => setNewCampaign({ ...newCampaign, badgeFr: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    placeholder={tr(locale, 'Badge (EN)', 'Badge (EN)')}
                    value={newCampaign.badgeEn}
                    onChange={(e) => setNewCampaign({ ...newCampaign, badgeEn: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <input
                    placeholder={tr(locale, 'Code promo lié (optionnel)', 'Linked promo code (optional)')}
                    value={newCampaign.promoCode}
                    onChange={(e) => setNewCampaign({ ...newCampaign, promoCode: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
                  />
                  <input
                    type="date"
                    value={newCampaign.endDate}
                    onChange={(e) => setNewCampaign({ ...newCampaign, endDate: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
                  />
                  <textarea
                    rows={2}
                    placeholder={tr(locale, 'Description (FR)', 'Description (FR)')}
                    value={newCampaign.descFr}
                    onChange={(e) => setNewCampaign({ ...newCampaign, descFr: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3"
                  />
                  <textarea
                    rows={2}
                    placeholder={tr(locale, 'Description (EN)', 'Description (EN)')}
                    value={newCampaign.descEn}
                    onChange={(e) => setNewCampaign({ ...newCampaign, descEn: e.target.value })}
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3"
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                    <span className="text-[12px] text-[#63554A] mr-1">
                      {tr(locale, 'Visuel :', 'Visual:')}
                    </span>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#38251A]/20 bg-white text-[#38251A] text-[12px] font-medium hover:bg-[#EFE8DC] cursor-pointer">
                      {uploadingSlot === 'campaign' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{tr(locale, 'Importer', 'Upload')}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/*"
                        className="hidden"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          void handleDeviceImageUpload(file, 'campaign');
                        }}
                      />
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                      {allMediaOptions.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          title={m.label}
                          onClick={() => setNewCampaign({ ...newCampaign, imageUrl: m.src })}
                          className={`w-11 h-9 rounded-lg overflow-hidden cursor-pointer ${
                            newCampaign.imageUrl === m.src
                              ? 'ring-2 ring-[#965A2B] opacity-100'
                              : 'opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={m.src}
                            alt={m.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-fit px-5 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] font-medium hover:bg-[#965A2B] cursor-pointer"
                  >
                    {tr(locale, 'Publier la campagne', 'Publish campaign')}
                  </button>
                </form>

                <div className="divide-y divide-[#38251A]/8 text-[13px]">
                  {promotions.map((camp) => (
                    <div key={camp.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-11 rounded-xl overflow-hidden bg-bone shrink-0">
                          {camp.imageUrl && (
                            <img
                              src={camp.imageUrl}
                              alt={camp.title[locale] || camp.title.fr}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#38251A] truncate">
                            {camp.title[locale] || camp.title.fr}
                          </p>
                          <p className="text-[12px] text-[#63554A]">
                            {camp.promoCode || tr(locale, 'Sans code', 'No code')} · {camp.badge[locale] || camp.badge.fr}
                            {camp.endDate ? ` · ${camp.endDate}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCampaign(camp)}
                          className={`px-3 py-1 rounded-full text-[11.5px] font-medium cursor-pointer ${
                            camp.isActive
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-[#EFE8DC] text-[#63554A]'
                          }`}
                        >
                          {camp.isActive ? tr(locale, 'Active', 'Active') : tr(locale, 'Masquée', 'Hidden')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deletePromotionInDb(camp.id);
                              await loadAdminData();
                              notify(tr(locale, 'Campagne supprimée.', 'Campaign deleted.'));
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className="p-2 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                          title={tr(locale, 'Supprimer', 'Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {promotions.length === 0 && (
                    <p className="py-4 text-[13px] text-[#63554A]">
                      {tr(locale, 'Aucune campagne promotionnelle enregistrée.', 'No promotion campaigns yet.')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {section === 'reviews' && (
            <div className="space-y-5">
              <h1 className="font-display text-[30px] text-[#38251A]">
                {tr(locale, 'Modération des avis', 'Review moderation')}
              </h1>
              {reviews.length === 0 ? (
                <div className="bg-cream-soft rounded-3xl border border-transparent p-10 text-center text-[#63554A]">
                  {tr(locale, 'Aucun avis soumis pour le moment.', 'No reviews submitted yet.')}
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-cream-soft rounded-2xl border border-transparent p-5 flex flex-wrap items-start justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-xl">
                        <p className="font-semibold text-[14px] text-[#38251A]">
                          {rev.authorName} · {rev.rating}/5{' '}
                          <span className="text-[11px] font-mono text-[#63554A]">({rev.productId})</span>
                        </p>
                        <p className="text-[13.5px] text-[#63554A]">{rev.comment}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await setReviewApprovalInDb(rev.id, !rev.isApproved);
                              setReviews((prev) =>
                                prev.map((r) =>
                                  r.id === rev.id ? { ...r, isApproved: !r.isApproved } : r
                                )
                              );
                              notify(
                                rev.isApproved
                                  ? tr(locale, 'Avis masqué.', 'Review hidden.')
                                  : tr(locale, 'Avis approuvé.', 'Review approved.')
                              );
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium cursor-pointer ${
                            rev.isApproved
                              ? 'bg-[#EFE8DC] text-[#38251A]'
                              : 'bg-[#38251A] text-[#FAF6EE]'
                          }`}
                        >
                          {rev.isApproved
                            ? tr(locale, 'Masquer', 'Hide')
                            : tr(locale, 'Approuver', 'Approve')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteReviewInDb(rev.id);
                              setReviews((prev) => prev.filter((r) => r.id !== rev.id));
                              notify(tr(locale, 'Avis supprimé.', 'Review deleted.'));
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className="p-2 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title={tr(locale, 'Supprimer', 'Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* COMMUNITY */}
          {section === 'community' && (
            <div className="space-y-6">
              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[22px] text-[#38251A]">
                    {tr(
                      locale,
                      `Abonnés Newsletter (${subscribers.length})`,
                      `Newsletter Subscribers (${subscribers.length})`
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyNewsletterCsv}
                    className="px-4 py-2 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12.5px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                  >
                    {tr(locale, 'Copier CSV', 'Copy CSV')}
                  </button>
                </div>
                <div className="divide-y divide-[#38251A]/8 text-[13px]">
                  {subscribers.map((s) => (
                    <div key={s.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="truncate">{s.email}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[#63554A] uppercase text-[11px]">{s.locale}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteNewsletterSubscriberInDb(s.id);
                              setSubscribers((prev) => prev.filter((x) => x.id !== s.id));
                              notify(tr(locale, 'Abonné retiré.', 'Subscriber removed.'));
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className="p-1.5 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title={tr(locale, 'Supprimer', 'Delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {subscribers.length === 0 && (
                    <p className="py-4 text-[#63554A]">
                      {tr(locale, 'Aucun abonné enregistré.', 'No subscribers yet.')}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[22px] text-[#38251A]">
                  {tr(
                    locale,
                    `Messages de contact (${messages.length})`,
                    `Contact Messages (${messages.length})`
                  )}
                </h2>
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-2xl bg-[#FAF6EE] p-4 space-y-2 text-[13px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[#38251A]">
                          {m.name} ({m.email}) — <span className="text-[#965A2B]">{m.subject}</span>
                        </p>
                        <select
                          value={m.status}
                          onChange={async (e) => {
                            const st = e.target.value as ContactMessage['status'];
                            try {
                              await updateContactStatusInDb(m.id, st);
                              setMessages((prev) =>
                                prev.map((x) => (x.id === m.id ? { ...x, status: st } : x))
                              );
                              notify(tr(locale, 'Statut du message mis à jour.', 'Message status updated.'));
                            } catch (err) {
                              fail(err);
                            }
                          }}
                          className="rounded-xl border border-[#38251A]/15 bg-white px-2.5 py-1 text-[11.5px]"
                        >
                          <option value="new">{tr(locale, 'Nouveau', 'New')}</option>
                          <option value="replied">{tr(locale, 'Répondu', 'Replied')}</option>
                          <option value="archived">{tr(locale, 'Archivé', 'Archived')}</option>
                        </select>
                      </div>
                      <p className="text-[#63554A]">{m.message}</p>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="py-4 text-[#63554A]">
                      {tr(locale, 'Aucun message reçu.', 'No messages received.')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CMS */}
          {section === 'cms' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-[30px] text-[#38251A]">
                  {tr(locale, 'Pages CMS & Légales', 'CMS & Legal Pages')}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPageIsExisting(false);
                    setEditingPage({
                      id: `page-${Date.now()}`,
                      slug: `page-${Date.now()}`,
                      title: { fr: 'Nouvelle page', en: 'New page' },
                      subtitle: { fr: '', en: '' },
                      sections: [{ heading: { fr: 'Section 1', en: 'Section 1' }, body: { fr: '', en: '' } }],
                      isPublished: true,
                    });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tr(locale, 'Nouvelle page', 'New page')}</span>
                </button>
              </div>
              {editingPage && (
                <form
                  onSubmit={handleSavePage}
                  className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                    <input
                      value={editingPage.title.fr}
                      onChange={(e) =>
                        setEditingPage({
                          ...editingPage,
                          title: { ...editingPage.title, fr: e.target.value },
                        })
                      }
                      placeholder={tr(locale, 'Titre (FR)', 'Title (FR)')}
                      className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2.5 font-semibold"
                    />
                    <input
                      value={editingPage.title.en}
                      onChange={(e) =>
                        setEditingPage({
                          ...editingPage,
                          title: { ...editingPage.title, en: e.target.value },
                        })
                      }
                      placeholder={tr(locale, 'Titre (EN)', 'Title (EN)')}
                      className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2.5"
                    />
                    <input
                      value={editingPage.subtitle.fr}
                      onChange={(e) =>
                        setEditingPage({
                          ...editingPage,
                          subtitle: { ...editingPage.subtitle, fr: e.target.value },
                        })
                      }
                      placeholder={tr(locale, 'Sous-titre (FR)', 'Subtitle (FR)')}
                      className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2"
                    />
                    <input
                      value={editingPage.subtitle.en}
                      onChange={(e) =>
                        setEditingPage({
                          ...editingPage,
                          subtitle: { ...editingPage.subtitle, en: e.target.value },
                        })
                      }
                      placeholder={tr(locale, 'Sous-titre (EN)', 'Subtitle (EN)')}
                      className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2"
                    />
                    <input
                      value={editingPage.slug}
                      disabled={editingPageIsExisting}
                      onChange={(e) =>
                        setEditingPage({
                          ...editingPage,
                          slug: slugify(e.target.value),
                        })
                      }
                      placeholder="slug-url"
                      title={
                        editingPageIsExisting
                          ? tr(locale, 'Le slug ne peut pas être modifié sur une page existante.', 'Slug cannot be changed for an existing page.')
                          : undefined
                      }
                      className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2 font-mono text-[12px] disabled:opacity-60"
                    />
                    <label className="flex items-center gap-2 text-[13px] text-[#38251A] px-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPage.isPublished}
                        onChange={(e) => setEditingPage({ ...editingPage, isPublished: e.target.checked })}
                        className="accent-[#965A2B]"
                      />
                      {tr(locale, 'Page publiée', 'Published')}
                    </label>
                  </div>
                  {editingPage.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-2 p-3 rounded-2xl bg-[#FAF6EE]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#965A2B]">
                          Section {idx + 1}
                        </span>
                        {editingPage.sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingPage({
                                ...editingPage,
                                sections: editingPage.sections.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1 text-[#63554A] hover:text-red-700 cursor-pointer"
                            title={tr(locale, 'Supprimer la section', 'Delete section')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          placeholder={tr(locale, 'Titre de section (FR)', 'Section heading (FR)')}
                          value={sec.heading.fr}
                          onChange={(e) => {
                            const nextSecs = [...editingPage.sections];
                            nextSecs[idx] = {
                              ...sec,
                              heading: { ...sec.heading, fr: e.target.value },
                            };
                            setEditingPage({ ...editingPage, sections: nextSecs });
                          }}
                          className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[13px] font-medium"
                        />
                        <input
                          placeholder={tr(locale, 'Titre de section (EN)', 'Section heading (EN)')}
                          value={sec.heading.en}
                          onChange={(e) => {
                            const nextSecs = [...editingPage.sections];
                            nextSecs[idx] = {
                              ...sec,
                              heading: { ...sec.heading, en: e.target.value },
                            };
                            setEditingPage({ ...editingPage, sections: nextSecs });
                          }}
                          className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 text-[13px]"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <textarea
                          rows={3}
                          placeholder={tr(locale, 'Contenu (FR)', 'Body (FR)')}
                          value={sec.body.fr}
                          onChange={(e) => {
                            const nextSecs = [...editingPage.sections];
                            nextSecs[idx] = {
                              ...sec,
                              body: { ...sec.body, fr: e.target.value },
                            };
                            setEditingPage({ ...editingPage, sections: nextSecs });
                          }}
                          className="w-full rounded-xl border border-[#38251A]/15 bg-white p-3 text-[13px]"
                        />
                        <textarea
                          rows={3}
                          placeholder={tr(locale, 'Contenu (EN)', 'Body (EN)')}
                          value={sec.body.en}
                          onChange={(e) => {
                            const nextSecs = [...editingPage.sections];
                            nextSecs[idx] = {
                              ...sec,
                              body: { ...sec.body, en: e.target.value },
                            };
                            setEditingPage({ ...editingPage, sections: nextSecs });
                          }}
                          className="w-full rounded-xl border border-[#38251A]/15 bg-white p-3 text-[13px]"
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPage({
                          ...editingPage,
                          sections: [
                            ...editingPage.sections,
                            { heading: { fr: 'Nouvelle section', en: 'New section' }, body: { fr: '', en: '' } },
                          ],
                        })
                      }
                      className="px-4 py-2 rounded-full bg-[#EFE8DC] text-[#38251A] text-[13px] cursor-pointer"
                    >
                      + Section
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] cursor-pointer"
                    >
                      {tr(locale, 'Enregistrer', 'Save')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPage(null);
                        setEditingPageIsExisting(false);
                      }}
                      className="px-5 py-2 rounded-full border border-[#38251A]/15 text-[13px] cursor-pointer"
                    >
                      {tr(locale, 'Annuler', 'Cancel')}
                    </button>
                  </div>
                </form>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pages.map((pg) => (
                  <div
                    key={pg.id}
                    className="bg-cream-soft rounded-2xl border border-transparent p-5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#38251A]">{pg.title[locale] || pg.title.fr}</p>
                      <p className="text-[12px] font-mono text-[#63554A]">/{pg.slug}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPageIsExisting(true);
                          setEditingPage(pg);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#EFE8DC] text-[12px] font-medium cursor-pointer"
                      >
                        {tr(locale, 'Éditer', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteCmsPageInDb(pg.id);
                            await loadAdminData();
                            notify(tr(locale, 'Page CMS supprimée.', 'CMS page deleted.'));
                          } catch (err) {
                            fail(err);
                          }
                        }}
                        className="p-1.5 rounded-full text-[#63554A] hover:text-red-700 cursor-pointer"
                        title={tr(locale, 'Supprimer', 'Delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-[30px] text-[#38251A]">
                  {tr(locale, 'Paramètres du site', 'Site Settings')}
                </h1>
                <button
                  type="button"
                  onClick={() => handleSaveSettings()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{tr(locale, 'Tout enregistrer', 'Save all')}</span>
                </button>
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[20px] text-[#38251A] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#965A2B]" />
                  {tr(locale, 'WhatsApp & Conciergerie', 'WhatsApp & Concierge')}
                </h2>
                <input
                  value={draftSettings.whatsappNumber}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })
                  }
                  placeholder="+2250778098710"
                  className="w-full max-w-sm rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2.5 text-[13px] font-mono"
                />
                <textarea
                  rows={3}
                  value={draftSettings.whatsappTemplate}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, whatsappTemplate: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3 text-[13px]"
                />
                <p className="text-[11.5px] text-[#63554A]">
                  {tr(
                    locale,
                    'Variables disponibles : {product}, {reference}, {size}, {color}, {price}, {url}.',
                    'Available variables: {product}, {reference}, {size}, {color}, {price}, {url}.'
                  )}
                </p>
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[20px] text-[#38251A]">
                  {tr(locale, 'Sujets du formulaire de contact', 'Contact form subjects')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder={tr(locale, 'Nouveau sujet…', 'New subject…')}
                    className="flex-1 min-w-[200px] rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3.5 py-2 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = newSubject.trim();
                      if (!val || draftSettings.contactSubjects.includes(val)) return;
                      setDraftSettings({
                        ...draftSettings,
                        contactSubjects: [...draftSettings.contactSubjects, val],
                      });
                      setNewSubject('');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFE8DC] text-[#38251A] text-[12.5px] font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {tr(locale, 'Ajouter', 'Add')}
                  </button>
                </div>
                <div className="space-y-2">
                  {draftSettings.contactSubjects.map((subj, idx) => (
                    <div key={`${subj}-${idx}`} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF6EE] px-3.5 py-2 text-[13px]">
                      <span>{subj}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings({
                            ...draftSettings,
                            contactSubjects: draftSettings.contactSubjects.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 text-[#63554A] hover:text-red-700 cursor-pointer"
                        title={tr(locale, 'Supprimer', 'Delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <h2 className="font-display text-[20px] text-[#38251A]">
                  {tr(locale, 'Taux de change (référence 1 EUR)', 'Exchange rates (base 1 EUR)')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
                  {(['XOF', 'USD', 'GBP'] as Currency[]).map((cur) => (
                    <label key={cur} className="flex flex-col gap-2">
                      <span className="font-medium text-[#38251A]">{cur}</span>
                      <input
                        type="number"
                        step="0.001"
                        value={draftSettings.currencyRates[cur]}
                        onChange={(e) =>
                          setDraftSettings({
                            ...draftSettings,
                            currencyRates: {
                              ...draftSettings.currencyRates,
                              [cur]: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#38251A]">
                      {tr(locale, 'Mode maintenance', 'Maintenance mode')}
                    </p>
                    <p className="text-[12.5px] text-[#63554A]">
                      {tr(
                        locale,
                        'Affiche un écran d’attente aux visiteurs (les admins gardent l’accès complet).',
                        'Shows a waiting screen to visitors (admins keep full access).'
                      )}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftSettings.maintenanceMode}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, maintenanceMode: e.target.checked })
                    }
                    className="w-5 h-5 accent-[#965A2B]"
                  />
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px]">
                  <textarea
                    rows={2}
                    placeholder={tr(locale, 'Message de maintenance (FR)', 'Maintenance message (FR)')}
                    value={draftSettings.maintenanceMessage.fr}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        maintenanceMessage: {
                          ...draftSettings.maintenanceMessage,
                          fr: e.target.value,
                        },
                      })
                    }
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3"
                  />
                  <textarea
                    rows={2}
                    placeholder={tr(locale, 'Message de maintenance (EN)', 'Maintenance message (EN)')}
                    value={draftSettings.maintenanceMessage.en}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        maintenanceMessage: {
                          ...draftSettings.maintenanceMessage,
                          en: e.target.value,
                        },
                      })
                    }
                    className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] p-3"
                  />
                </div>
              </div>
            </div>
          )}

          {/* INTERNATIONAL: PAYMENTS, LOGISTICS, COMPLIANCE & STRATEGY */}
          {section === 'international' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'payments', label: tr(locale, 'Paiements CI / UE', 'Payments CI / EU') },
                  { id: 'logistics', label: tr(locale, 'Logistique & Hubs', 'Logistics & Hubs') },
                  { id: 'compliance', label: tr(locale, 'Conformité & RGPD', 'Compliance & GDPR') },
                  { id: 'strategy', label: tr(locale, 'Stratégie FR / UE', 'Strategy FR / EU') },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setIntlTab(t.id as typeof intlTab)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium cursor-pointer ${
                      intlTab === t.id
                        ? 'bg-[#38251A] text-[#FAF6EE]'
                        : 'bg-white border border-[#38251A]/10 text-[#63554A]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {intlTab === 'payments' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-3 text-[13px]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#965A2B] font-semibold">
                            {tr(
                              locale,
                              'Passerelle principale · CI & International',
                              'Primary gateway · CI & International'
                            )}
                          </p>
                          <h3 className="font-display text-[24px] text-[#38251A]">CinetPay</h3>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                            gatewayStatus === null
                              ? 'bg-[#EFE8DC] text-[#38251A]'
                              : gatewayStatus.cinetpayConfigured
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-[#EFE8DC] text-[#965A2B]'
                          }`}
                        >
                          {gatewayStatus === null
                            ? tr(locale, 'Géré côté serveur', 'Server-managed')
                            : gatewayStatus.cinetpayConfigured
                            ? gatewayStatus.cinetpayMode === 'live'
                              ? tr(locale, 'Connecté · Live', 'Connected · Live')
                              : tr(locale, 'Connecté · Test', 'Connected · Test')
                            : tr(locale, 'Clés requises', 'Keys required')}
                        </span>
                      </div>
                      <p className="text-[#63554A]">
                        {tr(
                          locale,
                          'Mobile Money (Wave, Orange Money, MTN MoMo, Moov Money). Paiement par carte temporairement désactivé.',
                          'Mobile Money (Wave, Orange Money, MTN MoMo, Moov Money). Card payments temporarily disabled.'
                        )}
                      </p>
                      <div className="rounded-2xl bg-[#FAF6EE] p-3.5 space-y-1 text-[12px] text-[#38251A]">
                        <p className="font-mono">CINETPAY_API_KEY</p>
                        <p className="font-mono">CINETPAY_API_PASSWORD</p>
                        <p className="font-mono">CINETPAY_WEBHOOK_SECRET</p>
                        <p className="text-[#63554A] pt-1">
                          Webhook : <span className="font-mono">/api/payments/cinetpay/notify</span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-3 text-[13px] opacity-80">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#965A2B] font-semibold">
                            {tr(
                              locale,
                              'Optionnel · Entité hors Côte d’Ivoire uniquement',
                              'Optional · Non-Ivorian entity only'
                            )}
                          </p>
                          <h3 className="font-display text-[24px] text-[#38251A]">Stripe</h3>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                            gatewayStatus?.stripeConfigured
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-[#EFE8DC] text-[#63554A]'
                          }`}
                        >
                          {gatewayStatus === null
                            ? tr(locale, 'Géré côté serveur', 'Server-managed')
                            : gatewayStatus.stripeConfigured
                            ? gatewayStatus.stripeMode === 'live'
                              ? tr(locale, 'Connecté · Live', 'Connected · Live')
                              : tr(locale, 'Connecté · Test', 'Connected · Test')
                            : tr(locale, 'Désactivé', 'Disabled')}
                        </span>
                      </div>
                      <p className="text-[#63554A]">
                        {tr(
                          locale,
                          'Désactivé au profit de CinetPay pour une société immatriculée en Côte d’Ivoire. Peut être réactivé ultérieurement si une filiale européenne ou américaine est créée.',
                          "Disabled in favor of CinetPay for a Côte d'Ivoire-registered company. Can be re-enabled later if an EU or US subsidiary is created."
                        )}
                      </p>
                      <div className="rounded-2xl bg-[#FAF6EE] p-3.5 space-y-1 text-[12px] text-[#38251A]">
                        <p className="font-mono">STRIPE_SECRET_KEY</p>
                        <p className="font-mono">STRIPE_WEBHOOK_SECRET</p>
                        <p className="text-[#63554A] pt-1">
                          Webhook : <span className="font-mono">/api/payments/stripe/webhook</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-[12px] text-[#63554A]">
                    {tr(
                      locale,
                      'Pour des raisons de sécurité, les clés secrètes Stripe et CinetPay sont stockées uniquement côté serveur dans vos variables d’environnement.',
                      'For security, Stripe and CinetPay secret keys are stored exclusively server-side in environment variables.'
                    )}
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {PAYMENT_PROVIDERS.map((pv) => (
                      <div
                        key={pv.id}
                        className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-2.5 text-[13px]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-[22px] text-[#38251A]">{pv.name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFE8DC] text-[11px] font-semibold uppercase text-[#965A2B]">
                            {pv.eligibilityStatus}
                          </span>
                        </div>
                        <p className="text-[#38251A] font-medium">{pv.ciEligibility[locale]}</p>
                        <p className="text-[#63554A]">
                          {tr(locale, 'Moyens : ', 'Methods: ')}
                          {pv.acceptedMethods}
                        </p>
                        <p className="text-[#63554A]">
                          {tr(locale, 'Frais : ', 'Fees: ')}
                          {pv.feesSummary[locale]}
                        </p>
                        <p className="text-[#63554A]">
                          {tr(locale, 'Reversement : ', 'Payout: ')}
                          {pv.payoutDelay[locale]}
                        </p>
                        <p className="text-[12px] text-[#965A2B] pt-1">{pv.note[locale]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {intlTab === 'logistics' && (
                <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-5">
                  <h2 className="font-display text-[22px] text-[#38251A]">
                    {tr(locale, 'Mode d’expédition actif', 'Active shipping mode')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['abidjan', 'europe_hub', 'hybrid'] as WarehouseMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          const next = { ...draftSettings, warehouseMode: mode };
                          setDraftSettings(next);
                          void handleSaveSettings(next);
                        }}
                        className={`p-4 rounded-2xl border text-left space-y-1 cursor-pointer ${
                          draftSettings.warehouseMode === mode
                            ? 'border-[#38251A] bg-[#EFE8DC]'
                            : 'border-[#38251A]/10 bg-[#FAF6EE]'
                        }`}
                      >
                        <p className="font-semibold text-[13.5px] text-[#38251A]">
                          {WAREHOUSE_LABELS[mode].badge[locale]}
                        </p>
                        <p className="text-[12px] text-[#63554A]">
                          {WAREHOUSE_LABELS[mode].subtitle[locale]}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {intlTab === 'compliance' && (
                <div className="space-y-3">
                  {draftSettings.complianceItems.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 bg-cream-soft rounded-2xl border border-transparent p-5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => {
                          const nextItems = draftSettings.complianceItems.map((c) =>
                            c.id === item.id ? { ...c, checked: e.target.checked } : c
                          );
                          const next = { ...draftSettings, complianceItems: nextItems };
                          setDraftSettings(next);
                          void handleSaveSettings(next);
                        }}
                        className="mt-1 w-4 h-4 accent-[#965A2B]"
                      />
                      <div className="space-y-1 text-[13px]">
                        <p className="font-semibold text-[#38251A]">
                          {item.title[locale]}{' '}
                          <span className="text-[11px] uppercase tracking-wider text-[#965A2B]">
                            ({item.requiresValidation})
                          </span>
                        </p>
                        <p className="text-[#63554A]">{item.requirement[locale]}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {intlTab === 'strategy' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {BUYER_PERSONAS.map((persona) => (
                      <div
                        key={persona.id}
                        className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-2 text-[13px]"
                      >
                        <p className="font-display text-[21px] text-[#38251A]">{persona.name}</p>
                        <p className="text-[#965A2B] font-medium">{persona.archetype[locale]}</p>
                        <p className="text-[#63554A]">{persona.location[locale]} · {persona.avgOrderEur}</p>
                        <p className="text-[#38251A]">{persona.triggers[locale]}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-3 text-[13px]">
                    <h3 className="font-display text-[21px] text-[#38251A]">
                      {tr(locale, 'Benchmark concurrentiel', 'Competitive benchmark')}
                    </h3>
                    {COMPETITIVE_BENCHMARK.map((b, i) => (
                      <div key={i} className="border-t border-[#38251A]/8 pt-3">
                        <p className="font-semibold text-[#38251A]">
                          {b.segment[locale]} <span className="font-mono text-[#965A2B]">({b.priceRange})</span>
                        </p>
                        <p className="text-[#63554A]">{b.examples} — {b.strength[locale]}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-cream-soft rounded-3xl border border-transparent p-6 space-y-3 text-[13px]">
                    <h3 className="font-display text-[21px] text-[#38251A]">
                      {tr(locale, 'Mots-clés SEO prioritaires', 'Priority SEO keywords')}
                    </h3>
                    {SEO_KEYWORDS.map((kw, i) => (
                      <div key={i}>
                        <p className="font-semibold text-[#965A2B]">{kw.group[locale]}</p>
                        <p className="text-[#63554A]">{kw.terms}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
