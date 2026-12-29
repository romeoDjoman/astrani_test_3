import { useState } from 'react';
import { Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import {
  BrandPageConfig,
  CategoryConfig,
  CollectionPageConfig,
  CookieBannerConfig,
  FooterConfig,
  GenderFilter,
  HomeShowcaseConfig,
  Locale,
  LocalizedText,
  Product,
  SiteSettings,
} from '../../types/astrani';
import { DEFAULT_SITE_SETTINGS, REPOSITORY_MEDIA_LIBRARY } from '../../data/defaults';
import { sanitizeUrl, slugify } from '../../utils/format';
import { tr } from './adminI18n';

interface BilingualInputProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}

function BilingualInput({ label, value, onChange, multiline, rows = 2 }: BilingualInputProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11.5px] font-medium text-[#63554A]">{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {multiline ? (
          <>
            <textarea
              rows={rows}
              placeholder="FR"
              value={value.fr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12.5px]"
            />
            <textarea
              rows={rows}
              placeholder="EN"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12.5px]"
            />
          </>
        ) : (
          <>
            <input
              placeholder="FR"
              value={value.fr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12.5px]"
            />
            <input
              placeholder="EN"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12.5px]"
            />
          </>
        )}
      </div>
    </div>
  );
}

interface ImageFieldProps {
  locale: Locale;
  label: string;
  value: string;
  onChange: (next: string) => void;
  allMedia: { id: string; label: string; src: string }[];
  onUploadImage?: (file: File) => Promise<string>;
}

