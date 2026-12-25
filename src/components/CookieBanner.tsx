import { ShieldCheck } from 'lucide-react';
import { CookieBannerConfig, Locale } from '../types/astrani';
import { DEFAULT_SITE_SETTINGS } from '../data/defaults';

interface CookieBannerProps {
  open: boolean;
  locale: Locale;
  config?: CookieBannerConfig;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onCustomize: () => void;
  onOpenPage: (slug: string) => void;
}

export function CookieBanner({
  open,
  locale,
  config,
  onAcceptAll,
  onRejectAll,
  onCustomize,
  onOpenPage,
}: CookieBannerProps) {
  if (!open) return null;

  const cfg = config || DEFAULT_SITE_SETTINGS.cookieConfig!;
  const retentionDays = Math.max(1, Number(cfg.retentionDays) || 30);
  const retentionLabel =
    locale === 'fr'
      ? `Choix conservé ${retentionDays} jour${retentionDays > 1 ? 's' : ''}.`
      : `Choice saved for ${retentionDays} day${retentionDays > 1 ? 's' : ''}.`;

  return (
    <div
      data-nosnippet
      role="region"
      aria-label={
        locale === 'fr'
          ? 'Bandeau de gestion des cookies et confidentialité'
          : 'Cookie consent and privacy banner'
      }
      className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 z-40 pointer-events-none no-print"
    >
      <div className="pointer-events-auto max-w-[980px] mx-auto rounded-2xl sm:rounded-3xl bg-[#FCF9F4]/98 backdrop-blur-md border border-[#38251A]/15 shadow-[0_24px_60px_-20px_rgba(36,25,19,0.32)] px-5 py-4 sm:px-7 sm:py-5 animate-modal-in">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-7">
          {/* Copy */}
          <div className="flex-1 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.2em] text-[#965A2B] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{cfg.badge[locale]}</span>
            </p>
            <p className="text-[13px] sm:text-[13.5px] text-[#38251A]/90 leading-[1.58]">
              {cfg.bannerText[locale]} {retentionLabel}{' '}
              <button
                type="button"
                onClick={() => onOpenPage('politique-confidentialite')}
                className="underline underline-offset-2 text-[#965A2B] hover:text-[#38251A] transition-colors cursor-pointer"
              >
                {locale === 'fr' ? 'Confidentialité' : 'Privacy Policy'}
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => onOpenPage('cookies')}
                className="underline underline-offset-2 text-[#965A2B] hover:text-[#38251A] transition-colors cursor-pointer"
              >
                {locale === 'fr' ? 'En savoir plus' : 'Learn more'}
              </button>
            </p>
          </div>

          {/* Actions — CNIL symmetric primary options + customize */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCustomize}
              className="order-3 sm:order-1 px-3 py-2.5 text-[12.5px] font-medium text-[#63554A] underline underline-offset-4 hover:text-[#38251A] transition-colors cursor-pointer whitespace-nowrap"
            >
              {cfg.customizeLabel[locale]}
            </button>
            <button
              type="button"
              onClick={onRejectAll}
              className="order-1 sm:order-2 flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#38251A]/25 text-[#38251A] text-[12.5px] font-semibold hover:bg-[#EFE8DC] transition-colors cursor-pointer whitespace-nowrap"
            >
              {cfg.rejectAllLabel[locale]}
            </button>
            <button
              type="button"
              onClick={onAcceptAll}
              className="order-2 sm:order-3 flex-1 sm:flex-none px-5 py-2.5 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-semibold hover:bg-[#965A2B] transition-colors cursor-pointer whitespace-nowrap"
            >
              {cfg.acceptAllLabel[locale]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
