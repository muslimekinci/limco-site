/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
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

function LimcoAppShell() {
  const [view, setView] = useState<'site' | 'admin'>('site');
  const [activeSection, setActiveSection] = useState<string>('giris');
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');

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

  if (view === 'admin') {
    return (
      <AdminPanel
        onBackToSite={() => {
          setView('site');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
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
        onOpenAdmin={() => {
          setView('admin');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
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
          onOpenAdmin={() => {
            setView('admin');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      </main>

      <CreativeNavigator
        activeSection={activeSection}
        explorerOpen={explorerOpen}
        onSetExplorerOpen={setExplorerOpen}
        onNavigate={navigateToSection}
        onOpenAdmin={() => {
          setView('admin');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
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
