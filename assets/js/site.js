/**
 * LIMCO Mühendislik — Public Site Controller (Pure Vanilla JS, GitHub Pages Ready)
 */
(function () {
  'use strict';

  const Store = window.LimcoStore;
  if (!Store) return;

  const esc = Store.escapeHtml;
  const fmtInt = (n) => Math.round(Number(n) || 0).toLocaleString('tr-TR');

  let state = null;
  let activeSlides = [];
  let slideIdx = 0;
  let sliderPaused = false;
  let sliderTimer = null;

  let calcMode = 'carbon';
  let lastCalcSummary = '';
  let activeBlogCat = 'Tümü';
  let activeServiceForModal = null;
  const pageOpenedAt = Date.now();
  const verifiers = {};

  function randomInt(min, max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return min + (arr[0] % (max - min + 1));
    }
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  let turnstileLoadPromise = null;
  function loadTurnstileApi() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (turnstileLoadPromise) return turnstileLoadPromise;
    turnstileLoadPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.defer = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => reject(new Error('Turnstile yüklenemedi'));
      document.head.appendChild(s);
    });
    return turnstileLoadPromise;
  }

  function setupHumanVerifier(prefix, theme) {
    const qEl = document.getElementById(`${prefix}-verify-question`);
    const aEl = document.getElementById(`${prefix}-verify-answer`);
    const rEl = document.getElementById(`${prefix}-verify-refresh`);
    const boxEl = document.getElementById(`${prefix}-verify-box`);
    const tsWrap = document.getElementById(`${prefix}-turnstile-wrap`);

    const v = {
      expected: 0,
      turnstileMode: false,
      turnstileToken: '',
      widgetId: null,
      refresh() {
        const a = randomInt(2, 9);
        const b = randomInt(1, 9);
        v.expected = a + b;
        if (qEl) qEl.textContent = `${a} + ${b} = ?`;
        if (aEl) aEl.value = '';
      },
      validate() {
        if (v.turnstileMode) {
          if (!v.turnstileToken) {
            return { ok: false, error: 'Lütfen güvenlik doğrulamasını (Cloudflare Turnstile) tamamlayın.' };
          }
          return { ok: true, token: v.turnstileToken };
        }
        const entered = String(aEl?.value || '').trim();
        if (!entered || Number(entered) !== v.expected) {
          v.refresh();
          return { ok: false, error: 'Güvenlik doğrulama işlemi hatalı. Lütfen yeni işlemi yanıtlayın.' };
        }
        return { ok: true, token: '' };
      },
      resetAfterSubmit() {
        if (v.turnstileMode && window.turnstile && v.widgetId !== null) {
          v.turnstileToken = '';
          window.turnstile.reset(v.widgetId);
        } else {
          v.refresh();
        }
      },
    };

    v.refresh();
    if (rEl) rEl.addEventListener('click', () => v.refresh());

    const siteKey = String(state?.settings?.turnstileSiteKey || '').trim();
    if (siteKey && tsWrap) {
      loadTurnstileApi()
        .then((ts) => {
          if (!ts) return;
          v.turnstileMode = true;
          if (boxEl) boxEl.style.display = 'none';
          if (aEl) aEl.removeAttribute('required');
          tsWrap.style.display = 'block';
          v.widgetId = ts.render(tsWrap, {
            sitekey: siteKey,
            theme: theme || 'light',
            callback: (tok) => {
              v.turnstileToken = tok || '';
            },
            'expired-callback': () => {
              v.turnstileToken = '';
            },
            'error-callback': () => {
              v.turnstileToken = '';
            },
          });
        })
        .catch(() => {
          // Gracefully fall back to built-in math challenge
          v.turnstileMode = false;
        });
    }

    verifiers[prefix] = v;
    return v;
  }

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  /* 1. Sync Brand Settings into DOM */
  function syncSettingsDom() {
    const s = state.settings;
    const cleanPhone = String(s.phone || '+90 532 393 53 87').replace(/[^\d+]/g, '');
    const cleanWa = String(s.whatsappNumber || '905323935387').replace(/\D+/g, '');
    const fullAddress = `${s.address}, ${s.city}, ${s.country}`;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };

    setText('proof-exp', `${s.founderExperienceYears || '10+'} Yıl`);
    setText('contact-address-text', fullAddress);
    setText('contact-area-text', s.serviceArea);
    setText('footer-brand', s.brandName);
    setText('footer-slogan', s.slogan);
    setText('footer-address', fullAddress);
    setText('footer-year', String(new Date().getFullYear()));

    ['contact-phone-link', 'footer-phone'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = s.phone;
        el.href = `tel:${cleanPhone}`;
      }
    });
    ['contact-email-link', 'footer-email'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = s.email;
        el.href = `mailto:${s.email}`;
      }
    });

    const waBtn = document.getElementById('direct-whatsapp-btn');
    if (waBtn) {
      waBtn.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        'Merhaba LIMCO Mühendislik, danışmanlık hizmetleriniz hakkında bilgi almak istiyorum.'
      )}`;
    }
    const mailBtn = document.getElementById('direct-mailto-btn');
    if (mailBtn) {
      mailBtn.href = `mailto:${encodeURIComponent(s.email)}?subject=${encodeURIComponent('LIMCO Teklif Talebi')}`;
    }

    const hint = document.getElementById('cf-delivery-hint');
    if (hint) {
      if (s.formProvider === 'formspree' && s.formEndpoint) {
        hint.textContent = 'Form gönderimleri otomatik olarak tanımlı Formspree adresine iletilir.';
      } else if (s.formProvider === 'web3forms' && s.web3FormsKey) {
        hint.textContent = 'Form gönderimleri otomatik olarak tanımlı Web3Forms servisine iletilir.';
      } else {
        hint.textContent = 'Gönderim sonrası talebiniz kaydedilir ve tek tıkla e-posta / WhatsApp ile iletilir.';
      }
    }

    const socialWrap = document.getElementById('contact-social-links');
    const socialBlock = document.getElementById('contact-social-block');
    if (socialWrap) {
      const social = s.social || {};
      const items = [
        {
          key: 'linkedin',
          label: 'LinkedIn',
          icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>',
        },
        {
          key: 'instagram',
          label: 'Instagram',
          icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
        },
      ]
        .map((item) => ({
          ...item,
          url: Store.sanitizeUrl(social[item.key], { fallback: '' }),
        }))
        .filter((item) => item.url && item.url.startsWith('https://'));

      if (items.length) {
        if (socialBlock) socialBlock.style.display = 'block';
        socialWrap.innerHTML = items
          .map(
            (item) => `
            <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="social-link-btn" aria-label="LIMCO Mühendislik ${esc(item.label)}">
              ${item.icon}
              <span>${esc(item.label)}</span>
            </a>`
          )
          .join('');
      } else if (socialBlock) {
        socialBlock.style.display = 'none';
      }
    }
  }

  /* 2. Hero Slider */
  function renderSlider() {
    activeSlides = (state.slides || [])
      .filter((sl) => sl.active !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    if (!activeSlides.length) return;
    slideIdx = Math.min(slideIdx, activeSlides.length - 1);

    const bgWrap = document.getElementById('hero-slides-bg');
    const tabsWrap = document.getElementById('hero-tabs');
    if (!bgWrap || !tabsWrap) return;

    bgWrap.innerHTML = activeSlides
      .map(
        (sl, i) => `
        <div class="hero-slide-bg ${i === slideIdx ? 'active' : ''}" data-slide-bg="${i}">
          <img src="${esc(Store.sanitizeUrl(sl.imageUrl, { fallback: './assets/images/hero-sustainability.jpg' }))}" alt="${esc(sl.imageAlt || sl.title)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />
        </div>`
      )
      .join('');

    tabsWrap.innerHTML = activeSlides
      .map(
        (sl, i) => `
        <button type="button" class="hero-tab-btn ${i === slideIdx ? 'active' : ''}" data-slide-tab="${i}" role="tab" aria-selected="${i === slideIdx}">
          <div class="hero-tab-bar"><div class="hero-tab-bar-fill"></div></div>
          <div class="hero-tab-label">
            <span class="hero-tab-num">0${i + 1}</span>
            <span class="hero-tab-title">${esc(sl.title)}</span>
          </div>
        </button>`
      )
      .join('');

    tabsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slide-tab]');
      if (!btn) return;
      goToSlide(Number(btn.dataset.slideTab));
    });

    updateSlideView();
    startSliderAutoplay();
  }

  function updateSlideView() {
    const sl = activeSlides[slideIdx];
    if (!sl) return;

    qsa('[data-slide-bg]').forEach((el, i) => el.classList.toggle('active', i === slideIdx));
    qsa('[data-slide-tab]').forEach((el, i) => {
      el.classList.toggle('active', i === slideIdx);
      el.setAttribute('aria-selected', String(i === slideIdx));
    });

    const kicker = document.getElementById('hero-kicker');
    const title = document.getElementById('hero-title');
    const subtitle = document.getElementById('hero-subtitle');
    const cta = document.getElementById('hero-cta');
    const std = document.getElementById('hero-std-ref');
    const counter = document.getElementById('hero-counter');

    if (kicker) kicker.textContent = sl.kicker || '';
    if (title) title.textContent = sl.title || '';
    if (subtitle) subtitle.textContent = sl.subtitle || '';
    if (cta) {
      cta.textContent = sl.ctaLabel || 'Teklif Al';
      const target = String(sl.ctaTarget || 'iletisim').replace(/^#/, '');
      cta.href = `#${target}`;
    }
    if (std) std.textContent = sl.standardRef || '';
    if (counter) counter.textContent = `0${slideIdx + 1} / 0${activeSlides.length}`;
  }

  function goToSlide(next) {
    if (!activeSlides.length) return;
    slideIdx = (next + activeSlides.length) % activeSlides.length;
    updateSlideView();
    if (!sliderPaused) startSliderAutoplay();
  }

  function startSliderAutoplay() {
    clearInterval(sliderTimer);
    if (sliderPaused || activeSlides.length < 2) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sliderTimer = setInterval(() => goToSlide(slideIdx + 1), 6500);
  }

  function bindSliderControls() {
    const prev = document.getElementById('hero-prev');
    const next = document.getElementById('hero-next');
    const toggle = document.getElementById('hero-play-toggle');

    if (prev) prev.addEventListener('click', () => goToSlide(slideIdx - 1));
    if (next) next.addEventListener('click', () => goToSlide(slideIdx + 1));
    if (toggle) {
      toggle.addEventListener('click', () => {
        sliderPaused = !sliderPaused;
        toggle.setAttribute('aria-label', sliderPaused ? 'Otomatik geçişi başlat' : 'Otomatik geçişi durdur');
        toggle.innerHTML = sliderPaused
          ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>'
          : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
        if (sliderPaused) clearInterval(sliderTimer);
        else startSliderAutoplay();
      });
    }
  }

  /* 3. Services Grid & Detail Modal */
  function renderServices() {
    const grid = document.getElementById('services-grid');
    if (!grid) return;

    grid.innerHTML = (state.services || [])
      .map(
        (srv, idx) => `
        <article class="service-card ${idx === 0 ? 'primary' : ''}" tabindex="0" role="button" data-service-id="${esc(srv.id)}">
          <div>
            <div class="service-meta-row">
              <span class="font-mono">${esc(srv.number || '0' + (idx + 1))}</span>
              <span>${esc(srv.standard)}</span>
            </div>
            <h3>${esc(srv.title)}</h3>
            <p>${esc(srv.shortDescription)}</p>
          </div>
          <div class="service-card-foot">
            <span>${esc((srv.sectors || []).slice(0, 3).join(' · '))}</span>
            <span class="service-cta-link">Detaylar →</span>
          </div>
        </article>`
      )
      .join('');

    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-service-id]');
      if (card) openServiceModal(card.dataset.serviceId);
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-service-id]');
        if (card) {
          e.preventDefault();
          openServiceModal(card.dataset.serviceId);
        }
      }
    });
  }

  function openServiceModal(id) {
    const srv = (state.services || []).find((x) => x.id === id);
    if (!srv) return;
    activeServiceForModal = srv;

    document.getElementById('srv-modal-std').textContent = `${srv.number || ''} · ${srv.standard}`;
    document.getElementById('srv-modal-title').textContent = srv.title;
    document.getElementById('srv-modal-sectors').textContent = `Sektörler: ${(srv.sectors || []).join(', ')}`;

    const delivItems = (srv.deliverables || [])
      .map((d) => `<li style="margin-bottom: 8px; color: var(--ink-secondary);">${esc(d)}</li>`)
      .join('');

    document.getElementById('srv-modal-body').innerHTML = `
      <div class="aeo-box" style="margin-bottom: 20px;">
        <div style="font-size: 11.5px; font-weight: 700; color: var(--limco-800); margin-bottom: 5px;">KISA TEKNİK TANIM (AEO)</div>
        <p style="font-size: 14px; color: var(--ink); line-height: 1.65;">${esc(srv.aeoDirectAnswer)}</p>
      </div>
      <p style="font-size: 15px; color: var(--ink-secondary); line-height: 1.7; margin-bottom: 22px;">${esc(srv.fullDescription)}</p>
      <h4 style="font-size: 15px; font-weight: 700; margin-bottom: 10px;">Teslim Edilen Mühendislik Çıktıları</h4>
      <ul style="padding-left: 20px; margin: 0; font-size: 14px; line-height: 1.6;">${delivItems}</ul>
    `;

    openModal('service-modal');
  }

  /* 4. Interactive Carbon & Water Calculator */
  function updateCalculator() {
    const kicker = document.getElementById('calc-result-kicker');
    const primaryVal = document.getElementById('calc-primary-value');
    const primaryUnit = document.getElementById('calc-primary-unit');
    const metricsList = document.getElementById('calc-metrics-list');
    const barTitle = document.getElementById('calc-bar-title');
    const barTotal = document.getElementById('calc-bar-total');
    const b1 = document.getElementById('scope-bar-1');
    const b2 = document.getElementById('scope-bar-2');
    const b3 = document.getElementById('scope-bar-3');
    const legend = document.getElementById('calc-legend');

    if (calcMode === 'carbon') {
      const elec = Math.max(0, Number(document.getElementById('calc-electricity').value) || 0);
      const gas = Math.max(0, Number(document.getElementById('calc-gas').value) || 0);
      const diesel = Math.max(0, Number(document.getElementById('calc-diesel').value) || 0);
      const sectorK = Math.max(0.05, Number(document.getElementById('calc-sector').value) || 0.2);

      const scope1 = gas * 0.00202 + diesel * 0.00268;
      const scope2 = elec * 0.44;
      const scope3 = (scope1 + scope2) * sectorK;
      const total = scope1 + scope2 + scope3;
      const safeTotal = total || 1;
      const p1 = (scope1 / safeTotal) * 100;
      const p2 = (scope2 / safeTotal) * 100;
      const p3 = (scope3 / safeTotal) * 100;
      const cbamRefEur = (scope1 + scope2) * 85;
      const treesNeeded = total * 45;

      kicker.textContent = 'TAHMİNİ YILLIK KURUMSAL KARBON AYAK İZİ';
      primaryVal.textContent = fmtInt(total);
      primaryUnit.textContent = 'tCO₂e / yıl';
      barTitle.textContent = 'Emisyon Dağılımı (Kapsam 1 · 2 · 3)';
      barTotal.textContent = `${fmtInt(total)} tCO₂e`;
      b1.style.width = `${p1.toFixed(1)}%`;
      b2.style.width = `${p2.toFixed(1)}%`;
      b3.style.width = `${p3.toFixed(1)}%`;

      legend.innerHTML = `
        <span><strong>Kapsam 1 (Doğrudan):</strong> ${fmtInt(scope1)} tCO₂e (${p1.toFixed(0)}%)</span>
        <span><strong>Kapsam 2 (Elektrik):</strong> ${fmtInt(scope2)} tCO₂e (${p2.toFixed(0)}%)</span>
        <span><strong>Kapsam 3 (Değer Zinciri):</strong> ${fmtInt(scope3)} tCO₂e (${p3.toFixed(0)}%)</span>
      `;

      metricsList.innerHTML = `
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">Kapsam 1 + 2 (Doğrulama Çekirdeği)</span><strong>${fmtInt(scope1 + scope2)} tCO₂e</strong></div>
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">SKDM Referans Karbon Değeri (€85/t)</span><strong>~€${fmtInt(cbamRefEur)}</strong></div>
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">Yıllık Dengeleme Eşdeğeri</span><strong>${fmtInt(treesNeeded)} yetişkin ağaç</strong></div>
      `;

      lastCalcSummary = `Karbon Ön Analizi: ${fmtInt(total)} tCO₂e/yıl (Kapsam 1: ${fmtInt(scope1)} · Kapsam 2: ${fmtInt(scope2)} · Kapsam 3: ${fmtInt(scope3)})`;
    } else {
      const proc = Math.max(0, Number(document.getElementById('calc-water-process').value) || 0);
      const well = Math.max(0, Number(document.getElementById('calc-water-well').value) || 0);
      const rec = Math.min(90, Math.max(0, Number(document.getElementById('calc-water-recycle').value) || 0));
      const stress = Math.max(1, Number(document.getElementById('calc-water-basin').value) || 1.45);

      const gross = proc + well;
      const saved = gross * (rec / 100);
      const net = gross - saved;
      const stressWeighted = net * stress;
      const safeG = gross || 1;
      const pProc = ((proc * (1 - rec / 100)) / safeG) * 100;
      const pWell = ((well * (1 - rec / 100)) / safeG) * 100;
      const pSaved = (saved / safeG) * 100;

      kicker.textContent = 'TAHMİNİ HAVZA AĞIRLIKLI SU AYAK İZİ';
      primaryVal.textContent = fmtInt(stressWeighted);
      primaryUnit.textContent = 'm³-eq / yıl';
      barTitle.textContent = 'Su Dengesi Dağılımı (Proses · Yeraltı · Geri Kazanım)';
      barTotal.textContent = `${fmtInt(net)} m³ net`;
      b1.style.width = `${pProc.toFixed(1)}%`;
      b2.style.width = `${pWell.toFixed(1)}%`;
      b3.style.width = `${pSaved.toFixed(1)}%`;

      legend.innerHTML = `
        <span><strong>Net Şebeke/Proses:</strong> ${fmtInt(proc * (1 - rec / 100))} m³</span>
        <span><strong>Net Yeraltı Suyu:</strong> ${fmtInt(well * (1 - rec / 100))} m³</span>
        <span><strong>Geri Kazanılan:</strong> ${fmtInt(saved)} m³ (${rec}%)</span>
      `;

      metricsList.innerHTML = `
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">Toplam Brüt Su Çekimi</span><strong>${fmtInt(gross)} m³/yıl</strong></div>
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">Geri Kazanım Sonrası Net Tüketim</span><strong>${fmtInt(net)} m³/yıl</strong></div>
        <div class="calc-metric-row"><span style="color: rgba(255,255,255,0.75);">Havza Stres Çarpanı</span><strong>${stress.toFixed(2)}x</strong></div>
      `;

      lastCalcSummary = `Su Ayak İzi Ön Analizi: ${fmtInt(stressWeighted)} m³-eq/yıl (Brüt: ${fmtInt(gross)} m³ · Net: ${fmtInt(net)} m³ · Geri Kazanım: %${rec})`;
    }
  }

  function bindCalculator() {
    const btnCarbon = document.getElementById('calc-mode-carbon');
    const btnWater = document.getElementById('calc-mode-water');
    const cWrap = document.getElementById('calc-carbon-inputs');
    const wWrap = document.getElementById('calc-water-inputs');

    const switchMode = (mode) => {
      calcMode = mode;
      btnCarbon.classList.toggle('active', mode === 'carbon');
      btnCarbon.setAttribute('aria-selected', String(mode === 'carbon'));
      btnWater.classList.toggle('active', mode === 'water');
      btnWater.setAttribute('aria-selected', String(mode === 'water'));
      cWrap.style.display = mode === 'carbon' ? 'block' : 'none';
      wWrap.style.display = mode === 'water' ? 'block' : 'none';
      updateCalculator();
    };

    if (btnCarbon) btnCarbon.addEventListener('click', () => switchMode('carbon'));
    if (btnWater) btnWater.addEventListener('click', () => switchMode('water'));

    [
      'calc-electricity',
      'calc-gas',
      'calc-diesel',
      'calc-sector',
      'calc-water-process',
      'calc-water-well',
      'calc-water-recycle',
      'calc-water-basin',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateCalculator);
    });

    const calcForm = document.getElementById('calc-lead-form');
    if (calcForm) {
      const calcVerifier = setupHumanVerifier('calc', 'dark');
      calcForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('calc-lead-name').value.trim();
        const company = document.getElementById('calc-lead-company').value.trim();
        const email = document.getElementById('calc-lead-email').value.trim();
        const phone = document.getElementById('calc-lead-phone').value.trim();
        const feedback = document.getElementById('calc-lead-feedback');

        if (!name || !company || !email.includes('@')) {
          feedback.innerHTML = '<div class="notice-error" style="margin-top:8px;">Lütfen ad soyad, firma ve geçerli bir e-posta girin.</div>';
          return;
        }

        const check = calcVerifier.validate();
        if (!check.ok) {
          feedback.innerHTML = `<div class="notice-error" style="margin-top:8px;">${esc(check.error)}</div>`;
          return;
        }

        const result = await Store.submitLead(state, {
          fullName: name,
          company,
          email,
          phone,
          honeypot: document.getElementById('calc-hp')?.value || '',
          formOpenedAt: pageOpenedAt,
          turnstileToken: check.token,
          serviceInterest: calcMode === 'carbon' ? 'Karbon Ayak İzi Analizi' : 'Su Ayak İzi Analizi',
          source: calcMode === 'carbon' ? 'Karbon Hesaplayıcı' : 'Su Hesaplayıcı',
          message: 'Web sitesi ön hesaplama aracı üzerinden kapsamlı analiz ve teklif talep edildi.',
          metricsSummary: lastCalcSummary,
        });

        if (result.blocked) {
          if (result.reason === 'rate_limit') {
            feedback.innerHTML = `<div class="notice-error" style="margin-top:8px;">Lütfen yeni gönderim için ${esc(result.waitSec)} saniye bekleyin.</div>`;
          } else if (result.reason === 'too_fast') {
            feedback.innerHTML = '<div class="notice-error" style="margin-top:8px;">Lütfen bilgileri kontrol edip birkaç saniye sonra tekrar deneyin.</div>';
          }
          return;
        }

        feedback.innerHTML = `
          <div style="margin-top: 10px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.24); border-radius: 10px; padding: 12px; font-size: 12.5px; color: #fff;">
            <div style="font-weight: 700; margin-bottom: 6px;">${
              result.remoteDelivered
                ? 'Talebiniz başarıyla iletildi.'
                : 'Ön hesaplama talebiniz hazırlandı.'
            }</div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
              <a href="${esc(Store.sanitizeUrl(result.mailtoUrl, { allowMailto: true }))}" class="btn btn-white btn-sm">E-posta İle Gönder</a>
              <a href="${esc(Store.sanitizeUrl(result.whatsappUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">WhatsApp İle Gönder</a>
            </div>
          </div>
        `;
        calcForm.reset();
        calcVerifier.resetAfterSubmit();
      });
    }

    updateCalculator();
  }

  /* 5. Editorial Blog & Reader Modal */
  function getPublishedPosts() {
    return (state.posts || [])
      .filter((p) => p.status === 'published')
      .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
  }

  function renderBlogCategories() {
    const wrap = document.getElementById('blog-categories');
    if (!wrap) return;
    const posts = getPublishedPosts();
    const cats = ['Tümü', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))];

    wrap.innerHTML = cats
      .map(
        (cat) => `
        <button type="button" class="seg-btn seg-btn-light ${cat === activeBlogCat ? 'active' : ''}" data-blog-cat="${esc(cat)}" role="tab" aria-selected="${cat === activeBlogCat}">
          ${esc(cat)}
        </button>`
      )
      .join('');
  }

  function renderBlogPosts() {
    const container = document.getElementById('blog-container');
    if (!container) return;
    const query = (document.getElementById('blog-search')?.value || '').trim().toLowerCase();

    const filtered = getPublishedPosts().filter((p) => {
      const catOk = activeBlogCat === 'Tümü' || p.category === activeBlogCat;
      if (!catOk) return false;
      if (!query) return true;
      const hay = `${p.title} ${p.excerpt} ${p.aeoSummary} ${p.category} ${(p.geoKeywords || []).join(' ')}`.toLowerCase();
      return hay.includes(query);
    });

    if (!filtered.length) {
      container.innerHTML = `
        <div style="padding: 40px; text-align: center; background: var(--canvas); border: 1px solid var(--border); border-radius: var(--radius-lg); color: var(--ink-muted);">
          Arama kriterlerinize uygun yayın bulunamadı.
        </div>`;
      return;
    }

    const featured = filtered.find((p) => p.featured) || filtered[0];
    const rest = filtered.filter((p) => p.id !== featured.id);

    const featuredHtml = `
      <article class="blog-featured" tabindex="0" role="button" data-post-id="${esc(featured.id)}">
        <div class="blog-featured-img">
          <img src="${esc(Store.sanitizeUrl(featured.imageUrl, { fallback: './assets/images/blog-cbam.jpg' }))}" alt="${esc(featured.imageAlt || featured.title)}" loading="lazy" />
        </div>
        <div class="blog-featured-body">
          <div>
            <div class="meta-line">
              <span class="meta-cat">${esc(featured.category)}</span>
              <span>·</span>
              <span>${esc(Store.formatDateTr(featured.publishedAt))}</span>
              <span>·</span>
              <span>${esc(featured.readTimeMinutes || 5)} dk okuma</span>
            </div>
            <h3 style="font-size: clamp(1.35rem, 2.2vw, 1.8rem); font-weight: 700; margin-bottom: 12px;">${esc(featured.title)}</h3>
            <p style="font-size: 15px; color: var(--ink-muted); line-height: 1.65; margin-bottom: 18px;">${esc(featured.excerpt)}</p>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 16px; border-top: 1px solid var(--border-subtle); font-size: 13px;">
            <span style="color: var(--ink-muted);">${esc(featured.author)}</span>
            <span style="font-weight: 700; color: var(--limco-800);">Rehberi Oku →</span>
          </div>
        </div>
      </article>
    `;

    const gridHtml = rest.length
      ? `<div class="blog-grid">${rest
          .map(
            (p) => `
          <article class="blog-card" tabindex="0" role="button" data-post-id="${esc(p.id)}">
            <div class="blog-card-img">
              <img src="${esc(Store.sanitizeUrl(p.imageUrl, { fallback: './assets/images/blog-cbam.jpg' }))}" alt="${esc(p.imageAlt || p.title)}" loading="lazy" />
            </div>
            <div class="blog-card-body">
              <div>
                <div class="meta-line">
                  <span class="meta-cat">${esc(p.category)}</span>
                  <span>·</span>
                  <span>${esc(Store.formatDateTr(p.publishedAt))}</span>
                </div>
                <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 10px;">${esc(p.title)}</h3>
                <p style="font-size: 14px; color: var(--ink-muted); line-height: 1.6; margin-bottom: 16px;">${esc(p.excerpt)}</p>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 12.5px; padding-top: 12px; border-top: 1px solid var(--border-subtle);">
                <span style="color: var(--ink-muted);">${esc(p.readTimeMinutes || 5)} dk okuma</span>
                <span style="font-weight: 700; color: var(--limco-800);">Oku →</span>
              </div>
            </div>
          </article>`
          )
          .join('')}</div>`
      : '';

    container.innerHTML = featuredHtml + gridHtml;
  }

  function openBlogModal(postId) {
    const p = (state.posts || []).find((x) => x.id === postId);
    if (!p) return;

    document.getElementById('blog-modal-meta').textContent = `${p.category} · ${Store.formatDateTr(p.publishedAt)} · ${p.readTimeMinutes || 5} dk`;

    const paragraphs = (Array.isArray(p.content) ? p.content : String(p.content || '').split('\n\n'))
      .filter(Boolean)
      .map((para) => `<p style="font-size: 15.5px; color: var(--ink-secondary); line-height: 1.75; margin-bottom: 16px;">${esc(para)}</p>`)
      .join('');

    const faqsHtml =
      p.faqs && p.faqs.length
        ? `<div style="margin-top: 26px; padding-top: 20px; border-top: 1px solid var(--border);">
            <h4 style="font-size: 16px; font-weight: 700; margin-bottom: 12px;">Makale İle İlgili Sık Sorulanlar</h4>
            ${p.faqs
              .map(
                (f) => `
              <div style="margin-bottom: 14px;">
                <div style="font-size: 14.5px; font-weight: 700; color: var(--ink);">${esc(f.question)}</div>
                <div style="font-size: 14px; color: var(--ink-muted); margin-top: 4px;">${esc(f.answer)}</div>
              </div>`
              )
              .join('')}
          </div>`
        : '';

    document.getElementById('blog-modal-body').innerHTML = `
      <h2 id="blog-modal-title" style="font-size: clamp(1.45rem, 2.5vw, 2rem); font-weight: 700; margin-bottom: 16px;">${esc(p.title)}</h2>
      <div style="border-radius: 12px; overflow: hidden; margin-bottom: 20px; aspect-ratio: 16/9; background: var(--limco-800);">
        <img src="${esc(Store.sanitizeUrl(p.imageUrl, { fallback: './assets/images/blog-cbam.jpg' }))}" alt="${esc(p.imageAlt || p.title)}" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
      ${
        p.aeoSummary
          ? `<div class="aeo-box" style="margin-bottom: 22px;">
              <div style="font-size: 11.5px; font-weight: 700; color: var(--limco-800); margin-bottom: 5px;">YÖNETİCİ ÖZETİ / DOĞRUDAN YANIT (AEO)</div>
              <p style="font-size: 14.5px; color: var(--ink); line-height: 1.65;">${esc(p.aeoSummary)}</p>
            </div>`
          : ''
      }
      ${paragraphs}
      ${faqsHtml}
      <div style="margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--border-subtle); font-size: 12px; color: var(--ink-muted);">
        Yazar: <strong>${esc(p.author)}</strong> (${esc(p.authorRole || 'LIMCO Mühendislik')}) · Etiketler: ${esc((p.geoKeywords || []).join(' · '))}
      </div>
    `;

    openModal('blog-modal');
  }

  function bindBlogEvents() {
    const catWrap = document.getElementById('blog-categories');
    const searchInput = document.getElementById('blog-search');
    const container = document.getElementById('blog-container');

    if (catWrap) {
      catWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-blog-cat]');
        if (!btn) return;
        activeBlogCat = btn.dataset.blogCat;
        renderBlogCategories();
        renderBlogPosts();
      });
    }
    if (searchInput) {
      searchInput.addEventListener('input', renderBlogPosts);
    }
    if (container) {
      container.addEventListener('click', (e) => {
        const card = e.target.closest('[data-post-id]');
        if (card) openBlogModal(card.dataset.postId);
      });
      container.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const card = e.target.closest('[data-post-id]');
          if (card) {
            e.preventDefault();
            openBlogModal(card.dataset.postId);
          }
        }
      });
    }
  }

  /* 6. AEO FAQ Accordion */
  function renderFaqs() {
    const list = document.getElementById('faq-list');
    if (!list) return;
    const sorted = [...(state.faqs || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

    list.innerHTML = sorted
      .map(
        (f, i) => `
        <div class="faq-item">
          <button type="button" class="faq-q-btn" data-faq-toggle aria-expanded="${i === 0 ? 'true' : 'false'}">
            <div>
              <div style="font-size: 11.5px; font-weight: 700; color: var(--limco-800); margin-bottom: 4px;">${esc(f.category)}</div>
              <div style="font-size: 16px; font-weight: 700; line-height: 1.4;">${esc(f.question)}</div>
            </div>
            <span class="font-mono" data-faq-icon style="font-size: 18px; color: var(--limco-800); flex-shrink: 0;">${i === 0 ? '−' : '+'}</span>
          </button>
          <div class="faq-a" style="display: ${i === 0 ? 'block' : 'none'};">${esc(f.answer)}</div>
        </div>`
      )
      .join('');

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-faq-toggle]');
      if (!btn) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const ans = btn.nextElementSibling;
      const icon = btn.querySelector('[data-faq-icon]');
      btn.setAttribute('aria-expanded', String(!expanded));
      if (ans) ans.style.display = expanded ? 'none' : 'block';
      if (icon) icon.textContent = expanded ? '+' : '−';
    });
  }

  /* 7. Backend-Free Contact & Quote Form */
  function bindContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const cfVerifier = setupHumanVerifier('cf', 'light');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('cf-name').value.trim();
      const company = document.getElementById('cf-company').value.trim();
      const email = document.getElementById('cf-email').value.trim();
      const phone = document.getElementById('cf-phone').value.trim();
      const serviceInterest = document.getElementById('cf-service').value;
      const message = document.getElementById('cf-message').value.trim();
      const feedback = document.getElementById('cf-feedback');
      const submitBtn = document.getElementById('cf-submit-btn');

      if (!fullName || !company || !email.includes('@') || message.length < 8) {
        feedback.innerHTML =
          '<div class="notice-error">Lütfen ad soyad, firma adı, geçerli bir e-posta ve kısa bir talep mesajı girin.</div>';
        return;
      }

      const check = cfVerifier.validate();
      if (!check.ok) {
        feedback.innerHTML = `<div class="notice-error">${esc(check.error)}</div>`;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Hazırlanıyor...';

      const result = await Store.submitLead(state, {
        fullName,
        company,
        email,
        phone,
        honeypot: document.getElementById('cf-hp')?.value || '',
        formOpenedAt: pageOpenedAt,
        turnstileToken: check.token,
        serviceInterest,
        source: 'İletişim Formu',
        message,
      });

      submitBtn.disabled = false;
      submitBtn.textContent = 'Teklif Talebini Gönder';

      if (result.blocked) {
        if (result.reason === 'rate_limit') {
          feedback.innerHTML = `<div class="notice-error">Lütfen yeni bir talep göndermeden önce ${esc(result.waitSec)} saniye bekleyin.</div>`;
        } else if (result.reason === 'too_fast') {
          feedback.innerHTML = '<div class="notice-error">Lütfen formu kontrol edip birkaç saniye sonra tekrar gönderin.</div>';
        }
        return;
      }

      const statusNote = result.remoteDelivered
        ? 'Talebiniz tanımlı form servisine otomatik olarak ulaştırıldı ve yerel kayda alındı.'
        : 'Talebiniz kaydedildi. Doğrudan iletişim için aşağıdaki tek tık E-posta veya WhatsApp butonlarından anında gönderebilirsiniz:';

      feedback.innerHTML = `
        <div class="notice-success">
          <div style="font-weight: 700; margin-bottom: 6px;">Teşekkürler, ${esc(fullName)}.</div>
          <p style="margin-bottom: 12px;">${esc(statusNote)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="${esc(Store.sanitizeUrl(result.mailtoUrl, { allowMailto: true }))}" class="btn btn-primary btn-sm">E-posta İle Gönder (${esc(state.settings.email)})</a>
            <a href="${esc(Store.sanitizeUrl(result.whatsappUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">WhatsApp İle Gönder</a>
          </div>
        </div>
      `;
      form.reset();
      cfVerifier.resetAfterSubmit();
    });
  }

  /* 8. Modals & Creative Site Compass */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    if (!qsa('.modal-backdrop.open').length) {
      document.body.style.overflow = '';
    }
  }

  function closeAllModals() {
    qsa('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  function renderCompassResults(query) {
    const wrap = document.getElementById('compass-results');
    if (!wrap) return;
    const q = String(query || '').trim().toLowerCase();

    const chapters = [
      { title: 'Giriş & Öne Çıkanlar', desc: 'Hero slider ve temel uzmanlık özeti', target: '#giris' },
      { title: 'Hizmetlerimiz (6 Mühendislik Alanı)', desc: 'ISO 14064-1, SKDM, ISO 14046, Yeşil OSB, TSRS', target: '#hizmetler' },
      { title: 'Karbon & Su Ayak İzi Hesaplayıcı', desc: 'Tesis bazlı anlık ön tahmin aracı', target: '#hesaplayici' },
      { title: 'Kurumsal & Hakkımızda', desc: 'LIMCO yaklaşımı, vizyon, misyon ve metodoloji', target: './hakkimizda.html' },
      { title: 'Mevzuat & Bilgi Merkezi (Blog)', desc: 'Güncel standart ve CBAM rehberleri', target: '#blog' },
      { title: 'Sık Sorulan Sorular (AEO)', desc: 'Mevzuat ve belgelendirme yanıtları', target: '#sss' },
      { title: 'İletişim & Ücretsiz Ön Analiz', desc: 'Teklif formu, WhatsApp ve Diyarbakır merkez', target: '#iletisim' },
    ].filter((c) => !q || `${c.title} ${c.desc}`.toLowerCase().includes(q));

    const services = (state.services || []).filter(
      (s) => !q || `${s.title} ${s.standard} ${s.shortDescription}`.toLowerCase().includes(q)
    );
    const posts = getPublishedPosts().filter(
      (p) => !q || `${p.title} ${p.category} ${p.excerpt}`.toLowerCase().includes(q)
    );

    let html = '';
    if (chapters.length) {
      html += `<div style="font-size:11px;font-weight:700;color:var(--ink-muted);margin:6px 0 8px;">SAYFA BÖLÜMLERİ</div>`;
      html += chapters
        .map(
          (c) => `
          <a href="${esc(Store.sanitizeUrl(c.target))}" data-compass-nav class="compass-row">
            <div>
              <div style="font-size:14px;font-weight:600;">${esc(c.title)}</div>
              <div style="font-size:12px;color:var(--ink-muted);">${esc(c.desc)}</div>
            </div>
            <span style="color:var(--limco-800);font-weight:700;">→</span>
          </a>`
        )
        .join('');
    }
    if (services.length) {
      html += `<div style="font-size:11px;font-weight:700;color:var(--ink-muted);margin:16px 0 8px;">HİZMETLER</div>`;
      html += services
        .map(
          (s) => `
          <button type="button" data-compass-service="${esc(s.id)}" class="compass-row">
            <div>
              <div style="font-size:14px;font-weight:600;">${esc(s.title)}</div>
              <div style="font-size:12px;color:var(--ink-muted);">${esc(s.standard)}</div>
            </div>
            <span style="color:var(--limco-800);font-size:12px;font-weight:700;">İncele</span>
          </button>`
        )
        .join('');
    }
    if (posts.length) {
      html += `<div style="font-size:11px;font-weight:700;color:var(--ink-muted);margin:16px 0 8px;">MEVZUAT &amp; BLOG</div>`;
      html += posts
        .map(
          (p) => `
          <button type="button" data-compass-post="${esc(p.id)}" class="compass-row">
            <div>
              <div style="font-size:14px;font-weight:600;">${esc(p.title)}</div>
              <div style="font-size:12px;color:var(--ink-muted);">${esc(p.category)} · ${esc(Store.formatDateTr(p.publishedAt))}</div>
            </div>
            <span style="color:var(--limco-800);font-size:12px;font-weight:700;">Oku</span>
          </button>`
        )
        .join('');
    }
    if (!html) {
      html = '<div style="padding:28px;text-align:center;color:var(--ink-muted);">Eşleşen sonuç bulunamadı.</div>';
    }
    wrap.innerHTML = html;
  }

  function bindNavigationAndModals() {
    const header = document.getElementById('site-header');
    const onScroll = () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile drawer
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const open = mobileDrawer.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', String(open));
      });
      qsa('[data-mobile-link]', mobileDrawer).forEach((a) =>
        a.addEventListener('click', () => {
          mobileDrawer.classList.remove('open');
          mobileBtn.setAttribute('aria-expanded', 'false');
        })
      );
    }

    // Chapter Rail & Nav active state
    const sectionIds = ['giris', 'hizmetler', 'hesaplayici', 'kurumsal', 'blog', 'sss', 'iletisim'];
    const railBtns = qsa('.chapter-btn');
    railBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.chapter);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              railBtns.forEach((b) => b.classList.toggle('active', b.dataset.chapter === id));
              qsa('[data-nav-section]').forEach((a) => a.classList.toggle('active', a.dataset.navSection === id));
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );
      sectionIds.forEach((id) => {
        const sec = document.getElementById(id);
        if (sec) obs.observe(sec);
      });
    }

    // Modal close handlers
    qsa('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    qsa('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Service modal quote jump
    const srvQuoteBtn = document.getElementById('srv-modal-quote-btn');
    if (srvQuoteBtn) {
      srvQuoteBtn.addEventListener('click', () => {
        if (activeServiceForModal) {
          const sel = document.getElementById('cf-service');
          if (sel) sel.value = activeServiceForModal.title;
        }
        closeModal('service-modal');
        const contact = document.getElementById('iletisim');
        if (contact) contact.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Blog modal quote jump
    const blogQuoteBtn = document.getElementById('blog-modal-quote-btn');
    if (blogQuoteBtn) {
      blogQuoteBtn.addEventListener('click', () => {
        closeModal('blog-modal');
        const contact = document.getElementById('iletisim');
        if (contact) contact.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Site Compass
    const openCompass = () => {
      if (mobileDrawer) mobileDrawer.classList.remove('open');
      renderCompassResults('');
      const input = document.getElementById('compass-search');
      if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 60);
      }
      openModal('compass-modal');
    };

    const compassBtn = document.getElementById('compass-trigger');
    const mobileCompassBtn = document.getElementById('mobile-compass-trigger');
    if (compassBtn) compassBtn.addEventListener('click', openCompass);
    if (mobileCompassBtn) mobileCompassBtn.addEventListener('click', openCompass);

    const compassSearch = document.getElementById('compass-search');
    if (compassSearch) {
      compassSearch.addEventListener('input', (e) => renderCompassResults(e.target.value));
    }

    const compassResults = document.getElementById('compass-results');
    if (compassResults) {
      compassResults.addEventListener('click', (e) => {
        const navLink = e.target.closest('[data-compass-nav]');
        if (navLink) {
          closeModal('compass-modal');
          return;
        }
        const srvBtn = e.target.closest('[data-compass-service]');
        if (srvBtn) {
          closeModal('compass-modal');
          openServiceModal(srvBtn.dataset.compassService);
          return;
        }
        const postBtn = e.target.closest('[data-compass-post]');
        if (postBtn) {
          closeModal('compass-modal');
          openBlogModal(postBtn.dataset.compassPost);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCompass();
      } else if (e.key === 'Escape') {
        closeAllModals();
      }
    });
  }

  /* Init */
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      state = await Store.loadState();
      Store.syncSeoHead(state);
      syncSettingsDom();
      renderSlider();
      bindSliderControls();
      renderServices();
      bindCalculator();
      renderBlogCategories();
      renderBlogPosts();
      bindBlogEvents();
      renderFaqs();
      bindContactForm();
      bindNavigationAndModals();
    } catch (err) {
      console.error('LIMCO başlatma hatası:', err);
    }
  });
})();
