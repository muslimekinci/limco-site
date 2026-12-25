import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { HeroSlide, MEDIA_LIBRARY } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

export function SliderManager() {
  const { state, saveSlide, deleteSlide, reorderSlide } = useCms();
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const sortedSlides = [...state.slides].sort((a, b) => a.order - b.order);

  const startNewSlide = () => {
    setEditing({
      id: `slide-${Date.now()}`,
      order: sortedSlides.length + 1,
      kicker: 'Yeni Standart · LIMCO Mühendislik',
      title: 'Yeni Hero Slayt Başlığı',
      subtitle: 'Kısa ve net değer önerisi metninizi buraya yazın.',
      ctaLabel: 'Detaylı Bilgi Al',
      ctaTarget: 'contact',
      imageUrl: MEDIA_LIBRARY[0].url,
      imageAlt: 'LIMCO Mühendislik proje görseli',
      standardRef: 'ISO 14064-1 & AB SKDM',
      active: true,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveSlide(editing);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111C15]">
            Hero Slider Yönetimi
          </h2>
          <p className="text-sm text-[#4A5A50]">
            Ana sayfadaki üst slaytları ekleyin, sıralayın veya metinlerini anında güncelleyin.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewSlide}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Slayt Ekle</span>
        </button>
      </div>

      {savedNotice && (
        <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/25 px-4 py-3 text-sm text-[#084C22] flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Hero slider güncellendi ve canlı önizlemeye yansıtıldı.</span>
        </div>
      )}

      {/* Slide List */}
      <div className="bg-white rounded-xl border border-[#111C15]/10 divide-y divide-[#111C15]/8">
        {sortedSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-28 h-16 rounded-lg overflow-hidden bg-[#084C22] shrink-0 border border-[#111C15]/10">
                <SafeImage
                  src={slide.imageUrl}
                  alt={slide.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackTitle={slide.title}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#4A5A50] mb-1">
                  <span className="font-mono tabular-nums font-semibold text-[#084C22]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{slide.active ? 'Yayında' : 'Pasif'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{slide.kicker}</span>
                </div>
                <p className="font-display text-sm sm:text-base font-bold text-[#111C15] truncate">
                  {slide.title}
                </p>
                <p className="text-xs text-[#4A5A50] line-clamp-1 mt-0.5">{slide.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => reorderSlide(slide.id, 'up')}
                aria-label="Yukarı taşı"
                className="w-9 h-9 rounded-lg border border-[#111C15]/12 hover:bg-[#F7F8F5] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={idx === sortedSlides.length - 1}
                onClick={() => reorderSlide(slide.id, 'down')}
                aria-label="Aşağı taşı"
                className="w-9 h-9 rounded-lg border border-[#111C15]/12 hover:bg-[#F7F8F5] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(slide)}
                className="px-3.5 py-2 rounded-lg border border-[#111C15]/15 hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Düzenle
              </button>
              <button
                type="button"
                disabled={sortedSlides.length <= 1}
                onClick={() => deleteSlide(slide.id)}
                aria-label="Slaytı sil"
                className="w-9 h-9 rounded-lg border border-[#111C15]/12 text-[#B91C1C] hover:bg-red-50 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inline Slide Editor */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-[#084C22]/30 p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#111C15]/10">
            <h3 className="font-display text-base font-bold text-[#111C15]">
              Slayt İçeriğini Düzenle
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111C15] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="accent-[#084C22] w-4 h-4"
              />
              <span>Ana Sayfada Aktif</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Üst Etiket (Kicker)
              </span>
              <input
                type="text"
                required
                value={editing.kicker}
                onChange={(e) => setEditing({ ...editing, kicker: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Standart Referans Notu
              </span>
              <input
                type="text"
                value={editing.standardRef}
                onChange={(e) => setEditing({ ...editing, standardRef: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Ana Başlık (H1)
            </span>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-medium"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Açıklama Metni
            </span>
            <textarea
              rows={2}
              required
              value={editing.subtitle}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Buton Metni (CTA)
              </span>
              <input
                type="text"
                required
                value={editing.ctaLabel}
                onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Buton Hedefi
              </span>
              <select
                value={editing.ctaTarget}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    ctaTarget: e.target.value as HeroSlide['ctaTarget'],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm bg-white"
              >
                <option value="contact">İletişim / Teklif Formu</option>
                <option value="services">Hizmetler Bölümü</option>
                <option value="calculator">Karbon &amp; Su Hesaplayıcı</option>
                <option value="blog">Blog &amp; Mevzuat Merkezi</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Arka Plan Görseli
              </span>
              <select
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm bg-white"
              >
                {MEDIA_LIBRARY.map((m) => (
                  <option key={m.url} value={m.url}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Görsel ALT Metni (SEO &amp; Erişilebilirlik)
            </span>
            <input
              type="text"
              required
              value={editing.imageAlt}
              onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#111C15]/10">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#111C15]/15 text-sm font-medium text-[#4A5A50] hover:text-[#111C15] cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer"
            >
              Değişiklikleri Kaydet
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
