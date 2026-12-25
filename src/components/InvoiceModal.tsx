import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Printer, X } from 'lucide-react';
import { Locale, OrderRecord } from '../types/astrani';
import { formatPrice, ORDER_STATUS_LABELS, WAREHOUSE_LABELS } from '../utils/format';
import { BRAND_LOGO_OFFICIAL } from '../data/defaults';

interface InvoiceModalProps {
  order: OrderRecord | null;
  locale: Locale;
  onClose: () => void;
}

interface LoadedLogoAsset {
  dataUrl: string;
  width: number;
  height: number;
}

let cachedLogoPromise: Promise<LoadedLogoAsset | null> | null = null;

function pdfText(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[«»]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/×/g, 'x')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE');
}

function loadBrandLogoDataUrl(): Promise<LoadedLogoAsset | null> {
  if (cachedLogoPromise) return cachedLogoPromise;

  cachedLogoPromise = (async () => {
    try {
      const response = await fetch(BRAND_LOGO_OFFICIAL, { cache: 'force-cache' });
      if (!response.ok) return null;
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Logo image load failed'));
          el.src = objectUrl;
        });

        const canvas = document.createElement('canvas');
        const targetWidth = Math.max(1, img.naturalWidth || img.width);
        const targetHeight = Math.max(1, img.naturalHeight || img.height);
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        // Paint crisp white background so transparency renders cleanly in PDF readers
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        return {
          dataUrl: canvas.toDataURL('image/png'),
          width: targetWidth,
          height: targetHeight,
        };
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch {
      cachedLogoPromise = null;
      return null;
    }
  })();

  return cachedLogoPromise;
}

