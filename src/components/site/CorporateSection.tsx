import { useCms } from '../../context/CmsContext';
import { BRAND_ASSETS } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Saha & Veri Keşfi',
    desc: 'Üretim süreçleri, enerji akışları, su dengesi ve mevzuat yükümlülükleri yerinde veya belgeler üzerinden incelenir.',
  },
  {
    step: '02',
    title: 'Uluslararası Modelleme',
    desc: 'ISO 14064-1, ISO 14046, GHG Protocol ve AB SKDM metodolojileriyle şeffaf ve izlenebilir hesaplama kurulur.',
  },
  {
    step: '03',
    title: 'Doğrulama & Beyan',
    desc: 'Akredite doğrulama denetimine, TSE Yeşil OSB başvurusuna veya AB ithalatçı bildirimine hazır rapor teslim edilir.',
  },
  {
    step: '04',
    title: 'Azaltım & Süreklilik',
    desc: 'Enerji verimliliği, döngüsel ekonomi ve karbon maliyeti optimizasyonu için ölçülebilir yıllık takip planı yürütülür.',
  },
];

export function CorporateSection() {
  const { state } = useCms();

  return (
    <section
      id="kurumsal"
      aria-labelledby="kurumsal-baslik"
      className="py-20 lg:py-28 bg-[#F7F8F5]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left: Authentic LIMCO Brand Identity Card (Preserving exact logo & slogan) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-2xl overflow-hidden bg-[#084C22] border border-[#084C22] flex-1 flex flex-col justify-between">
              <div className="aspect-square sm:aspect-[4/3] lg:aspect-auto lg:flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#084C22]">
                <SafeImage
                  src={BRAND_ASSETS.logoFull}
                  alt="LIMCO – Be responsible. Save the World. Kurumsal Logo"
                  className="w-full max-w-[340px] h-auto object-contain"
                  fallbackTitle="LIMCO – Be responsible. Save the World."
                />
              </div>
              <div className="px-6 sm:px-8 py-5 border-t border-white/15 bg-[#063919] text-white/85 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>Merkez: {state.settings.city}, {state.settings.country}</span>
                <span>{state.settings.founderExperienceYears} Yıl Saha &amp; Akademik Deneyim</span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Narrative (Biz Kimiz, Vizyon, Misyon) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
                Kurumsal · LIMCO Mühendislik
              </p>
              <h2
                id="kurumsal-baslik"
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C15] mb-5"
              >
                Doğanın Dengesini Koruyarak Sürdürülebilir Kalkınmayı Mümkün Kılıyoruz
              </h2>
              <p className="text-base text-[#394A40] leading-relaxed mb-4">
                LIMCO Mühendislik; madencilikten enerjiye, üretimden tarıma kadar birçok sektörde
                faaliyet gösteren kurumlara karbon ayak izi, su ayak izi, çevresel uyum süreçleri,
                MRV, SKDM (CBAM) uyumluluğu, TSRS ve ESG raporlaması alanlarında ölçülebilir
                çözümler sunan bir çevre mühendisliği ve sürdürülebilirlik platformudur.
              </p>
              <p className="text-base text-[#4A5A50] leading-relaxed">
                Kurucumuzun çevre mühendisliği alanındaki 10 yılı aşkın saha deneyimi ve akademik
                birikimiyle her projeye bilimsel veriye dayalı, etik değerlere bağlı ve işletmenin
                ekonomik sürdürülebilirliğini güçlendiren bir yaklaşım getiriyoruz.
              </p>
            </div>

            {/* Vision & Mission Two-Column Hairline Layout (No nested cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#111C15]/10">
              <div>
                <h3 className="font-display text-base font-bold text-[#084C22] mb-2">
                  Vizyonumuz
                </h3>
                <p className="text-sm text-[#4A5A50] leading-relaxed">
                  Doğal kaynakların bilinçli kullanıldığı, üretimin çevreyle barışık olduğu ve her
                  işletmenin karbon nötr geleceğe somut katkı sunduğu bir sanayi dönüşümüne öncülük
                  etmek.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#084C22] mb-2">
                  Misyonumuz
                </h3>
                <p className="text-sm text-[#4A5A50] leading-relaxed">
                  Uluslararası standartlarda doğruluk sağlayan karbon ve su envanterleri, açık ocak
                  madencilik rehabilitasyonu, hibrit enerji ve döngüsel ekonomi modelleriyle kurumlara
                  izlenebilir yol haritaları üretmek.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Engineering Methodology Rail */}
        <div className="mt-16 pt-12 border-t border-[#111C15]/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111C15]">
              Çalışma Metodolojimiz
            </h3>
            <p className="text-sm text-[#4A5A50]">
              İlk saha analizinden bağımsız doğrulamaya kadar şeffaf 4 aşama
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-xl border border-[#111C15]/10 p-6"
              >
                <span className="font-mono text-xs font-semibold text-[#084C22] tabular-nums">
                  {item.step}.
                </span>
                <h4 className="font-display text-base font-bold text-[#111C15] mt-2 mb-2">
                  {item.title}
                </h4>
                <p className="text-sm text-[#4A5A50] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
