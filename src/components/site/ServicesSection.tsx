import { useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { ServiceItem } from '../../types/cms';

interface ServicesSectionProps {
  onRequestQuoteForService: (serviceTitle: string) => void;
}

export function ServicesSection({ onRequestQuoteForService }: ServicesSectionProps) {
  const { state } = useCms();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  return (
    <section
      id="hizmetler"
      aria-labelledby="hizmetler-baslik"
      className="py-20 lg:py-28 bg-[#F7F8F5]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
              Uzmanlık Alanlarımız · 6 Temel Mühendislik Hizmeti
            </p>
            <h2
              id="hizmetler-baslik"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C15]"
            >
              Ölçülebilir, Doğrulanabilir ve Mevzuata Tam Uyumlu Çözümler
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#4A5A50] leading-relaxed">
              Her hizmet, uluslararası standartlar ve ulusal çevre mevzuatı gözetilerek tesisinizin
              operasyonel gerçeklerine göre yapılandırılır. Detaylı kapsam ve teslimatlar için
              ilgili hizmeti seçin.
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {state.services.map((service, index) => {
            const isPrimary = index < 2;
            return (
              <article
                key={service.id}
                onClick={() => setSelectedService(service)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedService(service);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${service.title} detaylarını aç`}
                className={`group relative rounded-xl p-6 sm:p-8 transition-all duration-200 cursor-pointer flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-[#084C22] ${
                  isPrimary
                    ? 'lg:col-span-3 bg-[#084C22] text-white border border-[#084C22] hover:bg-[#063919]'
                    : 'lg:col-span-3 bg-white text-[#111C15] border border-[#111C15]/10 hover:border-[#084C22]/40'
                }`}
              >
                <div>
                  {/* Quiet Unboxed Editorial Index & Standard */}
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div
                      className={`text-xs font-medium flex items-center gap-2 ${
                        isPrimary ? 'text-[#D8B978]' : 'text-[#4A5A50]'
                      }`}
                    >
                      <span className="font-mono tabular-nums">{service.number}.</span>
                      <span aria-hidden="true">/</span>
                      <span>{service.standard}</span>
                    </div>
                    <ArrowUpRight
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isPrimary ? 'text-white/75' : 'text-[#084C22]'
                      }`}
                    />
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-3">
                    {service.title}
                  </h3>

                  <p
                    className={`text-sm sm:text-[15px] leading-relaxed mb-6 ${
                      isPrimary ? 'text-white/85' : 'text-[#4A5A50]'
                    }`}
                  >
                    {service.shortDescription}
                  </p>
                </div>

                {/* Bottom Metadata Line */}
                <div
                  className={`pt-5 border-t flex items-center justify-between gap-4 text-xs ${
                    isPrimary
                      ? 'border-white/15 text-white/75'
                      : 'border-[#111C15]/8 text-[#4A5A50]'
                  }`}
                >
                  <span className="truncate">{service.sectors.slice(0, 3).join(' · ')}</span>
                  <span
                    className={`font-semibold whitespace-nowrap shrink-0 ${
                      isPrimary ? 'text-white' : 'text-[#084C22]'
                    }`}
                  >
                    Kapsamı Gör
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal with AEO Summary & Direct Quote Link */}
      {selectedService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 bg-[#06180D]/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full border border-[#111C15]/10 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#084C22] text-white px-6 sm:px-8 py-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#D8B978] mb-2">
                  {selectedService.number}. Hizmet · {selectedService.standard}
                </p>
                <h3
                  id="service-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
                >
                  {selectedService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Pencereyi kapat"
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              {/* AEO Direct Answer Box */}
              <div className="rounded-xl bg-[#F2F7F3] border border-[#084C22]/15 p-5">
                <p className="text-xs font-semibold text-[#084C22] mb-1.5">
                  Kısa Teknik Özet
                </p>
                <p className="text-sm text-[#111C15] leading-relaxed">
                  {selectedService.aeoDirectAnswer}
                </p>
              </div>

              <div>
                <h4 className="font-display text-base font-bold text-[#111C15] mb-2">
                  Süreç ve Mühendislik Yaklaşımımız
                </h4>
                <p className="text-sm sm:text-[15px] text-[#4A5A50] leading-relaxed">
                  {selectedService.fullDescription}
                </p>
              </div>

              <div>
                <h4 className="font-display text-base font-bold text-[#111C15] mb-3">
                  Proje Çıktıları ve Teslimatlar
                </h4>
                <ul className="space-y-2.5">
                  {selectedService.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#111C15]">
                      <Check className="w-4 h-4 text-[#084C22] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#111C15]/10">
                <p className="text-xs text-[#4A5A50]">
                  Öncelikli Sektörler:{' '}
                  <span className="text-[#111C15] font-medium">
                    {selectedService.sectors.join(' · ')}
                  </span>
                </p>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-4 bg-[#F7F8F5] border-t border-[#111C15]/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#4A5A50] font-mono">
                /hizmetler/{selectedService.slug}
              </span>
              <button
                type="button"
                onClick={() => {
                  const title = selectedService.title;
                  setSelectedService(null);
                  onRequestQuoteForService(title);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Bu Hizmet İçin Teklif İste
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
