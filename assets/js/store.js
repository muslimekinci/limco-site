/**
 * LIMCO Mühendislik — Client-Side Static Data Store (GitHub Pages / LocalStorage / JSON)
 * Loads ./assets/data/site-data.json, overlays local edits from localStorage,
 * syncs live SEO/GEO/AEO Schema.org JSON-LD, and provides JSON/CSV export & import.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'limco_static_cms_v2';
  const DATA_URL = './assets/data/site-data.json';

  const MEDIA_LIBRARY = [
    { label: 'Sürdürülebilir Sanayi Kampüsü (16:9)', url: './assets/images/hero-sustainability.jpg' },
    { label: 'Çevre Mühendisliği & Karbon Analizi (16:9)', url: './assets/images/hero-carbon.jpg' },
    { label: 'Su Havzası & Döngüsel Su Yönetimi (16:9)', url: './assets/images/hero-water.jpg' },
    { label: 'Düşük Karbonlu Sanayi & SKDM (4:3)', url: './assets/images/blog-cbam.jpg' },
    { label: 'Yeşil Organize Sanayi Bölgesi (4:3)', url: './assets/images/blog-green-osb.jpg' },
  ];

  let cachedDefault = null;

  function slugifyTr(input) {
    const map = { ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u' };
    return String(input || '')
      .split('')
      .map((ch) => map[ch] || ch)
      .join('')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  function formatDateTr(iso) {
    const parts = String(iso || '').split('-');
    if (parts.length !== 3) return iso || '';
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const m = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
    return `${parseInt(parts[2], 10)} ${months[m]} ${parts[0]}`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function fetchDefaultData() {
    if (cachedDefault) return structuredClone(cachedDefault);
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('site-data.json yüklenemedi');
    cachedDefault = await res.json();
    return structuredClone(cachedDefault);
  }

  async function loadState() {
    const base = await fetchDefaultData();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.settings || !Array.isArray(parsed.services)) return base;
      return {
        settings: Object.assign({}, base.settings, parsed.settings),
        slides: Array.isArray(parsed.slides) && parsed.slides.length ? parsed.slides : base.slides,
        services: Array.isArray(parsed.services) && parsed.services.length ? parsed.services : base.services,
        posts: Array.isArray(parsed.posts) ? parsed.posts : base.posts,
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : base.faqs,
        leads: Array.isArray(parsed.leads) ? parsed.leads : base.leads,
      };
    } catch {
      return base;
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function resetState() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    return await fetchDefaultData();
  }

  function buildJsonLd(state) {
    const s = state.settings;
    const baseUrl = (s.website || 'https://www.limco.com.tr').replace(/\/+$/, '');
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Organization', 'ProfessionalService'],
          '@id': `${baseUrl}/#organization`,
          name: s.brandName,
          slogan: s.slogan,
          url: baseUrl,
          telephone: s.phone,
          email: s.email,
          description: s.aeoEntityStatement,
          address: {
            '@type': 'PostalAddress',
            streetAddress: s.address,
            addressLocality: s.city,
            addressCountry: 'TR',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: Number(s.geoLatitude) || 37.925,
            longitude: Number(s.geoLongitude) || 40.1833,
          },
          areaServed: { '@type': 'Country', name: 'Türkiye' },
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Sürdürülebilirlik ve Çevre Mühendisliği Hizmetleri',
            itemListElement: state.services.map((srv) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: srv.title,
                serviceType: srv.standard,
                description: srv.aeoDirectAnswer,
                url: `${baseUrl}/#hizmetler`,
              },
            })),
          },
        },
        {
          '@type': 'FAQPage',
          '@id': `${baseUrl}/#faq`,
          mainEntity: state.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
        {
          '@type': 'Blog',
          '@id': `${baseUrl}/#blog`,
          name: `${s.brandName} Mevzuat ve Bilgi Merkezi`,
          inLanguage: 'tr-TR',
          blogPost: state.posts
            .filter((p) => p.status === 'published')
            .map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              description: p.aeoSummary,
              datePublished: p.publishedAt,
              author: { '@type': 'Organization', name: p.author },
              keywords: (p.geoKeywords || []).join(', '),
            })),
        },
      ],
    };
  }

  function syncSeoHead(state) {
    if (state.settings.globalSeoTitle) {
      document.title = state.settings.globalSeoTitle;
    }
    const desc = document.querySelector('meta[name="description"]');
    if (desc && state.settings.globalSeoDescription) {
      desc.setAttribute('content', state.settings.globalSeoDescription);
    }
    let script = document.getElementById('limco-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'limco-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildJsonLd(state));
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildNowTimestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /**
   * Backend-free Lead Submission Helper:
   * 1) Always saves to localStorage CRM so panel.html tracks it immediately.
   * 2) If Formspree endpoint or Web3Forms key is configured in settings, posts via fetch().
   * 3) Always returns pre-built mailto: and WhatsApp URLs for zero-backend delivery.
   */
  async function submitLead(state, payload) {
    const lead = {
      id: 'lead-' + Date.now(),
      fullName: payload.fullName,
      company: payload.company,
      email: payload.email,
      phone: payload.phone || 'Belirtilmedi',
      serviceInterest: payload.serviceInterest || 'Genel Danışmanlık',
      source: payload.source || 'İletişim Formu',
      message: payload.message,
      metricsSummary: payload.metricsSummary || '',
      status: 'Yeni',
      createdAt: buildNowTimestamp(),
    };

    state.leads = [lead, ...(state.leads || [])];
    saveState(state);

    const s = state.settings;
    let remoteDelivered = false;
    let remoteError = '';

    // Option A: Formspree endpoint
    if (s.formProvider === 'formspree' && s.formEndpoint && s.formEndpoint.startsWith('https://')) {
      try {
        const res = await fetch(s.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            Ad_Soyad: lead.fullName,
            Firma: lead.company,
            Eposta: lead.email,
            Telefon: lead.phone,
            Hizmet: lead.serviceInterest,
            Kaynak: lead.source,
            Hesaplama_Ozeti: lead.metricsSummary,
            Mesaj: lead.message,
          }),
        });
        remoteDelivered = res.ok;
        if (!res.ok) remoteError = 'Formspree yanıt hatası';
      } catch {
        remoteError = 'Bağlantı hatası';
      }
    }

    // Option B: Web3Forms Access Key
    if (s.formProvider === 'web3forms' && s.web3FormsKey) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: s.web3FormsKey,
            subject: `[LIMCO Talep] ${lead.company} — ${lead.serviceInterest}`,
            from_name: lead.fullName,
            email: lead.email,
            message: `${lead.company} (${lead.phone})\nHizmet: ${lead.serviceInterest}\n${lead.metricsSummary ? lead.metricsSummary + '\n' : ''}\n${lead.message}`,
          }),
        });
        remoteDelivered = res.ok;
      } catch {
        remoteError = 'Bağlantı hatası';
      }
    }

    const emailBody = [
      `Ad Soyad: ${lead.fullName}`,
      `Firma: ${lead.company}`,
      `E-posta: ${lead.email}`,
      `Telefon: ${lead.phone}`,
      `Hizmet: ${lead.serviceInterest}`,
      lead.metricsSummary ? `Hesaplama Özeti: ${lead.metricsSummary}` : '',
      '',
      `Mesaj:\n${lead.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    const mailtoUrl = `mailto:${encodeURIComponent(s.email || 'info@limco.com.tr')}?subject=${encodeURIComponent(
      `[LIMCO Teklif Talebi] ${lead.company} - ${lead.serviceInterest}`
    )}&body=${encodeURIComponent(emailBody)}`;

    const cleanWa = String(s.whatsappNumber || '905323935387').replace(/\D+/g, '');
    const whatsappUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      `Merhaba LIMCO Mühendislik,\n${emailBody}`
    )}`;

    return { lead, remoteDelivered, remoteError, mailtoUrl, whatsappUrl };
  }

  global.LimcoStore = {
    MEDIA_LIBRARY,
    slugifyTr,
    formatDateTr,
    escapeHtml,
    loadState,
    saveState,
    resetState,
    buildJsonLd,
    syncSeoHead,
    downloadFile,
    submitLead,
  };
})(window);
