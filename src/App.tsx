/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminPanel } from './components/admin/AdminPanel';
import { BlogSection } from './components/site/BlogSection';
import { CorporateSection } from './components/site/CorporateSection';
import { CreativeNavigator } from './components/site/CreativeNavigator';
import { FaqAndContactSection } from './components/site/FaqAndContactSection';
import { FootprintCalculator } from './components/site/FootprintCalculator';
import { Header } from './components/site/Header';
import { HeroSlider } from './components/site/HeroSlider';
import { ServicesSection } from './components/site/ServicesSection';
import { CmsProvider } from './context/CmsContext';

const SECTION_IDS = ['giris', 'hizmetler', 'hesaplayici', 'kurumsal', 'blog', 'sss', 'iletisim'];
const AUTH_SESSION_KEY = 'limco_admin_session_email';

function isAdminHash(hash: string): boolean {
  const clean = hash.replace(/^#\/?/, '').toLowerCase();
  return clean === 'yonetim' || clean === 'admin';
}

function LimcoAppShell() {
  const [view, setView] = useState<'site' | 'admin'>(() =>
    isAdminHash(window.location.hash) ? 'admin' : 'site'
  );
  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(AUTH_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [activeSection, setActiveSection] = useState<string>('giris');
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');

  useEffect(() => {
    const onHashChange = () => {
      if (isAdminHash(window.location.hash)) {
        setView('admin');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (view !== 'site') return;
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [view]);

  const navigateToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRequestServiceQuote = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    navigateToSection('iletisim');
  };

  const openAdminGate = () => {
    setView('admin');
    try {
      window.history.replaceState(null, '', '#/yonetim');
    } catch {
      // Ignore history API restrictions
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const returnToSite = () => {
    setView('site');
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLoginSuccess = (email: string) => {
    setAdminEmail(email);
    try {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, email);
    } catch {
      // Ignore
    }
  };

  const handleLogout = () => {
    setAdminEmail(null);
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore
    }
    returnToSite();
  };

  if (view === 'admin') {
    if (!adminEmail) {
      return <AdminLogin onSuccess={handleLoginSuccess} onBackToSite={returnToSite} />;
    }
    return (
      <AdminPanel
        adminEmail={adminEmail}
        onBackToSite={returnToSite}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111C15]">
      <a
        href="#ana-icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#084C22] focus:text-white focus:rounded-lg"
      >
        Ana içeriğe atla
      </a>

      <Header
        activeSection={activeSection}
        onNavigate={navigateToSection}
        onOpenExplorer={() => setExplorerOpen(true)}
      />

      <main id="ana-icerik">
        <HeroSlider onNavigate={navigateToSection} />
        <ServicesSection onRequestQuoteForService={handleRequestServiceQuote} />
        <FootprintCalculator />
        <CorporateSection />
        <BlogSection
          onNavigateContact={(topic) => {
            if (topic) setPreselectedService(topic);
            navigateToSection('iletisim');
          }}
        />
        <FaqAndContactSection
          preselectedService={preselectedService}
          onNavigate={navigateToSection}
          onOpenAdminLogin={openAdminGate}
        />
      </main>

      <CreativeNavigator
        activeSection={activeSection}
        explorerOpen={explorerOpen}
        onSetExplorerOpen={setExplorerOpen}
        onNavigate={navigateToSection}
      />
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <LimcoAppShell />
    </CmsProvider>
  );
}
