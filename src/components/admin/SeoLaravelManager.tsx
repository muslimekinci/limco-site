import React, { useState } from 'react';
import { Check, Code2, Copy, Download, RotateCcw } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  LARAVEL_MIGRATION_BLUEPRINT,
  LARAVEL_ROUTES_BLUEPRINT,
} from '../../utils/laravelBlueprint';

type SubTab = 'seo' | 'schema' | 'laravel';

export function SeoLaravelManager() {
  const { state, updateSettings, generateJsonLdBundle, resetDemoData } = useCms();
  const [subTab, setSubTab] = useState<SubTab>('seo');
  const [form, setForm] = useState(state.settings);
  const [saved, setSaved] = useState(false);
  const [copiedBlock, setCopiedBlock] = useState<string>('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedBlock(key);
    window.setTimeout(() => setCopiedBlock(''), 1800);
  };

  const downloadCmsJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `limco-laravel-seed-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const jsonLdString = JSON.stringify(generateJsonLdBundle(), null, 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111C15]">
            SEO / GEO / AEO &amp; Laravel 11 Altyapı Merkezi
          </h2>
          <p className="text-sm text-[#4A5A50]">
            Kurumsal meta verileri, coğrafi koordinatları, canlı JSON-LD şemasını ve PHP/Laravel
            geçiş kodlarını yönetin.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#EDF1EC] self-start">
          {[
            { id: 'seo' as const, label: 'SEO / GEO / AEO' },
            { id: 'schema' as const, label: 'Canlı JSON-LD' },
            { id: 'laravel' as const, label: 'Laravel Altyapı' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-white text-[#111C15] shadow-xs'
                  : 'text-[#4A5A50] hover:text-[#111C15]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {saved && (
        <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/25 px-4 py-3 text-sm text-[#084C22] flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Kurumsal ayarlar, meta etiketleri ve Schema.org JSON-LD canlı güncellendi.</span>
        </div>
      )}

      {subTab === 'seo' && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Marka Adı</span>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Kurumsal Slogan</span>
              <input
                type="text"
                value={form.slogan}
                onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Telefon</span>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-mono"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">E-posta</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-[#111C15]/10 space-y-4">
            <h3 className="font-display text-sm font-bold text-[#084C22]">
              SEO &amp; AEO Kurumsal Kimlik Ayarları
            </h3>
            <label className="block">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#111C15]">Ana Sayfa Title (30-60 karakter)</span>
                <span className="font-mono text-[#4A5A50] tabular-nums">
                  {form.globalSeoTitle.length} karakter
                </span>
              </div>
              <input
                type="text"
                value={form.globalSeoTitle}
                onChange={(e) => setForm({ ...form, globalSeoTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#111C15]">
                  Ana Sayfa Meta Açıklama (120-160 karakter)
                </span>
                <span className="font-mono text-[#4A5A50] tabular-nums">
                  {form.globalSeoDescription.length} karakter
                </span>
              </div>
              <textarea
                rows={2}
                value={form.globalSeoDescription}
                onChange={(e) => setForm({ ...form, globalSeoDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                AEO / GEO Kurumsal Varlık Tanımı (Yapay Zeka Motorları İçin)
              </span>
              <textarea
                rows={3}
                value={form.aeoEntityStatement}
                onChange={(e) => setForm({ ...form, aeoEntityStatement: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-[#111C15]/10 grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Adres</span>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                GEO Enlem (Latitude)
              </span>
              <input
                type="text"
                value={form.geoLatitude}
                onChange={(e) => setForm({ ...form, geoLatitude: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-mono"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                GEO Boylam (Longitude)
              </span>
              <input
                type="text"
                value={form.geoLongitude}
                onChange={(e) => setForm({ ...form, geoLongitude: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-mono"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#111C15]/10">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2000);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-xs font-semibold text-[#4A5A50] hover:text-[#111C15] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Varsayılan İçeriğe Dön</span>
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer"
            >
              SEO &amp; Kurumsal Ayarları Kaydet
            </button>
          </div>
        </form>
      )}

      {subTab === 'schema' && (
        <div className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#111C15]">
                Otomatik Üretilen Schema.org JSON-LD (@graph)
              </h3>
              <p className="text-xs text-[#4A5A50]">
                Organization + ProfessionalService + OfferCatalog + FAQPage + BlogPosting şemaları
                sayfa başlığına canlı enjekte edilir.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText('jsonld', jsonLdString)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-xs font-semibold hover:border-[#084C22] hover:text-[#084C22] cursor-pointer whitespace-nowrap"
            >
              {copiedBlock === 'jsonld' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedBlock === 'jsonld' ? 'Kopyalandı' : 'Kopyala'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-[#0B1710] text-[#D8EFE0] font-mono text-xs overflow-x-auto max-h-[460px] leading-relaxed">
            {jsonLdString}
          </pre>
        </div>
      )}

      {subTab === 'laravel' && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-[#111C15]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Code2 className="w-5 h-5 text-[#084C22] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-[#111C15]">
                  PHP / Laravel 11 Geçiş Paketi Hazır
                </h3>
                <p className="text-xs text-[#4A5A50] mt-1 max-w-2xl">
                  Bu panelde düzenlediğiniz tüm veriler (hero_slides, services, posts, faqs, leads,
                  site_settings) birebir Laravel tablo şemasına uygundur. Aşağıdan veritabanı seed
                  JSON dosyasını indirebilir veya migration &amp; rota yapısını inceleyebilirsiniz.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadCmsJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Laravel Seed JSON İndir</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold text-[#111C15]">
                1. Laravel Migration Şeması (6 Tablo)
              </p>
              <button
                type="button"
                onClick={() => copyText('migration', LARAVEL_MIGRATION_BLUEPRINT)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#111C15]/15 text-xs font-semibold cursor-pointer"
              >
                {copiedBlock === 'migration' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBlock === 'migration' ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#0B1710] text-[#D8EFE0] font-mono text-xs overflow-x-auto max-h-[340px] leading-relaxed">
              {LARAVEL_MIGRATION_BLUEPRINT}
            </pre>
          </div>

          <div className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold text-[#111C15]">
                2. Laravel Web &amp; Yönetim Rotaları (routes/web.php)
              </p>
              <button
                type="button"
                onClick={() => copyText('routes', LARAVEL_ROUTES_BLUEPRINT)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#111C15]/15 text-xs font-semibold cursor-pointer"
              >
                {copiedBlock === 'routes' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBlock === 'routes' ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#0B1710] text-[#D8EFE0] font-mono text-xs overflow-x-auto max-h-[300px] leading-relaxed">
              {LARAVEL_ROUTES_BLUEPRINT}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
