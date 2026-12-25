import { CmsState } from '../types/cms';

export const INITIAL_CMS_DATA: CmsState = {
  settings: {
    brandName: 'LIMCO Mühendislik',
    slogan: 'Be responsible. Save the World.',
    phone: '+90 532 393 53 87',
    email: 'info@limco.com.tr',
    website: 'https://www.limco.com.tr',
    address: 'Diclekent Bulvarı, Kayapınar',
    city: 'Diyarbakır',
    country: 'Türkiye',
    geoLatitude: '37.9250',
    geoLongitude: '40.1833',
    serviceArea: 'Diyarbakır, Güneydoğu Anadolu ve Türkiye Geneli (AB İhracat Sektörleri)',
    founderExperienceYears: '10+',
    globalSeoTitle: 'LIMCO Mühendislik – Karbon Ayak İzi, SKDM ve Çevre Danışmanlığı',
    globalSeoDescription:
      'LIMCO Mühendislik ile ISO 14064-1 karbon ayak izi, ISO 14046 su ayak izi, SKDM (CBAM) beyanı, Yeşil OSB ve kurumsal sürdürülebilirlik süreçlerinizi yönetin.',
    aeoEntityStatement:
      'LIMCO Mühendislik; Diyarbakır merkezli olarak Türkiye genelindeki sanayi, madencilik, enerji ve tarım işletmelerine ISO 14064-1:2019 karbon ayak izi, ISO 14046:2016 su ayak izi, AB SKDM (CBAM) beyanı, TSRS/ESG raporlaması, Yeşil OSB ve çevresel uyum danışmanlığı sunan mühendislik platformudur.',
  },
  slides: [
    {
      id: 'slide-1',
      order: 1,
      kicker: 'ISO 14064-1 · SKDM (CBAM) · TSRS & ESG',
      title: 'Sürdürülebilirlik Süreçlerinizi Bilimsel Veriyle Yönetin',
      subtitle:
        'Madencilikten enerjiye, üretimden ihracata kadar tüm tesisler için ölçülebilir karbon, su ve çevresel uyum yol haritaları tasarlıyoruz.',
      ctaLabel: 'Ücretsiz Ön Analiz Al',
      ctaTarget: 'contact',
      imageUrl: '/src/assets/images/hero_limco_sustainability_1798121420575.jpg',
      imageAlt: 'Güneş enerjili ve yeşil çatılı modern sürdürülebilir sanayi kampüsü ve dağ silüeti',
      standardRef: 'Avrupa Yeşil Mutabakatı & MRV Uyumlu',
      active: true,
    },
    {
      id: 'slide-2',
      order: 2,
      kicker: 'ISO 14064-1:2019 & GHG Protocol',
      title: 'Kurumsal Karbon Envanteri ve AB SKDM Beyanı',
      subtitle:
        'Demir-çelik, alüminyum, çimento, gübre ve enerji ihracatçıları için gömülü emisyon hesaplama, doğrulama hazırlığı ve karbon maliyeti optimizasyonu.',
      ctaLabel: 'Karbon Ayak İzinizi Hesaplayın',
      ctaTarget: 'calculator',
      imageUrl: '/src/assets/images/hero_limco_carbon_1798121420950.jpg',
      imageAlt: 'Çevre mühendislerinin modern ofiste karbon yaşam döngüsü ve tesis projelerini incelemesi',
      standardRef: '6 Kategori Sera Gazı Envanteri',
      active: true,
    },
    {
      id: 'slide-3',
      order: 3,
      kicker: 'ISO 14046:2016 & Yeşil OSB Dönüşümü',
      title: 'Su Ayak İzi Yönetimi ve Yeşil OSB Danışmanlığı',
      subtitle:
        'TSE Yeşil OSB belgelendirme kriterleri ve ISO 14046 su ayak izi analizi ile kaynak verimliliğini artırın, yasal ve çevresel riskleri öngörün.',
      ctaLabel: 'Hizmetlerimizi İnceleyin',
      ctaTarget: 'services',
      imageUrl: '/src/assets/images/hero_limco_water_1798121422151.jpg',
      imageAlt: 'Doğal nehir vadisi ile entegre modern döngüsel su arıtma ve koruma tesisi',
      standardRef: 'TSE Yeşil OSB & BM SKA Uyumlu',
      active: true,
    },
  ],
  services: [
    {
      id: 'srv-karbon',
      slug: 'karbon-ayak-izi-analizi',
      number: '01',
      title: 'Karbon Ayak İzi Analizi',
      standard: 'ISO 14064-1:2019 & GHG Protocol',
      shortDescription:
        'İşletmenizin tüm sera gazı emisyon kaynaklarını altı kategori ve Kapsam 1-2-3 çerçevesinde hesaplıyor, doğrulamaya hazır envanter raporu oluşturuyoruz.',
      fullDescription:
        'ISO 14064-1:2019 ve Greenhouse Gas (GHG) Protocol metodolojilerine tam uyumlu olarak tesisinizin doğrudan (Kapsam 1), enerji kaynaklı dolaylı (Kapsam 2) ve değer zinciri (Kapsam 3) sera gazı emisyonlarını detaylı saha verileriyle analiz ediyoruz. Akredite doğrulama kuruluşlarının denetim süreçlerine eksiksiz hazırlanmanızı ve net-sıfır azaltım senaryoları oluşturmanızı sağlıyoruz.',
      aeoDirectAnswer:
        'Kurumsal karbon ayak izi analizi, ISO 14064-1:2019 standardına göre bir işletmenin 12 aylık faaliyetlerinden kaynaklanan doğrudan ve dolaylı sera gazı emisyonlarının tCO₂e cinsinden altı kategoride hesaplanması ve doğrulanması sürecidir.',
      deliverables: [
        'Tesis bazlı sera gazı envanteri (6 Kategori / Kapsam 1-2-3)',
        'Emisyon faktörü veri seti ve belirsizlik analizi',
        'Akredite doğrulama denetimine hazır ISO 14064-1 raporu',
        'Yıllık emisyon azaltım ve karbon nötr yol haritası',
      ],
      sectors: ['İmalat Sanayi', 'Madencilik', 'Enerji', 'Lojistik', 'Tarım & Gıda'],
      seoTitle: 'Kurumsal Karbon Ayak İzi Analizi (ISO 14064-1) | LIMCO Mühendislik',
      seoDescription:
        'ISO 14064-1:2019 ve GHG Protocol uyumlu kurumsal karbon ayak izi hesaplama, MRV ve doğrulama hazırlığı danışmanlığı.',
      featured: true,
    },
    {
      id: 'srv-skdm',
      slug: 'skdm-cbam-beyani',
      number: '02',
      title: 'SKDM / CBAM Beyanı',
      standard: 'AB (EU) 2023/956 CBAM Tüzüğü',
      shortDescription:
        'Avrupa Birliği’ne ihracat yapan demir-çelik, alüminyum, çimento, gübre, elektrik ve hidrojen üreticileri için gömülü emisyon hesaplama ve raporlama.',
      fullDescription:
        'Avrupa Birliği’nin Sınırda Karbon Düzenleme Mekanizması (SKDM / CBAM) kapsamında ürün bazlı doğrudan ve dolaylı gömülü emisyonları AB metodolojisine göre modelliyoruz. İthalatçı iletişim şablonlarının hazırlanması, CN kod bazlı ürün sınırlarının çizilmesi ve mali yükümlülük dönemindeki karbon sertifikası maliyetlerinin önceden öngörülmesini sağlıyoruz.',
      aeoDirectAnswer:
        'SKDM (CBAM) beyanı, AB’ye demir-çelik, alüminyum, çimento, gübre, elektrik ve hidrojen ihraç eden işletmelerin ürün başına gömülü sera gazı emisyonlarını AB metodolojisiyle hesaplayıp ithalatçılara raporlaması yükümlülüğüdür.',
      deliverables: [
        'CN / GTİP kodu bazlı kapsam ve üretim rotası analizi',
        'Tesis izleme metodolojisi belgesi (MMP) hazırlanması',
        'AB CBAM iletişim şablonu (Communication Template) doldurma',
        'Karbon maliyeti simülasyonu ve tedarikçi veri yönetimi',
      ],
      sectors: ['Demir-Çelik', 'Alüminyum', 'Çimento', 'Gübre', 'Elektrik & Hidrojen'],
      seoTitle: 'SKDM / CBAM Beyanı ve Emisyon Raporlama Danışmanlığı | LIMCO',
      seoDescription:
        'AB Sınırda Karbon Düzenleme Mekanizması (SKDM / CBAM) gömülü emisyon hesaplama, izleme planı ve ihracat uyum danışmanlığı.',
      featured: true,
    },
    {
      id: 'srv-su',
      slug: 'su-ayak-izi-analizi',
      number: '03',
      title: 'Su Ayak İzi Analizi',
      standard: 'ISO 14046:2016',
      shortDescription:
        'Üretim ve tedarik zincirinde tüketilen ve etkilenen tatlı su miktarını havza bazlı su stresi göstergeleriyle ölçerek sürdürülebilir su yönetimi kuruyoruz.',
      fullDescription:
        'ISO 14046:2016 uluslararası standardı doğrultusunda tesisinizin 12 aylık doğrudan su çekimi, proses tüketimi, atıksu deşarjı ve dolaylı tedarik zinciri su etkilerini analiz ediyoruz. Mavi, yeşil ve gri su bileşenleri ile yerel havza su kıtlığı risklerini raporlayarak geri kazanım ve su verimliliği yatırımlarına bilimsel zemin hazırlıyoruz.',
      aeoDirectAnswer:
        'ISO 14046:2016 su ayak izi analizi, bir kurumun veya ürünün yaşam döngüsü boyunca tatlı su kaynakları üzerindeki niceliksel tüketim ve niteliksel kirlilik etkilerini bilimsel olarak değerlendiren uluslararası standarttır.',
      deliverables: [
        '12 aylık doğrudan ve dolaylı su envanteri',
        'Havza bazlı su stresi ve kıtlık risk değerlendirmesi',
        'ISO 14046:2016 doğrulamaya hazır teknik rapor',
        'Proses suyu geri kazanım ve tasarruf aksiyon planı',
      ],
      sectors: ['Tekstil', 'Gıda & Tarım', 'Kimya', 'Madencilik', 'Metal İşleme'],
      seoTitle: 'ISO 14046:2016 Su Ayak İzi Analizi ve Raporlama | LIMCO',
      seoDescription:
        'ISO 14046:2016 standardında kurumsal su ayak izi hesaplama, su stresi analizi ve endüstriyel su verimliliği danışmanlığı.',
      featured: false,
    },
    {
      id: 'srv-yesil-donusum',
      slug: 'yesil-donusum-yonetimi',
      number: '04',
      title: 'Yeşil Dönüşüm Yönetimi',
      standard: 'TSRS · ESG · Avrupa Yeşil Mutabakatı',
      shortDescription:
        'Enerji ve kaynak verimliliği, döngüsel ekonomi, temiz üretim teknolojileri ve TSRS / ESG sürdürülebilirlik raporlamasını tek stratejide birleştiriyoruz.',
      fullDescription:
        'Üretimden lojistiğe, hammadde tedarikinden atık azaltımına kadar tüm operasyonlarınızı Avrupa Yeşil Mutabakatı ve Türkiye Sürdürülebilirlik Raporlama Standartları (TSRS) doğrultusunda yeniden yapılandırıyoruz. Yeşil finansman, teşvik programları ve uluslararası müşteri denetimlerine tam uyumlu kurumsal ESG yönetişim altyapısı kuruyoruz.',
      aeoDirectAnswer:
        'Kurumsal yeşil dönüşüm yönetimi; işletmelerin enerji verimliliği, düşük karbonlu üretim, döngüsel ekonomi ve TSRS/ESG raporlama süreçlerini rekabet avantajı ve yeşil finansman erişimi sağlayacak biçimde yapılandırmasıdır.',
      deliverables: [
        'TSRS (IFRS S1 & S2) uyumlu sürdürülebilirlik raporlaması',
        'Mevcut durum (GAP) analizi ve yeşil finansman hazırlığı',
        'Enerji verimliliği ve döngüsel ekonomi projelendirmesi',
        'Tedarik zinciri ESG değerlendirme ve eğitim programı',
      ],
      sectors: ['İhracatçı KOBİ’ler', 'Sanayi Grupları', 'Holdingler', 'Enerji Yatırımcıları'],
      seoTitle: 'Kurumsal Yeşil Dönüşüm, TSRS ve ESG Yönetimi | LIMCO',
      seoDescription:
        'Avrupa Yeşil Mutabakatı, TSRS/ESG raporlaması, döngüsel ekonomi ve temiz üretim geçişi için stratejik yeşil dönüşüm danışmanlığı.',
      featured: false,
    },
    {
      id: 'srv-yesil-osb',
      slug: 'yesil-osb-danismanligi',
      number: '05',
      title: 'Yeşil OSB Danışmanlığı',
      standard: 'Sanayi Bakanlığı & TSE Yeşil OSB Rehberi',
      shortDescription:
        'Organize Sanayi Bölgelerinin TSE Yeşil OSB belgelendirme kriterlerine göre çevresel, sosyal ve yönetişim performans sistemini uçtan uca kuruyoruz.',
      fullDescription:
        'T.C. Sanayi ve Teknoloji Bakanlığı ile Türk Standardları Enstitüsü (TSE) iş birliğinde yürürlüğe giren Yeşil OSB Belgelendirme Başvuru Rehberi kapsamında ön kriter analizi, performans göstergeleri ölçümü ve sürekli iyileştirme yönetim modelini kuruyoruz. Enerji, su, atık, sera gazı, İSG ve sosyal altyapı başlıklarında OSB yönetimlerine teknik rehberlik sunuyoruz.',
      aeoDirectAnswer:
        'Yeşil OSB danışmanlığı, Organize Sanayi Bölgelerinin TSE Yeşil OSB Belgelendirme Rehberi’ndeki çevresel, ekonomik, sosyal ve yönetişim kriterlerini karşılayarak uluslararası yeşil sanayi statüsü kazanmasını sağlayan süreç yönetimidir.',
      deliverables: [
        'TSE Yeşil OSB ön kriter ve puanlama boşluk analizi',
        'OSB geneli su, atık, enerji ve sera gazı veri yönetim sistemi',
        'Sosyal altyapı, İSG ve yönetişim dokümantasyonu',
        'TSE belgelendirme başvuru dosyası ve denetim refakati',
      ],
      sectors: ['Organize Sanayi Bölgeleri', 'Endüstri Bölgeleri', 'Teknoparklar'],
      seoTitle: 'Yeşil OSB Belgelendirme ve Dönüşüm Danışmanlığı | LIMCO',
      seoDescription:
        'TSE Yeşil OSB Belgelendirme Rehberi uyumlu analiz, çevresel-sosyal-yönetişim altyapısı ve başvuru süreci danışmanlığı.',
      featured: false,
    },
    {
      id: 'srv-cevresel-uyum',
      slug: 'cevresel-uyum-danismanligi',
      number: '06',
      title: 'Çevresel Uyum Danışmanlığı',
      standard: 'Çevre Mevzuatı · İzin & Lisans · Rehabilitasyon',
      shortDescription:
        'Çevre izin ve lisansları, atık, hava emisyonu, atıksu ve kimyasal yönetimi ile açık ocak madencilik rehabilitasyonunda proaktif mevzuat uyumu.',
      fullDescription:
        'Sanayi tesisleri, enerji santralleri ve madencilik işletmelerinin ulusal çevre mevzuatına kesintisiz uyum sağlaması için proaktif denetim ve yönetim hizmeti veriyoruz. Çevre izin/lisans takibi, sıfır atık sistemi, hava emisyonu ve atıksu kontrolünün yanı sıra açık ocak madencilik alanlarının doğaya yeniden kazandırılması ve hibrit enerji dönüşümü projelerinde mühendislik çözümleri üretiyoruz.',
      aeoDirectAnswer:
        'Çevresel uyum danışmanlığı, tesislerin çevre izin ve lisans, atık, atıksu, hava emisyonu ve kimyasal mevzuatına tam uyumunu sağlayarak idari yaptırım ve faaliyet durdurma risklerini ortadan kaldıran mühendislik hizmetidir.',
      deliverables: [
        'Çevre izin ve lisans süreç yönetimi ve mevzuat takibi',
        'Endüstriyel atık, sıfır atık ve kimyasal yönetim planları',
        'Hava emisyonu, atıksu ve gürültü uyum denetimleri',
        'Açık ocak madencilik rehabilitasyon ve yeniden kullanım modelleri',
      ],
      sectors: ['Madencilik', 'Ağır Sanayi', 'İnşaat & Altyapı', 'Enerji Üretimi'],
      seoTitle: 'Çevresel Uyum, İzin ve Sürdürülebilirlik Danışmanlığı | LIMCO',
      seoDescription:
        'Çevre izin ve lisansları, atık ve emisyon yönetimi ile madencilik rehabilitasyonu alanlarında kapsamlı çevresel uyum danışmanlığı.',
      featured: false,
    },
  ],
  posts: [
    {
      id: 'post-1',
      slug: 'ab-skdm-cbam-2026-mali-yukumluluk-rehberi',
      title: 'AB SKDM (CBAM) 2026 Mali Yükümlülük Dönemi: Türk İhracatçıları İçin Uyum Rehberi',
      category: 'SKDM & CBAM',
      excerpt:
        'Geçiş döneminin ardından devreye giren SKDM mali yükümlülüklerinde gömülü emisyon doğrulaması, sertifika maliyetleri ve tesis bazlı hazırlık adımları.',
      aeoSummary:
        '2026 itibarıyla yürürlüğe giren AB SKDM (CBAM) kesin döneminde; demir-çelik, alüminyum, çimento, gübre, elektrik ve hidrojen ihracatçılarının gerçek tesis verilerine dayalı doğrulanmış gömülü emisyon raporu sunması zorunludur. Varsayılan AB değerleri yerine gerçek ölçüm verisi kullanmak ihracat karbon maliyetini %30’a kadar düşürebilir.',
      content: [
        'Avrupa Birliği Sınırda Karbon Düzenleme Mekanizması (SKDM / CBAM), yalnızca bir çevre bildirimi değil, Avrupa pazarına açılan Türk sanayisi için doğrudan ticari maliyet belirleyen yeni bir rekabet standardıdır. Geçiş döneminde kazanılan raporlama pratiği, kesin dönemle birlikte akredite doğrulama ve karbon sertifikası finansmanına dönüşmektedir.',
        'Birinci adımda, ihraç edilen ürünlerin 8 haneli CN (GTİP) kodlarının SKDM kapsamındaki Ek-I listesiyle eşleştirilmesi gerekir. Birçok üretici yalnızca ana hammaddelerin kapsama girdiğini düşünse de, bağlantı elemanları, profiller ve yarı mamul metal ürünlerinin önemli bir bölümü doğrudan beyana tabidir.',
        'İkinci kritik adım, tesis içi İzleme Metodolojisi Belgesi (MMP) hazırlanmasıdır. Doğalgaz, elektrik, proses girdileri ve ön-madde (precursor) tedarikçilerinden gelen emisyon verilerinin uluslararası kabul görmüş sınırlarla kayıt altına alınması, AB’nin yüksek cezai varsayılan emisyon değerlerine maruz kalmanızı önler.',
        'LIMCO Mühendislik olarak tesisinizde enerji akışlarını ve üretim rotalarını yerinde inceliyor, ithalatçı müşterilerinizin talep ettiği güncel CBAM iletişim şablonlarını hatasız biçimde hazırlıyoruz.',
      ],
      author: 'LIMCO Mühendislik Ekibi',
      authorRole: 'Çevre Mühendisliği & SKDM Uzmanlığı',
      publishedAt: '2026-12-10',
      readTimeMinutes: 6,
      imageUrl: '/src/assets/images/blog_cbam_industry_1798121421489.jpg',
      imageAlt: 'Rüzgar türbinleri ile çevrili modern düşük karbonlu alüminyum ve çelik sanayi tesisi',
      featured: true,
      status: 'published',
      seoTitle: 'AB SKDM (CBAM) 2026 Uyum Rehberi | Türk İhracatçıları İçin Yol Haritası',
      seoDescription:
        'AB SKDM (CBAM) kesin döneminde CN kod analizi, gömülü emisyon hesaplama ve akredite doğrulama sürecini adım adım öğrenin.',
      geoKeywords: ['SKDM danışmanlığı', 'CBAM beyanı Türkiye', 'Diyarbakır çevre mühendisliği', 'gömülü emisyon hesaplama'],
      faqs: [
        {
          question: 'SKDM (CBAM) hangi ürünleri doğrudan kapsamaktadır?',
          answer:
            'İlk fazda demir-çelik, alüminyum, çimento, gübre, elektrik ve hidrojen sektörlerindeki belirli CN kodlu ürünler ve bu sektörlerin bazı yarı mamul türevleri kapsamdadır.',
        },
        {
          question: 'Gerçek tesis verisi yerine varsayılan değer kullanmanın riski nedir?',
          answer:
            'AB varsayılan değerleri yüksek emisyonlu referanslara ve ek marjlara dayandığı için gerçek ölçüm yapan tesislere kıyasla çok daha yüksek karbon sertifikası maliyeti doğurur.',
        },
      ],
    },
    {
      id: 'post-2',
      slug: 'iso-14064-1-2019-kurumsal-karbon-ayak-izi-hesaplama',
      title: 'ISO 14064-1:2019 ve GHG Protocol ile Kurumsal Karbon Ayak İzi Nasıl Hesaplanır?',
      category: 'Karbon & ISO 14064',
      excerpt:
        'Altı emisyon kategorisinin belirlenmesi, önemlilik kriteri değerlendirmesi ve akredite doğrulamaya hazır sera gazı envanteri oluşturma metodolojisi.',
      aeoSummary:
        'ISO 14064-1:2019 kurumsal karbon ayak izi hesaplaması beş temel aşamadan oluşur: kurumsal ve raporlama sınırlarının belirlenmesi, 6 kategori altında faaliyet verilerinin toplanması, güncel IPCC/DEFRA/ulusal emisyon faktörleriyle tCO₂e dönüşümü, belirsizlik analizi ve bağımsız doğrulama raporu hazırlanması.',
      content: [
        'Kurumsal sürdürülebilirlik yolculuğunun en güvenilir başlangıç noktası, işletmenin gerçek sera gazı profilini uluslararası geçerliliğe sahip ISO 14064-1:2019 standardıyla ortaya koymaktır. Önceki sürümlerden farklı olarak 2019 revizyonu, dolaylı emisyonların (Kategori 3, 4, 5 ve 6) önemlilik kriterleri üzerinden sistematik biçimde değerlendirilmesini şart koşar.',
        'Süreç, organizasyonel sınırların (operasyonel kontrol veya özsermaye payı) netleştirilmesiyle başlar. Ardından yakıt tüketimleri, soğutucu gaz kaçakları, satın alınan elektrik, çalışan ulaşımı, hammadde lojistiği ve atık bertarafına ilişkin 12 aylık kanıtlanabilir fatura ve sayaç verileri derlenir.',
        'Doğru hesaplanmış bir envanter yalnızca bir belge değildir; hangi üretim hattının, hangi yakıt türünün veya hangi tedarik kaleminin karbon yoğunluğunu yükselttiğini göstererek doğrudan enerji ve maliyet tasarrufu fırsatlarını ortaya çıkarır.',
      ],
      author: 'LIMCO Mühendislik Ekibi',
      authorRole: 'Sera Gazı Envanter & MRV Birimi',
      publishedAt: '2026-11-28',
      readTimeMinutes: 5,
      imageUrl: '/src/assets/images/hero_limco_carbon_1798121420950.jpg',
      imageAlt: 'Mühendislik ekibinin kurumsal karbon ayak izi raporunu analiz etmesi',
      featured: false,
      status: 'published',
      seoTitle: 'ISO 14064-1:2019 Kurumsal Karbon Ayak İzi Hesaplama Rehberi',
      seoDescription:
        'ISO 14064-1:2019 standardının 6 kategorisi, Kapsam 1-2-3 farkları ve akredite doğrulama hazırlık adımları.',
      geoKeywords: ['ISO 14064-1 danışmanlık', 'kurumsal karbon ayak izi', 'GHG Protocol Türkiye'],
      faqs: [
        {
          question: 'ISO 14064-1 ile GHG Protocol arasındaki fark nedir?',
          answer:
            'GHG Protocol emisyonları Kapsam 1, 2 ve 3 olarak gruplarken; ISO 14064-1:2019 aynı emisyon kaynaklarını akredite doğrulamaya uygun 6 alt kategoride sınıflandırır. İki standart birbiriyle tam uyumlu raporlanabilir.',
        },
      ],
    },
    {
      id: 'post-3',
      slug: 'yesil-osb-belgelendirme-kriterleri-ve-yol-haritasi',
      title: 'Yeşil OSB Belgelendirme Rehberi: TSE Kriterleri ve Sanayi Bölgeleri İçin Yol Haritası',
      category: 'Yeşil OSB & TSRS',
      excerpt:
        'T.C. Sanayi ve Teknoloji Bakanlığı ile TSE tarafından yayımlanan Yeşil OSB performans göstergeleri, ön koşullar ve yeşil finansman avantajları.',
      aeoSummary:
        'Yeşil OSB sertifikasyonu için Organize Sanayi Bölgelerinin öncelikle yasal çevre, arıtma ve imar ön koşullarını sağlaması; ardından yönetim, ekonomik, çevresel ve sosyal boyutlardaki 40’tan fazla TSE performans göstergesinde hedef puan barajını geçmesi gerekir.',
      content: [
        'Organize Sanayi Bölgeleri, Türkiye’nin üretim ve ihracat omurgasını oluştururken Avrupa Yeşil Mutabakatı karşısında kolektif bir dönüşüm sorumluluğu üstlenmektedir. Temmuz 2023’te yürürlüğe giren Yeşil OSB Belgelendirme Başvuru Rehberi, bu dönüşümü ölçülebilir kriterlere bağlamaktadır.',
        'Yeşil OSB statüsü yalnızca güneş enerjisi santrali kurmak veya arıtma tesisi işletmekten ibaret değildir. Su geri kazanım oranları, endüstriyel simbiyoz uygulamaları, OSB ortak alan sera gazı envanteri, katılımcı firmalara verilen sürdürülebilirlik eğitimleri, iş sağlığı güvenliği ve fırsat eşitliği gibi sosyal göstergeler de puanlamaya doğrudan etki eder.',
        'Yeşil OSB belgesi alan sanayi bölgeleri; Dünya Bankası destekli düşük faizli yeşil kredi hatlarına, altyapı hibelerine ve uluslararası düşük karbonlu yatırımcı taleplerine öncelikli erişim avantajı elde etmektedir.',
      ],
      author: 'LIMCO Mühendislik Ekibi',
      authorRole: 'Yeşil OSB & Kurumsal Dönüşüm Birimi',
      publishedAt: '2026-11-12',
      readTimeMinutes: 5,
      imageUrl: '/src/assets/images/blog_green_osb_1798121421537.jpg',
      imageAlt: 'Güneş panelli fabrika çatıları ve yeşil koridorlara sahip Yeşil Organize Sanayi Bölgesi',
      featured: false,
      status: 'published',
      seoTitle: 'Yeşil OSB Belgelendirme Rehberi ve TSE Kriterleri | LIMCO',
      seoDescription:
        'TSE Yeşil OSB belgelendirme ön koşulları, performans göstergeleri ve sanayi bölgeleri için adım adım dönüşüm stratejisi.',
      geoKeywords: ['Yeşil OSB danışmanlığı', 'TSE Yeşil OSB belgelendirme', 'sürdürülebilir sanayi bölgesi'],
      faqs: [
        {
          question: 'Yeşil OSB belgesi sanayi bölgelerine hangi finansal avantajları sağlar?',
          answer:
            'Yeşil OSB statüsü, uluslararası kalkınma bankaları ve bakanlık kaynaklı yeşil dönüşüm finansmanlarına, yenilenebilir enerji ve atıksu geri kazanım altyapı kredilerine öncelikli erişim sunar.',
        },
      ],
    },
    {
      id: 'post-4',
      slug: 'iso-14046-su-ayak-izi-ve-sanayide-su-stresi-yonetimi',
      title: 'ISO 14046:2016 Su Ayak İzi Analizi: Sanayide Su Stresi Yönetimi ve Kaynak Verimliliği',
      category: 'Su Yönetimi',
      excerpt:
        'Tatlı su kaynakları üzerindeki baskı artarken işletmelerin doğrudan ve dolaylı su kullanımını yaşam döngüsü yaklaşımıyla ölçme rehberi.',
      aeoSummary:
        'ISO 14046:2016 su ayak izi analizi, bir tesisin yalnızca sayaçtan geçen su miktarını değil, bulunduğu havzanın su kıtlığı indeksini ve deşarj edilen atıksuyun ekolojik etkisini de hesaba katarak gerçek su riskini ortaya koyar.',
      content: [
        'İklim değişikliğinin Türkiye ve Akdeniz havzasındaki en belirgin etkisi, sanayi ve tarım havzalarında derinleşen su stresidir. Su kaynaklarının korunması artık yalnızca çevresel bir duyarlılık değil, üretim sürekliliği için kritik bir operasyonel risk yönetimi başlığıdır.',
        'ISO 14046:2016 standardı, yaşam döngüsü değerlendirmesi (LCA) prensiplerine dayanır. Tesis içi soğutma, yıkama ve buhar proseslerindeki doğrudan su tüketiminin yanı sıra enerji üretimi ve hammadde tedarikindeki dolaylı su ayak izini de şeffaf biçimde raporlar.',
        'Ölçüm sonrasında elde edilen su dengesi haritası sayesinde kapalı devre soğutma sistemleri, yağmur suyu hasadı ve gri su geri kazanımı gibi yüksek geri dönüşlü verimlilik yatırımları önceliklendirilebilir.',
      ],
      author: 'LIMCO Mühendislik Ekibi',
      authorRole: 'Su Yönetimi & Çevresel Uyum Birimi',
      publishedAt: '2026-10-25',
      readTimeMinutes: 4,
      imageUrl: '/src/assets/images/hero_limco_water_1798121422151.jpg',
      imageAlt: 'Temiz akarsu havzası ve çevreci döngüsel su geri kazanım tesisi',
      featured: false,
      status: 'published',
      seoTitle: 'ISO 14046:2016 Su Ayak İzi Analizi ve Endüstriyel Su Yönetimi',
      seoDescription:
        'ISO 14046:2016 standardı ile sanayi tesislerinde su ayak izi hesaplama, havza su stresi analizi ve geri kazanım stratejileri.',
      geoKeywords: ['ISO 14046 su ayak izi', 'sanayide su verimliliği', 'su stresi analizi'],
      faqs: [
        {
          question: 'Su ayak izi raporu ne kadarlık bir dönemi kapsar?',
          answer:
            'ISO 14046:2016 kapsamında kurumsal su ayak izi genellikle 12 aylık (bir takvim veya mali yıl) faaliyet verileri üzerinden hesaplanır ve yıllık olarak takip edilir.',
        },
      ],
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'SKDM & CBAM',
      question: 'AB SKDM (CBAM) beyanı hangi Türk ihracatçıları için zorunludur?',
      answer:
        'Avrupa Birliği gümrük bölgesine demir-çelik, alüminyum, çimento, gübre, elektrik ve hidrojen ile bu sektörlere ait ilgili CN kodlu yarı mamulleri ihraç eden tüm üreticilerin, ürün bazlı gömülü sera gazı emisyon verilerini AB metodolojisine göre hesaplayıp ithalatçılarına sunması zorunludur.',
      order: 1,
    },
    {
      id: 'faq-2',
      category: 'Karbon Ayak İzi',
      question: 'ISO 14064-1:2019 kurumsal karbon ayak izi çalışması ne kadar sürer?',
      answer:
        'Tesisin ölçeğine, lokasyon sayısına ve veri olgunluğuna bağlı olarak ISO 14064-1:2019 envanter çalışması ortalama 4 ila 8 hafta içinde tamamlanır. Saha veri toplama, emisyon faktörü modellemesi, raporlama ve akredite doğrulama hazırlığı LIMCO mühendislerince uçtan uca yürütülür.',
      order: 2,
    },
    {
      id: 'faq-3',
      category: 'Su Ayak İzi',
      question: 'ISO 14046:2016 su ayak izi analizi ile standart su faturası takibi arasındaki fark nedir?',
      answer:
        'Standart fatura takibi yalnızca şebekeden çekilen hacmi gösterir. ISO 14046:2016 ise tesisin doğrudan tüketimini, proses buharlaşmasını, atıksu kirlilik yükünü, tedarik zinciri dolaylı su kullanımını ve tesisin bulunduğu havzanın su kıtlığı riskini bilimsel olarak birlikte değerlendirir.',
      order: 3,
    },
    {
      id: 'faq-4',
      category: 'Yeşil OSB',
      question: 'Yeşil OSB belgelendirme sürecine nasıl başlanır?',
      answer:
        'Süreç, Sanayi ve Teknoloji Bakanlığı ile TSE tarafından yayımlanan Yeşil OSB Başvuru Rehberi’ndeki ön koşulların kontrolü ve mevcut durum (GAP) analizi ile başlar. Ardından çevre, enerji, su, atık, sosyal ve yönetişim performans göstergeleri belgelenerek TSE başvuru dosyası oluşturulur.',
      order: 4,
    },
    {
      id: 'faq-5',
      category: 'TSRS & ESG',
      question: 'TSRS (Türkiye Sürdürülebilirlik Raporlama Standartları) kimleri kapsıyor?',
      answer:
        'Kamu Gözetimi Kurumu (KGK) tarafından belirlenen aktif toplamı, yıllık net satış hasılatı ve çalışan sayısı eşiklerinden en az ikisini art arda iki raporlama döneminde aşan işletmeler ile belirli finansal kuruluşlar TSRS uyumlu sürdürülebilirlik raporu yayımlamakla yükümlüdür.',
      order: 5,
    },
    {
      id: 'faq-6',
      category: 'Hizmet Bölgesi',
      question: 'LIMCO Mühendislik yalnızca Diyarbakır’da mı hizmet veriyor?',
      answer:
        'Merkezimiz Diyarbakır Kayapınar’da bulunmakla birlikte; Güneydoğu Anadolu, Akdeniz, İç Anadolu, Marmara ve Ege başta olmak üzere Türkiye’nin tüm illerindeki sanayi tesislerine, madencilik işletmelerine ve OSB’lere yerinde saha mühendisliği ve uzaktan dijital takip desteği sunuyoruz.',
      order: 6,
    },
  ],
  leads: [
    {
      id: 'lead-101',
      fullName: 'Mehmet Karahan',
      company: 'Fırat Metal & Alüminyum A.Ş.',
      email: 'm.karahan@firatmetal.example',
      phone: '+90 533 412 88 20',
      serviceInterest: 'SKDM / CBAM Beyanı',
      source: 'İletişim Formu',
      message:
        'Almanya ve Hollanda’ya alüminyum profil ihracatımız için 2026 dönemine uygun tesis bazlı CBAM iletişim şablonu ve gömülü emisyon doğrulama hazırlığı talep ediyoruz.',
      status: 'Yeni',
      createdAt: '2026-12-22 14:35',
    },
    {
      id: 'lead-102',
      fullName: 'Zeynep Aydın',
      company: 'Anadolu Tekstil Sanayi Tic. Ltd.',
      email: 'zeynep.aydin@anadolutekstil.example',
      phone: '+90 542 781 19 04',
      serviceInterest: 'Karbon Ayak İzi Analizi',
      source: 'Karbon Hesaplayıcı',
      message: 'Web sitesi karbon ön hesaplama aracı üzerinden kapsamlı ISO 14064-1 teklifi istendi.',
      metricsSummary: 'Tahmini Toplam: 1.482 tCO₂e/yıl (Kapsam 1: 318 · Kapsam 2: 894 · Tahmini Kapsam 3: 270)',
      status: 'İncelendi',
      createdAt: '2026-12-20 10:18',
    },
    {
      id: 'lead-103',
      fullName: 'Hakan Demirci',
      company: 'Mezopotamya OSB Yönetimi',
      email: 'h.demirci@mezopotamyaosb.example',
      phone: '+90 530 615 44 12',
      serviceInterest: 'Yeşil OSB Danışmanlığı',
      source: 'Hizmet Detayı',
      message: 'TSE Yeşil OSB ön kriter değerlendirmesi ve 2027 başvuru yol haritası için toplantı talep ediyoruz.',
      status: 'Teklif Verildi',
      createdAt: '2026-12-17 16:42',
    },
  ],
};
