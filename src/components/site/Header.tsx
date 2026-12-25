import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_ASSETS } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

interface HeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenExplorer: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS = [
  { id: 'hizmetler', label: 'Hizmetler' },
  { id: 'hesaplayici', label: 'Hesaplayıcı' },
  { id: 'blog', label: 'Blog' },
  { id: 'kurumsal', label: 'Kurumsal' },
  { id: 'iletisim', label: 'İletişim' },
];

export function Header({
  activeSection,
  onNavigate,
  onOpenExplorer,
  onOpenAdmin,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#111C15]/10'
          : 'bg-[#062E15]/85 backdrop-blur-md border-b border-white/10'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Mark preserving exact LIMCO logo */}
        <a
          href="#giris"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('giris');
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-[#084C22] rounded-md"
          aria-label="LIMCO Mühendislik Ana Sayfa"
        >
          <span className="w-10 h-10 rounded-md overflow-hidden bg-[#084C22] flex items-center justify-center shrink-0 border border-white/15">
            <SafeImage
              src={BRAND_ASSETS.logoMark}
              alt="LIMCO Logo"
              className="w-full h-full object-cover scale-110"
              fallbackTitle="LIMCO"
            />
          </span>
          <span
            className={`font-display text-lg font-extrabold tracking-tight transition-colors ${
              scrolled ? 'text-[#084C22]' : 'text-white'
            }`}
          >
            LIMCO
          </span>
        </a>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Ana Menü"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  scrolled
                    ? isActive
                      ? 'text-[#084C22]'
                      : 'text-[#394A40] hover:text-[#084C22]'
                    : isActive
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] transition-transform duration-200 origin-left ${
                    scrolled ? 'bg-[#084C22]' : 'bg-[#D6B16A]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('iletisim')}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
              scrolled
                ? 'bg-[#084C22] text-white hover:bg-[#063919]'
                : 'bg-white text-[#084C22] hover:bg-[#EDF1EC]'
            }`}
          >
            Teklif Al
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors cursor-pointer ${
              scrolled
                ? 'text-[#111C15] hover:bg-[#EDF1EC]'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#111C15]/10 px-5 py-5 shadow-lg">
          <nav aria-label="Mobil Menü" className="flex flex-col divide-y divide-[#111C15]/8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`py-3.5 text-base font-medium transition-colors ${
                  activeSection === item.id ? 'text-[#084C22] font-semibold' : 'text-[#111C15]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 pt-4 border-t border-[#111C15]/10 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleLinkClick('iletisim')}
              className="w-full py-3 px-4 rounded-lg bg-[#084C22] text-white text-sm font-semibold text-center"
            >
              Teklif Al
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenExplorer();
                }}
                className="py-2.5 px-3 rounded-lg border border-[#111C15]/15 text-xs font-semibold text-[#111C15]"
              >
                Hızlı Gezgin
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="py-2.5 px-3 rounded-lg border border-[#084C22]/25 bg-[#F2F7F3] text-xs font-semibold text-[#084C22]"
              >
                Yönetim Paneli
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