async function generateInvoicePdf(order: OrderRecord, locale: Locale): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logo = await loadBrandLogoDataUrl();

  const pageW = 210;
  const pageH = 297;
  const marginX = 18;
  const contentW = pageW - marginX * 2;
  let y = 18;

  const colors = {
    espresso: [56, 37, 26] as const,
    body: [36, 25, 19] as const,
    cognac: [150, 90, 43] as const,
    muted: [99, 85, 74] as const,
    cream: [250, 246, 238] as const,
    line: [229, 221, 208] as const,
    emerald: [21, 101, 67] as const,
  };

  const isPending = order.status === 'pending';
  const docLabel = isPending
    ? locale === 'fr'
      ? 'FACTURE PRO FORMA'
      : 'PRO FORMA INVOICE'
    : locale === 'fr'
    ? 'FACTURE'
    : 'INVOICE';
  const dateStr = new Date(order.createdAt).toLocaleDateString(
    locale === 'fr' ? 'fr-FR' : 'en-GB'
  );
  const statusStr = ORDER_STATUS_LABELS[order.status]?.[locale] || order.status;

  // Header: Brand Logo on left
  if (logo) {
    const maxLogoW = 46;
    const maxLogoH = 28;
    const ratio = logo.width / logo.height;
    let drawW = maxLogoW;
    let drawH = drawW / ratio;
    if (drawH > maxLogoH) {
      drawH = maxLogoH;
      drawW = drawH * ratio;
    }
    doc.addImage(logo.dataUrl, 'PNG', marginX, y, drawW, drawH, undefined, 'FAST');
    y += drawH + 4;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...colors.espresso);
    doc.text('ASTRANI', marginX, y + 8);
    y += 14;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.muted);
  doc.text(pdfText('Abidjan, Côte d’Ivoire · Distribution Europe'), marginX, y);
  doc.text(pdfText('contact@group-astrani.com · +225 07 78 09 87 10'), marginX, y + 4.2);

  // Header: Invoice metadata on right
  const rightX = pageW - marginX;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...colors.cognac);
  doc.text(pdfText(docLabel), rightX, 24, { align: 'right' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...colors.espresso);
  doc.text(pdfText(order.reference), rightX, 31, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...colors.muted);
  doc.text(pdfText(`${locale === 'fr' ? 'Date' : 'Date'} : ${dateStr}`), rightX, 37, {
    align: 'right',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  if (order.status === 'paid' || order.status === 'delivered' || order.status === 'shipped') {
    doc.setTextColor(...colors.emerald);
  } else {
    doc.setTextColor(...colors.espresso);
  }
  doc.text(pdfText(statusStr), rightX, 43, { align: 'right' });

  // Divider line
  y = Math.max(y + 10, 52);
  doc.setDrawColor(...colors.line);
  doc.setLineWidth(0.4);
  doc.line(marginX, y, rightX, y);
  y += 8;

  // Billed To / Shipped To cards
  const cardGap = 6;
  const cardW = (contentW - cardGap) / 2;
  const billName = order.billingAddress?.fullName || order.customerName;
  const billAddr = order.billingAddress?.address || order.address;
  const billCity = `${order.billingAddress?.postalCode || ''} ${order.billingAddress?.city || order.city}`.trim();
  const billCountry = order.billingAddress?.countryCode || order.countryCode;

  const shipName = order.shippingAddress?.fullName || order.customerName;
  const shipAddr = order.shippingAddress?.address || order.address;
  const shipCity = `${order.shippingAddress?.postalCode || ''} ${order.shippingAddress?.city || order.city}`.trim();
  const shipCountry = order.shippingAddress?.countryCode || order.countryCode;
  const hubBadge = WAREHOUSE_LABELS[order.dispatchHub]?.badge[locale] || '';

  const billLines = doc.splitTextToSize(pdfText(billAddr), cardW - 10) as string[];
  const shipLines = doc.splitTextToSize(pdfText(shipAddr), cardW - 10) as string[];
  const cardH = Math.max(34, 24 + Math.max(billLines.length, shipLines.length) * 4.2);

  // Left card: Facturé à
  doc.setFillColor(...colors.cream);
  doc.roundedRect(marginX, y, cardW, cardH, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...colors.cognac);
  doc.text(pdfText(locale === 'fr' ? 'FACTURÉ À' : 'BILLED TO'), marginX + 5, y + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...colors.body);
  doc.text(pdfText(billName), marginX + 5, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.muted);
  let by = y + 17;
  for (const line of billLines) {
    doc.text(line, marginX + 5, by);
    by += 4.2;
  }
  doc.text(pdfText(`${billCity} (${billCountry})`), marginX + 5, by);
  by += 4.2;
  doc.text(pdfText(order.customerEmail), marginX + 5, by);

  // Right card: Expédié à
  const shipX = marginX + cardW + cardGap;
  doc.setFillColor(...colors.cream);
  doc.roundedRect(shipX, y, cardW, cardH, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...colors.cognac);
  doc.text(pdfText(locale === 'fr' ? 'EXPÉDIÉ À' : 'SHIPPED TO'), shipX + 5, y + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...colors.body);
  doc.text(pdfText(shipName), shipX + 5, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.muted);
  let sy = y + 17;
  for (const line of shipLines) {
    doc.text(line, shipX + 5, sy);
    sy += 4.2;
  }
  doc.text(pdfText(`${shipCity} (${shipCountry})`), shipX + 5, sy);
  sy += 4.6;
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...colors.espresso);
  doc.text(pdfText(`${order.trackingCode}${hubBadge ? ` · ${hubBadge}` : ''}`), shipX + 5, sy);

  y += cardH + 10;

  // Payment method line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.muted);
  doc.text(
    pdfText(
      `${locale === 'fr' ? 'Mode de paiement' : 'Payment method'} : ${order.paymentMethod || order.paymentRail}`
    ),
    marginX,
    y
  );
  y += 8;

  // Table column positions
  const colItem = marginX;
  const colItemW = 92;
  const colQty = marginX + 104;
  const colUnit = marginX + 139;
  const colTotal = rightX;

  const drawTableHeader = (topY: number) => {
    doc.setFillColor(...colors.cream);
    doc.rect(marginX, topY - 4.5, contentW, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...colors.muted);
    doc.text(pdfText(locale === 'fr' ? 'ARTICLE' : 'ITEM'), colItem + 2, topY + 0.5);
    doc.text(pdfText(locale === 'fr' ? 'QTÉ' : 'QTY'), colQty, topY + 0.5, { align: 'center' });
    doc.text(pdfText(locale === 'fr' ? 'PRIX UNIT.' : 'UNIT PRICE'), colUnit, topY + 0.5, {
      align: 'right',
    });
    doc.text('TOTAL', colTotal - 2, topY + 0.5, { align: 'right' });
    doc.setDrawColor(...colors.line);
    doc.setLineWidth(0.35);
    doc.line(marginX, topY + 3.5, rightX, topY + 3.5);
    return topY + 9;
  };

  y = drawTableHeader(y);

  for (const it of order.items) {
    const nameLines = doc.splitTextToSize(pdfText(it.name), colItemW) as string[];
    const rowH = Math.max(11, nameLines.length * 4.5 + 6);

    if (y + rowH > pageH - 55) {
      doc.addPage();
      y = drawTableHeader(22);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...colors.body);
    let iy = y;
    for (const ln of nameLines) {
      doc.text(ln, colItem + 2, iy);
      iy += 4.3;
    }

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...colors.muted);
    doc.text(pdfText(`${it.sku} · ${it.colorway} · T.${it.size}`), colItem + 2, iy + 0.3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...colors.body);
    doc.text(String(it.quantity), colQty, y + 1, { align: 'center' });
    doc.text(pdfText(formatPrice(it.unitEur, order.currency, locale)), colUnit, y + 1, {
      align: 'right',
    });

    doc.setFont('helvetica', 'bold');
    doc.text(
      pdfText(formatPrice(it.unitEur * it.quantity, order.currency, locale)),
      colTotal - 2,
      y + 1,
      { align: 'right' }
    );

    y += rowH;
    doc.setDrawColor(...colors.line);
    doc.setLineWidth(0.25);
    doc.line(marginX, y - 2, rightX, y - 2);
  }

  // Totals block
  y += 6;
  if (y > pageH - 55) {
    doc.addPage();
    y = 24;
  }

  const totalsX = pageW - marginX - 76;
  const drawTotalRow = (
    label: string,
    value: string,
    opts?: { color?: readonly [number, number, number]; bold?: boolean; size?: number }
  ) => {
    doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
    doc.setFontSize(opts?.size ?? 9.2);
    doc.setTextColor(...(opts?.color ?? colors.muted));
    doc.text(pdfText(label), totalsX, y);
    doc.setTextColor(...(opts?.color ?? colors.body));
    doc.text(pdfText(value), rightX - 2, y, { align: 'right' });
    y += opts?.bold ? 7 : 5.8;
  };

  drawTotalRow(
    locale === 'fr' ? 'Sous-total' : 'Subtotal',
    formatPrice(order.subtotalEur, order.currency, locale)
  );

  if ((order.discountEur ?? 0) > 0) {
    drawTotalRow(
      locale === 'fr'
        ? `Remise (${order.promoCode || 'Promo'})`
        : `Discount (${order.promoCode || 'Promo'})`,
      `-${formatPrice(order.discountEur || 0, order.currency, locale)}`,
      { color: colors.cognac }
    );
  }

  drawTotalRow(
    locale === 'fr' ? 'Livraison' : 'Shipping',
    order.shippingEur === 0
      ? locale === 'fr'
        ? 'Offerte'
        : 'Free'
      : formatPrice(order.shippingEur, order.currency, locale)
  );

  doc.setDrawColor(...colors.line);
  doc.setLineWidth(0.4);
  doc.line(totalsX, y - 2, rightX, y - 2);
  y += 4;

  drawTotalRow(
    `Total (${order.incoterm})`,
    formatPrice(order.totalEur, order.currency, locale),
    { color: colors.espresso, bold: true, size: 12 }
  );

  // Pending pro forma note if unpaid
  if (isPending) {
    y += 4;
    doc.setFillColor(...colors.cream);
    doc.roundedRect(marginX, y, contentW, 12, 2.5, 2.5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...colors.cognac);
    const note =
      locale === 'fr'
        ? 'Document pro forma émis avant validation définitive du règlement. La facture acquittée sera disponible dès confirmation.'
        : 'Pro forma document issued prior to final payment confirmation. The paid invoice will be available once settled.';
    doc.text(doc.splitTextToSize(pdfText(note), contentW - 10) as string[], marginX + 5, y + 5.2);
  }

  // Footer
  const footerY = pageH - 16;
  doc.setDrawColor(...colors.line);
  doc.setLineWidth(0.3);
  doc.line(marginX, footerY - 5, rightX, footerY - 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...colors.muted);
  doc.text(
    pdfText('Maison ASTRANI - ASTRANI SARL · RCCM CI-ABJ-03-2024-B12-00479 · Abidjan, Côte d’Ivoire'),
    pageW / 2,
    footerY,
    { align: 'center' }
  );
  doc.text(
    pdfText('https://www.group-astrani.com · contact@group-astrani.com'),
    pageW / 2,
    footerY + 4,
    { align: 'center' }
  );

  return doc;
}

