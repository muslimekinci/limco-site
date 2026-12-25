import { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { LeadStatus } from '../../types/cms';

const STATUS_FILTERS: Array<'Tümü' | LeadStatus> = ['Tümü', 'Yeni', 'İncelendi', 'Teklif Verildi'];

export function LeadsManager() {
  const { state, updateLeadStatus, deleteLead } = useCms();
  const [filter, setFilter] = useState<'Tümü' | LeadStatus>('Tümü');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return state.leads.filter((lead) => {
      const matchStatus = filter === 'Tümü' || lead.status === filter;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.serviceInterest.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [state.leads, filter, query]);

  const exportCsv = () => {
    const header = ['Tarih', 'Ad Soyad', 'Firma', 'E-posta', 'Telefon', 'Hizmet', 'Kaynak', 'Durum', 'Özet'];
    const rows = filtered.map((l) => [
      l.createdAt,
      l.fullName,
      l.company,
      l.email,
      l.phone,
      l.serviceInterest,
      l.source,
      l.status,
      (l.metricsSummary ? `${l.metricsSummary} | ` : '') + l.message,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `limco-talepler-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111C15]">
            Gelen Talepler &amp; Hesaplama Raporları
          </h2>
          <p className="text-sm text-[#4A5A50]">
            İletişim formundan ve Karbon/Su ayak izi hesaplayıcıdan gelen tüm kurumsal başvurular.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#111C15]/15 bg-white hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>CSV İndir</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EDF1EC] self-start">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === st
                  ? 'bg-white text-[#111C15] shadow-xs'
                  : 'text-[#4A5A50] hover:text-[#111C15]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#4A5A50] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Firma, kişi veya hizmet ara..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-[#111C15]/15 text-xs focus:border-[#084C22] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#111C15]/10 p-10 text-center">
          <p className="font-display text-base font-semibold text-[#111C15] mb-1">
            Bu filtrede talep bulunmuyor
          </p>
          <p className="text-xs text-[#4A5A50]">
            Web sitesindeki iletişim formu veya hesaplayıcı üzerinden gönderilen yeni talepler burada
            listelenir.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#111C15]/10 divide-y divide-[#111C15]/8">
          {filtered.map((lead) => (
            <div key={lead.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5A50] mb-1">
                    <span className="font-mono tabular-nums">{lead.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#084C22]">{lead.source}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lead.serviceInterest}</span>
                  </div>
                  <p className="font-display text-base font-bold text-[#111C15]">
                    {lead.fullName}{' '}
                    <span className="font-normal text-[#4A5A50]">— {lead.company}</span>
                  </p>
                  <p className="text-xs text-[#4A5A50] mt-0.5 tabular-nums">
                    {lead.email} · {lead.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label="Talep durumu"
                    value={lead.status}
                    onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold bg-white cursor-pointer ${
                      lead.status === 'Yeni'
                        ? 'border-[#084C22]/40 text-[#084C22]'
                        : lead.status === 'İncelendi'
                          ? 'border-[#D97706]/40 text-[#B45309]'
                          : 'border-[#111C15]/15 text-[#111C15]'
                    }`}
                  >
                    <option value="Yeni">Yeni</option>
                    <option value="İncelendi">İncelendi</option>
                    <option value="Teklif Verildi">Teklif Verildi</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteLead(lead.id)}
                    aria-label="Talebi sil"
                    className="p-1.5 rounded-lg border border-[#111C15]/12 text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {lead.metricsSummary && (
                <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/15 px-3.5 py-2.5 text-xs font-mono text-[#084C22] tabular-nums">
                  {lead.metricsSummary}
                </div>
              )}

              <p className="text-sm text-[#394A40] leading-relaxed">{lead.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
