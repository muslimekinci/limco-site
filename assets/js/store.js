/**
 * LIMCO Mühendislik — Hardened Client-Side Static Data Store (GitHub Pages / LocalStorage / JSON)
 * Loads ./assets/data/site-data.json, overlays sanitized local edits from localStorage,
 * enforces URL/scheme validation, prototype-pollution protection, anti-spam rate limiting,
 * and syncs live SEO/GEO/AEO Schema.org JSON-LD.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'limco_static_cms_v2';
  const RATE_LIMIT_KEY = 'limco_form_last_submit_ts';
  const DATA_URL = './assets/data/site-data.json';
  const MIN_SUBMIT_INTERVAL_MS = 15000;
  const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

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

  /**
   * Strict URL sanitizer: blocks javascript:, vbscript:, data:, and invalid schemes.
   * Permits relative paths (./..., ../..., #...) and https:// (optionally http:, mailto:, tel:).
   */
  function sanitizeUrl(raw, options) {
    const opts = options || {};
    const fallback = opts.fallback || '#';
    const val = String(raw == null ? '' : raw).trim();
    if (!val) return fallback;

    // Strip ASCII control characters / whitespace tricks
    const cleaned = val.replace(/[\u0000-\u001F\u007F]/g, '');

    if (/^(#|\/(?!\/)|\.\/|\.\.\/)/.test(cleaned)) {
      return cleaned;
    }

    const lower = cleaned.toLowerCase();
    if (opts.allowMailto && lower.startsWith('mailto:')) return cleaned;
    if (opts.allowTel && lower.startsWith('tel:')) return cleaned;

    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === 'https:') return parsed.href;
      if (opts.allowHttp && parsed.protocol === 'http:') return parsed.href;
      return fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * Validates external Formspree endpoint URL to prevent arbitrary/private-network posting.
   */
  function isSafeFormspreeEndpoint(url) {
    try {
      const parsed = new URL(String(url || '').trim());
      return parsed.protocol === 'https:' && (parsed.hostname === 'formspree.io' || parsed.hostname.endsWith('.formspree.io'));
    } catch {
      return false;
    }
  }

  /**
   * Recursively strips prototype-pollution keys (__proto__, constructor, prototype).
   */
  function stripDangerousKeys(value, depth) {
    const level = depth || 0;
    if (level > 12 || value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      return value.map((item) => stripDangerousKeys(item, level + 1));
    }
    const clean = Object.create(null);
    for (const key of Object.keys(value)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      clean[key] = stripDangerousKeys(value[key], level + 1);
    }
    return Object.assign({}, clean);
  }

  function clampStr(val, maxLen) {
    return String(val == null ? '' : val).trim().slice(0, maxLen);
  }

  function sanitizeState(raw, base) {
    const safeRaw = stripDangerousKeys(raw);
    if (!safeRaw || typeof safeRaw !== 'object' || !safeRaw.settings) return base;

    const mergedSettings = Object.assign({}, base.settings, safeRaw.settings);
    if (
      base.settings &&
      base.settings.formProvider === 'web3forms' &&
      base.settings.web3FormsKey &&
      !safeRaw.settings.web3FormsKey &&
      !safeRaw.settings.formEndpoint
    ) {
      mergedSettings.formProvider = 'web3forms';
      mergedSettings.web3FormsKey = base.settings.web3FormsKey;
    }
    mergedSettings.website = sanitizeUrl(mergedSettings.website, { fallback: 'https://www.limco.com.tr' });
    if (mergedSettings.formEndpoint && !isSafeFormspreeEndpoint(mergedSettings.formEndpoint)) {
      mergedSettings.formEndpoint = '';
    }
    const rawSocial = Object.assign({}, (base.settings && base.settings.social) || {}, (safeRaw.settings && safeRaw.settings.social) || {});
    mergedSettings.social = {
      linkedin: rawSocial.linkedin ? sanitizeUrl(rawSocial.linkedin, { fallback: '' }) : '',
      instagram: rawSocial.instagram ? sanitizeUrl(rawSocial.instagram, { fallback: '' }) : '',
    };

    const slides = (Array.isArray(safeRaw.slides) && safeRaw.slides.length ? safeRaw.slides : base.slides).map((sl) =>
      Object.assign({}, sl, {
        imageUrl: sanitizeUrl(sl.imageUrl, { fallback: './assets/images/hero-sustainability.jpg' }),
        ctaTarget: slugifyTr(sl.ctaTarget || 'iletisim') || 'iletisim',
      })
    );

    let rawPosts = Array.isArray(safeRaw.posts) ? safeRaw.posts : base.posts;
    if (base.dataVersion && safeRaw.dataVersion !== base.dataVersion && Array.isArray(base.posts)) {
      const existingIds = new Set(rawPosts.map((p) => p.id));
      const newSeedPosts = base.posts.filter((bp) => !existingIds.has(bp.id));
      if (newSeedPosts.length) {
        rawPosts = [...newSeedPosts, ...rawPosts];
      }
    }

    const posts = rawPosts.map((p) =>
      Object.assign({}, p, {
        slug: slugifyTr(p.slug || p.title || 'makale'),
        imageUrl: sanitizeUrl(p.imageUrl, { fallback: './assets/images/blog-cbam.jpg' }),
      })
    );

    return {
      dataVersion: base.dataVersion || safeRaw.dataVersion || '',
      settings: mergedSettings,
      slides,
      services: Array.isArray(safeRaw.services) && safeRaw.services.length ? safeRaw.services : base.services,
      posts,
      faqs: Array.isArray(safeRaw.faqs) ? safeRaw.faqs : base.faqs,
      leads: Array.isArray(safeRaw.leads) ? safeRaw.leads : base.leads,
    };
  }

  async function fetchDefaultData() {
    if (cachedDefault) return structuredClone(cachedDefault);
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('site-data.json yüklenemedi');
    cachedDefault = stripDangerousKeys(await res.json());
    return structuredClone(cachedDefault);
  }

  async function loadState() {
    const base = await fetchDefaultData();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed, base);
    } catch {
      return base;
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripDangerousKeys(state)));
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
    const baseUrl = sanitizeUrl(s.website || 'https://www.limco.com.tr', { fallback: 'https://www.limco.com.tr' }).replace(/\/+$/, '');
    const sameAs = Object.values(s.social || {})
      .map((u) => sanitizeUrl(u, { fallback: '' }))
      .filter((u) => u && u.startsWith('https://'));
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Organization', 'ProfessionalService'],
          '@id': `${baseUrl}/#organization`,
          name: s.brandName,
          slogan: s.slogan,
          url: baseUrl,
          sameAs,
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
    // Escape closing script tags defensively inside JSON-LD text
    script.textContent = JSON.stringify(buildJsonLd(state)).replace(/<\//g, '<\\/');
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
   * Backend-free Lead Submission Helper with honeypot spam trap, rate limit, and strict input caps.
   */
  async function submitLead(state, payload) {
    // 1) Honeypot bot check — silently reject automated bot submissions
    if (payload && payload.honeypot && String(payload.honeypot).trim().length > 0) {
      return { blocked: true, reason: 'spam' };
    }

    // 2) Minimum human fill-time trap (submissions under 2.5s after form load are likely bots)
    const now = Date.now();
    if (payload && payload.formOpenedAt && now - Number(payload.formOpenedAt) < 2500) {
      return { blocked: true, reason: 'too_fast' };
    }

    // 3) Client-side submission rate limit (15s cooldown)
    try {
      const lastTs = Number(global.localStorage.getItem(RATE_LIMIT_KEY) || 0);
      if (lastTs && now - lastTs < MIN_SUBMIT_INTERVAL_MS) {
        const waitSec = Math.ceil((MIN_SUBMIT_INTERVAL_MS - (now - lastTs)) / 1000);
        return { blocked: true, reason: 'rate_limit', waitSec };
      }
      global.localStorage.setItem(RATE_LIMIT_KEY, String(now));
    } catch {
      // Continue if storage unavailable
    }

    const lead = {
      id: 'lead-' + now,
      fullName: clampStr(payload.fullName, 120),
      company: clampStr(payload.company, 160),
      email: clampStr(payload.email, 180),
      phone: clampStr(payload.phone || 'Belirtilmedi', 40),
      serviceInterest: clampStr(payload.serviceInterest || 'Genel Danışmanlık', 120),
      source: clampStr(payload.source || 'İletişim Formu', 60),
      message: clampStr(payload.message, 2000),
      metricsSummary: clampStr(payload.metricsSummary || '', 400),
      status: 'Yeni',
      createdAt: buildNowTimestamp(),
    };

    state.leads = [lead, ...(state.leads || [])].slice(0, 500);
    saveState(state);

    const s = state.settings;
    let remoteDelivered = false;
    let remoteError = '';

    const turnstileToken = payload && payload.turnstileToken ? clampStr(payload.turnstileToken, 2048) : '';

    // Option A: Validated Formspree endpoint only
    if (s.formProvider === 'formspree' && isSafeFormspreeEndpoint(s.formEndpoint)) {
      try {
        const bodyObj = {
          Ad_Soyad: lead.fullName,
          Firma: lead.company,
          Eposta: lead.email,
          Telefon: lead.phone,
          Hizmet: lead.serviceInterest,
          Kaynak: lead.source,
          Hesaplama_Ozeti: lead.metricsSummary,
          Mesaj: lead.message,
        };
        if (turnstileToken) bodyObj['cf-turnstile-response'] = turnstileToken;
        const res = await fetch(s.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(bodyObj),
        });
        remoteDelivered = res.ok;
        if (!res.ok) remoteError = 'Formspree yanıt hatası';
      } catch {
        remoteError = 'Bağlantı hatası';
      }
    }

    // Option B: Web3Forms official API endpoint
    if (s.formProvider === 'web3forms' && s.web3FormsKey) {
      try {
        const bodyObj = {
          access_key: clampStr(s.web3FormsKey, 100),
          subject: `[LIMCO Talep] ${lead.company} — ${lead.serviceInterest}`,
          from_name: lead.fullName,
          email: lead.email,
          replyto: lead.email,
          Firma: lead.company,
          Telefon: lead.phone,
          Hizmet: lead.serviceInterest,
          Kaynak: lead.source,
          message: lead.message,
        };
        if (lead.metricsSummary) bodyObj.Hesaplama_Ozeti = lead.metricsSummary;
        if (turnstileToken) bodyObj['cf-turnstile-response'] = turnstileToken;
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(bodyObj),
        });
        const data = await res.json().catch(() => null);
        remoteDelivered = Boolean(res.ok && (!data || data.success !== false));
        if (!remoteDelivered) remoteError = (data && data.message) || 'E-posta servisi yanıt hatası';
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

    return { blocked: false, lead, remoteDelivered, remoteError, mailtoUrl, whatsappUrl };
  }

  global.LimcoStore = {
    MEDIA_LIBRARY,
    slugifyTr,
    formatDateTr,
    escapeHtml,
    sanitizeUrl,
    isSafeFormspreeEndpoint,
    stripDangerousKeys,
    sanitizeState,
    loadState,
    saveState,
    resetState,
    buildJsonLd,
    syncSeoHead,
    downloadFile,
    submitLead,
  };
})(window);
