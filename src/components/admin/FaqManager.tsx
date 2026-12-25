import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { FaqItem } from '../../types/cms';

export function FaqManager() {
  const { state, saveFaq, deleteFaq } = useCms();
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [saved, setSaved] = useState(false);

  const startNew = () => {
    setEditing({
      id: `faq-${Date.now()}`,
      category: 'SKDM & CBAM',
      question: '',
      answer: '',
      order: state.faqs.length + 1,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.question.trim() || !editing.answer.trim()) return;
    saveFaq(editing);
    setEditing(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111C15]">
            SSS &amp; AEO Bilgi Bankası (FAQPage Schema)
          </h2>
          <p className="text-sm text-[#4A5A50]">
            Eklediğiniz her soru-cevap hem sitede hem de otomatik Schema.org FAQPage JSON-LD
            çıktısında anında yayınlanır.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Soru Ekle</span>
        </button>
      </div>

      {saved && (
        <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/25 px-4 py-3 text-sm text-[#084C22] flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>SSS kaydı güncellendi ve FAQPage JSON-LD şemasına işlendi.</span>
        </div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#084C22]/30 p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#111C15]">Soru &amp; Yanıt Editörü</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Kategori</span>
              <input
                type="text"
                required
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Soru</span>
              <input
                type="text"
                required
                placeholder="Örn. ISO 14064-1 doğrulaması her yıl zorunlu mudur?"
                value={editing.question}
                onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
              />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
              Doğrudan ve Net Yanıt (AEO uyumlu 2-4 cümle önerilir)
            </span>
            <textarea
              rows={3}
              required
              value={editing.answer}
              onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
            />
          </label>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#111C15]/15 text-sm text-[#4A5A50] cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#084C22] text-white text-sm font-semibold cursor-pointer"
            >
              Kaydet
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-[#111C15]/10 divide-y divide-[#111C15]/8">
        {state.faqs.map((faq) => (
          <div key={faq.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <p className="text-[11px] font-semibold text-[#084C22]">{faq.category}</p>
              <p className="font-display text-sm sm:text-base font-bold text-[#111C15]">
                {faq.question}
              </p>
              <p className="text-xs sm:text-sm text-[#4A5A50] leading-relaxed">{faq.answer}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(faq)}
                className="px-3 py-1.5 rounded-lg border border-[#111C15]/15 hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold cursor-pointer"
              >
                Düzenle
              </button>
              <button
                type="button"
                onClick={() => deleteFaq(faq.id)}
                aria-label="Soruyu sil"
                className="p-1.5 rounded-lg border border-[#111C15]/12 text-[#B91C1C] hover:bg-red-50 cursor-pointer"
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