function ImageField({ locale, label, value, onChange, allMedia, onUploadImage }: ImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const safePreview = sanitizeUrl(value);

  const handleFile = async (file: File | undefined) => {
    if (!file || !onUploadImage) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await onUploadImage(file);
      onChange(url);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : tr(locale, 'Échec de l’import de l’image.', 'Failed to upload image.')
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-[11.5px] font-medium text-[#63554A]">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-16 h-12 rounded-xl overflow-hidden bg-bone shrink-0">
          {safePreview && (
            <img
              src={safePreview}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <input
          placeholder={tr(locale, 'URL image (https://... ou /src/...)', 'Image URL (https://... or /src/...)')}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-[180px] rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12px] font-mono"
        />
        {onUploadImage && (
          <label className="inline-flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-xl border border-[#38251A]/20 bg-white text-[#38251A] text-[12px] font-medium hover:bg-[#EFE8DC] cursor-pointer">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>
              {uploading
                ? tr(locale, 'Envoi…', 'Uploading…')
                : tr(locale, 'Appareil', 'Upload')}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void handleFile(file);
              }}
            />
          </label>
        )}
      </div>
      {uploadError && (
        <p className="text-[11.5px] text-red-700">{uploadError}</p>
      )}
      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
        {allMedia.map((m) => (
          <button
            key={m.id}
            type="button"
            title={m.label}
            onClick={() => onChange(m.src)}
            className={`w-10 h-8 rounded-lg overflow-hidden cursor-pointer ${
              value === m.src ? 'ring-2 ring-[#965A2B] opacity-100' : 'opacity-65 hover:opacity-100'
            }`}
          >
            <img src={m.src} alt={m.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- CATEGORIES EDITOR ---------- */
export function CategoriesEditor({
  locale,
  categories,
  onChange,
  onSave,
}: {
  locale: Locale;
  categories: CategoryConfig[];
  onChange: (next: CategoryConfig[]) => void;
  onSave: () => void;
}) {
  const [newLabelFr, setNewLabelFr] = useState('');
  const [newLabelEn, setNewLabelEn] = useState('');

  const handleAdd = () => {
    if (!newLabelFr.trim()) return;
    const id = slugify(newLabelFr).replace(/-/g, '_').slice(0, 64);
    if (categories.some((c) => c.id === id)) return;
    onChange([
      ...categories,
      { id, label: { fr: newLabelFr.trim(), en: newLabelEn.trim() || newLabelFr.trim() } },
    ]);
    setNewLabelFr('');
    setNewLabelEn('');
  };

  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] text-[#38251A]">
            {tr(locale, `Catégories du catalogue (${categories.length})`, `Catalog Categories (${categories.length})`)}
          </h2>
          <p className="text-[12px] text-[#63554A]">
            {tr(
              locale,
              'Ajoutez, renommez (FR/EN) ou supprimez les catégories affichées sur la boutique et dans les fiches produit.',
              'Add, rename (FR/EN), or remove categories shown on the storefront and product sheets.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
        <input
          placeholder={tr(locale, 'Nouvelle catégorie (FR)', 'New category (FR)')}
          value={newLabelFr}
          onChange={(e) => setNewLabelFr(e.target.value)}
          className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
        />
        <input
          placeholder={tr(locale, 'Category name (EN)', 'Category name (EN)')}
          value={newLabelEn}
          onChange={(e) => setNewLabelEn(e.target.value)}
          className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#EFE8DC] text-[#38251A] px-4 py-2 font-medium hover:bg-[#38251A] hover:text-[#FAF6EE] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {tr(locale, 'Ajouter catégorie', 'Add category')}
        </button>
      </div>

      <div className="space-y-2.5">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF6EE] rounded-2xl p-3 text-[12.5px]"
          >
            <span className="sm:col-span-3 font-mono text-[11px] text-[#63554A] truncate">
              {cat.id}
            </span>
            <input
              placeholder="FR"
              value={cat.label.fr}
              onChange={(e) => {
                const next = [...categories];
                next[idx] = { ...cat, label: { ...cat.label, fr: e.target.value } };
                onChange(next);
              }}
              className="sm:col-span-4 rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5"
            />
            <input
              placeholder="EN"
              value={cat.label.en}
              onChange={(e) => {
                const next = [...categories];
                next[idx] = { ...cat, label: { ...cat.label, en: e.target.value } };
                onChange(next);
              }}
              className="sm:col-span-4 rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5"
            />
            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => onChange(categories.filter((c) => c.id !== cat.id))}
                className="p-1.5 rounded-full text-[#63554A] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                title={tr(locale, 'Supprimer', 'Delete')}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- HOME SHOWCASE EDITOR ---------- */
export function HomeShowcaseEditor({
  locale,
  settings,
  products,
  allMedia,
  onUploadImage,
  onChange,
  onSave,
}: {
  locale: Locale;
  settings: SiteSettings;
  products: Product[];
  allMedia: { id: string; label: string; src: string }[];
  onUploadImage?: (file: File) => Promise<string>;
  onChange: (next: HomeShowcaseConfig) => void;
  onSave: () => void;
}) {
  const hs = settings.homeShowcase || DEFAULT_SITE_SETTINGS.homeShowcase!;
  const skuHint = products.map((p) => p.sku).join(', ');

  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] text-[#38251A]">
            {tr(locale, 'Vitrine d’accueil (sections produits)', 'Home Showcase (product sections)')}
          </h2>
          <p className="text-[12px] text-[#63554A]">
            {tr(locale, 'SKUs disponibles : ', 'Available SKUs: ')}
            <span className="font-mono">{skuHint || '—'}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      <div className="space-y-4 border-t border-[#38251A]/10 pt-4">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, '1. Pièces iconiques', '1. Iconic Pieces')}
        </p>
        <BilingualInput label={tr(locale, 'Surtitre', 'Kicker')} value={hs.iconicKicker} onChange={(v) => onChange({ ...hs, iconicKicker: v })} />
        <BilingualInput label={tr(locale, 'Titre', 'Title')} value={hs.iconicTitle} onChange={(v) => onChange({ ...hs, iconicTitle: v })} />
        <BilingualInput label={tr(locale, 'Lien catalogue', 'Catalog link')} value={hs.iconicLinkLabel} onChange={(v) => onChange({ ...hs, iconicLinkLabel: v })} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">
              {tr(locale, 'SKUs Tout (séparés par virgule)', 'All SKUs (comma-separated)')}
            </span>
            <input
              value={hs.iconicSkusAll.join(', ')}
              onChange={(e) => onChange({ ...hs, iconicSkusAll: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">{tr(locale, 'SKUs Homme', 'Men SKUs')}</span>
            <input
              value={hs.iconicSkusMen.join(', ')}
              onChange={(e) => onChange({ ...hs, iconicSkusMen: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">{tr(locale, 'SKUs Femme', 'Women SKUs')}</span>
            <input
              value={hs.iconicSkusWomen.join(', ')}
              onChange={(e) => onChange({ ...hs, iconicSkusWomen: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
        </div>
      </div>

      <div className="space-y-4 border-t border-[#38251A]/10 pt-4">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, '2. Diptique Univers (Homme / Femme)', '2. Wardrobes Diptych (Men / Women)')}
        </p>
        <BilingualInput label={tr(locale, 'Surtitre section', 'Section kicker')} value={hs.wardrobesKicker} onChange={(v) => onChange({ ...hs, wardrobesKicker: v })} />
        <BilingualInput label={tr(locale, 'Titre section', 'Section title')} value={hs.wardrobesTitle} onChange={(v) => onChange({ ...hs, wardrobesTitle: v })} />
        <BilingualInput label={tr(locale, 'Sous-titre section', 'Section subtitle')} value={hs.wardrobesSubtitle} onChange={(v) => onChange({ ...hs, wardrobesSubtitle: v })} multiline />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
            <p className="font-semibold text-[13px] text-[#38251A]">{tr(locale, 'Carte Homme', 'Men Card')}</p>
            <BilingualInput label={tr(locale, 'Titre', 'Title')} value={hs.menTitle} onChange={(v) => onChange({ ...hs, menTitle: v })} />
            <BilingualInput label={tr(locale, 'Sous-titre', 'Subtitle')} value={hs.menSubtitle} onChange={(v) => onChange({ ...hs, menSubtitle: v })} />
            <BilingualInput label={tr(locale, 'Bouton', 'Button')} value={hs.menCta} onChange={(v) => onChange({ ...hs, menCta: v })} />
            <ImageField
              locale={locale}
              label={tr(locale, 'Visuel Homme (vide = auto)', 'Men image (empty = auto)')}
              value={hs.menImage}
              onChange={(v) => onChange({ ...hs, menImage: v })}
              allMedia={allMedia}
              onUploadImage={onUploadImage}
            />
          </div>
          <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
            <p className="font-semibold text-[13px] text-[#38251A]">{tr(locale, 'Carte Femme', 'Women Card')}</p>
            <BilingualInput label={tr(locale, 'Titre', 'Title')} value={hs.womenTitle} onChange={(v) => onChange({ ...hs, womenTitle: v })} />
            <BilingualInput label={tr(locale, 'Sous-titre', 'Subtitle')} value={hs.womenSubtitle} onChange={(v) => onChange({ ...hs, womenSubtitle: v })} />
            <BilingualInput label={tr(locale, 'Bouton', 'Button')} value={hs.womenCta} onChange={(v) => onChange({ ...hs, womenCta: v })} />
            <ImageField
              locale={locale}
              label={tr(locale, 'Visuel Femme (vide = auto)', 'Women image (empty = auto)')}
              value={hs.womenImage}
              onChange={(v) => onChange({ ...hs, womenImage: v })}
              allMedia={allMedia}
              onUploadImage={onUploadImage}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-[#38251A]/10 pt-4">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, '3. À l’affiche & Trio saisonnier', '3. Spotlight & Seasonal Trio')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">{tr(locale, 'SKU À l’affiche', 'Spotlight SKU')}</span>
            <input
              value={hs.spotlightSku}
              onChange={(e) => onChange({ ...hs, spotlightSku: e.target.value.trim().toUpperCase() })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">{tr(locale, 'SKUs Trio saisonnier (3 SKUs)', 'Seasonal trio SKUs (3 SKUs)')}</span>
            <input
              value={hs.seasonalSkus.join(', ')}
              onChange={(e) => onChange({ ...hs, seasonalSkus: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
        </div>
        <BilingualInput label={tr(locale, 'Surtitre À l’affiche', 'Spotlight kicker')} value={hs.spotlightKicker} onChange={(v) => onChange({ ...hs, spotlightKicker: v })} />
        <BilingualInput label={tr(locale, 'Bouton À l’affiche', 'Spotlight button')} value={hs.spotlightCta} onChange={(v) => onChange({ ...hs, spotlightCta: v })} />
        <BilingualInput label={tr(locale, 'Surtitre Trio', 'Trio kicker')} value={hs.seasonalKicker} onChange={(v) => onChange({ ...hs, seasonalKicker: v })} />
        <BilingualInput label={tr(locale, 'Titre Trio', 'Trio title')} value={hs.seasonalTitle} onChange={(v) => onChange({ ...hs, seasonalTitle: v })} />
        <BilingualInput label={tr(locale, 'Lien Trio', 'Trio link')} value={hs.seasonalLinkLabel} onChange={(v) => onChange({ ...hs, seasonalLinkLabel: v })} />
      </div>
    </div>
  );
}

/* ---------- COLLECTION PAGE EDITOR ---------- */
export function CollectionPageEditor({
  locale,
  config,
  allMedia,
  onUploadImage,
  onChange,
  onSave,
}: {
  locale: Locale;
  config: CollectionPageConfig;
  allMedia: { id: string; label: string; src: string }[];
  onUploadImage?: (file: File) => Promise<string>;
  onChange: (next: CollectionPageConfig) => void;
  onSave: () => void;
}) {
  const [activeGender, setActiveGender] = useState<GenderFilter>('all');
  const current = config.byGender[activeGender];

  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">
          {tr(locale, 'Page Collection (Hero & Interlude)', 'Collection Page (Hero & Interlude)')}
        </h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['all', tr(locale, 'Tout', 'All')],
          ['homme', tr(locale, 'Homme', 'Men')],
          ['femme', tr(locale, 'Femme', 'Women')],
          ['unisex', tr(locale, 'Mixte', 'Unisex')],
        ] as [GenderFilter, string][]).map(([g, label]) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGender(g)}
            className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium cursor-pointer ${
              activeGender === g ? 'bg-[#38251A] text-[#FAF6EE]' : 'bg-[#EFE8DC] text-[#38251A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <BilingualInput
          label={tr(locale, 'Surtitre Hero', 'Hero kicker')}
          value={current.kicker}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, kicker: v } },
            })
          }
        />
        <BilingualInput
          label={tr(locale, 'Titre Hero', 'Hero title')}
          value={current.title}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, title: v } },
            })
          }
        />
        <BilingualInput
          label={tr(locale, 'Description Hero', 'Hero description')}
          value={current.description}
          multiline
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, description: v } },
            })
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">
              {tr(locale, 'SKU silhouette mise en avant', 'Featured silhouette SKU')}
            </span>
            <input
              value={current.heroSku || ''}
              onChange={(e) =>
                onChange({
                  ...config,
                  byGender: {
                    ...config.byGender,
                    [activeGender]: { ...current, heroSku: e.target.value.toUpperCase() },
                  },
                })
              }
              className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-mono"
            />
          </label>
        </div>
        <ImageField
          locale={locale}
          label={tr(locale, 'Image Hero personnalisée (optionnel, remplace le SKU)', 'Custom hero image (optional, overrides SKU)')}
          value={current.heroImage || ''}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, heroImage: v } },
            })
          }
          allMedia={allMedia}
          onUploadImage={onUploadImage}
        />
      </div>

      <div className="border-t border-[#38251A]/10 pt-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, 'Interlude Savoir-Faire (milieu de grille)', 'Craftsmanship Interlude (mid-grid)')}
        </p>
        <BilingualInput label={tr(locale, 'Surtitre', 'Kicker')} value={config.interludeKicker} onChange={(v) => onChange({ ...config, interludeKicker: v })} />
        <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.interludeTitle} onChange={(v) => onChange({ ...config, interludeTitle: v })} />
        <BilingualInput label={tr(locale, 'Texte', 'Body text')} value={config.interludeBody} multiline onChange={(v) => onChange({ ...config, interludeBody: v })} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">{tr(locale, 'SKU produit associé', 'Associated product SKU')}</span>
            <input
              value={config.interludeSku}
              onChange={(e) => onChange({ ...config, interludeSku: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
        </div>
        <ImageField
          locale={locale}
          label={tr(locale, 'Image personnalisée (optionnel)', 'Custom image (optional)')}
          value={config.interludeImage || ''}
          onChange={(v) => onChange({ ...config, interludeImage: v })}
          allMedia={allMedia}
          onUploadImage={onUploadImage}
        />
      </div>
    </div>
  );
}

/* ---------- BRAND PAGE EDITOR ---------- */
export function BrandPageEditor({
  locale,
  config,
  allMedia,
  onUploadImage,
  onChange,
  onSave,
}: {
  locale: Locale;
  config: BrandPageConfig;
  allMedia: { id: string; label: string; src: string }[];
  onUploadImage?: (file: File) => Promise<string>;
  onChange: (next: BrandPageConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">
          {tr(locale, 'Page La Marque (Hero & Chapitres)', 'Brand Page (Hero & Chapters)')}
        </h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      {/* Hero */}
      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, 'Hero (fond marron + photo)', 'Hero (brown backdrop + photo)')}
        </p>
        <BilingualInput label={tr(locale, 'Surtitre', 'Kicker')} value={config.heroKicker} onChange={(v) => onChange({ ...config, heroKicker: v })} />
        <BilingualInput label={tr(locale, 'Titre principal', 'Main title')} value={config.heroTitle} onChange={(v) => onChange({ ...config, heroTitle: v })} />
        <BilingualInput label={tr(locale, 'Sous-titre', 'Subtitle')} value={config.heroSubtitle} multiline onChange={(v) => onChange({ ...config, heroSubtitle: v })} />
        <BilingualInput label={tr(locale, 'Mention origine (bas de Hero)', 'Origin note (bottom of Hero)')} value={config.heroOriginNote} onChange={(v) => onChange({ ...config, heroOriginNote: v })} />
        <ImageField
          locale={locale}
          label={tr(locale, 'Image droite du Hero', 'Hero right image')}
          value={config.heroImage}
          onChange={(v) => onChange({ ...config, heroImage: v })}
          allMedia={allMedia}
          onUploadImage={onUploadImage}
        />
      </div>

      {/* Pillars */}
      <div className="space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, 'Chiffres clés (4 piliers)', 'Key figures (4 pillars)')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.pillars.map((p, idx) => (
            <div key={idx} className="rounded-2xl bg-[#FAF6EE] p-3 space-y-2">
              <input
                value={p.value}
                onChange={(e) => {
                  const next = [...config.pillars];
                  next[idx] = { ...p, value: e.target.value };
                  onChange({ ...config, pillars: next });
                }}
                placeholder={tr(locale, 'Valeur (ex: 100 %)', 'Value (e.g., 100%)')}
                className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 font-display text-[18px]"
              />
              <BilingualInput
                label={tr(locale, 'Légende', 'Label')}
                value={p.label}
                onChange={(v) => {
                  const next = [...config.pillars];
                  next[idx] = { ...p, label: v };
                  onChange({ ...config, pillars: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Chapters */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, '01 · Philosophie', '01 · Philosophy')}
          </p>
          <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.philosophyTitle} onChange={(v) => onChange({ ...config, philosophyTitle: v })} />
          <BilingualInput label={tr(locale, 'Texte', 'Body text')} value={config.philosophyBody} multiline rows={4} onChange={(v) => onChange({ ...config, philosophyBody: v })} />
          <ImageField
            locale={locale}
            label={tr(locale, 'Image', 'Image')}
            value={config.philosophyImage}
            onChange={(v) => onChange({ ...config, philosophyImage: v })}
            allMedia={allMedia}
            onUploadImage={onUploadImage}
          />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, '02 · Nos Valeurs (3 piliers)', '02 · Our Values (3 pillars)')}
          </p>
          <BilingualInput label={tr(locale, 'Titre section', 'Section title')} value={config.valuesTitle} onChange={(v) => onChange({ ...config, valuesTitle: v })} />
          {config.values.map((val, idx) => (
            <div key={idx} className="rounded-xl bg-white p-3 space-y-2 border border-[#38251A]/8">
              <BilingualInput
                label={tr(locale, `Valeur ${idx + 1} — Titre`, `Value ${idx + 1} — Title`)}
                value={val.title}
                onChange={(v) => {
                  const next = [...config.values];
                  next[idx] = { ...val, title: v };
                  onChange({ ...config, values: next });
                }}
              />
              <BilingualInput
                label={tr(locale, `Valeur ${idx + 1} — Description`, `Value ${idx + 1} — Description`)}
                value={val.text}
                multiline
                onChange={(v) => {
                  const next = [...config.values];
                  next[idx] = { ...val, text: v };
                  onChange({ ...config, values: next });
                }}
              />
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, '03 · Vision', '03 · Vision')}
          </p>
          <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.visionTitle} onChange={(v) => onChange({ ...config, visionTitle: v })} />
          <BilingualInput label={tr(locale, 'Texte', 'Body text')} value={config.visionBody} multiline rows={4} onChange={(v) => onChange({ ...config, visionBody: v })} />
          <ImageField
            locale={locale}
            label={tr(locale, 'Image', 'Image')}
            value={config.visionImage}
            onChange={(v) => onChange({ ...config, visionImage: v })}
            allMedia={allMedia}
            onUploadImage={onUploadImage}
          />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, '04 · Histoire', '04 · Story')}
          </p>
          <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.storyTitle} onChange={(v) => onChange({ ...config, storyTitle: v })} />
          <BilingualInput label={tr(locale, 'Texte', 'Body text')} value={config.storyBody} multiline rows={4} onChange={(v) => onChange({ ...config, storyBody: v })} />
          <BilingualInput label={tr(locale, 'Signature', 'Signature')} value={config.storySignature} onChange={(v) => onChange({ ...config, storySignature: v })} />
          <ImageField
            locale={locale}
            label={tr(locale, 'Image', 'Image')}
            value={config.storyImage}
            onChange={(v) => onChange({ ...config, storyImage: v })}
            allMedia={allMedia}
            onUploadImage={onUploadImage}
          />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, 'Bandeau d’appel à l’action final', 'Final Call-to-Action Banner')}
          </p>
          <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.ctaTitle} onChange={(v) => onChange({ ...config, ctaTitle: v })} />
          <BilingualInput label={tr(locale, 'Texte', 'Body text')} value={config.ctaBody} multiline onChange={(v) => onChange({ ...config, ctaBody: v })} />
          <BilingualInput label={tr(locale, 'Bouton', 'Button')} value={config.ctaButton} onChange={(v) => onChange({ ...config, ctaButton: v })} />
        </div>
      </div>
    </div>
  );
}

