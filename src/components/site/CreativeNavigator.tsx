import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, LayoutDashboard, Search, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';

interface CreativeNavigatorProps {
  activeSection: string;
  explorerOpen: boolean;
  onSetExplorerOpen: (open: boolean) => void;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

const CHAPTERS = [
  { id: 'giris', num: '01', label: 'Giriş & Slider' },
  { id: 'hizmetler', num: '02', label: 'Hizmetler' },
  { id: 'hesaplayici', num: '03', label: 'Hesaplayıcı' },
  { id: 'kurumsal', num: '04', label: 'Kurumsal' },
  { id: 'blog', num: '05', label: 'Blog & Mevzuat' },
  { id: 'sss', num: '06', label: 'SSS (AEO)' },
  { id: 'iletisim', num: '07', label: 'İletişim' },
];

export function CreativeNavigator({
  activeSection,
  explorerOpen,
  onSetExplorerOpen,
  onNavigate,
  onOpenAdmin,
}: CreativeNavigatorProps) {
  const { state } = useCms();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onSetExplorerOpen(!explorerOpen);
      } else if (e.key === 'Escape' && explorerOpen) {
        onSetExplorerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [explorerOpen, onSetExplorerOpen]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { services: state.services, posts: state.posts.filter((p) => p.status === 'published') };
    return {
      services: state.services.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.standard.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q)
      ),
      posts: state.posts.filter(
        (p) =>
          p.status === 'published' &&
          (p.title.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.geoKeywords.some((k) => k.toLowerCase().includes(q)))
      ),
    };
  }, [query, state.services, state.posts]);

  const jumpTo = (sectionId: string) => {
    onSetExplorerOpen(false);
    setQuery('');
    onNavigate(sectionId);
  };

  return (
    <>
      {/* Desktop Right-Edge Architectural Chapter Rail */}
      <aside
        aria-label="Sayfa Bölümleri"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5"
      >
        {CHAPTERS.map((ch) => {
          const active = activeSection === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              title={`${ch.num}. ${ch.label}`}
              className="group flex items-center justify-end gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded bg-[#111C15] text-white transition-opacity duration-150 pointer-events-none ${
                  active ? 'opacity-100' : 'opacity-0 group-hover:opacity-95'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block h-[2px] transition-all duration-200 ${
                  active
                    ? 'w-7 bg-[#084C22]'
                    : 'w-3.5 bg-[#111C15]/25 group-hover:w-5 group-hover:bg-[#084C22]/70'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Compact Floating Compass Trigger (Well within mobile sticky budget) */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenAdmin}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/95 backdrop-blur-md text-[#111C15] border border-[#111C15]/15 shadow-lg hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <LayoutDashboard className="w-3.5 h-3.5 text-[#084C22]" />
          <span>Yönetim Paneli</span>
        </button>

        <button
          type="button"
          onClick={() => onSetExplorerOpen(true)}
          aria-label="Hızlı Gezgin ve Site Pusulası"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#084C22] text-white border border-white/15 shadow-lg hover:bg-[#063919] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Compass className="w-4 h-4 text-[#D8B978]" />
          <span>Site Pusulası</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] text-white/75 pl-1 border-l border-white/20">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Creative Interactive Atlas & Instant Search Overlay */}
      {explorerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="LIMCO Site Pusulası ve Hızlı Gezgin"
          className="fixed inset-0 z-50 bg-[#05180D]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => onSetExplorerOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full border border-[#111C15]/10 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-[#111C15]/10 flex items-center gap-3 bg-[#F7F8F5]">
              <Search className="w-5 h-5 text-[#084C22] shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Hizmet, standart (ISO 14064, SKDM, Yeşil OSB) veya blog yazısı arayın..."
                className="flex-1 bg-transparent text-sm sm:text-base text-[#111C15] placeholder:text-[#4A5A50]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onSetExplorerOpen(false)}
                aria-label="Pusula menüsünü kapat"
                className="w-9 h-9 rounded-lg border border-[#111C15]/15 hover:bg-white inline-flex items-center justify-center text-[#111C15] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Visual Chapter Map */}
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-semibold text-[#4A5A50] mb-3">
                  Sayfa Bölümleri
                </p>
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpTo(ch.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                      activeSection === ch.id
                        ? 'bg-[#084C22] text-white font-semibold'
                        : 'text-[#111C15] hover:bg-[#EDF1EC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          activeSection === ch.id ? 'text-[#D8B978]' : 'text-[#4A5A50]'
                        }`}
                      >
                        {ch.num}
                      </span>
                      <span>{ch.label}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>
                ))}

                <div className="pt-4 mt-4 border-t border-[#111C15]/10">
                  <button
                    type="button"
                    onClick={() => {
                      onSetExplorerOpen(false);
                      onOpenAdmin();
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-lg bg-[#F2F7F3] border border-[#084C22]/20 text-sm font-semibold text-[#084C22] hover:bg-[#E5EFE8] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Yönetim Paneli (CMS)</span>
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Column: Live Filtered Services & Blog Directory */}
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#4A5A50] mb-3">
                    Mühendislik Hizmetleri ({searchResults.services.length})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {searchResults.services.map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => jumpTo('hizmetler')}
                        className="text-left p-3.5 rounded-xl border border-[#111C15]/10 hover:border-[#084C22]/40 hover:bg-[#F7F8F5] transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] font-medium text-[#084C22] mb-0.5">
                          {srv.number}. {srv.standard}
                        </p>
                        <p className="font-display text-sm font-bold text-[#111C15]">
                          {srv.title}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#4A5A50] mb-3">
                    Mevzuat &amp; Blog Rehberleri ({searchResults.posts.length})
                  </p>
                  <div className="space-y-2">
                    {searchResults.posts.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => jumpTo('blog')}
                        className="w-full text-left px-3.5 py-3 rounded-xl border border-[#111C15]/10 hover:border-[#084C22]/40 hover:bg-[#F7F8F5] transition-colors cursor-pointer flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#4A5A50] mb-0.5">{post.category}</p>
                          <p className="text-sm font-semibold text-[#111C15] truncate">
                            {post.title}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#084C22] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
