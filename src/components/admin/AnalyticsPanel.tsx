import { useMemo, useState } from 'react';
import { BarChart3, Eye, ShoppingBag, ShoppingCart, TrendingUp, Users } from 'lucide-react';
import {
  AnalyticsEvent,
  Currency,
  Locale,
  OrderRecord,
  Product,
  UserProfile,
} from '../../types/astrani';
import { formatPrice, ORDER_STATUS_LABELS } from '../../utils/format';

interface AnalyticsPanelProps {
  locale: Locale;
  currency: Currency;
  currencyRates: Record<Currency, number>;
  events: AnalyticsEvent[];
  orders: OrderRecord[];
  products: Product[];
  users: UserProfile[];
  loading: boolean;
  onRefresh: () => void;
}

type RangeKey = '7d' | '30d' | 'all';

export function AnalyticsPanel({
  locale,
  currency,
  currencyRates,
  events,
  orders,
  products,
  users,
  loading,
  onRefresh,
}: AnalyticsPanelProps) {
  const [range, setRange] = useState<RangeKey>('30d');
  const L = (fr: string, en: string) => (locale === 'fr' ? fr : en);
  const dateLocale = locale === 'fr' ? 'fr-FR' : 'en-GB';

  const cutoffMs = useMemo(() => {
    if (range === 'all') return 0;
    const days = range === '7d' ? 7 : 30;
    return Date.now() - days * 24 * 60 * 60 * 1000;
  }, [range]);

  const filteredEvents = useMemo(
    () => events.filter((e) => !cutoffMs || Date.parse(e.createdAt) >= cutoffMs),
    [events, cutoffMs]
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== 'cancelled' && (!cutoffMs || Date.parse(o.createdAt) >= cutoffMs)
      ),
    [orders, cutoffMs]
  );

  const stats = useMemo(() => {
    const pageViews = filteredEvents.filter((e) => e.type === 'page_view');
    const productViews = filteredEvents.filter((e) => e.type === 'product_view');
    const addToCarts = filteredEvents.filter((e) => e.type === 'add_to_cart');
    const checkoutStarts = filteredEvents.filter((e) => e.type === 'checkout_start');
    const uniqueSessions = new Set(filteredEvents.map((e) => e.sessionId).filter(Boolean)).size;
    const revenueEur = filteredOrders.reduce((s, o) => s + (o.totalEur || 0), 0);
    const avgOrderEur = filteredOrders.length > 0 ? revenueEur / filteredOrders.length : 0;
    const convRate =
      addToCarts.length > 0
        ? Math.min(100, Math.round((filteredOrders.length / addToCarts.length) * 100))
        : 0;

    return {
      pageViews: pageViews.length,
      productViews: productViews.length,
      addToCarts: addToCarts.length,
      checkoutStarts: checkoutStarts.length,
      uniqueSessions,
      revenueEur,
      avgOrderEur,
      convRate,
      ordersCount: filteredOrders.length,
    };
  }, [filteredEvents, filteredOrders]);

  // Daily visits chart (last 7 or 14 days)
  const dailySeries = useMemo(() => {
    const bucketCount = range === '7d' ? 7 : 14;
    const buckets: { label: string; key: string; views: number; orders: number }[] = [];
    const now = new Date();
    for (let i = bucketCount - 1; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit' });
      buckets.push({ label, key, views: 0, orders: 0 });
    }
    const map = new Map(buckets.map((b) => [b.key, b]));
    for (const e of filteredEvents) {
      if (e.type !== 'page_view') continue;
      const b = map.get(e.createdAt.slice(0, 10));
      if (b) b.views += 1;
    }
    for (const o of filteredOrders) {
      const b = map.get(o.createdAt.slice(0, 10));
      if (b) b.orders += 1;
    }
    return buckets;
  }, [filteredEvents, filteredOrders, range, dateLocale]);

  const maxDailyViews = Math.max(1, ...dailySeries.map((b) => b.views));

  const topPages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of filteredEvents) {
      if (e.type !== 'page_view') continue;
      counts.set(e.path, (counts.get(e.path) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [filteredEvents]);

  const topProducts = useMemo(() => {
    const rows = new Map<
      string,
      { id: string; name: string; views: number; carts: number; sold: number }
    >();
    const ensure = (id: string, name: string) => {
      let r = rows.get(id);
      if (!r) {
        r = { id, name, views: 0, carts: 0, sold: 0 };
        rows.set(id, r);
      }
      return r;
    };
    for (const e of filteredEvents) {
      if (!e.productId) continue;
      const matchedProd = products.find((p) => p.id === e.productId);
      const name =
        (matchedProd ? matchedProd.name[locale] || matchedProd.name.fr : null) ||
        e.productName ||
        e.productId;
      const r = ensure(e.productId, name);
      if (e.type === 'product_view') r.views += 1;
      if (e.type === 'add_to_cart') r.carts += 1;
    }
    for (const o of filteredOrders) {
      for (const item of o.items) {
        const matched = products.find((p) => p.sku === item.sku);
        const id = matched?.id || item.sku;
        const r = ensure(id, item.name);
        r.sold += item.quantity;
      }
    }
    return Array.from(rows.values())
      .sort((a, b) => b.sold * 5 + b.carts * 2 + b.views - (a.sold * 5 + a.carts * 2 + a.views))
      .slice(0, 8);
  }, [filteredEvents, filteredOrders, products, locale]);

  const breakdowns = useMemo(() => {
    const localeCounts = { fr: 0, en: 0 };
    for (const e of filteredEvents) {
      localeCounts[e.locale] += 1;
    }
    const countries = new Map<string, number>();
    const statuses = new Map<string, number>();
    const payments = new Map<string, number>();
    for (const o of orders) {
      statuses.set(o.status, (statuses.get(o.status) || 0) + 1);
      if (o.status !== 'cancelled') {
        countries.set(o.countryCode || '—', (countries.get(o.countryCode || '—') || 0) + 1);
        payments.set(o.paymentMethod || '—', (payments.get(o.paymentMethod || '—') || 0) + 1);
      }
    }
    return {
      localeCounts,
      countries: Array.from(countries.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6),
      statuses: Array.from(statuses.entries()),
      payments: Array.from(payments.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [filteredEvents, orders]);

  const totalLocale = Math.max(1, breakdowns.localeCounts.fr + breakdowns.localeCounts.en);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[30px] text-[#38251A]">
            {L('Analytiques & Performances', 'Analytics & Performance')}
          </h1>
          <p className="text-[13px] text-[#63554A]">
            {L(
              'Mesures anonymisées enregistrées uniquement après consentement cookies analytiques (RGPD).',
              'Anonymized metrics recorded only after analytics cookie consent (GDPR).'
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {([
            ['7d', L('7 jours', '7 days')],
            ['30d', L('30 jours', '30 days')],
            ['all', L('Tout', 'All')],
          ] as [RangeKey, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors ${
                range === key
                  ? 'bg-[#38251A] text-[#FAF6EE]'
                  : 'bg-[#EFE8DC] text-[#38251A] hover:bg-[#E4D9C7]'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-4 py-1.5 rounded-full border border-[#38251A]/15 text-[12.5px] font-medium text-[#38251A] hover:bg-[#EFE8DC] cursor-pointer disabled:opacity-60"
          >
            {loading ? L('Actualisation…', 'Refreshing…') : L('Actualiser', 'Refresh')}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: L('Pages vues', 'Page views'),
            value: String(stats.pageViews),
            sub: `${stats.uniqueSessions} ${L('sessions', 'sessions')}`,
            Icon: Eye,
          },
          {
            label: L('Fiches produits vues', 'Product views'),
            value: String(stats.productViews),
            sub: `${stats.addToCarts} ${L('ajouts panier', 'add-to-cart')}`,
            Icon: ShoppingBag,
          },
          {
            label: L('Chiffre d’affaires', 'Revenue'),
            value: formatPrice(stats.revenueEur, currency, locale, currencyRates),
            sub: `${stats.ordersCount} ${L('commandes', 'orders')} · ${L('panier moy.', 'AOV')} ${formatPrice(stats.avgOrderEur, currency, locale, currencyRates)}`,
            Icon: TrendingUp,
          },
          {
            label: L('Comptes clients', 'Customer accounts'),
            value: String(users.length),
            sub: `${L('Conv. panier→cmd', 'Cart→order conv.')} : ${stats.convRate}%`,
            Icon: Users,
          },
        ].map(({ label, value, sub, Icon }) => (
          <div key={label} className="bg-cream-soft rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-[#965A2B]">
              <p className="text-[12px] text-[#63554A]">{label}</p>
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.7} />
            </div>
            <p className="font-display text-[26px] text-[#38251A] tabular-nums leading-tight">{value}</p>
            <p className="text-[11.5px] text-[#63554A]">{sub}</p>
          </div>
        ))}
      </div>

      {/* Daily Traffic Chart */}
      <div className="bg-cream-soft rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#965A2B]" />
            <h2 className="font-display text-[22px] text-[#38251A]">
              {L('Évolution des visites', 'Daily traffic')}
            </h2>
          </div>
          <span className="text-[12px] text-[#63554A]">
            {filteredEvents.length} {L('événements sur la période', 'events in period')}
          </span>
        </div>

        <div className="flex items-end gap-1.5 sm:gap-2.5 h-44 pt-4 border-b border-[#38251A]/10">
          {dailySeries.map((b) => {
            const pct = Math.max(4, Math.round((b.views / maxDailyViews) * 100));
            return (
              <div key={b.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                <span className="text-[10px] text-[#63554A] tabular-nums">
                  {b.views > 0 ? b.views : ''}
                </span>
                <div
                  title={`${b.label} : ${b.views} visites, ${b.orders} cmd`}
                  className={`w-full rounded-t-lg transition-all duration-300 ${
                    b.views > 0 ? 'bg-[#38251A]' : 'bg-[#EFE8DC]'
                  }`}
                  style={{ height: `${b.views > 0 ? pct : 6}%` }}
                />
                <span className="text-[10px] text-[#63554A] tabular-nums whitespace-nowrap">
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-[12px] text-[#63554A]">
          {L(
            `Entonnoir : ${stats.pageViews} pages vues → ${stats.productViews} fiches vues → ${stats.addToCarts} ajouts panier → ${stats.checkoutStarts} départs commande → ${stats.ordersCount} commandes.`,
            `Funnel: ${stats.pageViews} page views → ${stats.productViews} product views → ${stats.addToCarts} add-to-cart → ${stats.checkoutStarts} checkout starts → ${stats.ordersCount} orders.`
          )}
        </p>
      </div>

      {/* Top Pages & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cream-soft rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-[22px] text-[#38251A]">
            {L('Pages les plus consultées', 'Top pages')}
          </h2>
          {topPages.length === 0 ? (
            <p className="text-[13px] text-[#63554A]">
              {L(
                'Aucune visite enregistrée pour cette période. Les événements s’accumulent dès qu’un visiteur accepte la mesure d’audience.',
                'No visits recorded for this period. Events start accumulating once a visitor accepts analytics cookies.'
              )}
            </p>
          ) : (
            <div className="space-y-3">
              {topPages.map(([path, count]) => {
                const max = topPages[0]?.[1] || 1;
                return (
                  <div key={path} className="space-y-1 text-[13px]">
                    <div className="flex justify-between gap-3">
                      <span className="font-mono text-[#38251A] truncate">{path}</span>
                      <span className="font-semibold tabular-nums text-[#38251A]">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EFE8DC] overflow-hidden">
                      <div
                        className="h-full bg-[#965A2B] rounded-full"
                        style={{ width: `${Math.round((count / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-cream-soft rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#965A2B]" />
            <h2 className="font-display text-[22px] text-[#38251A]">
              {L('Performance des modèles', 'Product performance')}
            </h2>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-[13px] text-[#63554A]">
              {L('Aucune donnée produit disponible.', 'No product data available.')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="text-[11px] uppercase tracking-wider text-[#63554A] border-b border-[#38251A]/10">
                  <tr>
                    <th className="py-2 font-medium">{L('Modèle', 'Model')}</th>
                    <th className="py-2 font-medium text-right">{L('Vues', 'Views')}</th>
                    <th className="py-2 font-medium text-right">{L('Paniers', 'Carts')}</th>
                    <th className="py-2 font-medium text-right">{L('Vendus', 'Sold')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#38251A]/8">
                  {topProducts.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#38251A] truncate max-w-[200px]">
                        {row.name}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-[#63554A]">{row.views}</td>
                      <td className="py-2.5 text-right tabular-nums text-[#63554A]">{row.carts}</td>
                      <td className="py-2.5 text-right tabular-nums font-semibold text-[#38251A]">
                        {row.sold}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Audience & Orders Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-cream-soft rounded-3xl p-6 space-y-3 text-[13px]">
          <h3 className="font-display text-[20px] text-[#38251A]">
            {L('Langue des visiteurs', 'Visitor language')}
          </h3>
          <div className="space-y-2">
            <div>
              <div className="flex justify-between mb-1">
                <span>Français</span>
                <span className="tabular-nums font-semibold">
                  {Math.round((breakdowns.localeCounts.fr / totalLocale) * 100)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EFE8DC] overflow-hidden">
                <div
                  className="h-full bg-[#38251A]"
                  style={{ width: `${Math.round((breakdowns.localeCounts.fr / totalLocale) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>English</span>
                <span className="tabular-nums font-semibold">
                  {Math.round((breakdowns.localeCounts.en / totalLocale) * 100)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EFE8DC] overflow-hidden">
                <div
                  className="h-full bg-[#965A2B]"
                  style={{ width: `${Math.round((breakdowns.localeCounts.en / totalLocale) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-cream-soft rounded-3xl p-6 space-y-3 text-[13px]">
          <h3 className="font-display text-[20px] text-[#38251A]">
            {L('Statuts commandes', 'Order statuses')}
          </h3>
          <div className="space-y-1.5">
            {breakdowns.statuses.length === 0 ? (
              <p className="text-[#63554A]">{L('Aucune commande.', 'No orders.')}</p>
            ) : (
              breakdowns.statuses.map(([st, count]) => (
                <div key={st} className="flex justify-between py-1 border-b border-[#38251A]/6 last:border-0">
                  <span className="text-[#63554A]">
                    {ORDER_STATUS_LABELS[st as keyof typeof ORDER_STATUS_LABELS]?.[locale] || st}
                  </span>
                  <span className="font-semibold tabular-nums text-[#38251A]">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-cream-soft rounded-3xl p-6 space-y-3 text-[13px]">
          <h3 className="font-display text-[20px] text-[#38251A]">
            {L('Pays & Paiements', 'Countries & Payments')}
          </h3>
          <div className="space-y-1.5">
            {breakdowns.countries.map(([code, count]) => (
              <div key={code} className="flex justify-between py-1 border-b border-[#38251A]/6">
                <span className="font-mono text-[#38251A]">{code}</span>
                <span className="font-semibold tabular-nums text-[#38251A]">
                  {count} {L('cmd', 'ord.')}
                </span>
              </div>
            ))}
            {breakdowns.payments.map(([pm, count]) => (
              <div key={pm} className="flex justify-between py-1 text-[12px] text-[#63554A]">
                <span className="truncate pr-2">{pm}</span>
                <span className="tabular-nums font-medium">{count}</span>
              </div>
            ))}
            {breakdowns.countries.length === 0 && (
              <p className="text-[#63554A]">
                {L('Aucune donnée géographique.', 'No geographic data.')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
