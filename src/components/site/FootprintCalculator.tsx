import React, { useState } from 'react';
import { CheckCircle2, Droplets, Flame, Send } from 'lucide-react';
import { useCms } from '../../context/CmsContext';

type CalcMode = 'carbon' | 'water';

export function FootprintCalculator() {
  const { addLead } = useCms();
  const [mode, setMode] = useState<CalcMode>('carbon');

  // Carbon inputs (annual)
  const [electricityKwh, setElectricityKwh] = useState(450000);
  const [naturalGasM3, setNaturalGasM3] = useState(85000);
  const [dieselLiters, setDieselLiters] = useState(28000);
  const [employees, setEmployees] = useState(65);

  // Water inputs (annual)
  const [processWaterM3, setProcessWaterM3] = useState(18500);
  const [municipalWaterM3, setMunicipalWaterM3] = useState(4200);
  const [recycledRate, setRecycledRate] = useState(15);

  // Lead capture inline state
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Standard reference emission factors (Türkiye electricity grid ~0.44 kgCO2e/kWh, NG ~2.02 kgCO2e/m3, Diesel ~2.68 kgCO2e/L)
  const scope1Ton = (naturalGasM3 * 2.02 + dieselLiters * 2.68) / 1000;
  const scope2Ton = (electricityKwh * 0.44) / 1000;
  const scope3EstTon = employees * 1.85;
  const totalCarbonTon = scope1Ton + scope2Ton + scope3EstTon;
  const cbamEstEur = totalCarbonTon * 72; // indicative EU ETS reference

  // Water calculations (m3/year)
  const directWater = processWaterM3 + municipalWaterM3;
  const netFreshWater = directWater * (1 - recycledRate / 100);
  const greyWaterEst = processWaterM3 * 0.35;
  const totalWaterFootprint = netFreshWater + greyWaterEst;
  const potentialSavingsM3 = directWater * Math.max(0.12, (40 - recycledRate) / 100);

  const handleSaveEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !company.trim() || !email.includes('@')) {
      setErrorMsg('Lütfen ad soyad, firma adı ve geçerli bir e-posta adresi girin.');
      return;
    }

    const summary =
      mode === 'carbon'
        ? `Tahmini Toplam: ${totalCarbonTon.toFixed(1)} tCO₂e/yıl (Kapsam 1: ${scope1Ton.toFixed(
            1
          )} · Kapsam 2: ${scope2Ton.toFixed(1)} · Tahmini Kapsam 3: ${scope3EstTon.toFixed(1)})`
        : `Tahmini Su Ayak İzi: ${Math.round(totalWaterFootprint).toLocaleString(
            'tr-TR'
          )} m³/yıl (Net Çekim: ${Math.round(netFreshWater).toLocaleString(
            'tr-TR'
          )} m³ · Geri Kazanım: %${recycledRate})`;

    addLead({
      fullName: fullName.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim() || 'Belirtilmedi',
      serviceInterest: mode === 'carbon' ? 'Karbon Ayak İzi Analizi' : 'Su Ayak İzi Analizi',
      source: mode === 'carbon' ? 'Karbon Hesaplayıcı' : 'Su Hesaplayıcı',
      message: `${
        mode === 'carbon' ? 'ISO 14064-1 Karbon' : 'ISO 14046 Su'
      } ön hesaplama aracı üzerinden detaylı mühendislik raporu talep edildi.`,
      metricsSummary: summary,
    });

    setSubmitted(true);
    setFullName('');
    setCompany('');
    setEmail('');
    setPhone('');
  };

  const scope1Pct = totalCarbonTon > 0 ? (scope1Ton / totalCarbonTon) * 100 : 0;
  const scope2Pct = totalCarbonTon > 0 ? (scope2Ton / totalCarbonTon) * 100 : 0;
  const scope3Pct = totalCarbonTon > 0 ? (scope3EstTon / totalCarbonTon) * 100 : 0;

  return (
    <section
      id="hesaplayici"
      aria-labelledby="hesaplayici-baslik"
      className="py-20 lg:py-28 bg-white border-y border-[#111C15]/10"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Interactive Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
              Etkileşimli Ön Hesaplama Aracı · ISO 14064-1 &amp; ISO 14046
            </p>
            <h2
              id="hesaplayici-baslik"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C15]"
            >
              Karbon ve Su Ayak İzinizi Anında Ön Analiz Edin
            </h2>
          </div>

          {/* Interactive Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Hesaplama Türü"
            className="inline-flex p-1 rounded-xl bg-[#EDF1EC] border border-[#111C15]/8 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'carbon'}
              onClick={() => {
                setMode('carbon');
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'carbon'
                  ? 'bg-[#084C22] text-white'
                  : 'text-[#394A40] hover:text-[#111C15]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Karbon Ayak İzi</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'water'}
              onClick={() => {
                setMode('water');
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'water'
                  ? 'bg-[#084C22] text-white'
                  : 'text-[#394A40] hover:text-[#111C15]'
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span>Su Ayak İzi</span>
            </button>
          </div>
        </div>

        {/* 2-Column Stretched Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Inputs */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F7F8F5] border border-[#111C15]/10 p-6 sm:p-8 flex flex-col justify-between">
            {mode === 'carbon' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111C15] mb-1">
                    Yıllık Tesis Faaliyet Verileri
                  </h3>
                  <p className="text-sm text-[#4A5A50]">
                    Yaklaşık yıllık tüketim değerlerinizi girerek Kapsam 1, 2 ve tahmini Kapsam 3
                    dağılımınızı inceleyin.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      Yıllık Elektrik Tüketimi (kWh)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={electricityKwh}
                      onChange={(e) => setElectricityKwh(Math.max(0, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      Yıllık Doğalgaz Tüketimi (m³)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={naturalGasM3}
                      onChange={(e) => setNaturalGasM3(Math.max(0, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      Araç Filosu &amp; Jeneratör Motorin (Litre)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dieselLiters}
                      onChange={(e) => setDieselLiters(Math.max(0, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      Toplam Çalışan Sayısı (Kişi)
                    </span>
                    <input
                      type="number"
                      min={1}
                      step={5}
                      value={employees}
                      onChange={(e) => setEmployees(Math.max(1, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>
                </div>

                {/* Scope Distribution Visual Bar */}
                <div className="pt-4 border-t border-[#111C15]/10">
                  <div className="flex items-center justify-between text-xs text-[#4A5A50] mb-2">
                    <span>Emisyon Kapsam Dağılımı</span>
                    <span className="font-mono tabular-nums">100%</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden flex bg-[#E0E7E1]">
                    <div
                      style={{ width: `${scope1Pct}%` }}
                      className="bg-[#084C22] transition-all duration-200"
                      title="Kapsam 1"
                    />
                    <div
                      style={{ width: `${scope2Pct}%` }}
                      className="bg-[#2D864F] transition-all duration-200"
                      title="Kapsam 2"
                    />
                    <div
                      style={{ width: `${scope3Pct}%` }}
                      className="bg-[#B48A3E] transition-all duration-200"
                      title="Tahmini Kapsam 3"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#4A5A50]">
                    <span>
                      <strong className="text-[#084C22]">Kapsam 1:</strong>{' '}
                      <span className="font-mono tabular-nums">{scope1Ton.toFixed(1)} tCO₂e</span>
                    </span>
                    <span>
                      <strong className="text-[#2D864F]">Kapsam 2:</strong>{' '}
                      <span className="font-mono tabular-nums">{scope2Ton.toFixed(1)} tCO₂e</span>
                    </span>
                    <span>
                      <strong className="text-[#946E2A]">Tahmini Kapsam 3:</strong>{' '}
                      <span className="font-mono tabular-nums">{scope3EstTon.toFixed(1)} tCO₂e</span>
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111C15] mb-1">
                    Yıllık Tesis Su Kullanım Verileri
                  </h3>
                  <p className="text-sm text-[#4A5A50]">
                    Proses, şebeke ve geri kazanım oranlarınıza göre ISO 14046 ön su ayak izi
                    değerlendirmesi.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      Üretim / Proses Suyu (m³/yıl)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={processWaterM3}
                      onChange={(e) => setProcessWaterM3(Math.max(0, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#111C15] mb-2">
                      İdari &amp; Şebeke Suyu (m³/yıl)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={200}
                      value={municipalWaterM3}
                      onChange={(e) => setMunicipalWaterM3(Math.max(0, Number(e.target.value)))}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-[#111C15]/15 text-sm font-mono tabular-nums text-[#111C15] focus:border-[#084C22] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#111C15]">
                      Mevcut Su Geri Kazanım Oranı
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#084C22] tabular-nums">
                      %{recycledRate}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={75}
                    value={recycledRate}
                    onChange={(e) => setRecycledRate(Number(e.target.value))}
                    className="w-full accent-[#084C22] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#4A5A50] mt-1">
                    <span>%0 (Geri kazanım yok)</span>
                    <span>%75 (Kapalı devre sistem)</span>
                  </div>
                </label>

                <div className="pt-4 border-t border-[#111C15]/10 grid grid-cols-2 gap-4 text-xs text-[#4A5A50]">
                  <div>
                    <p>Net Tatlı Su Çekimi</p>
                    <p className="font-mono text-base font-bold text-[#111C15] tabular-nums mt-0.5">
                      {Math.round(netFreshWater).toLocaleString('tr-TR')} m³
                    </p>
                  </div>
                  <div>
                    <p>Tahmini Gri Su Etkisi</p>
                    <p className="font-mono text-base font-bold text-[#111C15] tabular-nums mt-0.5">
                      {Math.round(greyWaterEst).toLocaleString('tr-TR')} m³
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="mt-6 text-[12px] text-[#4A5A50]">
              Not: Bu araç ulusal emisyon katsayıları ile ön bilgilendirme sağlar. Resmi doğrulama
              için akredite ISO 14064-1 / ISO 14046 saha envanteri gereklidir.
            </p>
          </div>

          {/* Right: Live Result Card & Direct Report Request */}
          <div className="lg:col-span-5 rounded-2xl bg-[#084C22] text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#D8B978] mb-2">
                {mode === 'carbon'
                  ? 'Yıllık Tahmini Kurumsal Emisyon'
                  : 'Yıllık Tahmini Su Ayak İzi'}
              </p>

              <div className="flex items-baseline gap-2.5 mb-6">
                <span className="font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                  {mode === 'carbon'
                    ? totalCarbonTon.toLocaleString('tr-TR', { maximumFractionDigits: 1 })
                    : Math.round(totalWaterFootprint).toLocaleString('tr-TR')}
                </span>
                <span className="text-sm font-medium text-white/75">
                  {mode === 'carbon' ? 'tCO₂e / yıl' : 'm³ / yıl'}
                </span>
              </div>

              <div className="space-y-3 py-5 border-y border-white/15 text-sm">
                {mode === 'carbon' ? (
                  <>
                    <div className="flex justify-between gap-4">
                      <span className="text-white/75">Çalışan Başına Emisyon</span>
                      <span className="font-mono font-medium tabular-nums">
                        {(totalCarbonTon / Math.max(1, employees)).toFixed(2)} tCO₂e
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-white/75">Referans AB Karbon Riski (~72 €/t)</span>
                      <span className="font-mono font-medium text-[#D8B978] tabular-nums">
                        €{Math.round(cbamEstEur).toLocaleString('tr-TR')}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between gap-4">
                      <span className="text-white/75">Doğrudan Su Kullanımı</span>
                      <span className="font-mono font-medium tabular-nums">
                        {directWater.toLocaleString('tr-TR')} m³
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-white/75">Yıllık Tasarruf Potansiyeli</span>
                      <span className="font-mono font-medium text-[#D8B978] tabular-nums">
                        ~{Math.round(potentialSavingsM3).toLocaleString('tr-TR')} m³
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6">
              {submitted ? (
                <div className="rounded-xl bg-white/10 border border-white/20 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#D8B978] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Ön Analiz Talebiniz Alındı</p>
                    <p className="text-white/80 text-xs mt-1">
                      Hesaplama özeti LIMCO mühendislik paneline iletildi. En geç 1 iş günü içinde
                      sizinle iletişime geçeceğiz.
                    </p>
                  </div>
                </div>
              ) : !showSaveForm ? (
                <button
                  type="button"
                  onClick={() => setShowSaveForm(true)}
                  className="w-full py-3.5 px-5 rounded-lg bg-white text-[#084C22] hover:bg-[#EDF1EC] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Bu Sonuçla Detaylı Teklif &amp; Yol Haritası İste
                </button>
              ) : (
                <form onSubmit={handleSaveEstimate} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Ad Soyad *"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55 focus:border-[#D8B978] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Firma Adı *"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55 focus:border-[#D8B978] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="email"
                      placeholder="Kurumsal E-posta *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55 focus:border-[#D8B978] focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Telefon"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/55 focus:border-[#D8B978] focus:outline-none"
                    />
                  </div>
                  {errorMsg && <p className="text-xs text-[#FCD34D]">{errorMsg}</p>}
                  <div className="flex items-center gap-2.5">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white text-[#084C22] hover:bg-[#EDF1EC] text-sm font-semibold cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Sonucu Mühendise İlet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSaveForm(false)}
                      className="py-2.5 px-3 rounded-lg border border-white/20 text-xs text-white/80 hover:bg-white/10 cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
