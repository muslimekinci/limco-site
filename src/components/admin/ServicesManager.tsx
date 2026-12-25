import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { ServiceItem } from '../../types/cms';

export function ServicesManager() {
  const { state, saveService } = useCms();
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [sectorsText, setSectorsText] = useState('');
  const [saved, setSaved] = useState(false);

  const openEdit = (service: ServiceItem) => {
    setEditing(service);
    setDeliverablesText(service.deliverables.join('\n'));
    setSectorsText(service.sectors.join(', '));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveService({
      ...editing,
      deliverables: deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      sectors: sectorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditing(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#111C15]">
          Hizmetler Yönetimi (6 Mühendislik Alanı)
        </h2>
        <p className="text-sm text-[#4A5A50]">
          Hizmet açıklamalarını, standart bilgilerini, proje teslimatlarını ve AEO teknik özetlerini
          güncelleyin.
        </p>
      </div>

      {saved && (
        <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/25 px-4 py-3 text-sm text-[#084C22] flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>Hizmet bilgileri ve OfferCatalog JSON-LD şeması güncellendi.</span>
        </div>
      )}

      {!editing ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.services.map((srv) => (
            <div
              key={srv.id}
              className="bg-white rounded-xl border border-[#111C15]/10 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-[#4A5A50] mb-1">
                  <span className="font-mono font-semibold text-[#084C22]">{srv.number}.</span> ·{' '}
                  {srv.standard}
                </p>
                <h3 className="font-display text-base font-bold text-[#111C15] mb-1.5">
                  {srv.title}
                </h3>
                <p className="text-xs text-[#4A5A50] leading-relaxed line-clamp-2">
                  {srv.shortDescription}
                </p>
              </div>
              <div className="pt-3 border-t border-[#111C15]/8 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#4A5A50] truncate">
                  /hizmetler/{srv.slug}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(srv)}
                  className="px-3.5 py-1.5 rounded-lg border border-[#111C15]/15 hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Düzenle
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#111C15] pb-3 border-b border-[#111C15]/10">
            {editing.number}. {editing.title} — Düzenle
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Hizmet Adı</span>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Standart / Mevzuat Referansı
              </span>
              <input
                type="text"
                required
                value={editing.standard}
                onChange={(e) => setEditing({ ...editing, standard: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Kart Kısa Açıklaması
            </span>
            <textarea
              rows={2}
              required
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#084C22] mb-1.5">
              AEO Doğrudan Yanıt Tanımı (Arama ve Yapay Zeka Özetleri İçin)
            </span>
            <textarea
              rows={2}
              required
              value={editing.aeoDirectAnswer}
              onChange={(e) => setEditing({ ...editing, aeoDirectAnswer: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#084C22]/30 bg-[#F2F7F3]/50 text-sm"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Detaylı Mühendislik Açıklaması
            </span>
            <textarea
              rows={4}
              required
              value={editing.fullDescription}
              onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Proje Çıktıları (Her satıra bir madde)
              </span>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Hedef Sektörler (Virgülle ayırın)
              </span>
              <textarea
                rows={4}
                value={sectorsText}
                onChange={(e) => setSectorsText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#111C15]/10">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#111C15]/15 text-sm text-[#4A5A50] cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer"
            >
              Hizmeti Kaydet
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
