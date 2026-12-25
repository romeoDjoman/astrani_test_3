import { ArrowDown, ArrowRight, MessageCircle } from 'lucide-react';
import { BrandPageConfig, Locale } from '../types/astrani';
import { DEFAULT_SITE_SETTINGS } from '../data/defaults';
import { DEFAULT_WHATSAPP_NUMBER, buildWhatsAppUrl, sanitizeUrl } from '../utils/format';
import { ParallaxFrame, Reveal } from './Reveal';

interface BrandViewProps {
  locale: Locale;
  whatsappNumber?: string;
  config?: BrandPageConfig;
  onExploreShop: () => void;
}

export function BrandView({
  locale,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
  config,
  onExploreShop,
}: BrandViewProps) {
  const cfg = config || DEFAULT_SITE_SETTINGS.brandPage!;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const heroImg = sanitizeUrl(cfg.heroImage) || DEFAULT_SITE_SETTINGS.brandPage!.heroImage;
  const philosophyImg = sanitizeUrl(cfg.philosophyImage) || DEFAULT_SITE_SETTINGS.brandPage!.philosophyImage;
  const visionImg = sanitizeUrl(cfg.visionImage) || DEFAULT_SITE_SETTINGS.brandPage!.visionImage;
  const storyImg = sanitizeUrl(cfg.storyImage) || DEFAULT_SITE_SETTINGS.brandPage!.storyImage;

  return (
    <div className="animate-page-reveal pb-16 sm:pb-24">
      {/* Split Editorial Hero — exact match to homepage (text on espresso brown panel left, clean photo right) */}
      <section className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-espresso shadow-[0_24px_70px_-34px_rgba(36,25,19,0.55)]">
          {/* Photography Panel */}
          <div className="order-1 lg:order-2 lg:col-span-7 relative min-h-[340px] sm:min-h-[460px] lg:min-h-[600px] xl:min-h-[640px] overflow-hidden bg-espresso">
            <div className="absolute inset-0">
              <ParallaxFrame
                src={heroImg}
                alt={cfg.heroTitle[locale]}
                className="w-full h-full"
                intensity={22}
              />
            </div>
            <div
              className="absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Espresso Editorial Panel */}
          <div className="order-2 lg:order-1 lg:col-span-5 relative flex flex-col justify-between px-6 sm:px-9 lg:px-10 xl:px-14 py-8 sm:py-10 lg:py-12 bg-espresso bg-[radial-gradient(ellipse_at_top_left,oklch(0.42_0.09_45/0.38),transparent_65%)]">
            {/* Top Kicker */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-px bg-mustard" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.24em] text-mustard font-semibold">
                  {cfg.heroKicker[locale]}
                </p>
              </div>
              <span className="font-mono tabular-nums text-[11px] tracking-[0.18em] text-cream/55">
                {cfg.heroBadge[locale]}
              </span>
            </div>

            {/* Primary Copy */}
            <div className="space-y-5 my-auto py-8 lg:py-10">
              <h1 className="font-display text-[38px] sm:text-[48px] lg:text-[52px] xl:text-[60px] leading-[1.03] tracking-[-0.015em] text-cream text-balance">
                {cfg.heroTitle[locale]}
              </h1>

              <p className="text-[14.5px] sm:text-[15.5px] text-cream/80 max-w-md leading-[1.68]">
                {cfg.heroSubtitle[locale]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('philosophie')}
                  className="group/cta inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-cream text-espresso text-[13.5px] font-semibold hover:bg-mustard transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{cfg.heroPrimaryCta[locale]}</span>
                  <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-y-0.5" />
                </button>
                <button
                  type="button"
                  onClick={onExploreShop}
                  className="px-6 py-3.5 rounded-full border border-cream/25 text-cream text-[13.5px] font-medium hover:bg-cream/10 transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  {cfg.heroSecondaryCta[locale]}
                </button>
              </div>
            </div>

            {/* Bottom Dock */}
            <div className="pt-5 border-t border-cream/15 space-y-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-cream/75">
                {[
                  { id: 'philosophie', label: locale === 'fr' ? 'Philosophie' : 'Philosophy' },
                  { id: 'valeurs', label: locale === 'fr' ? 'Valeurs' : 'Values' },
                  { id: 'vision', label: locale === 'fr' ? 'Vision' : 'Vision' },
                  { id: 'histoire', label: locale === 'fr' ? 'Histoire' : 'Story' },
                ].map((chapter) => (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => scrollToSection(chapter.id)}
                    className="hover:text-mustard transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {chapter.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-cream/55 tracking-[0.04em]">
                <span>{cfg.heroOriginNote[locale]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Hairline Key Figures Row */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-14 sm:pt-16">
        <Reveal variant="fade-up">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-y border-[#38251A]/12">
            {cfg.pillars.map((item, idx) => (
              <div
                key={idx}
                className={`space-y-1.5 ${
                  idx > 0 ? 'lg:border-l lg:border-[#38251A]/10 lg:pl-8' : ''
                }`}
              >
                <p className="font-display text-[34px] sm:text-[42px] leading-none text-[#38251A] tabular-nums">
                  {item.value}
                </p>
                <p className="text-[13px] text-[#63554A]">{item.label[locale]}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Chapter 01 — Notre Philosophie */}
      <section
        id="philosophie"
        className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-16 sm:pt-24 scroll-mt-24"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal variant="fade-right" className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
              <span className="font-mono tabular-nums">01</span>
              <span className="w-6 h-px bg-[#965A2B]/50" aria-hidden="true" />
              <span>{cfg.philosophyKicker[locale]}</span>
            </div>
            <h2 className="font-display text-[36px] md:text-[50px] leading-[1.06] text-[#38251A] text-balance">
              {cfg.philosophyTitle[locale]}
            </h2>
            <p className="text-[15.5px] leading-[1.82] text-[#4E3F34]">
              {cfg.philosophyBody[locale]}
            </p>
          </Reveal>

          <Reveal variant="curtain" delay={1} className="lg:col-span-7">
            <div className="rounded-3xl overflow-hidden bg-bone">
              <ParallaxFrame
                src={philosophyImg}
                alt={cfg.philosophyTitle[locale]}
                className="aspect-[4/3] sm:aspect-[5/4] w-full rounded-3xl"
                intensity={20}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Chapter 02 — Nos Valeurs */}
      <section
        id="valeurs"
        className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-20 sm:pt-28 scroll-mt-24 space-y-12"
      >
        <Reveal variant="fade-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#38251A]/12 pb-6">
            <div className="space-y-2.5 max-w-xl">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                <span className="font-mono tabular-nums">02</span>
                <span className="w-6 h-px bg-[#965A2B]/50" aria-hidden="true" />
                <span>{cfg.valuesKicker[locale]}</span>
              </div>
              <h2 className="font-display text-[36px] sm:text-[46px] leading-[1.06] text-[#38251A]">
                {cfg.valuesTitle[locale]}
              </h2>
            </div>
            <p className="text-[14px] text-[#63554A] max-w-sm leading-relaxed">
              {cfg.valuesSubtitle[locale]}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {cfg.values.map((item, i) => (
            <Reveal key={i} variant="fade-up" delay={i}>
              <article className="space-y-4">
                <span className="font-display text-[48px] leading-none text-[#965A2B]/35 tabular-nums block">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-[26px] leading-snug text-[#38251A]">
                  {item.title[locale]}
                </h3>
                <p className="text-[14.5px] leading-[1.78] text-[#63554A]">{item.text[locale]}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Chapter 03 — Notre Vision */}
      <section
        id="vision"
        className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-20 sm:pt-28 scroll-mt-24"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal variant="curtain" delay={1} className="lg:col-span-7 order-2 lg:order-1">
            <div className="rounded-3xl overflow-hidden bg-bone">
              <ParallaxFrame
                src={visionImg}
                alt={cfg.visionTitle[locale]}
                className="aspect-[4/3] sm:aspect-[5/4] w-full rounded-3xl"
                intensity={20}
              />
            </div>
          </Reveal>

          <Reveal variant="fade-left" className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
              <span className="font-mono tabular-nums">03</span>
              <span className="w-6 h-px bg-[#965A2B]/50" aria-hidden="true" />
              <span>{cfg.visionKicker[locale]}</span>
            </div>
            <h2 className="font-display text-[36px] md:text-[50px] leading-[1.06] text-[#38251A]">
              {cfg.visionTitle[locale]}
            </h2>
            <p className="text-[15.5px] leading-[1.82] text-[#4E3F34]">
              {cfg.visionBody[locale]}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Chapter 04 — Notre Histoire */}
      <section
        id="histoire"
        className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-20 sm:pt-28 scroll-mt-24"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal variant="fade-right" className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
              <span className="font-mono tabular-nums">04</span>
              <span className="w-6 h-px bg-[#965A2B]/50" aria-hidden="true" />
              <span>{cfg.storyKicker[locale]}</span>
            </div>
            <h2 className="font-display text-[36px] md:text-[50px] leading-[1.06] text-[#38251A]">
              {cfg.storyTitle[locale]}
            </h2>
            <p className="text-[15.5px] leading-[1.82] text-[#4E3F34]">
              {cfg.storyBody[locale]}
            </p>
            <div className="pt-4 border-t border-[#38251A]/12">
              <p className="text-[12px] uppercase tracking-[0.22em] text-[#965A2B] font-semibold">
                {cfg.storySignature[locale]}
              </p>
            </div>
          </Reveal>

          <Reveal variant="curtain" delay={1} className="lg:col-span-7">
            <div className="rounded-3xl overflow-hidden bg-bone">
              <ParallaxFrame
                src={storyImg}
                alt={cfg.storyTitle[locale]}
                className="aspect-[4/3] sm:aspect-[5/4] w-full rounded-3xl"
                intensity={20}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-10 pt-20 sm:pt-28">
        <Reveal variant="fade-up">
          <div className="rounded-3xl bg-espresso bg-[radial-gradient(ellipse_at_top_left,oklch(0.42_0.09_45/0.35),transparent_65%)] text-cream px-7 sm:px-14 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.24em] text-mustard font-semibold">
                {cfg.ctaKicker[locale]}
              </p>
              <h2 className="font-display text-[32px] sm:text-[42px] leading-tight text-balance">
                {cfg.ctaTitle[locale]}
              </h2>
              <p className="text-[14.5px] text-cream/80 leading-relaxed max-w-xl">
                {cfg.ctaBody[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onExploreShop}
                className="group/btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-cream text-espresso text-[13.5px] font-semibold hover:bg-mustard transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>{cfg.ctaButton[locale]}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </button>
              <a
                href={buildWhatsAppUrl(cfg.ctaWhatsappMessage[locale], whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-cream/25 text-cream text-[13.5px] font-medium hover:bg-cream/10 transition-colors duration-200 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
