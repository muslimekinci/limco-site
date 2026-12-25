/**
 * LIMCO Mühendislik — About Page Controller (Externalized for Strict CSP script-src 'self')
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async function () {
    const toggle = document.getElementById('about-mobile-toggle');
    const drawer = document.getElementById('about-mobile-drawer');
    if (toggle && drawer) {
      toggle.addEventListener('click', function () {
        const open = drawer.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }

    if (window.LimcoStore) {
      try {
        const state = await window.LimcoStore.loadState();
        const aeoEl = document.getElementById('about-aeo-statement');
        if (aeoEl && state.settings.aeoEntityStatement) {
          aeoEl.textContent = state.settings.aeoEntityStatement;
        }
        let script = document.getElementById('limco-jsonld');
        if (!script) {
          script = document.createElement('script');
          script.id = 'limco-jsonld';
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(window.LimcoStore.buildJsonLd(state)).replace(/<\//g, '<\\/');
      } catch {
        // Keep static fallback content
      }
    }
  });
})();