export function InvoiceModal({ order, locale, onClose }: InvoiceModalProps) {
  const [logoSrc, setLogoSrc] = useState<string>(BRAND_LOGO_OFFICIAL);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [printHint, setPrintHint] = useState(false);

  useEffect(() => {
    let active = true;
    loadBrandLogoDataUrl().then((asset) => {
      if (active && asset?.dataUrl) {
        setLogoSrc(asset.dataUrl);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (!order) return null;

  const isPending = order.status === 'pending';

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    setPdfError(null);
    try {
      const doc = await generateInvoicePdf(order, locale);
      const safeRef = order.reference.replace(/[^A-Za-z0-9_-]/g, '');
      doc.save(`facture-${safeRef}.pdf`);
    } catch {
      setPdfError(
        locale === 'fr'
          ? 'Impossible de générer le PDF pour le moment. Réessayez.'
          : 'Unable to generate the PDF right now. Please try again.'
      );
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }
    if (inIframe) {
      setPrintHint(true);
      void handleDownloadPdf();
      return;
    }
    window.print();
  };

  return (
    <div
      className="animate-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#241913]/50 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'fr' ? 'Facture' : 'Invoice'}
    >
      <div
        className="animate-modal-in w-full max-w-[740px] bg-white rounded-3xl border border-[#38251A]/10 p-6 sm:p-10 space-y-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#38251A]/10 pb-6">
          <div className="space-y-1.5">
            <img
              src={logoSrc}
              alt="ASTRANI"
              onError={() => {
                if (logoSrc !== BRAND_LOGO_OFFICIAL) setLogoSrc(BRAND_LOGO_OFFICIAL);
              }}
              className="h-16 sm:h-20 w-auto object-contain"
            />
            <p className="text-[12px] text-[#63554A] pt-1">
              Abidjan, Côte d’Ivoire · Distribution Europe
            </p>
            <p className="text-[12px] text-[#63554A]">
              contact@group-astrani.com · +225 07 78 09 87 10
            </p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#965A2B]">
              {isPending
                ? locale === 'fr'
                  ? 'Facture pro forma'
                  : 'Pro forma invoice'
                : locale === 'fr'
                ? 'Facture'
                : 'Invoice'}
            </p>
            <p className="font-mono text-[15px] font-semibold text-[#38251A]">{order.reference}</p>
            <p className="text-[12px] text-[#63554A]">
              {new Date(order.createdAt).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-GB')}
            </p>
            <p className="text-[12px] font-medium text-[#38251A]">
              {ORDER_STATUS_LABELS[order.status][locale]}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[13px]">
          <div className="p-4 rounded-2xl bg-[#FAF6EE] space-y-1">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#965A2B] font-medium">
              {locale === 'fr' ? 'Facturé à' : 'Billed to'}
            </p>
            <p className="font-semibold text-[#241913]">
              {order.billingAddress?.fullName || order.customerName}
            </p>
            <p className="text-[#63554A]">{order.billingAddress?.address || order.address}</p>
            <p className="text-[#63554A]">
              {order.billingAddress?.postalCode || ''} {order.billingAddress?.city || order.city} (
              {order.billingAddress?.countryCode || order.countryCode})
            </p>
            <p className="text-[#63554A]">{order.customerEmail}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF6EE] space-y-1">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#965A2B] font-medium">
              {locale === 'fr' ? 'Expédié à' : 'Shipped to'}
            </p>
            <p className="font-semibold text-[#241913]">
              {order.shippingAddress?.fullName || order.customerName}
            </p>
            <p className="text-[#63554A]">{order.shippingAddress?.address || order.address}</p>
            <p className="text-[#63554A]">
              {order.shippingAddress?.postalCode || ''} {order.shippingAddress?.city || order.city} (
              {order.shippingAddress?.countryCode || order.countryCode})
            </p>
            <p className="text-[12px] font-mono text-[#38251A] pt-1">
              {order.trackingCode} · {WAREHOUSE_LABELS[order.dispatchHub].badge[locale]}
            </p>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[#38251A]/12 text-[11.5px] uppercase tracking-[0.08em] text-[#63554A]">
              <th className="py-2.5 font-medium">{locale === 'fr' ? 'Article' : 'Item'}</th>
              <th className="py-2.5 font-medium text-center">{locale === 'fr' ? 'Qté' : 'Qty'}</th>
              <th className="py-2.5 font-medium text-right">
                {locale === 'fr' ? 'Prix unit.' : 'Unit'}
              </th>
              <th className="py-2.5 font-medium text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#38251A]/8">
            {order.items.map((it, idx) => (
              <tr key={idx}>
                <td className="py-3">
                  <div className="font-medium text-[#241913]">{it.name}</div>
                  <div className="text-[11.5px] text-[#63554A] font-mono">
                    {it.sku} · {it.colorway} · T.{it.size}
                  </div>
                </td>
                <td className="py-3 text-center tabular-nums">{it.quantity}</td>
                <td className="py-3 text-right tabular-nums">
                  {formatPrice(it.unitEur, order.currency, locale)}
                </td>
                <td className="py-3 text-right font-medium tabular-nums">
                  {formatPrice(it.unitEur * it.quantity, order.currency, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1.5 text-[13px] pt-2 border-t border-[#38251A]/10">
          <div className="flex justify-between text-[#63554A]">
            <span>{locale === 'fr' ? 'Sous-total' : 'Subtotal'}</span>
            <span className="tabular-nums text-[#241913]">
              {formatPrice(order.subtotalEur, order.currency, locale)}
            </span>
          </div>
          {(order.discountEur ?? 0) > 0 && (
            <div className="flex justify-between text-[#965A2B]">
              <span>
                {locale === 'fr'
                  ? `Remise (${order.promoCode || 'Promo'})`
                  : `Discount (${order.promoCode || 'Promo'})`}
              </span>
              <span className="tabular-nums">
                −{formatPrice(order.discountEur || 0, order.currency, locale)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#63554A]">
            <span>{locale === 'fr' ? 'Livraison' : 'Shipping'}</span>
            <span className="tabular-nums text-[#241913]">
              {order.shippingEur === 0
                ? locale === 'fr'
                  ? 'Offerte'
                  : 'Free'
                : formatPrice(order.shippingEur, order.currency, locale)}
            </span>
          </div>
          <div className="flex justify-between text-[16px] font-semibold text-[#38251A] pt-2 border-t border-[#38251A]/10">
            <span>Total ({order.incoterm})</span>
            <span className="tabular-nums">
              {formatPrice(order.totalEur, order.currency, locale)}
            </span>
          </div>
        </div>

        {pdfError && (
          <p className="text-[12px] text-red-700 bg-red-50 rounded-2xl px-4 py-2.5 text-right no-print">
            {pdfError}
          </p>
        )}

        {printHint && (
          <p className="text-[12px] text-[#63554A] bg-[#FAF6EE] rounded-2xl px-4 py-2.5 text-right no-print">
            {locale === 'fr'
              ? 'Votre facture a été téléchargée au format PDF avec le logo ASTRANI.'
              : 'Your invoice has been downloaded as a PDF with the ASTRANI logo.'}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#38251A]/8 no-print">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#38251A]/15 text-[13px] font-medium text-[#38251A] hover:bg-[#EFE8DC] cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{locale === 'fr' ? 'Fermer' : 'Close'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={generatingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#38251A]/20 text-[13px] font-medium text-[#38251A] hover:bg-[#EFE8DC] disabled:opacity-60 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>
              {generatingPdf
                ? locale === 'fr'
                  ? 'Génération…'
                  : 'Generating…'
                : locale === 'fr'
                ? 'Télécharger PDF'
                : 'Download PDF'}
            </span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={generatingPdf}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[13px] font-medium hover:bg-[#965A2B] disabled:opacity-60 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{locale === 'fr' ? 'Imprimer' : 'Print'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
