import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AdminRecord,
  AnalyticsEvent,
  AnalyticsEventType,
  CmsPage,
  ContactMessage,
  Locale,
  NewsletterSubscriber,
  OrderRecord,
  OrderReturn,
  OrderStatus,
  Product,
  ProductReview,
  PromoCode,
  PromotionCampaign,
  SiteSettings,
  UserProfile,
} from '../types/astrani';
import { db, handleFirestoreError, OperationType } from './firebase';
import { safeId, slugify } from '../utils/format';
import {
  DEFAULT_SITE_SETTINGS,
  ENRICHED_INITIAL_PRODUCTS,
  INITIAL_CMS_PAGES,
  INITIAL_PROMO_CODES,
  INITIAL_PROMOTIONS,
} from '../data/defaults';

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/* ---------- PRODUCTS ---------- */
export async function fetchProductsFromDb(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Product, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

function bilingual(m: { fr?: string; en?: string } | undefined, maxLen: number) {
  const fr = (m?.fr ?? '').trim();
  const en = (m?.en ?? '').trim();
  return {
    fr: (fr || en).slice(0, maxLen),
    en: (en || fr).slice(0, maxLen),
  };
}

function toProductPayload(product: Product) {
  const cleanCategory =
    (product.category || 'mocassins')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .slice(0, 64) || 'mocassins';
  const cleanName = bilingual(product.name, 140);
  const cleanSlug = (product.slug || slugify(cleanName.fr || product.sku)).slice(0, 128);
  const priceEur = Math.max(1, Number(product.priceEur) || 1);
  const rawSale =
    product.salePriceEur !== null && product.salePriceEur !== undefined
      ? Number(product.salePriceEur)
      : null;
  const salePriceEur =
    rawSale !== null && rawSale > 0 && rawSale < priceEur ? rawSale : null;

  return stripUndefined({
    sku: (product.sku || `AST-${Date.now()}`).toUpperCase().slice(0, 64),
    slug: cleanSlug,
    collection: (product.collection || 'Collection 01').slice(0, 80),
    gender: product.gender,
    category: cleanCategory,
    subCategory: product.subCategory?.slice(0, 80),
    name: cleanName,
    subtitle: bilingual(product.subtitle, 200),
    description: bilingual(product.description, 1200),
    material: bilingual(product.material, 200),
    construction: bilingual(product.construction, 200),
    originNote: bilingual(product.originNote, 200),
    priceEur,
    salePriceEur,
    stock: Math.max(0, Math.min(100000, Math.round(Number(product.stock) || 0))),
    weightGrams: Number(product.weightGrams) || 750,
    hsCode: (product.hsCode || '6403.59').slice(0, 24),
    image: product.image ? product.image.slice(0, 500) : null,
    imagePosition: product.imagePosition ? product.imagePosition.slice(0, 40) : null,
    lifestyleImage: product.lifestyleImage ? product.lifestyleImage.slice(0, 500) : null,
    featured: Boolean(product.featured),
    tag:
      product.tag && (product.tag.fr?.trim() || product.tag.en?.trim())
        ? bilingual(product.tag, 80)
        : undefined,
    atelierSilhouette: product.atelierSilhouette,
    colorways: (product.colorways?.length ? product.colorways : [{ id: 'noir', name: { fr: 'Noir', en: 'Black' }, hex: '#141413' }]).slice(0, 12),
    sizes: (product.sizes?.length ? product.sizes : ['Unique']).slice(0, 20),
    perks: product.perks?.slice(0, 10),
    whatsappLink: product.whatsappLink ? product.whatsappLink.slice(0, 500) : null,
    updatedAt: serverTimestamp(),
  });
}

export async function upsertProductInDb(product: Product): Promise<void> {
  const id = safeId(product.id || slugify(product.name.fr));
  const payload = toProductPayload(product);
  try {
    await setDoc(doc(db, 'products', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
}

export async function deleteProductInDb(productId: string): Promise<void> {
  const id = safeId(productId);
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
}

/* ---------- SITE SETTINGS ---------- */
export async function fetchSiteSettingsFromDb(): Promise<SiteSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'global'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      flashPromo: data.flashPromo || DEFAULT_SITE_SETTINGS.flashPromo,
      currencyRates: data.currencyRates || DEFAULT_SITE_SETTINGS.currencyRates,
      shippingZones: data.shippingZones || DEFAULT_SITE_SETTINGS.shippingZones,
      complianceItems: data.complianceItems || DEFAULT_SITE_SETTINGS.complianceItems,
      sizeGuides: data.sizeGuides || DEFAULT_SITE_SETTINGS.sizeGuides,
      categories:
        Array.isArray(data.categories) && data.categories.length > 0
          ? data.categories
          : DEFAULT_SITE_SETTINGS.categories,
      customMedia: Array.isArray(data.customMedia) ? data.customMedia : [],
      homeShowcase: data.homeShowcase
        ? { ...DEFAULT_SITE_SETTINGS.homeShowcase!, ...data.homeShowcase }
        : DEFAULT_SITE_SETTINGS.homeShowcase,
      collectionPage: data.collectionPage
        ? {
            ...DEFAULT_SITE_SETTINGS.collectionPage!,
            ...data.collectionPage,
            byGender: {
              ...DEFAULT_SITE_SETTINGS.collectionPage!.byGender,
              ...(data.collectionPage.byGender || {}),
            },
          }
        : DEFAULT_SITE_SETTINGS.collectionPage,
      brandPage: data.brandPage
        ? { ...DEFAULT_SITE_SETTINGS.brandPage!, ...data.brandPage }
        : DEFAULT_SITE_SETTINGS.brandPage,
      footerConfig: data.footerConfig
        ? { ...DEFAULT_SITE_SETTINGS.footerConfig!, ...data.footerConfig }
        : DEFAULT_SITE_SETTINGS.footerConfig,
      cookieConfig: data.cookieConfig
        ? { ...DEFAULT_SITE_SETTINGS.cookieConfig!, ...data.cookieConfig }
        : DEFAULT_SITE_SETTINGS.cookieConfig,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteSettings/global');
  }
}

export async function saveSiteSettingsToDb(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(
      doc(db, 'siteSettings', 'global'),
      stripUndefined({
        heroSlides: settings.heroSlides.slice(0, 8),
        marqueeItems: settings.marqueeItems.slice(0, 15),
        flashPromo: settings.flashPromo,
        reassuranceItems: settings.reassuranceItems.slice(0, 8),
        partners: settings.partners.slice(0, 20),
        whatsappNumber: settings.whatsappNumber.slice(0, 40),
        whatsappTemplate: settings.whatsappTemplate.slice(0, 800),
        contactSubjects: settings.contactSubjects.slice(0, 20),
        maintenanceMode: Boolean(settings.maintenanceMode),
        maintenanceMessage: settings.maintenanceMessage,
        warehouseMode: settings.warehouseMode,
        shippingZones: settings.shippingZones.slice(0, 20),
        complianceItems: settings.complianceItems.slice(0, 40),
        currencyRates: settings.currencyRates,
        sizeGuides: settings.sizeGuides.slice(0, 10),
        categories: (settings.categories || DEFAULT_SITE_SETTINGS.categories || []).slice(0, 25),
        customMedia: (settings.customMedia || []).slice(0, 60),
        homeShowcase: settings.homeShowcase || DEFAULT_SITE_SETTINGS.homeShowcase,
        collectionPage: settings.collectionPage || DEFAULT_SITE_SETTINGS.collectionPage,
        brandPage: settings.brandPage || DEFAULT_SITE_SETTINGS.brandPage,
        footerConfig: settings.footerConfig || DEFAULT_SITE_SETTINGS.footerConfig,
        cookieConfig: settings.cookieConfig || DEFAULT_SITE_SETTINGS.cookieConfig,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/global');
  }
}

/* ---------- PROMO CODES & PROMOTIONS ---------- */
export async function validatePromoCodeInDb(codeRaw: string): Promise<PromoCode | null> {
  const code = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code || code.length < 2) return null;
  try {
    const snap = await getDoc(doc(db, 'promoCodes', code));
    if (!snap.exists()) return null;
    return { ...(snap.data() as Omit<PromoCode, 'id'>), id: snap.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `promoCodes/${code}`);
  }
}

export async function fetchAllPromoCodesFromDb(): Promise<PromoCode[]> {
  try {
    const snap = await getDocs(query(collection(db, 'promoCodes'), limit(50)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<PromoCode, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'promoCodes');
  }
}

export async function savePromoCodeToDb(promo: PromoCode): Promise<void> {
  const code = promo.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40);
  try {
    await setDoc(doc(db, 'promoCodes', code), {
      code,
      description: (promo.description || '').slice(0, 240),
      type: promo.type,
      value: Math.max(0.01, Number(promo.value) || 1),
      minCartEur: Math.max(0, Number(promo.minCartEur) || 0),
      expiryDate: promo.expiryDate ? promo.expiryDate.slice(0, 40) : null,
      isActive: Boolean(promo.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promoCodes/${code}`);
  }
}

export async function deletePromoCodeInDb(code: string): Promise<void> {
  const id = safeId(code.toUpperCase());
  try {
    await deleteDoc(doc(db, 'promoCodes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `promoCodes/${id}`);
  }
}

export async function fetchPromotionsFromDb(): Promise<PromotionCampaign[]> {
  try {
    const snap = await getDocs(query(collection(db, 'promotions'), limit(30)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<PromotionCampaign, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'promotions');
  }
}

export async function savePromotionToDb(promo: PromotionCampaign): Promise<void> {
  const id = safeId(promo.id || slugify(promo.slug || promo.title.fr));
  try {
    await setDoc(doc(db, 'promotions', id), {
      slug: (promo.slug || id).slice(0, 100),
      title: { fr: promo.title.fr.slice(0, 160), en: promo.title.en.slice(0, 160) },
      description: { fr: promo.description.fr.slice(0, 1500), en: promo.description.en.slice(0, 1500) },
      badge: { fr: promo.badge.fr.slice(0, 80), en: promo.badge.en.slice(0, 80) },
      promoCode: promo.promoCode ? promo.promoCode.slice(0, 40) : null,
      imageUrl: promo.imageUrl ? promo.imageUrl.slice(0, 500) : null,
      startDate: promo.startDate ? promo.startDate.slice(0, 40) : null,
      endDate: promo.endDate ? promo.endDate.slice(0, 40) : null,
      isActive: Boolean(promo.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promotions/${id}`);
  }
}

export async function deletePromotionInDb(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'promotions', safeId(id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `promotions/${id}`);
  }
}

/* ---------- USER PROFILE & FAVORITES ---------- */
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', safeId(uid)));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      email: d.email,
      firstname: d.firstname || '',
      lastname: d.lastname || '',
      phone: d.phone || '',
      addresses: Array.isArray(d.addresses) ? d.addresses : [],
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function createOrUpdateUserProfile(
  profile: UserProfile,
  isNew: boolean
): Promise<void> {
  const uid = safeId(profile.uid);
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: profile.email.slice(0, 160),
        firstname: profile.firstname.slice(0, 80),
        lastname: profile.lastname.slice(0, 80),
        phone: (profile.phone || '').slice(0, 40),
        addresses: (profile.addresses || []).slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        firstname: profile.firstname.slice(0, 80),
        lastname: profile.lastname.slice(0, 80),
        phone: (profile.phone || '').slice(0, 40),
        addresses: (profile.addresses || []).slice(0, 10),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function fetchFavoritesFromDb(uid: string): Promise<string[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users', safeId(uid), 'favorites'), limit(60)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/favorites`);
  }
}

export async function toggleFavoriteInDb(
  uid: string,
  productId: string,
  shouldAdd: boolean
): Promise<void> {
  const path = `users/${safeId(uid)}/favorites/${safeId(productId)}`;
  try {
    if (shouldAdd) {
      await setDoc(doc(db, path), {
        userId: safeId(uid),
        productId: safeId(productId),
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, path));
    }
  } catch (error) {
    handleFirestoreError(error, shouldAdd ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

/* ---------- ORDERS ---------- */
export async function fetchOrdersForUser(uid: string): Promise<OrderRecord[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<OrderRecord, 'id' | 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAllOrdersForAdmin(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<OrderRecord, 'id' | 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function createOrderInDb(order: OrderRecord, uid: string): Promise<OrderRecord> {
  const id = safeId(order.id || `ord_${Date.now()}`);
  const nowIso = new Date().toISOString();
  const statusHistory = [
    { status: 'pending' as OrderStatus, at: nowIso, note: 'Commande enregistrée' },
  ];
  const payload = stripUndefined({
    userId: uid,
    reference: order.reference.slice(0, 40),
    trackingCode: order.trackingCode.slice(0, 40),
    customerName: order.customerName.slice(0, 120),
    customerEmail: order.customerEmail.slice(0, 160),
    customerPhone: (order.customerPhone || '—').slice(0, 40),
    billingAddress: order.billingAddress,
    shippingAddress: order.shippingAddress,
    countryCode: order.countryCode.slice(0, 8),
    city: order.city.slice(0, 80),
    address: order.address.slice(0, 240),
    currency: order.currency,
    subtotalEur: Number(order.subtotalEur) || 0,
    discountEur: Number(order.discountEur) || 0,
    promoCode: order.promoCode ? order.promoCode.slice(0, 40) : null,
    shippingEur: Number(order.shippingEur) || 0,
    vatIncludedEur: Number(order.vatIncludedEur) || 0,
    totalEur: Number(order.totalEur) || 0,
    paymentMethod: order.paymentMethod.slice(0, 100),
    paymentRail: order.paymentRail.slice(0, 100),
    dispatchHub: order.dispatchHub,
    status: 'pending',
    incoterm: order.incoterm,
    items: order.items.slice(0, 50),
    statusHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'orders', id), payload);
    return {
      ...order,
      id,
      userId: uid,
      status: 'pending',
      statusHistory,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function updateOrderStatusInDb(
  order: OrderRecord,
  newStatus: OrderStatus,
  note?: string
): Promise<void> {
  const id = safeId(order.id);
  const nextHistory = [
    ...(order.statusHistory || []),
    { status: newStatus, at: new Date().toISOString(), note: note || '' },
  ].slice(-30);
  try {
    await updateDoc(doc(db, 'orders', id), {
      status: newStatus,
      statusHistory: nextHistory,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}

/**
 * Admin-only stock adjustment when confirming payment/prep (direction = -1)
 * or cancelling a confirmed order (direction = +1).
 */
export async function adjustStockForOrderInDb(
  order: OrderRecord,
  direction: -1 | 1,
  products: Product[]
): Promise<{ products: Product[]; failedCount: number }> {
  const bySku = new Map<string, Product>();
  for (const p of products) {
    if (p.sku) bySku.set(p.sku.toUpperCase(), p);
  }
  const updates = new Map<string, number>();
  for (const item of order.items || []) {
    const prod = bySku.get((item.sku || '').toUpperCase());
    if (!prod) continue;
    const prev = updates.get(prod.id) ?? prod.stock;
    updates.set(
      prod.id,
      Math.max(0, Math.min(100000, prev + direction * Math.max(0, Number(item.quantity) || 0)))
    );
  }
  if (updates.size === 0) return { products, failedCount: 0 };
  const targets = products
    .filter((p) => updates.has(p.id))
    .map((p) => ({ ...p, stock: updates.get(p.id)! }));
  const results = await Promise.allSettled(targets.map((p) => upsertProductInDb(p)));
  const succeededIds = new Set<string>();
  let failedCount = 0;
  results.forEach((res, idx) => {
    if (res.status === 'fulfilled') {
      succeededIds.add(targets[idx].id);
    } else {
      failedCount += 1;
    }
  });
  const nextProducts = products.map((p) =>
    succeededIds.has(p.id) ? { ...p, stock: updates.get(p.id)! } : p
  );
  return { products: nextProducts, failedCount };
}

/* ---------- RETURNS ---------- */
export async function fetchReturnsForUser(uid: string): Promise<OrderReturn[]> {
  try {
    const q = query(collection(db, 'orderReturns'), where('userId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<OrderReturn, 'id' | 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orderReturns');
  }
}

export async function fetchAllReturnsForAdmin(): Promise<OrderReturn[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orderReturns'), limit(60)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<OrderReturn, 'id' | 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orderReturns');
  }
}

export async function createOrderReturnInDb(params: {
  userId: string;
  orderId: string;
  orderReference: string;
  customerEmail: string;
  reason: string;
}): Promise<void> {
  const id = `ret_${Date.now()}`;
  try {
    await setDoc(doc(db, 'orderReturns', id), {
      userId: params.userId,
      orderId: safeId(params.orderId),
      orderReference: params.orderReference.slice(0, 40),
      customerEmail: params.customerEmail.slice(0, 160),
      reason: params.reason.trim().slice(0, 1000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orderReturns/${id}`);
  }
}

export async function updateOrderReturnInDb(
  returnId: string,
  status: OrderReturn['status'],
  adminNotes: string
): Promise<void> {
  const id = safeId(returnId);
  try {
    await updateDoc(doc(db, 'orderReturns', id), {
      status,
      adminNotes: adminNotes.slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orderReturns/${id}`);
  }
}

/* ---------- REVIEWS ---------- */
export async function fetchApprovedReviewsForProduct(productId: string): Promise<ProductReview[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', safeId(productId)),
      where('isApproved', '==', true),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<ProductReview, 'id' | 'createdAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function fetchAllReviewsForAdmin(): Promise<ProductReview[]> {
  try {
    const snap = await getDocs(query(collection(db, 'reviews'), limit(80)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<ProductReview, 'id' | 'createdAt'>),
        id: d.id,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitReviewInDb(params: {
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const id = `rev_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      productId: safeId(params.productId),
      userId: params.userId,
      authorName: params.authorName.trim().slice(0, 100) || 'Client Astrani',
      rating: Math.min(5, Math.max(1, Math.round(params.rating))),
      comment: params.comment.trim().slice(0, 1000),
      isApproved: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function setReviewApprovalInDb(reviewId: string, isApproved: boolean): Promise<void> {
  const id = safeId(reviewId);
  try {
    await updateDoc(doc(db, 'reviews', id), {
      isApproved,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
  }
}

export async function deleteReviewInDb(reviewId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', safeId(reviewId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

/* ---------- NEWSLETTER & CONTACT ---------- */
export async function subscribeNewsletterInDb(email: string, locale: 'fr' | 'en'): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const id = `sub_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', id), {
      email: normalized.slice(0, 160),
      locale,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletterSubscribers/${id}`);
  }
}

export async function fetchNewsletterForAdmin(): Promise<NewsletterSubscriber[]> {
  try {
    const snap = await getDocs(query(collection(db, 'newsletterSubscribers'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: data.email,
        locale: data.locale,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsletterSubscribers');
  }
}

export async function deleteNewsletterSubscriberInDb(subId: string): Promise<void> {
  const id = safeId(subId);
  try {
    await deleteDoc(doc(db, 'newsletterSubscribers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `newsletterSubscribers/${id}`);
  }
}

export async function submitContactMessageInDb(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = `msg_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: params.name.trim().slice(0, 120),
      email: params.email.trim().toLowerCase().slice(0, 160),
      subject: params.subject.trim().slice(0, 140),
      message: params.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function fetchContactMessagesForAdmin(): Promise<ContactMessage[]> {
  try {
    const snap = await getDocs(query(collection(db, 'contactMessages'), limit(80)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        status: data.status,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages');
  }
}

export async function updateContactStatusInDb(
  msgId: string,
  status: ContactMessage['status']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', safeId(msgId)), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msgId}`);
  }
}

/* ---------- CMS PAGES ---------- */
export async function fetchPublishedPagesFromDb(): Promise<CmsPage[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'pages'), where('isPublished', '==', true), limit(30))
    );
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CmsPage, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'pages');
  }
}

export async function fetchAllPagesForAdmin(): Promise<CmsPage[]> {
  try {
    const snap = await getDocs(query(collection(db, 'pages'), limit(40)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CmsPage, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'pages');
  }
}

export async function saveCmsPageToDb(page: CmsPage): Promise<void> {
  const id = safeId(page.slug || page.id);
  try {
    await setDoc(doc(db, 'pages', id), {
      slug: id.slice(0, 100),
      title: { fr: page.title.fr.slice(0, 160), en: page.title.en.slice(0, 160) },
      subtitle: { fr: page.subtitle.fr.slice(0, 300), en: page.subtitle.en.slice(0, 300) },
      sections: page.sections.slice(0, 25),
      isPublished: Boolean(page.isPublished),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pages/${id}`);
  }
}

export async function deleteCmsPageInDb(pageId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'pages', safeId(pageId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `pages/${pageId}`);
  }
}

/* ---------- EXPLICIT ADMIN-TRIGGERED SEEDING ---------- */
export async function seedDefaultsToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  for (const p of ENRICHED_INITIAL_PRODUCTS) {
    const id = safeId(p.id);
    batch.set(doc(db, 'products', id), toProductPayload(p));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }

  for (const pc of INITIAL_PROMO_CODES) {
    await savePromoCodeToDb(pc);
  }
  for (const pr of INITIAL_PROMOTIONS) {
    await savePromotionToDb(pr);
  }
  for (const pg of INITIAL_CMS_PAGES) {
    await saveCmsPageToDb(pg);
  }
  await saveSiteSettingsToDb(DEFAULT_SITE_SETTINGS);
}

/**
 * Updates only priceEur, salePriceEur, and updatedAt for existing catalog products
 * matching ENRICHED_INITIAL_PRODUCTS (by doc ID or SKU), preserving stock, images,
 * descriptions, CMS pages, and site settings.
 */
export async function syncCatalogPricesToFirestore(): Promise<number> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(80)));
    const priceById = new Map<string, number>();
    const priceBySku = new Map<string, number>();
    for (const p of ENRICHED_INITIAL_PRODUCTS) {
      priceById.set(safeId(p.id), Math.max(1, Number(p.priceEur) || 1));
      priceBySku.set(p.sku.toUpperCase(), Math.max(1, Number(p.priceEur) || 1));
    }

    const batch = writeBatch(db);
    let updatedCount = 0;
    for (const d of snap.docs) {
      const data = d.data() as { sku?: string };
      const targetPrice =
        priceById.get(d.id) ?? (data.sku ? priceBySku.get(data.sku.toUpperCase()) : undefined);
      if (targetPrice === undefined) continue;
      batch.update(doc(db, 'products', d.id), {
        priceEur: targetPrice,
        salePriceEur: null,
        updatedAt: serverTimestamp(),
      });
      updatedCount += 1;
    }

    if (updatedCount > 0) {
      await batch.commit();
    }
    return updatedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

/* ---------- ADMIN: USERS & ADMINS ---------- */
export async function fetchAllUsersForAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid || d.id,
        email: data.email || '',
        firstname: data.firstname || '',
        lastname: data.lastname || '',
        phone: data.phone || '',
        addresses: Array.isArray(data.addresses) ? data.addresses : [],
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function deleteUserProfileForAdmin(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', safeId(uid)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function fetchAllAdminsForAdmin(): Promise<AdminRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: data.email || '',
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminInDb(uid: string, email: string): Promise<void> {
  const cleanUid = safeId(uid.trim());
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminInDb(uid: string): Promise<void> {
  const cleanUid = safeId(uid);
  try {
    await deleteDoc(doc(db, 'admins', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${cleanUid}`);
  }
}

/* ---------- ANALYTICS (GDPR-GATED) ---------- */
function getOrCreateSessionId(): string {
  try {
    const key = 'astrani_sid_v1';
    const existing = sessionStorage.getItem(key);
    if (existing && existing.length >= 6) return existing;
    const next = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(key, next);
    return next;
  } catch {
    return `s_${Date.now().toString(36)}_anon`;
  }
}

export async function trackAnalyticsEvent(params: {
  type: AnalyticsEventType;
  path: string;
  locale: Locale;
  productId?: string | null;
  productName?: string | null;
}): Promise<void> {
  const id = `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(
      doc(db, 'analyticsEvents', id),
      stripUndefined({
        type: params.type,
        path: (params.path || '/').slice(0, 120),
        productId: params.productId ? params.productId.slice(0, 128) : null,
        productName: params.productName ? params.productName.slice(0, 140) : null,
        locale: params.locale,
        sessionId: getOrCreateSessionId().slice(0, 80),
        createdAt: serverTimestamp(),
      })
    );
  } catch {
    // Analytics must never interrupt shopping flow
  }
}

export async function fetchAnalyticsEventsForAdmin(maxCount = 500): Promise<AnalyticsEvent[]> {
  try {
    const q = query(
      collection(db, 'analyticsEvents'),
      orderBy('createdAt', 'desc'),
      limit(Math.min(maxCount, 1000))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type as AnalyticsEventType,
        path: data.path || '/',
        productId: data.productId || null,
        productName: data.productName || null,
        locale: data.locale === 'en' ? 'en' : 'fr',
        sessionId: data.sessionId || '',
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analyticsEvents');
  }
}

