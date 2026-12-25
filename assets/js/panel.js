/**
 * LIMCO Mühendislik — Hardened Client-Side Admin CMS Panel
 * Security features:
 * - Zero hardcoded passwords or auto-fill buttons (first-run strong password setup)
 * - Web Crypto PBKDF2-SHA256 (210,000 iterations + random 16-byte salt) + constant-time verification
 * - Progressive brute-force lockout (5 attempts -> 5 min, 8+ -> 15 min) + minimum verification floor
 * - In-memory-only authenticated session + 20-minute inactivity auto-lock
 * - Prototype-pollution-safe JSON import (2 MB cap), strict URL sanitization, CSV formula-injection defense
 */
(function () {
  'use strict';

  const Store = window.LimcoStore;
  if (!Store) return;

  const esc = Store.escapeHtml;
  const CRED_STORAGE_KEY = 'limco_panel_cred_v2';
  const LOCK_STORAGE_KEY = 'limco_panel_lock_v2';
  const PBKDF2_ITERATIONS = 210000;
  const IDLE_TIMEOUT_MS = 20 * 60 * 1000;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

  // Authentication lives strictly in JS memory — never written to sessionStorage/localStorage
  let isAuthenticated = false;
  let idleTimer = null;
  let lockoutTicker = null;

  let state = null;
  let currentTab = 'overview';
  let editingSlideId = null;
  let editingPostId = null;
  let editingServiceId = null;
  let editingFaqId = null;
  let leadFilter = 'Tümü';
  let leadSearch = '';

  const TAB_TITLES = {
    overview: 'Genel Bakış',
    sliders: 'Hero Slider Yönetimi',
    posts: 'Blog & Mevzuat Makaleleri',
    services: 'Hizmet Yönetimi',
    faqs: 'Sık Sorulan Sorular (AEO)',
    leads: 'Gelen Teklif & İletişim Talepleri',
    settings: 'SEO, Güvenlik, Form & JSON',
  };

  /* =========================================================
     CRYPTO & SECURITY HELPERS
  ========================================================= */
  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const clean = String(hex || '');
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function timingSafeEqualHex(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  async function derivePasswordHash(password, saltBytes, iterations) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Tarayıcı güvenli şifreleme (HTTPS / Web Crypto) gerektirir.');
    }
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derivedBits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: iterations || PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return bytesToHex(new Uint8Array(derivedBits));
  }

  function evaluatePasswordPolicy(pw) {
    const str = String(pw || '');
    const checks = {
      len: str.length >= 10,
      upper: /[A-ZÇĞİÖŞÜ]/.test(str),
      lower: /[a-zçğıöşü]/.test(str),
      num: /\d/.test(str),
      sym: /[^A-Za-z0-9ÇĞİÖŞÜçğıöşü\s]/.test(str),
    };
    checks.valid = checks.len && checks.upper && checks.lower && checks.num && checks.sym;
    return checks;
  }

  function loadStoredCredential() {
    try {
      const raw = localStorage.getItem(CRED_STORAGE_KEY);
      if (!raw) return null;
      const parsed = Store.stripDangerousKeys(JSON.parse(raw));
      if (!parsed || !parsed.email || !parsed.saltHex || !parsed.hashHex) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  async function saveNewCredential(email, password) {
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    const hashHex = await derivePasswordHash(password, salt, PBKDF2_ITERATIONS);
    const record = {
      email: String(email).trim().toLowerCase(),
      saltHex: bytesToHex(salt),
      hashHex,
      iterations: PBKDF2_ITERATIONS,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(CRED_STORAGE_KEY, JSON.stringify(record));
    return record;
  }

  /* Brute-Force Lockout Tracking */
  function getLockState() {
    try {
      const raw = localStorage.getItem(LOCK_STORAGE_KEY);
      if (!raw) return { attempts: 0, lockedUntil: 0 };
      const parsed = JSON.parse(raw);
      return {
        attempts: Number(parsed.attempts) || 0,
        lockedUntil: Number(parsed.lockedUntil) || 0,
      };
    } catch {
      return { attempts: 0, lockedUntil: 0 };
    }
  }

  function setLockState(lock) {
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(lock));
    } catch {
      // Ignore storage error
    }
  }

  function clearLockState() {
    try {
      localStorage.removeItem(LOCK_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  function recordFailedLogin() {
    const lock = getLockState();
    const attempts = lock.attempts + 1;
    let lockedUntil = 0;
    if (attempts >= 8) {
      lockedUntil = Date.now() + 15 * 60 * 1000;
    } else if (attempts >= 5) {
      lockedUntil = Date.now() + 5 * 60 * 1000;
    }
    setLockState({ attempts, lockedUntil });
    return { attempts, lockedUntil };
  }

  function updateLockoutUI() {
    clearInterval(lockoutTicker);
    const errBox = document.getElementById('login-error');
    const btn = document.getElementById('login-submit-btn');
    if (!errBox || !btn) return;

    const tick = () => {
      const lock = getLockState();
      const remainingMs = lock.lockedUntil - Date.now();
      if (remainingMs > 0) {
        const mins = Math.floor(remainingMs / 60000);
        const secs = Math.ceil((remainingMs % 60000) / 1000);
        btn.disabled = true;
        errBox.innerHTML = `<div class="notice-error">Çok fazla hatalı deneme nedeniyle giriş geçici olarak kilitlendi. Kalan süre: <strong>${mins} dk ${String(secs).padStart(2, '0')} sn</strong></div>`;
      } else {
        btn.disabled = false;
        clearInterval(lockoutTicker);
      }
    };

    if (getLockState().lockedUntil > Date.now()) {
      tick();
      lockoutTicker = setInterval(tick, 1000);
    } else {
      btn.disabled = false;
    }
  }

  /* Inactivity Auto-Lock */
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (!isAuthenticated) return;
    idleTimer = setTimeout(() => {
      lockPanel('20 dakika işlem yapılmadığı için oturum güvenliğiniz gereği kilitlendi.');
    }, IDLE_TIMEOUT_MS);
  }

  function bindIdleListeners() {
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, resetIdleTimer, { passive: true });
    });
  }

  function lockPanel(reasonMsg) {
    isAuthenticated = false;
    clearTimeout(idleTimer);
    const content = document.getElementById('admin-content');
    if (content) content.innerHTML = '';
    const passInput = document.getElementById('login-password');
    if (passInput) passInput.value = '';
    showAuthGate(reasonMsg);
  }

  function showToast(msg) {
    const el = document.getElementById('panel-toast');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.textContent = '';
    }, 3600);
  }

  function persist(msg) {
    if (!isAuthenticated) return;
    Store.saveState(state);
    updateBadges();
    if (msg) showToast(msg);
  }

  function updateBadges() {
    if (!state) return;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    set('badge-slides', (state.slides || []).length);
    set('badge-posts', (state.posts || []).length);
    set('badge-services', (state.services || []).length);
    set('badge-faqs', (state.faqs || []).length);
    const newLeads = (state.leads || []).filter((l) => l.status === 'Yeni').length;
    set('badge-leads', newLeads > 0 ? `${newLeads} yeni` : (state.leads || []).length);
  }

  function exportJsonData() {
    if (!isAuthenticated) return;
    Store.downloadFile('site-data.json', JSON.stringify(state, null, 2), 'application/json;charset=utf-8');
    showToast('site-data.json indirildi — GitHub assets/data/ klasörüne yükleyebilirsiniz.');
  }

  function safeCsvCell(val) {
    let s = String(val == null ? '' : val);
    // Neutralize Excel/Sheets formula injection characters
    if (/^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportLeadsCsv() {
    if (!isAuthenticated) return;
    const headers = ['Tarih', 'Ad Soyad', 'Firma', 'E-posta', 'Telefon', 'Hizmet', 'Kaynak', 'Durum', 'Hesaplama', 'Mesaj'];
    const rows = (state.leads || []).map((l) =>
      [l.createdAt, l.fullName, l.company, l.email, l.phone, l.serviceInterest, l.source, l.status, l.metricsSummary || '', l.message]
        .map(safeCsvCell)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(safeCsvCell).join(','), ...rows].join('\n');
    Store.downloadFile('limco-talepler.csv', csv, 'text/csv;charset=utf-8');
    showToast('limco-talepler.csv güvenli biçimde indirildi.');
  }

  /* =========================================================
     TAB RENDERERS
  ========================================================= */
  function renderTab() {
    if (!isAuthenticated) return;
    const container = document.getElementById('admin-content');
    const titleEl = document.getElementById('admin-page-title');
    if (!container) return;
    if (titleEl) titleEl.textContent = TAB_TITLES[currentTab] || 'Yönetim Paneli';

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === currentTab);
    });

    if (currentTab === 'overview') renderOverview(container);
    else if (currentTab === 'sliders') renderSliders(container);
    else if (currentTab === 'posts') renderPosts(container);
    else if (currentTab === 'services') renderServices(container);
    else if (currentTab === 'faqs') renderFaqs(container);
    else if (currentTab === 'leads') renderLeads(container);
    else if (currentTab === 'settings') renderSettings(container);
  }

  /* 1. OVERVIEW */
  function renderOverview(root) {
    const activeSlides = (state.slides || []).filter((s) => s.active !== false).length;
    const pubPosts = (state.posts || []).filter((p) => p.status === 'published').length;
    const newLeads = (state.leads || []).filter((l) => l.status === 'Yeni').length;
    const totalFaqs = (state.faqs || []).length;
    const recentLeads = (state.leads || []).slice(0, 5);
    const providerLabel =
      state.settings.formProvider === 'formspree'
        ? 'Formspree (Aktif)'
        : state.settings.formProvider === 'web3forms'
        ? 'Web3Forms (Aktif)'
        : 'Doğrudan E-posta + WhatsApp';

    root.innerHTML = `
      <div class="kpi-grid" style="margin-bottom: 20px;">
        <div class="admin-card">
          <div style="font-size: 12px; color: var(--ink-muted);">Aktif Hero Slayt</div>
          <div class="font-display tabular-nums" style="font-size: 28px; font-weight: 700; color: var(--limco-800); margin-top: 6px;">${activeSlides}</div>
        </div>
        <div class="admin-card">
          <div style="font-size: 12px; color: var(--ink-muted);">Yayındaki Makaleler</div>
          <div class="font-display tabular-nums" style="font-size: 28px; font-weight: 700; margin-top: 6px;">${pubPosts}</div>
        </div>
        <div class="admin-card">
          <div style="font-size: 12px; color: var(--ink-muted);">Yeni Teklif Talepleri</div>
          <div class="font-display tabular-nums" style="font-size: 28px; font-weight: 700; color: var(--amber); margin-top: 6px;">${newLeads}</div>
        </div>
        <div class="admin-card">
          <div style="font-size: 12px; color: var(--ink-muted);">AEO SSS Kayıtları</div>
          <div class="font-display tabular-nums" style="font-size: 28px; font-weight: 700; margin-top: 6px;">${totalFaqs}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
        <div class="admin-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <h2 style="font-size: 16px; font-weight: 700;">Son Gelen Talepler</h2>
            <button type="button" class="btn btn-outline btn-sm" id="ov-go-leads">Tümünü Gör</button>
          </div>
          ${
            recentLeads.length
              ? recentLeads
                  .map(
                    (l) => `
                  <div style="padding: 10px 0; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; gap: 12px; font-size: 13px;">
                    <div>
                      <div style="font-weight: 600;">${esc(l.company)} · ${esc(l.fullName)}</div>
                      <div style="font-size: 12px; color: var(--ink-muted);">${esc(l.serviceInterest)} · ${esc(l.createdAt)}</div>
                    </div>
                    <span style="font-size: 12px; font-weight: 700; color: ${l.status === 'Yeni' ? 'var(--amber)' : 'var(--limco-800)'};">${esc(l.status)}</span>
                  </div>`
                  )
                  .join('')
              : '<p style="font-size: 13px; color: var(--ink-muted);">Henüz kayıtlı talep yok.</p>'
          }
        </div>

        <div class="admin-card">
          <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 12px;">GitHub Pages Yayınlama &amp; Güvenlik</h2>
          <p style="font-size: 13.5px; color: var(--ink-muted); line-height: 1.65; margin-bottom: 14px;">
            Oturumunuz yalnızca tarayıcı belleğinde tutulur ve 20 dakika işlem yapılmazsa otomatik kilitlenir. Değişiklikleri canlı sitede tüm ziyaretçilere yansıtmak için:
          </p>
          <ol style="font-size: 13px; color: var(--ink-secondary); padding-left: 18px; margin: 0 0 16px; line-height: 1.7;">
            <li><strong>site-data.json İndir</strong> butonuna tıklayın.</li>
            <li>İndirilen dosyayı GitHub deponuzda <code>assets/data/site-data.json</code> üzerine yükleyip 2FA korumalı hesabınızla commit edin.</li>
            <li>Form iletim modu: <strong>${esc(providerLabel)}</strong>.</li>
          </ol>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="btn btn-primary btn-sm" id="ov-export-json">site-data.json İndir</button>
            <button type="button" class="btn btn-outline btn-sm" id="ov-go-settings">Güvenlik &amp; SEO Ayarları</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#ov-go-leads')?.addEventListener('click', () => {
      currentTab = 'leads';
      renderTab();
    });
    root.querySelector('#ov-go-settings')?.addEventListener('click', () => {
      currentTab = 'settings';
      renderTab();
    });
    root.querySelector('#ov-export-json')?.addEventListener('click', exportJsonData);
  }

  /* 2. HERO SLIDERS */
  function renderSliders(root) {
    const slides = [...(state.slides || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    const editing = editingSlideId ? slides.find((s) => s.id === editingSlideId) : null;

    const mediaOptions = Store.MEDIA_LIBRARY.map(
      (m) => `<option value="${esc(m.url)}" ${editing && editing.imageUrl === m.url ? 'selected' : ''}>${esc(m.label)}</option>`
    ).join('');

    root.innerHTML = `
      <div class="admin-card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h2 style="font-size: 16px; font-weight: 700;">${editing ? 'Slaytı Düzenle' : 'Yeni Hero Slaytı Ekle'}</h2>
          ${editing ? '<button type="button" class="btn btn-outline btn-sm" id="slide-cancel-edit">İptal</button>' : ''}
        </div>
        <form id="slide-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-grid-2">
            <div class="field">
              <label>Üst Etiket (Kicker)</label>
              <input type="text" id="sl-kicker" class="input" value="${esc(editing?.kicker || '')}" placeholder="ISO 14064-1 · SKDM (CBAM)" required />
            </div>
            <div class="field">
              <label>Standart Referansı</label>
              <input type="text" id="sl-std" class="input" value="${esc(editing?.standardRef || '')}" placeholder="Avrupa Yeşil Mutabakatı Uyumlu" />
            </div>
          </div>
          <div class="field">
            <label>Ana Başlık (H1)</label>
            <input type="text" id="sl-title" class="input" value="${esc(editing?.title || '')}" required />
          </div>
          <div class="field">
            <label>Açıklama Metni</label>
            <textarea id="sl-subtitle" class="textarea" rows="2" required>${esc(editing?.subtitle || '')}</textarea>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Buton Metni</label>
              <input type="text" id="sl-cta-label" class="input" value="${esc(editing?.ctaLabel || 'Ücretsiz Ön Analiz Al')}" />
            </div>
            <div class="field">
              <label>Buton Hedef Bölümü</label>
              <select id="sl-cta-target" class="select">
                <option value="iletisim" ${editing?.ctaTarget === 'iletisim' ? 'selected' : ''}>İletişim / Teklif (#iletisim)</option>
                <option value="hizmetler" ${editing?.ctaTarget === 'hizmetler' ? 'selected' : ''}>Hizmetler (#hizmetler)</option>
                <option value="hesaplayici" ${editing?.ctaTarget === 'hesaplayici' ? 'selected' : ''}>Hesaplayıcı (#hesaplayici)</option>
                <option value="blog" ${editing?.ctaTarget === 'blog' ? 'selected' : ''}>Blog (#blog)</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Hazır Görsel Seçimi</label>
              <select id="sl-img-preset" class="select">
                <option value="">-- Kütüphaneden Seç --</option>
                ${mediaOptions}
              </select>
            </div>
            <div class="field">
              <label>Görsel Yolu / HTTPS URL</label>
              <input type="text" id="sl-img-url" class="input" value="${esc(editing?.imageUrl || './assets/images/hero-sustainability.jpg')}" required />
            </div>
          </div>
          <div class="field">
            <label>Görsel Alt Metni (SEO)</label>
            <input type="text" id="sl-img-alt" class="input" value="${esc(editing?.imageAlt || '')}" />
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer;">
              <input type="checkbox" id="sl-active" ${editing ? (editing.active !== false ? 'checked' : '') : 'checked'} />
              Slayt Yayında (Aktif)
            </label>
            <button type="submit" class="btn btn-primary btn-sm">${editing ? 'Değişiklikleri Kaydet' : 'Slayt Ekle'}</button>
          </div>
        </form>
      </div>

      <div class="admin-card">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 14px;">Mevcut Slaytlar (${slides.length})</h2>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${slides
            .map(
              (s, i) => `
            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; padding: 14px; border: 1px solid var(--border); border-radius: 10px;">
              <div style="display: flex; align-items: center; gap: 14px; flex: 1; min-width: 240px;">
                <img src="${esc(Store.sanitizeUrl(s.imageUrl, { fallback: './assets/images/hero-sustainability.jpg' }))}" alt="" style="width: 84px; height: 52px; object-fit: cover; border-radius: 6px; background: var(--limco-800);" />
                <div>
                  <div style="font-size: 14px; font-weight: 700;">0${i + 1} · ${esc(s.title)}</div>
                  <div style="font-size: 12px; color: var(--ink-muted);">${esc(s.kicker)} · ${s.active !== false ? 'Aktif' : 'Pasif'}</div>
                </div>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                <button type="button" class="btn btn-outline btn-sm" data-sl-move="${esc(s.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="btn btn-outline btn-sm" data-sl-move="${esc(s.id)}" data-dir="1" ${i === slides.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="btn btn-outline btn-sm" data-sl-edit="${esc(s.id)}">Düzenle</button>
                <button type="button" class="btn btn-danger btn-sm" data-sl-del="${esc(s.id)}">Sil</button>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    root.querySelector('#sl-img-preset')?.addEventListener('change', (e) => {
      if (e.target.value) root.querySelector('#sl-img-url').value = e.target.value;
    });

    root.querySelector('#slide-cancel-edit')?.addEventListener('click', () => {
      editingSlideId = null;
      renderTab();
    });

    root.querySelector('#slide-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const safeImg = Store.sanitizeUrl(root.querySelector('#sl-img-url').value.trim(), {
        fallback: './assets/images/hero-sustainability.jpg',
      });
      const payload = {
        id: editing ? editing.id : 'slide-' + Date.now(),
        order: editing ? editing.order : slides.length + 1,
        kicker: root.querySelector('#sl-kicker').value.trim(),
        standardRef: root.querySelector('#sl-std').value.trim(),
        title: root.querySelector('#sl-title').value.trim(),
        subtitle: root.querySelector('#sl-subtitle').value.trim(),
        ctaLabel: root.querySelector('#sl-cta-label').value.trim() || 'Teklif Al',
        ctaTarget: Store.slugifyTr(root.querySelector('#sl-cta-target').value) || 'iletisim',
        imageUrl: safeImg,
        imageAlt: root.querySelector('#sl-img-alt').value.trim(),
        active: root.querySelector('#sl-active').checked,
      };
      if (editing) {
        state.slides = state.slides.map((s) => (s.id === editing.id ? payload : s));
      } else {
        state.slides = [...state.slides, payload];
      }
      editingSlideId = null;
      persist('Slayt kaydedildi.');
      renderTab();
    });

    root.querySelectorAll('[data-sl-edit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        editingSlideId = btn.dataset.slEdit;
        renderTab();
      })
    );

    root.querySelectorAll('[data-sl-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.slides = state.slides.filter((s) => s.id !== btn.dataset.slDel);
        persist('Slayt silindi.');
        renderTab();
      })
    );

    root.querySelectorAll('[data-sl-move]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const sorted = [...state.slides].sort((a, b) => (a.order || 0) - (b.order || 0));
        const idx = sorted.findIndex((s) => s.id === btn.dataset.slMove);
        const target = idx + Number(btn.dataset.dir);
        if (idx < 0 || target < 0 || target >= sorted.length) return;
        [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
        sorted.forEach((s, i) => (s.order = i + 1));
        state.slides = sorted;
        persist('Slayt sırası güncellendi.');
        renderTab();
      })
    );
  }

  /* 3. BLOG & ARTICLES */
  function renderPosts(root) {
    const posts = [...(state.posts || [])];
    const editing = editingPostId ? posts.find((p) => p.id === editingPostId) : null;
    const isNew = editingPostId === '__NEW__';

    if (editing || isNew) {
      const p = editing || {
        id: 'post-' + Date.now(),
        title: '',
        slug: '',
        category: 'SKDM & CBAM',
        excerpt: '',
        aeoSummary: '',
        content: [''],
        author: 'LIMCO Mühendislik Ekibi',
        authorRole: 'Çevre Mühendisliği Birimi',
        publishedAt: new Date().toISOString().slice(0, 10),
        readTimeMinutes: 5,
        imageUrl: './assets/images/blog-cbam.jpg',
        imageAlt: '',
        featured: false,
        status: 'published',
        seoTitle: '',
        seoDescription: '',
        geoKeywords: [],
        faqs: [],
      };
      const contentStr = Array.isArray(p.content) ? p.content.join('\n\n') : String(p.content || '');
      const mediaOptions = Store.MEDIA_LIBRARY.map(
        (m) => `<option value="${esc(m.url)}" ${p.imageUrl === m.url ? 'selected' : ''}>${esc(m.label)}</option>`
      ).join('');

      root.innerHTML = `
        <div class="admin-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
            <h2 style="font-size: 17px; font-weight: 700;">${editing ? 'Makaleyi Düzenle' : 'Yeni Blog Makalesi'}</h2>
            <button type="button" class="btn btn-outline btn-sm" id="post-back-btn">← Listeye Dön</button>
          </div>

          <form id="post-editor-form" style="display: flex; flex-direction: column; gap: 16px;">
            <div class="form-grid-2">
              <div class="field">
                <label>Makale Başlığı *</label>
                <input type="text" id="pe-title" class="input" value="${esc(p.title)}" required />
              </div>
              <div class="field">
                <label>URL Slug (Otomatik Türkçe)</label>
                <input type="text" id="pe-slug" class="input font-mono" value="${esc(p.slug)}" required />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label>Kategori</label>
                <input type="text" id="pe-cat" class="input" value="${esc(p.category)}" />
              </div>
              <div class="field">
                <label>Yayın Durumu &amp; Tarih</label>
                <div style="display: flex; gap: 8px;">
                  <select id="pe-status" class="select">
                    <option value="published" ${p.status === 'published' ? 'selected' : ''}>Yayında</option>
                    <option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Taslak</option>
                  </select>
                  <input type="date" id="pe-date" class="input" value="${esc(p.publishedAt)}" />
                </div>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label>Kapak Görseli Seçimi</label>
                <select id="pe-img-preset" class="select">
                  <option value="">-- Hazır Görsel --</option>
                  ${mediaOptions}
                </select>
              </div>
              <div class="field">
                <label>Görsel Yolu / HTTPS URL</label>
                <input type="text" id="pe-img-url" class="input" value="${esc(p.imageUrl)}" />
              </div>
            </div>

            <div class="field">
              <label>Kısa Özet (Kart Açıklaması)</label>
              <textarea id="pe-excerpt" class="textarea" rows="2">${esc(p.excerpt)}</textarea>
            </div>

            <div class="field">
              <label>AEO Doğrudan Yanıt / Yönetici Özeti</label>
              <textarea id="pe-aeo" class="textarea" rows="3">${esc(p.aeoSummary)}</textarea>
            </div>

            <div class="field">
              <label>Makale İçeriği (Paragrafları boş satırla ayırın)</label>
              <textarea id="pe-content" class="textarea" rows="7">${esc(contentStr)}</textarea>
            </div>

            <div style="padding: 16px; border-radius: 10px; background: var(--canvas); border: 1px solid var(--border);">
              <div style="font-size: 11.5px; font-weight: 700; color: var(--limco-800); margin-bottom: 10px;">CANLI GOOGLE SERP &amp; SEO ÖNİZLEMESİ</div>
              <div style="background: #fff; padding: 14px; border-radius: 8px; border: 1px solid var(--border-subtle); margin-bottom: 14px;">
                <div style="font-size: 12px; color: #394A40;">https://www.limco.com.tr/blog/<span id="serp-slug">${esc(p.slug || 'yeni-makale')}</span></div>
                <div id="serp-title" style="font-size: 17px; color: #1A0DAB; font-weight: 600; margin: 4px 0;">${esc(p.seoTitle || p.title || 'Makale SEO Başlığı')}</div>
                <div id="serp-desc" style="font-size: 13px; color: #4A5A50; line-height: 1.5;">${esc(p.seoDescription || p.excerpt || 'Meta açıklama burada görünür...')}</div>
              </div>
              <div class="form-grid-2">
                <div class="field">
                  <label>SEO Title (<span id="cnt-seo-title">0</span>/60 karakter)</label>
                  <input type="text" id="pe-seo-title" class="input" value="${esc(p.seoTitle)}" />
                </div>
                <div class="field">
                  <label>GEO Anahtar Kelimeler (Virgülle)</label>
                  <input type="text" id="pe-geo" class="input" value="${esc((p.geoKeywords || []).join(', '))}" />
                </div>
              </div>
              <div class="field" style="margin-top: 12px;">
                <label>SEO Meta Description (<span id="cnt-seo-desc">0</span>/160 karakter)</label>
                <textarea id="pe-seo-desc" class="textarea" rows="2">${esc(p.seoDescription)}</textarea>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
              <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer;">
                <input type="checkbox" id="pe-featured" ${p.featured ? 'checked' : ''} />
                Öne Çıkan (Manşet) Makale
              </label>
              <button type="submit" class="btn btn-primary">Makaleyi Kaydet</button>
            </div>
          </form>
        </div>
      `;

      const updateSerp = () => {
        const t = root.querySelector('#pe-seo-title').value || root.querySelector('#pe-title').value;
        const d = root.querySelector('#pe-seo-desc').value || root.querySelector('#pe-excerpt').value;
        const sl = root.querySelector('#pe-slug').value;
        root.querySelector('#serp-title').textContent = t || 'Makale SEO Başlığı';
        root.querySelector('#serp-desc').textContent = d || 'Meta açıklama...';
        root.querySelector('#serp-slug').textContent = sl || 'makale';
        root.querySelector('#cnt-seo-title').textContent = String(t.length);
        root.querySelector('#cnt-seo-desc').textContent = String(d.length);
      };

      root.querySelector('#pe-title').addEventListener('input', (e) => {
        if (isNew) root.querySelector('#pe-slug').value = Store.slugifyTr(e.target.value);
        updateSerp();
      });
      ['#pe-slug', '#pe-seo-title', '#pe-seo-desc', '#pe-excerpt'].forEach((s) =>
        root.querySelector(s).addEventListener('input', updateSerp)
      );
      root.querySelector('#pe-img-preset').addEventListener('change', (e) => {
        if (e.target.value) root.querySelector('#pe-img-url').value = e.target.value;
      });
      updateSerp();

      root.querySelector('#post-back-btn').addEventListener('click', () => {
        editingPostId = null;
        renderTab();
      });

      root.querySelector('#post-editor-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const saved = {
          ...p,
          title: root.querySelector('#pe-title').value.trim(),
          slug: Store.slugifyTr(root.querySelector('#pe-slug').value.trim() || root.querySelector('#pe-title').value),
          category: root.querySelector('#pe-cat').value.trim() || 'Mevzuat',
          status: root.querySelector('#pe-status').value,
          publishedAt: root.querySelector('#pe-date').value || new Date().toISOString().slice(0, 10),
          imageUrl: Store.sanitizeUrl(root.querySelector('#pe-img-url').value.trim(), { fallback: './assets/images/blog-cbam.jpg' }),
          excerpt: root.querySelector('#pe-excerpt').value.trim(),
          aeoSummary: root.querySelector('#pe-aeo').value.trim(),
          content: root
            .querySelector('#pe-content')
            .value.split(/\n\s*\n/)
            .map((x) => x.trim())
            .filter(Boolean),
          seoTitle: root.querySelector('#pe-seo-title').value.trim(),
          seoDescription: root.querySelector('#pe-seo-desc').value.trim(),
          geoKeywords: root
            .querySelector('#pe-geo')
            .value.split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          featured: root.querySelector('#pe-featured').checked,
        };

        if (editing) {
          state.posts = state.posts.map((x) => (x.id === saved.id ? saved : x));
        } else {
          state.posts = [saved, ...state.posts];
        }
        editingPostId = null;
        persist('Blog makalesi kaydedildi.');
        renderTab();
      });
      return;
    }

    root.innerHTML = `
      <div class="admin-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <h2 style="font-size: 16px; font-weight: 700;">Makaleler (${posts.length})</h2>
          <button type="button" class="btn btn-primary btn-sm" id="btn-new-post">+ Yeni Makale Ekle</button>
        </div>
        <div style="overflow-x: auto;">
          <table class="data-table">
            <thead>
              <tr><th>Başlık</th><th>Kategori</th><th>Tarih</th><th>Durum</th><th>İşlemler</th></tr>
            </thead>
            <tbody>
              ${posts
                .map(
                  (p) => `
                <tr>
                  <td>
                    <div style="font-weight: 600;">${esc(p.title)}</div>
                    <div class="font-mono" style="font-size: 11px; color: var(--ink-muted);">/${esc(p.slug)}</div>
                  </td>
                  <td>${esc(p.category)}</td>
                  <td class="tabular-nums">${esc(p.publishedAt)}</td>
                  <td><strong style="color: ${p.status === 'published' ? 'var(--limco-800)' : 'var(--ink-muted)'};">${p.status === 'published' ? 'Yayında' : 'Taslak'}</strong></td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button type="button" class="btn btn-outline btn-sm" data-post-edit="${esc(p.id)}">Düzenle</button>
                      <button type="button" class="btn btn-danger btn-sm" data-post-del="${esc(p.id)}">Sil</button>
                    </div>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelector('#btn-new-post').addEventListener('click', () => {
      editingPostId = '__NEW__';
      renderTab();
    });
    root.querySelectorAll('[data-post-edit]').forEach((b) =>
      b.addEventListener('click', () => {
        editingPostId = b.dataset.postEdit;
        renderTab();
      })
    );
    root.querySelectorAll('[data-post-del]').forEach((b) =>
      b.addEventListener('click', () => {
        state.posts = state.posts.filter((p) => p.id !== b.dataset.postDel);
        persist('Makale silindi.');
        renderTab();
      })
    );
  }

  /* 4. SERVICES */
  function renderServices(root) {
    const services = state.services || [];
    const editing = editingServiceId ? services.find((s) => s.id === editingServiceId) : null;

    if (editing) {
      root.innerHTML = `
        <div class="admin-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h2 style="font-size: 16px; font-weight: 700;">Hizmet Düzenle: ${esc(editing.title)}</h2>
            <button type="button" class="btn btn-outline btn-sm" id="srv-back">← Listeye Dön</button>
          </div>
          <form id="srv-form" style="display: flex; flex-direction: column; gap: 14px;">
            <div class="form-grid-2">
              <div class="field"><label>Hizmet Adı</label><input id="sv-title" class="input" value="${esc(editing.title)}" required /></div>
              <div class="field"><label>Standart / Mevzuat</label><input id="sv-std" class="input" value="${esc(editing.standard)}" required /></div>
            </div>
            <div class="field"><label>Kısa Kart Açıklaması</label><textarea id="sv-short" class="textarea" rows="2">${esc(editing.shortDescription)}</textarea></div>
            <div class="field"><label>Detaylı Açıklama</label><textarea id="sv-full" class="textarea" rows="4">${esc(editing.fullDescription)}</textarea></div>
            <div class="field"><label>AEO Doğrudan Yanıt Tanımı</label><textarea id="sv-aeo" class="textarea" rows="2">${esc(editing.aeoDirectAnswer)}</textarea></div>
            <div class="form-grid-2">
              <div class="field"><label>Teslimatlar (Her satır bir madde)</label><textarea id="sv-deliv" class="textarea" rows="4">${esc((editing.deliverables || []).join('\n'))}</textarea></div>
              <div class="field"><label>Hedef Sektörler (Virgülle ayırın)</label><textarea id="sv-sectors" class="textarea" rows="4">${esc((editing.sectors || []).join(', '))}</textarea></div>
            </div>
            <div><button type="submit" class="btn btn-primary">Hizmeti Kaydet</button></div>
          </form>
        </div>
      `;

      root.querySelector('#srv-back').addEventListener('click', () => {
        editingServiceId = null;
        renderTab();
      });
      root.querySelector('#srv-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
          ...editing,
          title: root.querySelector('#sv-title').value.trim(),
          standard: root.querySelector('#sv-std').value.trim(),
          shortDescription: root.querySelector('#sv-short').value.trim(),
          fullDescription: root.querySelector('#sv-full').value.trim(),
          aeoDirectAnswer: root.querySelector('#sv-aeo').value.trim(),
          deliverables: root
            .querySelector('#sv-deliv')
            .value.split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
          sectors: root
            .querySelector('#sv-sectors')
            .value.split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        };
        state.services = state.services.map((s) => (s.id === updated.id ? updated : s));
        editingServiceId = null;
        persist('Hizmet güncellendi.');
        renderTab();
      });
      return;
    }

    root.innerHTML = `
      <div class="admin-card">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 14px;">Kurumsal Hizmetler (${services.length})</h2>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${services
            .map(
              (s) => `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 14px; border: 1px solid var(--border); border-radius: 10px; flex-wrap: wrap;">
              <div>
                <div style="font-size: 14.5px; font-weight: 700;">${esc(s.number)} · ${esc(s.title)}</div>
                <div style="font-size: 12px; color: var(--ink-muted);">${esc(s.standard)}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-srv-edit="${esc(s.id)}">Düzenle</button>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-srv-edit]').forEach((b) =>
      b.addEventListener('click', () => {
        editingServiceId = b.dataset.srvEdit;
        renderTab();
      })
    );
  }

  /* 5. FAQS */
  function renderFaqs(root) {
    const faqs = [...(state.faqs || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    const editing = editingFaqId ? faqs.find((f) => f.id === editingFaqId) : null;

    root.innerHTML = `
      <div class="admin-card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
          <h2 style="font-size: 16px; font-weight: 700;">${editing ? 'Soruyu Düzenle' : 'Yeni SSS (AEO) Ekle'}</h2>
          ${editing ? '<button type="button" class="btn btn-outline btn-sm" id="faq-cancel">İptal</button>' : ''}
        </div>
        <form id="faq-form" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="form-grid-2">
            <div class="field"><label>Kategori</label><input id="fq-cat" class="input" value="${esc(editing?.category || 'SKDM & CBAM')}" required /></div>
            <div class="field"><label>Sıra</label><input id="fq-order" type="number" class="input" value="${esc(editing?.order || faqs.length + 1)}" /></div>
          </div>
          <div class="field"><label>Soru</label><input id="fq-q" class="input" value="${esc(editing?.question || '')}" required /></div>
          <div class="field"><label>Doğrudan Teknik Yanıt</label><textarea id="fq-a" class="textarea" rows="3" required>${esc(editing?.answer || '')}</textarea></div>
          <div><button type="submit" class="btn btn-primary btn-sm">${editing ? 'Güncelle' : 'SSS Ekle'}</button></div>
        </form>
      </div>

      <div class="admin-card">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 12px;">Kayıtlı Sorular (${faqs.length})</h2>
        ${faqs
          .map(
            (f) => `
          <div style="padding: 12px 0; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
            <div>
              <div style="font-size: 11.5px; color: var(--limco-800); font-weight: 700;">#${esc(f.order)} · ${esc(f.category)}</div>
              <div style="font-size: 14px; font-weight: 700; margin: 2px 0;">${esc(f.question)}</div>
              <div style="font-size: 13px; color: var(--ink-muted);">${esc(f.answer)}</div>
            </div>
            <div style="display: flex; gap: 6px; flex-shrink: 0;">
              <button type="button" class="btn btn-outline btn-sm" data-fq-edit="${esc(f.id)}">Düzenle</button>
              <button type="button" class="btn btn-danger btn-sm" data-fq-del="${esc(f.id)}">Sil</button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;

    root.querySelector('#faq-cancel')?.addEventListener('click', () => {
      editingFaqId = null;
      renderTab();
    });
    root.querySelector('#faq-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const item = {
        id: editing ? editing.id : 'faq-' + Date.now(),
        category: root.querySelector('#fq-cat').value.trim(),
        order: Number(root.querySelector('#fq-order').value) || faqs.length + 1,
        question: root.querySelector('#fq-q').value.trim(),
        answer: root.querySelector('#fq-a').value.trim(),
      };
      if (editing) state.faqs = state.faqs.map((f) => (f.id === item.id ? item : f));
      else state.faqs = [...state.faqs, item];
      editingFaqId = null;
      persist('SSS kaydedildi.');
      renderTab();
    });
    root.querySelectorAll('[data-fq-edit]').forEach((b) =>
      b.addEventListener('click', () => {
        editingFaqId = b.dataset.fqEdit;
        renderTab();
      })
    );
    root.querySelectorAll('[data-fq-del]').forEach((b) =>
      b.addEventListener('click', () => {
        state.faqs = state.faqs.filter((f) => f.id !== b.dataset.fqDel);
        persist('SSS silindi.');
        renderTab();
      })
    );
  }

  /* 6. LEADS CRM */
  function renderLeads(root) {
    const statuses = ['Tümü', 'Yeni', 'İncelendi', 'Teklif Verildi'];
    const filtered = (state.leads || []).filter((l) => {
      if (leadFilter !== 'Tümü' && l.status !== leadFilter) return false;
      if (!leadSearch) return true;
      return `${l.fullName} ${l.company} ${l.email} ${l.serviceInterest} ${l.message}`.toLowerCase().includes(leadSearch.toLowerCase());
    });

    root.innerHTML = `
      <div class="admin-card">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px;">
          <div class="segmented">
            ${statuses
              .map(
                (st) =>
                  `<button type="button" class="seg-btn seg-btn-light ${leadFilter === st ? 'active' : ''}" data-lead-filter="${esc(st)}">${esc(st)}</button>`
              )
              .join('')}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
            <input type="search" id="lead-search-input" class="input" style="width: 220px;" placeholder="Firma, kişi veya hizmet ara..." value="${esc(leadSearch)}" />
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-csv">CSV Dışa Aktar</button>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${
            filtered.length
              ? filtered
                  .map(
                    (l) => `
                <div style="padding: 16px; border: 1px solid var(--border); border-radius: 10px;">
                  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 8px;">
                    <div>
                      <div style="font-size: 15px; font-weight: 700;">${esc(l.company)} — ${esc(l.fullName)}</div>
                      <div style="font-size: 12.5px; color: var(--ink-muted);">
                        ${esc(l.serviceInterest)} · ${esc(l.source)} · ${esc(l.createdAt)} · ${esc(l.email)} · ${esc(l.phone)}
                      </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <select class="select" style="width: auto; padding: 6px 10px; font-size: 12.5px;" data-lead-status="${esc(l.id)}">
                        <option value="Yeni" ${l.status === 'Yeni' ? 'selected' : ''}>Yeni</option>
                        <option value="İncelendi" ${l.status === 'İncelendi' ? 'selected' : ''}>İncelendi</option>
                        <option value="Teklif Verildi" ${l.status === 'Teklif Verildi' ? 'selected' : ''}>Teklif Verildi</option>
                      </select>
                      <a href="mailto:${encodeURIComponent(l.email)}?subject=${encodeURIComponent('Re: ' + l.serviceInterest + ' — LIMCO Mühendislik')}" class="btn btn-outline btn-sm">Yanıtla</a>
                      <button type="button" class="btn btn-danger btn-sm" data-lead-del="${esc(l.id)}">Sil</button>
                    </div>
                  </div>
                  ${
                    l.metricsSummary
                      ? `<div style="font-size: 12.5px; color: var(--limco-800); background: var(--limco-50); padding: 8px 12px; border-radius: 6px; margin-bottom: 8px;">${esc(l.metricsSummary)}</div>`
                      : ''
                  }
                  <p style="font-size: 13.5px; color: var(--ink-secondary);">${esc(l.message)}</p>
                </div>`
                  )
                  .join('')
              : '<p style="padding: 24px; text-align: center; color: var(--ink-muted);">Kayıt bulunamadı.</p>'
          }
        </div>
      </div>
    `;

    root.querySelectorAll('[data-lead-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        leadFilter = b.dataset.leadFilter;
        renderTab();
      })
    );
    root.querySelector('#lead-search-input').addEventListener('input', (e) => {
      leadSearch = e.target.value;
      renderTab();
    });
    root.querySelector('#btn-export-csv').addEventListener('click', exportLeadsCsv);
    root.querySelectorAll('[data-lead-status]').forEach((sel) =>
      sel.addEventListener('change', () => {
        state.leads = state.leads.map((l) => (l.id === sel.dataset.leadStatus ? { ...l, status: sel.value } : l));
        persist('Talep durumu güncellendi.');
      })
    );
    root.querySelectorAll('[data-lead-del]').forEach((b) =>
      b.addEventListener('click', () => {
        state.leads = state.leads.filter((l) => l.id !== b.dataset.leadDel);
        persist('Talep kaydı silindi.');
        renderTab();
      })
    );
  }

  /* 7. SETTINGS, PASSWORD SECURITY, FORM PROVIDER & JSON IMPORT/EXPORT */
  function renderSettings(root) {
    const s = state.settings;
    const cred = loadStoredCredential();
    const jsonLd = JSON.stringify(Store.buildJsonLd(state), null, 2);

    root.innerHTML = `
      <form id="settings-form" style="display: flex; flex-direction: column; gap: 20px;">
        <div class="admin-card">
          <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 14px;">Kurumsal İletişim &amp; GEO Konum Bilgileri</h2>
          <div class="form-grid-2">
            <div class="field"><label>Marka Adı</label><input id="st-brand" class="input" value="${esc(s.brandName)}" /></div>
            <div class="field"><label>Slogan</label><input id="st-slogan" class="input" value="${esc(s.slogan)}" /></div>
            <div class="field"><label>Telefon</label><input id="st-phone" class="input" value="${esc(s.phone)}" /></div>
            <div class="field"><label>WhatsApp Numarası (Ülke Koduyla, Sadece Rakam)</label><input id="st-wa" class="input font-mono" value="${esc(s.whatsappNumber || '905323935387')}" /></div>
            <div class="field"><label>E-posta</label><input id="st-email" class="input" value="${esc(s.email)}" /></div>
            <div class="field"><label>Alan Adı (Canonical HTTPS URL)</label><input id="st-web" class="input" value="${esc(s.website)}" /></div>
            <div class="field"><label>Adres</label><input id="st-addr" class="input" value="${esc(s.address)}" /></div>
            <div class="field"><label>Şehir</label><input id="st-city" class="input" value="${esc(s.city)}" /></div>
            <div class="field"><label>GEO Enlem (Latitude)</label><input id="st-lat" class="input font-mono" value="${esc(s.geoLatitude)}" /></div>
            <div class="field"><label>GEO Boylam (Longitude)</label><input id="st-lng" class="input font-mono" value="${esc(s.geoLongitude)}" /></div>
          </div>
          <div class="field" style="margin-top: 14px;"><label>Hizmet Bölgesi</label><input id="st-area" class="input" value="${esc(s.serviceArea)}" /></div>
        </div>

        <div class="admin-card">
          <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 8px;">Backend’siz Form İletim Ayarı (GitHub Pages)</h2>
          <p style="font-size: 13px; color: var(--ink-muted); margin-bottom: 14px;">
            Güvenlik gereği yalnızca resmi <code>https://formspree.io/...</code> veya <code>Web3Forms</code> uç noktaları kabul edilir.
          </p>
          <div class="form-grid-2">
            <div class="field">
              <label>İletim Yöntemi</label>
              <select id="st-form-provider" class="select">
                <option value="direct" ${s.formProvider === 'direct' ? 'selected' : ''}>Doğrudan E-posta (mailto:) + WhatsApp</option>
                <option value="formspree" ${s.formProvider === 'formspree' ? 'selected' : ''}>Formspree Endpoint (Otomatik Fetch)</option>
                <option value="web3forms" ${s.formProvider === 'web3forms' ? 'selected' : ''}>Web3Forms Access Key (Otomatik Fetch)</option>
              </select>
            </div>
            <div class="field">
              <label>Formspree URL (https://formspree.io/f/xxxxxx)</label>
              <input id="st-form-endpoint" class="input font-mono" value="${esc(s.formEndpoint || '')}" placeholder="https://formspree.io/f/..." />
            </div>
          </div>
          <div class="field" style="margin-top: 12px;">
            <label>Web3Forms Access Key (İsteğe Bağlı)</label>
            <input id="st-w3f-key" class="input font-mono" value="${esc(s.web3FormsKey || '')}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
          </div>
        </div>

        <div class="admin-card">
          <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 14px;">Global SEO &amp; AEO Ayarları</h2>
          <div class="field" style="margin-bottom: 12px;"><label>Global SEO Title</label><input id="st-seo-title" class="input" value="${esc(s.globalSeoTitle)}" /></div>
          <div class="field" style="margin-bottom: 12px;"><label>Global SEO Meta Description</label><textarea id="st-seo-desc" class="textarea" rows="2">${esc(s.globalSeoDescription)}</textarea></div>
          <div class="field"><label>AEO Kurumsal Tanım</label><textarea id="st-aeo" class="textarea" rows="3">${esc(s.aeoEntityStatement)}</textarea></div>
          <div style="margin-top: 16px;"><button type="submit" class="btn btn-primary">Ayarları Kaydet</button></div>
        </div>
      </form>

      <!-- PASSWORD CHANGE CARD -->
      <div class="admin-card" style="margin-top: 20px;">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">Yönetici Parolasını Değiştir</h2>
        <p style="font-size: 13px; color: var(--ink-muted); margin-bottom: 14px;">
          Kayıtlı yönetici: <strong>${esc(cred?.email || '')}</strong> · Parolanız PBKDF2-SHA256 (210.000 tur) + rastgele tuz ile özetlenerek saklanır.
        </p>
        <form id="pw-change-form" autocomplete="off" style="display: flex; flex-direction: column; gap: 12px; max-width: 520px;">
          <div class="field"><label>Mevcut Parola *</label><input type="password" id="pw-cur" class="input" required autocomplete="current-password" /></div>
          <div class="field"><label>Yeni Güçlü Parola (En az 10 karakter, büyük/küçük harf, rakam, sembol) *</label><input type="password" id="pw-new" class="input" required autocomplete="new-password" /></div>
          <div class="field"><label>Yeni Parola Tekrar *</label><input type="password" id="pw-confirm" class="input" required autocomplete="new-password" /></div>
          <div id="pw-change-msg"></div>
          <div><button type="submit" class="btn btn-primary btn-sm">Parolayı Güncelle</button></div>
        </form>
      </div>

      <div class="admin-card" style="margin-top: 20px;">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 8px;">JSON Veri Yedekleme, İçe Aktarma &amp; GitHub Yayınlama</h2>
        <p style="font-size: 13px; color: var(--ink-muted); margin-bottom: 16px;">
          İçe aktarılan JSON dosyaları boyut (maks. 2 MB), zararlı anahtar ve URL şeması denetiminden geçirilir.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
          <button type="button" class="btn btn-primary btn-sm" id="st-export-json">site-data.json İndir</button>
          <label class="btn btn-outline btn-sm" style="cursor: pointer;">
            JSON Dosyası İçe Aktar
            <input type="file" id="st-import-json" accept="application/json,.json" style="display: none;" />
          </label>
          <button type="button" class="btn btn-danger btn-sm" id="st-reset-default">Varsayılan Verilere Sıfırla</button>
        </div>
      </div>

      <div class="admin-card" style="margin-top: 20px;">
        <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 10px;">Otomatik Üretilen Schema.org JSON-LD (@graph)</h2>
        <pre class="code-pre">${esc(jsonLd)}</pre>
      </div>
    `;

    root.querySelector('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const rawEndpoint = root.querySelector('#st-form-endpoint').value.trim();
      if (rawEndpoint && !Store.isSafeFormspreeEndpoint(rawEndpoint)) {
        showToast('Geçersiz Formspree adresi — yalnızca https://formspree.io/... kabul edilir.');
        return;
      }
      state.settings = {
        ...state.settings,
        brandName: root.querySelector('#st-brand').value.trim(),
        slogan: root.querySelector('#st-slogan').value.trim(),
        phone: root.querySelector('#st-phone').value.trim(),
        whatsappNumber: root.querySelector('#st-wa').value.replace(/\D+/g, ''),
        email: root.querySelector('#st-email').value.trim(),
        website: Store.sanitizeUrl(root.querySelector('#st-web').value.trim(), { fallback: 'https://www.limco.com.tr' }),
        address: root.querySelector('#st-addr').value.trim(),
        city: root.querySelector('#st-city').value.trim(),
        geoLatitude: root.querySelector('#st-lat').value.trim(),
        geoLongitude: root.querySelector('#st-lng').value.trim(),
        serviceArea: root.querySelector('#st-area').value.trim(),
        formProvider: root.querySelector('#st-form-provider').value,
        formEndpoint: rawEndpoint,
        web3FormsKey: root.querySelector('#st-w3f-key').value.trim(),
        globalSeoTitle: root.querySelector('#st-seo-title').value.trim(),
        globalSeoDescription: root.querySelector('#st-seo-desc').value.trim(),
        aeoEntityStatement: root.querySelector('#st-aeo').value.trim(),
      };
      persist('Ayarlar güvenle kaydedildi.');
      renderTab();
    });

    root.querySelector('#pw-change-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const curPw = root.querySelector('#pw-cur').value;
      const newPw = root.querySelector('#pw-new').value;
      const confirmPw = root.querySelector('#pw-confirm').value;
      const msgBox = root.querySelector('#pw-change-msg');
      const stored = loadStoredCredential();

      if (!stored) return;
      const derived = await derivePasswordHash(curPw, hexToBytes(stored.saltHex), stored.iterations);
      if (!timingSafeEqualHex(derived, stored.hashHex)) {
        msgBox.innerHTML = '<div class="notice-error">Mevcut parolanız hatalı.</div>';
        return;
      }
      if (!evaluatePasswordPolicy(newPw).valid) {
        msgBox.innerHTML =
          '<div class="notice-error">Yeni parola en az 10 karakter olmalı; büyük harf, küçük harf, rakam ve özel karakter içermelidir.</div>';
        return;
      }
      if (newPw !== confirmPw) {
        msgBox.innerHTML = '<div class="notice-error">Yeni parola ve tekrarı eşleşmiyor.</div>';
        return;
      }

      await saveNewCredential(stored.email, newPw);
      root.querySelector('#pw-change-form').reset();
      msgBox.innerHTML = '<div class="notice-success">Yönetici parolanız yeni tuzlanmış PBKDF2 özetle güncellendi.</div>';
      showToast('Parola güncellendi.');
    });

    root.querySelector('#st-export-json').addEventListener('click', exportJsonData);

    root.querySelector('#st-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) {
        showToast('Dosya boyutu 2 MB sınırını aşıyor.');
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!parsed || !parsed.settings || !Array.isArray(parsed.services)) {
            showToast('Geçersiz JSON yapısı.');
            return;
          }
          const base = await Store.loadState();
          state = Store.sanitizeState(parsed, base);
          persist('JSON verisi güvenlik denetiminden geçirilerek içe aktarıldı.');
          renderTab();
        } catch {
          showToast('JSON dosyası okunamadı.');
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    root.querySelector('#st-reset-default').addEventListener('click', async () => {
      state = await Store.resetState();
      updateBadges();
      showToast('Varsayılan site-data.json verilerine dönüldü.');
      renderTab();
    });
  }

  /* =========================================================
     AUTH VIEWS & BOOTSTRAP
  ========================================================= */
  function showAppView() {
    document.getElementById('panel-auth-gate').style.display = 'none';
    document.getElementById('panel-app-view').style.display = 'flex';
    resetIdleTimer();
    updateBadges();
    renderTab();
  }

  function showAuthGate(noticeMsg) {
    document.getElementById('panel-app-view').style.display = 'none';
    document.getElementById('panel-auth-gate').style.display = 'flex';

    const hasCred = Boolean(loadStoredCredential());
    const setupView = document.getElementById('panel-setup-view');
    const loginView = document.getElementById('panel-login-view');
    const subtitle = document.getElementById('auth-subtitle');
    const loginErr = document.getElementById('login-error');

    if (hasCred) {
      setupView.style.display = 'none';
      loginView.style.display = 'block';
      subtitle.textContent = 'Yetkili Girişi';
      if (noticeMsg && loginErr) {
        loginErr.innerHTML = `<div class="notice-error">${esc(noticeMsg)}</div>`;
      }
      updateLockoutUI();
    } else {
      setupView.style.display = 'block';
      loginView.style.display = 'none';
      subtitle.textContent = 'İlk Kurulum — Yönetici Hesabı';
    }
  }

  function handleResponsiveSidebar() {
    const openBtn = document.getElementById('open-mobile-sidebar');
    const closeBtn = document.getElementById('close-mobile-sidebar');
    const sidebar = document.getElementById('admin-sidebar');
    const updateBtnVis = () => {
      const mobile = window.innerWidth < 1024;
      if (openBtn) openBtn.style.display = mobile ? 'inline-flex' : 'none';
      if (closeBtn) closeBtn.style.display = mobile ? 'inline-flex' : 'none';
      if (!mobile && sidebar) sidebar.classList.remove('mobile-open');
    };
    window.addEventListener('resize', updateBtnVis);
    updateBtnVis();

    openBtn?.addEventListener('click', () => sidebar?.classList.add('mobile-open'));
    closeBtn?.addEventListener('click', () => sidebar?.classList.remove('mobile-open'));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    state = await Store.loadState();
    handleResponsiveSidebar();
    bindIdleListeners();

    // Live password policy indicator on First-Run Setup
    const setupPwInput = document.getElementById('setup-password');
    if (setupPwInput) {
      setupPwInput.addEventListener('input', () => {
        const res = evaluatePasswordPolicy(setupPwInput.value);
        document.getElementById('pw-len')?.classList.toggle('pw-ok', res.len);
        document.getElementById('pw-upper')?.classList.toggle('pw-ok', res.upper);
        document.getElementById('pw-lower')?.classList.toggle('pw-ok', res.lower);
        document.getElementById('pw-num')?.classList.toggle('pw-ok', res.num);
        document.getElementById('pw-sym')?.classList.toggle('pw-ok', res.sym);
      });
    }

    // First-Run Admin Account Creation
    document.getElementById('panel-setup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('setup-email').value.trim().toLowerCase();
      const pw = document.getElementById('setup-password').value;
      const pw2 = document.getElementById('setup-password-confirm').value;
      const errBox = document.getElementById('setup-error');

      if (!email || !email.includes('@')) {
        errBox.innerHTML = '<div class="notice-error">Geçerli bir yönetici e-posta adresi girin.</div>';
        return;
      }
      if (!evaluatePasswordPolicy(pw).valid) {
        errBox.innerHTML =
          '<div class="notice-error">Parola tüm güvenlik kriterlerini karşılamalıdır (en az 10 karakter, büyük/küçük harf, rakam ve özel karakter).</div>';
        return;
      }
      if (pw !== pw2) {
        errBox.innerHTML = '<div class="notice-error">Girilen parolalar eşleşmiyor.</div>';
        return;
      }

      try {
        await saveNewCredential(email, pw);
        clearLockState();
        errBox.innerHTML = '';
        document.getElementById('panel-setup-form').reset();
        isAuthenticated = true;
        showAppView();
        showToast('Yönetici hesabınız PBKDF2-SHA256 ile güvenle oluşturuldu.');
      } catch (err) {
        errBox.innerHTML = `<div class="notice-error">${esc(err.message || 'Şifreleme hatası.')}</div>`;
      }
    });

    // Hardened Login Verification with Lockout & Minimum Delay
    document.getElementById('panel-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const lock = getLockState();
      if (lock.lockedUntil > Date.now()) {
        updateLockoutUI();
        return;
      }

      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pass = document.getElementById('login-password').value;
      const errBox = document.getElementById('login-error');
      const submitBtn = document.getElementById('login-submit-btn');
      const stored = loadStoredCredential();

      if (!stored) {
        showAuthGate();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Doğrulanıyor...';
      const started = Date.now();

      let valid = false;
      try {
        const derived = await derivePasswordHash(pass, hexToBytes(stored.saltHex), stored.iterations);
        const emailMatches = timingSafeEqualHex(email, stored.email);
        const hashMatches = timingSafeEqualHex(derived, stored.hashHex);
        valid = emailMatches && hashMatches;
      } catch {
        valid = false;
      }

      // Minimum 350ms verification floor against rapid automated guessing
      const elapsed = Date.now() - started;
      if (elapsed < 350) {
        await new Promise((r) => setTimeout(r, 350 - elapsed));
      }

      submitBtn.disabled = false;
      submitBtn.textContent = 'Güvenli Giriş Yap';

      if (valid) {
        clearLockState();
        errBox.innerHTML = '';
        document.getElementById('panel-login-form').reset();
        isAuthenticated = true;
        showAppView();
      } else {
        const nextLock = recordFailedLogin();
        document.getElementById('login-password').value = '';
        if (nextLock.lockedUntil > Date.now()) {
          updateLockoutUI();
        } else {
          const left = Math.max(0, 5 - nextLock.attempts);
          errBox.innerHTML = `<div class="notice-error">E-posta veya parola hatalı. (${left} deneme hakkı kaldı)</div>`;
        }
      }
    });

    // Navigation bindings
    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAuthenticated) return;
        currentTab = btn.dataset.tab;
        editingSlideId = null;
        editingPostId = null;
        editingServiceId = null;
        editingFaqId = null;
        document.getElementById('admin-sidebar')?.classList.remove('mobile-open');
        renderTab();
      });
    });

    document.getElementById('sidebar-export-json')?.addEventListener('click', exportJsonData);
    document.getElementById('panel-logout-btn')?.addEventListener('click', () => {
      lockPanel('Güvenli çıkış yapıldı.');
    });

    showAuthGate();
  });
})();
