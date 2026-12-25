import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  BrandPageConfig,
  CategoryConfig,
  CollectionPageConfig,
  CookieBannerConfig,
  FooterConfig,
  GenderFilter,
  HomeShowcaseConfig,
  LocalizedText,
  Product,
  SiteSettings,
} from '../../types/astrani';
import { DEFAULT_SITE_SETTINGS, REPOSITORY_MEDIA_LIBRARY } from '../../data/defaults';
import { sanitizeUrl, slugify } from '../../utils/format';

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
  label: string;
  value: string;
  onChange: (next: string) => void;
  allMedia: { id: string; label: string; src: string }[];
}

function ImageField({ label, value, onChange, allMedia }: ImageFieldProps) {
  const safePreview = sanitizeUrl(value);
  return (
    <div className="space-y-2">
      <p className="text-[11.5px] font-medium text-[#63554A]">{label}</p>
      <div className="flex items-center gap-3">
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
          placeholder="URL image (https://... ou /src/...)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 text-[12px] font-mono"
        />
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
        {allMedia.slice(0, 14).map((m) => (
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
  categories,
  onChange,
  onSave,
}: {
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
            Catégories du catalogue ({categories.length})
          </h2>
          <p className="text-[12px] text-[#63554A]">
            Ajoutez, renommez (FR/EN) ou supprimez les catégories affichées sur la boutique et dans les fiches produit.
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
        <input
          placeholder="Nouvelle catégorie (FR)"
          value={newLabelFr}
          onChange={(e) => setNewLabelFr(e.target.value)}
          className="rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2"
        />
        <input
          placeholder="Category name (EN)"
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
          Ajouter catégorie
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
              value={cat.label.fr}
              onChange={(e) => {
                const next = [...categories];
                next[idx] = { ...cat, label: { ...cat.label, fr: e.target.value } };
                onChange(next);
              }}
              className="sm:col-span-4 rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5"
            />
            <input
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
  settings,
  products,
  allMedia,
  onChange,
  onSave,
}: {
  settings: SiteSettings;
  products: Product[];
  allMedia: { id: string; label: string; src: string }[];
  onChange: (next: HomeShowcaseConfig) => void;
  onSave: () => void;
}) {
  const hs = settings.homeShowcase || DEFAULT_SITE_SETTINGS.homeShowcase!;
  const skuHint = products.map((p) => p.sku).join(', ');

  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] text-[#38251A]">Vitrine d’accueil (sections produits)</h2>
          <p className="text-[12px] text-[#63554A]">
            SKUs disponibles : <span className="font-mono">{skuHint || '—'}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      <div className="space-y-4 border-t border-[#38251A]/10 pt-4">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          1. Pièces iconiques
        </p>
        <BilingualInput label="Surtitre" value={hs.iconicKicker} onChange={(v) => onChange({ ...hs, iconicKicker: v })} />
        <BilingualInput label="Titre" value={hs.iconicTitle} onChange={(v) => onChange({ ...hs, iconicTitle: v })} />
        <BilingualInput label="Lien catalogue" value={hs.iconicLinkLabel} onChange={(v) => onChange({ ...hs, iconicLinkLabel: v })} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">SKUs Tout (séparés par virgule)</span>
            <input
              value={hs.iconicSkusAll.join(', ')}
              onChange={(e) => onChange({ ...hs, iconicSkusAll: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">SKUs Homme</span>
            <input
              value={hs.iconicSkusMen.join(', ')}
              onChange={(e) => onChange({ ...hs, iconicSkusMen: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">SKUs Femme</span>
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
          2. Diptique Univers (Homme / Femme)
        </p>
        <BilingualInput label="Surtitre section" value={hs.wardrobesKicker} onChange={(v) => onChange({ ...hs, wardrobesKicker: v })} />
        <BilingualInput label="Titre section" value={hs.wardrobesTitle} onChange={(v) => onChange({ ...hs, wardrobesTitle: v })} />
        <BilingualInput label="Sous-titre section" value={hs.wardrobesSubtitle} onChange={(v) => onChange({ ...hs, wardrobesSubtitle: v })} multiline />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
            <p className="font-semibold text-[13px] text-[#38251A]">Carte Homme</p>
            <BilingualInput label="Titre" value={hs.menTitle} onChange={(v) => onChange({ ...hs, menTitle: v })} />
            <BilingualInput label="Sous-titre" value={hs.menSubtitle} onChange={(v) => onChange({ ...hs, menSubtitle: v })} />
            <BilingualInput label="Bouton" value={hs.menCta} onChange={(v) => onChange({ ...hs, menCta: v })} />
            <ImageField label="Visuel Homme (vide = auto)" value={hs.menImage} onChange={(v) => onChange({ ...hs, menImage: v })} allMedia={allMedia} />
          </div>
          <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
            <p className="font-semibold text-[13px] text-[#38251A]">Carte Femme</p>
            <BilingualInput label="Titre" value={hs.womenTitle} onChange={(v) => onChange({ ...hs, womenTitle: v })} />
            <BilingualInput label="Sous-titre" value={hs.womenSubtitle} onChange={(v) => onChange({ ...hs, womenSubtitle: v })} />
            <BilingualInput label="Bouton" value={hs.womenCta} onChange={(v) => onChange({ ...hs, womenCta: v })} />
            <ImageField label="Visuel Femme (vide = auto)" value={hs.womenImage} onChange={(v) => onChange({ ...hs, womenImage: v })} allMedia={allMedia} />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-[#38251A]/10 pt-4">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          3. À l’affiche & Trio saisonnier
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">SKU À l’affiche</span>
            <input
              value={hs.spotlightSku}
              onChange={(e) => onChange({ ...hs, spotlightSku: e.target.value.trim().toUpperCase() })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[#63554A]">SKUs Trio saisonnier (3 SKUs)</span>
            <input
              value={hs.seasonalSkus.join(', ')}
              onChange={(e) => onChange({ ...hs, seasonalSkus: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
        </div>
        <BilingualInput label="Surtitre À l’affiche" value={hs.spotlightKicker} onChange={(v) => onChange({ ...hs, spotlightKicker: v })} />
        <BilingualInput label="Bouton À l’affiche" value={hs.spotlightCta} onChange={(v) => onChange({ ...hs, spotlightCta: v })} />
        <BilingualInput label="Surtitre Trio" value={hs.seasonalKicker} onChange={(v) => onChange({ ...hs, seasonalKicker: v })} />
        <BilingualInput label="Titre Trio" value={hs.seasonalTitle} onChange={(v) => onChange({ ...hs, seasonalTitle: v })} />
      </div>
    </div>
  );
}

/* ---------- COLLECTION PAGE EDITOR ---------- */
export function CollectionPageEditor({
  config,
  allMedia,
  onChange,
  onSave,
}: {
  config: CollectionPageConfig;
  allMedia: { id: string; label: string; src: string }[];
  onChange: (next: CollectionPageConfig) => void;
  onSave: () => void;
}) {
  const [activeGender, setActiveGender] = useState<GenderFilter>('all');
  const current = config.byGender[activeGender];

  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">Page Collection (Hero & Interlude)</h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['all', 'Tout'],
          ['homme', 'Homme'],
          ['femme', 'Femme'],
          ['unisex', 'Mixte'],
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
          label="Surtitre Hero"
          value={current.kicker}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, kicker: v } },
            })
          }
        />
        <BilingualInput
          label="Titre Hero"
          value={current.title}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, title: v } },
            })
          }
        />
        <BilingualInput
          label="Description Hero"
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
            <span className="text-[#63554A]">SKU silhouette mise en avant</span>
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
          label="Image Hero personnalisée (optionnel, remplace le SKU)"
          value={current.heroImage || ''}
          onChange={(v) =>
            onChange({
              ...config,
              byGender: { ...config.byGender, [activeGender]: { ...current, heroImage: v } },
            })
          }
          allMedia={allMedia}
        />
      </div>

      <div className="border-t border-[#38251A]/10 pt-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">
          Interlude Savoir-Faire (milieu de grille)
        </p>
        <BilingualInput label="Surtitre" value={config.interludeKicker} onChange={(v) => onChange({ ...config, interludeKicker: v })} />
        <BilingualInput label="Titre" value={config.interludeTitle} onChange={(v) => onChange({ ...config, interludeTitle: v })} />
        <BilingualInput label="Texte" value={config.interludeBody} multiline onChange={(v) => onChange({ ...config, interludeBody: v })} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
          <label className="space-y-1">
            <span className="text-[#63554A]">SKU produit associé</span>
            <input
              value={config.interludeSku}
              onChange={(e) => onChange({ ...config, interludeSku: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-[#38251A]/15 bg-[#FCF9F4] px-3 py-2 font-mono"
            />
          </label>
        </div>
        <ImageField
          label="Image personnalisée (optionnel)"
          value={config.interludeImage || ''}
          onChange={(v) => onChange({ ...config, interludeImage: v })}
          allMedia={allMedia}
        />
      </div>
    </div>
  );
}

/* ---------- BRAND PAGE EDITOR ---------- */
export function BrandPageEditor({
  config,
  allMedia,
  onChange,
  onSave,
}: {
  config: BrandPageConfig;
  allMedia: { id: string; label: string; src: string }[];
  onChange: (next: BrandPageConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">Page La Marque (Hero & Chapitres)</h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      {/* Hero */}
      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Hero (fond marron + photo)</p>
        <BilingualInput label="Surtitre" value={config.heroKicker} onChange={(v) => onChange({ ...config, heroKicker: v })} />
        <BilingualInput label="Titre principal" value={config.heroTitle} onChange={(v) => onChange({ ...config, heroTitle: v })} />
        <BilingualInput label="Sous-titre" value={config.heroSubtitle} multiline onChange={(v) => onChange({ ...config, heroSubtitle: v })} />
        <BilingualInput label="Mention origine (bas de Hero)" value={config.heroOriginNote} onChange={(v) => onChange({ ...config, heroOriginNote: v })} />
        <ImageField label="Image droite du Hero" value={config.heroImage} onChange={(v) => onChange({ ...config, heroImage: v })} allMedia={allMedia} />
      </div>

      {/* Pillars */}
      <div className="space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Chiffres clés (4 piliers)</p>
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
                placeholder="Valeur (ex: 100 %)"
                className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-1.5 font-display text-[18px]"
              />
              <BilingualInput
                label="Légende"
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

      {/* Chapter 01, 03, 04 */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">01 · Philosophie</p>
          <BilingualInput label="Titre" value={config.philosophyTitle} onChange={(v) => onChange({ ...config, philosophyTitle: v })} />
          <BilingualInput label="Texte" value={config.philosophyBody} multiline rows={4} onChange={(v) => onChange({ ...config, philosophyBody: v })} />
          <ImageField label="Image" value={config.philosophyImage} onChange={(v) => onChange({ ...config, philosophyImage: v })} allMedia={allMedia} />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">02 · Nos Valeurs (3 piliers)</p>
          <BilingualInput label="Titre section" value={config.valuesTitle} onChange={(v) => onChange({ ...config, valuesTitle: v })} />
          {config.values.map((val, idx) => (
            <div key={idx} className="rounded-xl bg-white p-3 space-y-2 border border-[#38251A]/8">
              <BilingualInput
                label={`Valeur ${idx + 1} — Titre`}
                value={val.title}
                onChange={(v) => {
                  const next = [...config.values];
                  next[idx] = { ...val, title: v };
                  onChange({ ...config, values: next });
                }}
              />
              <BilingualInput
                label={`Valeur ${idx + 1} — Description`}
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
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">03 · Vision</p>
          <BilingualInput label="Titre" value={config.visionTitle} onChange={(v) => onChange({ ...config, visionTitle: v })} />
          <BilingualInput label="Texte" value={config.visionBody} multiline rows={4} onChange={(v) => onChange({ ...config, visionBody: v })} />
          <ImageField label="Image" value={config.visionImage} onChange={(v) => onChange({ ...config, visionImage: v })} allMedia={allMedia} />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">04 · Histoire</p>
          <BilingualInput label="Titre" value={config.storyTitle} onChange={(v) => onChange({ ...config, storyTitle: v })} />
          <BilingualInput label="Texte" value={config.storyBody} multiline rows={4} onChange={(v) => onChange({ ...config, storyBody: v })} />
          <BilingualInput label="Signature" value={config.storySignature} onChange={(v) => onChange({ ...config, storySignature: v })} />
          <ImageField label="Image" value={config.storyImage} onChange={(v) => onChange({ ...config, storyImage: v })} allMedia={allMedia} />
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Bandeau d’appel à l’action final</p>
          <BilingualInput label="Titre" value={config.ctaTitle} onChange={(v) => onChange({ ...config, ctaTitle: v })} />
          <BilingualInput label="Texte" value={config.ctaBody} multiline onChange={(v) => onChange({ ...config, ctaBody: v })} />
          <BilingualInput label="Bouton" value={config.ctaButton} onChange={(v) => onChange({ ...config, ctaButton: v })} />
        </div>
      </div>
    </div>
  );
}

/* ---------- FOOTER EDITOR ---------- */
export function FooterEditor({
  config,
  onChange,
  onSave,
}: {
  config: FooterConfig;
  onChange: (next: FooterConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[22px] text-[#38251A]">Pied de page (Footer & Réseaux)</h2>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      <BilingualInput label="Slogan sous le logo" value={config.tagline} onChange={(v) => onChange({ ...config, tagline: v })} />
      <BilingualInput label="Description maison" value={config.description} multiline onChange={(v) => onChange({ ...config, description: v })} />
      <BilingualInput label="Titre Newsletter" value={config.newsletterHeading} onChange={(v) => onChange({ ...config, newsletterHeading: v })} />
      <BilingualInput label="Texte Newsletter" value={config.newsletterDescription} multiline onChange={(v) => onChange({ ...config, newsletterDescription: v })} />
      <BilingualInput label="Copyright" value={config.copyright} onChange={(v) => onChange({ ...config, copyright: v })} />

      <div className="space-y-3 border-t border-[#38251A]/10 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Réseaux sociaux</p>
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
            Ajouter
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
  config,
  onChange,
  onSave,
}: {
  config: CookieBannerConfig;
  onChange: (next: CookieBannerConfig) => void;
  onSave: () => void;
}) {
  return (
    <div className="bg-cream-soft rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] text-[#38251A]">Bandeau Cookies & Fenêtre RGPD</h2>
          <p className="text-[12px] text-[#63554A]">
            Modifiez tous les textes affichés lors de la première navigation et dans la fenêtre « Gérer les cookies ».
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#38251A] text-[#FAF6EE] text-[12.5px] font-medium hover:bg-[#965A2B] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Enregistrer
        </button>
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Bandeau de première visite</p>
        <BilingualInput label="Badge" value={config.badge} onChange={(v) => onChange({ ...config, badge: v })} />
        <BilingualInput label="Message du bandeau" value={config.bannerText} multiline onChange={(v) => onChange({ ...config, bannerText: v })} />
        <label className="block max-w-xs space-y-1 text-[12.5px]">
          <span className="text-[#63554A]">Durée de conservation du choix (jours)</span>
          <input
            type="number"
            min={1}
            max={395}
            value={config.retentionDays}
            onChange={(e) => onChange({ ...config, retentionDays: Math.max(1, Number(e.target.value) || 30) })}
            className="w-full rounded-xl border border-[#38251A]/15 bg-white px-3 py-2 font-mono"
          />
        </label>
        <BilingualInput label="Bouton Accepter" value={config.acceptAllLabel} onChange={(v) => onChange({ ...config, acceptAllLabel: v })} />
        <BilingualInput label="Bouton Refuser" value={config.rejectAllLabel} onChange={(v) => onChange({ ...config, rejectAllLabel: v })} />
        <BilingualInput label="Bouton Personnaliser" value={config.customizeLabel} onChange={(v) => onChange({ ...config, customizeLabel: v })} />
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-3">
        <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#965A2B] font-semibold">Fenêtre de préférences détaillée</p>
        <BilingualInput label="Titre" value={config.modalTitle} onChange={(v) => onChange({ ...config, modalTitle: v })} />
        <BilingualInput label="Description" value={config.modalDescription} multiline onChange={(v) => onChange({ ...config, modalDescription: v })} />
        <BilingualInput label="A. Strictement nécessaires — Titre" value={config.essentialTitle} onChange={(v) => onChange({ ...config, essentialTitle: v })} />
        <BilingualInput label="A. Strictement nécessaires — Description" value={config.essentialDescription} onChange={(v) => onChange({ ...config, essentialDescription: v })} />
        <BilingualInput label="B. Performance — Titre" value={config.analyticsTitle} onChange={(v) => onChange({ ...config, analyticsTitle: v })} />
        <BilingualInput label="B. Performance — Description" value={config.analyticsDescription} onChange={(v) => onChange({ ...config, analyticsDescription: v })} />
        <BilingualInput label="C. Fonctionnels — Titre" value={config.marketingTitle} onChange={(v) => onChange({ ...config, marketingTitle: v })} />
        <BilingualInput label="C. Fonctionnels — Description" value={config.marketingDescription} onChange={(v) => onChange({ ...config, marketingDescription: v })} />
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
