import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { BRAND_ASSETS } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

interface FaqAndContactSectionProps {
  preselectedService: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdminLogin: () => void;
}

export function FaqAndContactSection({
  preselectedService,
  onNavigate,
  onOpenAdminLogin,
}: FaqAndContactSectionProps) {
  const { state, addLead } = useCms();
  const [openFaqId, setOpenFaqId] = useState<string>(state.faqs[0]?.id ?? '');

  // Contact form state
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(
    preselectedService || state.services[0]?.title || 'Karbon Ayak İzi Analizi'
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
    }
  }, [preselectedService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !company.trim()) {
      setError('Lütfen ad soyad ve firma adını eksiksiz doldurun.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Lütfen geçerli bir kurumsal e-posta adresi girin.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Lütfen talebinizi kısaca açıklayın (en az 10 karakter).');
      return;
    }

    addLead({
      fullName: fullName.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim() || 'Belirtilmedi',
      serviceInterest,
      source: preselectedService ? 'Hizmet Detayı' : 'İletişim Formu',
      message: message.trim(),
    });

    setSuccess(true);
    setFullName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <>
      {/* AEO Structured FAQ Section */}
      <section
        id="sss"
        aria-labelledby="sss-baslik"
        className="py-20 lg:py-24 bg-[#F7F8F5]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
                Sıkça Sorulan Sorular · AEO Bilgi Bankası
              </p>
              <h2
                id="sss-baslik"
                className="font-display text-3xl font-bold tracking-tight text-[#111C15] mb-4"
              >
                Mevzuat ve Danışmanlık Süreçleri Hakkında Net Yanıtlar
              </h2>
              <p className="text-sm text-[#4A5A50] leading-relaxed">
                ISO 14064-1, SKDM (CBAM), ISO 14046, TSRS ve Yeşil OSB süreçlerinde işletmelerin en
                sık sorduğu teknik soruların doğrudan yanıtları.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#111C15]/10 border-y border-[#111C15]/10 bg-white rounded-2xl px-6 sm:px-8">
              {state.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <div>
                        <span className="block text-[11px] font-semibold text-[#084C22] mb-1">
                          {faq.category}
                        </span>
                        <span className="font-display text-base sm:text-lg font-semibold text-[#111C15]">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#084C22] shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 pr-8 text-sm sm:text-[15px] text-[#4A5A50] leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Lead Capture & Real LIMCO Contact Section */}
      <section
        id="iletisim"
        aria-labelledby="iletisim-baslik"
        className="py-20 lg:py-28 bg-white border-t border-[#111C15]/10"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left: Contact Information & Regional GEO Authority */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
                  İletişim &amp; Teklif Talebi
                </p>
                <h2
                  id="iletisim-baslik"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C15] mb-4"
                >
                  Sürdürülebilirlik Sürecinizi Birlikte Planlayalım
                </h2>
                <p className="text-base text-[#4A5A50] leading-relaxed mb-8">
                  Tesisinizin mevcut durumunu, SKDM ihracat yükümlülüklerini veya ISO belgelendirme
                  takvimini görüşmek için doğrudan ulaşabilir ya da formu doldurabilirsiniz.
                </p>

                <div className="space-y-5 pt-6 border-t border-[#111C15]/10">
                  <a
                    href={`tel:${state.settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-start gap-4 group"
                  >
                    <Phone className="w-5 h-5 text-[#084C22] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Telefon &amp; Hızlı Destek</p>
                      <p className="font-display text-base font-bold text-[#111C15] group-hover:text-[#084C22] tabular-nums">
                        {state.settings.phone}
                      </p>
                    </div>
                  </a>

                  <a href={`mailto:${state.settings.email}`} className="flex items-start gap-4 group">
                    <Mail className="w-5 h-5 text-[#084C22] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Kurumsal E-posta</p>
                      <p className="font-display text-base font-bold text-[#111C15] group-hover:text-[#084C22]">
                        {state.settings.email}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-start gap-4">
                    <MapPin className="w-5 h-5 text-[#084C22] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Merkez Ofis &amp; Hizmet Alanı</p>
                      <p className="font-display text-base font-bold text-[#111C15]">
                        {state.settings.address}, {state.settings.city} / {state.settings.country}
                      </p>
                      <p className="text-xs text-[#4A5A50] mt-1">{state.settings.serviceArea}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#111C15]/10 text-xs text-[#4A5A50]">
                <p>Çalışma Saatleri: Hafta İçi 09:00 – 18:00 · Tüm başvurular 1 iş günü içinde yanıtlanır.</p>
              </div>
            </div>

            {/* Right: Validated Lead Form */}
            <div className="lg:col-span-7 rounded-2xl bg-[#F7F8F5] border border-[#111C15]/10 p-6 sm:p-8 lg:p-10">
              {success ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <CheckCircle2 className="w-12 h-12 text-[#084C22] mb-4" />
                  <h3 className="font-display text-2xl font-bold text-[#111C15] mb-2">
                    Talebiniz Başarıyla İletildi
                  </h3>
                  <p className="text-sm text-[#4A5A50] max-w-md mb-6">
                    Başvurunuz LIMCO Mühendislik ekibine iletildi. En geç 1 iş günü içinde sizinle
                    iletişime geçeceğiz.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="px-5 py-2.5 rounded-lg bg-[#084C22] text-white text-sm font-semibold cursor-pointer"
                  >
                    Yeni Talep Oluştur
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                        Ad Soyad *
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Örn. Ahmet Yılmaz"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                        Firma / Kurum Adı *
                      </span>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Örn. Anadolu Sanayi A.Ş."
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                        Kurumsal E-posta *
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ad@firma.com.tr"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                        Telefon Numarası
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+90 5XX XXX XX XX"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                      İlgilendiğiniz Hizmet
                    </span>
                    <select
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    >
                      {state.services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title} ({s.standard})
                        </option>
                      ))}
                      <option value="Genel Sürdürülebilirlik Danışmanlığı">
                        Genel Sürdürülebilirlik Danışmanlığı
                      </option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                      Proje / Tesis Detayları *
                    </span>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Sektörünüz, tesis sayınız veya hedeflediğiniz raporlama dönemini kısaca paylaşabilirsiniz..."
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm text-[#111C15] focus:border-[#084C22] focus:outline-none resize-y"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Ücretsiz Ön Görüşme Talep Et</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Architectural Footer */}
      <footer className="bg-[#062411] text-white border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-md overflow-hidden bg-[#084C22] border border-white/15 shrink-0">
                  <SafeImage
                    src={BRAND_ASSETS.logoMark}
                    alt="LIMCO Logo"
                    className="w-full h-full object-cover scale-110"
                    fallbackTitle="LIMCO"
                  />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight">
                    {state.settings.brandName}
                  </p>
                  <p className="text-xs text-[#D8B978]">{state.settings.slogan}</p>
                </div>
              </div>
              <p className="text-sm text-white/75 leading-relaxed max-w-md">
                {state.settings.aeoEntityStatement}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="font-display text-sm font-semibold text-white mb-3">Hızlı Erişim</p>
              {[
                { id: 'hizmetler', label: 'Mühendislik Hizmetleri' },
                { id: 'hesaplayici', label: 'Karbon & Su Hesaplayıcı' },
                { id: 'blog', label: 'Mevzuat & Blog Merkezi' },
                { id: 'kurumsal', label: 'Kurumsal & Hakkımızda' },
                { id: 'sss', label: 'Sıkça Sorulan Sorular' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="block text-sm text-white/70 hover:text-white transition-colors cursor-pointer text-left"
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="font-display text-sm font-semibold text-white mb-3">
                İletişim Bilgileri
              </p>
              <a
                href={`tel:${state.settings.phone.replace(/\s+/g, '')}`}
                className="block text-sm text-white/80 hover:text-white transition-colors tabular-nums"
              >
                {state.settings.phone}
              </a>
              <a
                href={`mailto:${state.settings.email}`}
                className="block text-sm text-white/80 hover:text-white transition-colors"
              >
                {state.settings.email}
              </a>
              <p className="text-sm text-white/70">
                {state.settings.address}, {state.settings.city} / {state.settings.country}
              </p>
              <p className="text-xs text-white/55 pt-2">
                {state.settings.serviceArea}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
            <p>
              © {new Date().getFullYear()} {state.settings.brandName}. Tüm hakları saklıdır.
            </p>
            <div className="flex items-center gap-3">
              <span>www.limco.com.tr</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="text-white/45 hover:text-white/80 transition-colors cursor-pointer"
              >
                Yetkili Girişi
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