/* ---------- FOOTER EDITOR ---------- */
export function FooterEditor({
  locale,
  config,
  onChange,
  onSave,
}: {
  locale: Locale;
  config: FooterConfig;
  onChange: (next: FooterConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">
          {tr(locale, 'Pied de page (Footer & Réseaux)', 'Footer & Social Links')}
        </h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      <BilingualInput label={tr(locale, 'Slogan sous le logo', 'Tagline under logo')} value={config.tagline} onChange={(v) => onChange({ ...config, tagline: v })} />
      <BilingualInput label={tr(locale, 'Description maison', 'House description')} value={config.description} multiline onChange={(v) => onChange({ ...config, description: v })} />
      <BilingualInput label={tr(locale, 'Titre Newsletter', 'Newsletter heading')} value={config.newsletterHeading} onChange={(v) => onChange({ ...config, newsletterHeading: v })} />
      <BilingualInput label={tr(locale, 'Texte Newsletter', 'Newsletter description')} value={config.newsletterDescription} multiline onChange={(v) => onChange({ ...config, newsletterDescription: v })} />
      <BilingualInput label={tr(locale, 'Copyright', 'Copyright')} value={config.copyright} onChange={(v) => onChange({ ...config, copyright: v })} />

      <div className="space-y-3 border-t border-[#38251A]/10 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
            {tr(locale, 'Réseaux sociaux', 'Social networks')}
          </p>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...config,
                socialLinks: [
                  ...config.socialLinks,
                  { id: `soc-${Date.now()}`, platform: 'Instagram', url: 'https://' },
                ],
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFE8DC] text-[12px] font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {tr(locale, 'Ajouter', 'Add')}
          </button>
        </div>
        {config.socialLinks.map((soc, idx) => (
          <div key={soc.id} className="flex flex-wrap sm:flex-nowrap gap-2 text-[12.5px]">
            <select
              value={soc.platform}
              onChange={(e) => {
                const next = [...config.socialLinks];
                next[idx] = { ...soc, platform: e.target.value };
                onChange({ ...config, socialLinks: next });
              }}
              className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
            >
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="TikTok">TikTok</option>
              <option value="YouTube">YouTube</option>
              <option value="X">X / Twitter</option>
            </select>
            <input
              value={soc.url}
              onChange={(e) => {
                const next = [...config.socialLinks];
                next[idx] = { ...soc, url: e.target.value };
                onChange({ ...config, socialLinks: next });
              }}
              placeholder="https://..."
              className="flex-1 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  socialLinks: config.socialLinks.filter((s) => s.id !== soc.id),
                })
              }
              className="p-2 text-[#63554A] hover:text-red-700 cursor-pointer"
              title={tr(locale, 'Supprimer', 'Delete')}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- COOKIE & GDPR CONFIG EDITOR ---------- */
export function CookieConfigEditor({
  locale,
  config,
  onChange,
  onSave,
}: {
  locale: Locale;
  config: CookieBannerConfig;
  onChange: (next: CookieBannerConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] text-[#38251A]">
            {tr(locale, 'Bandeau Cookies & Fenêtre RGPD', 'Cookie Banner & GDPR Modal')}
          </h2>
          <p className="text-[12px] text-[#63554A]">
            {tr(
              locale,
              'Modifiez tous les textes affichés lors de la première navigation et dans la fenêtre « Gérer les cookies ».',
              'Edit all text shown on first visit and inside the "Manage cookies" modal.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {tr(locale, 'Enregistrer', 'Save')}
        </button>
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, 'Bandeau de première visite', 'First-visit banner')}
        </p>
        <BilingualInput label={tr(locale, 'Badge', 'Badge')} value={config.badge} onChange={(v) => onChange({ ...config, badge: v })} />
        <BilingualInput label={tr(locale, 'Message du bandeau', 'Banner message')} value={config.bannerText} multiline onChange={(v) => onChange({ ...config, bannerText: v })} />
        <label className="block max-w-xs space-y-1 text-[12.5px]">
          <span className="text-[#63554A]">
            {tr(locale, 'Durée de conservation du choix (jours)', 'Consent retention period (days)')}
          </span>
          <input
            type="number"
            min={1}
            max={395}
            value={config.retentionDays}
            onChange={(e) => onChange({ ...config, retentionDays: Math.max(1, Number(e.target.value) || 30) })}
            className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-mono"
          />
        </label>
        <BilingualInput label={tr(locale, 'Bouton Accepter', 'Accept button')} value={config.acceptAllLabel} onChange={(v) => onChange({ ...config, acceptAllLabel: v })} />
        <BilingualInput label={tr(locale, 'Bouton Refuser', 'Reject button')} value={config.rejectAllLabel} onChange={(v) => onChange({ ...config, rejectAllLabel: v })} />
        <BilingualInput label={tr(locale, 'Bouton Personnaliser', 'Customize button')} value={config.customizeLabel} onChange={(v) => onChange({ ...config, customizeLabel: v })} />
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          {tr(locale, 'Fenêtre de préférences détaillée', 'Detailed preferences modal')}
        </p>
        <BilingualInput label={tr(locale, 'Titre', 'Title')} value={config.modalTitle} onChange={(v) => onChange({ ...config, modalTitle: v })} />
        <BilingualInput label={tr(locale, 'Description', 'Description')} value={config.modalDescription} multiline onChange={(v) => onChange({ ...config, modalDescription: v })} />
        <BilingualInput label={tr(locale, 'A. Strictement nécessaires — Titre', 'A. Strictly necessary — Title')} value={config.essentialTitle} onChange={(v) => onChange({ ...config, essentialTitle: v })} />
        <BilingualInput label={tr(locale, 'A. Strictement nécessaires — Description', 'A. Strictly necessary — Description')} value={config.essentialDescription} onChange={(v) => onChange({ ...config, essentialDescription: v })} />
        <BilingualInput label={tr(locale, 'B. Performance — Titre', 'B. Analytics — Title')} value={config.analyticsTitle} onChange={(v) => onChange({ ...config, analyticsTitle: v })} />
        <BilingualInput label={tr(locale, 'B. Performance — Description', 'B. Analytics — Description')} value={config.analyticsDescription} onChange={(v) => onChange({ ...config, analyticsDescription: v })} />
        <BilingualInput label={tr(locale, 'C. Fonctionnels — Titre', 'C. Functional — Title')} value={config.marketingTitle} onChange={(v) => onChange({ ...config, marketingTitle: v })} />
        <BilingualInput label={tr(locale, 'C. Fonctionnels — Description', 'C. Functional — Description')} value={config.marketingDescription} onChange={(v) => onChange({ ...config, marketingDescription: v })} />
        <BilingualInput label={tr(locale, 'Bouton Enregistrer les choix', 'Save preferences button')} value={config.saveLabel} onChange={(v) => onChange({ ...config, saveLabel: v })} />
      </div>
    </div>
  );
}

export function getAllMediaOptions(settings: SiteSettings) {
  const custom = (settings.customMedia || []).map((c) => ({
    id: c.id,
    label: c.label,
    src: c.src,
  }));
  return [...custom, ...REPOSITORY_MEDIA_LIBRARY.map((m) => ({ id: m.id, label: m.label, src: m.src }))];
}
