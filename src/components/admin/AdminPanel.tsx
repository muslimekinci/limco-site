import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  FileText,
  Globe,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { BRAND_ASSETS } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';
import { BlogManager } from './BlogManager';
import { FaqManager } from './FaqManager';
import { LeadsManager } from './LeadsManager';
import { SeoLaravelManager } from './SeoLaravelManager';
import { ServicesManager } from './ServicesManager';
import { SliderManager } from './SliderManager';

type AdminTab = 'overview' | 'sliders' | 'posts' | 'services' | 'faqs' | 'leads' | 'seo';

interface AdminPanelProps {
  adminEmail: string;
  onBackToSite: () => void;
  onLogout: () => void;
}

const MENU_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'sliders', label: 'Hero Slider', icon: Images },
  { id: 'posts', label: 'Blog & Makaleler', icon: FileText },
  { id: 'services', label: 'Hizmetler', icon: Briefcase },
  { id: 'faqs', label: 'SSS (AEO)', icon: HelpCircle },
  { id: 'leads', label: 'Gelen Talepler', icon: Inbox },
  { id: 'seo', label: 'SEO / GEO & Laravel', icon: Globe },
];

export function AdminPanel({ adminEmail, onBackToSite, onLogout }: AdminPanelProps) {
  const { state } = useCms();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const newLeadsCount = state.leads.filter((l) => l.status === 'Yeni').length;
  const activeSlidesCount = state.slides.filter((s) => s.active).length;
  const publishedPostsCount = state.posts.filter((p) => p.status === 'published').length;

  const activeLabel = MENU_ITEMS.find((m) => m.id === activeTab)?.label ?? 'Genel Bakış';

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F3] text-[#111C15] flex">
      {/* Desktop Sidebar (256px) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#062411] text-white border-r border-white/10">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
          <span className="w-9 h-9 rounded-md overflow-hidden bg-[#084C22] border border-white/15 shrink-0">
            <SafeImage
              src={BRAND_ASSETS.logoMark}
              alt="LIMCO"
              className="w-full h-full object-cover scale-110"
              fallbackTitle="LIMCO"
            />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold tracking-tight truncate">LIMCO Panel</p>
            <p className="text-[11px] text-white/60 truncate">İçerik &amp; SEO Yönetimi</p>
          </div>
        </div>

        <nav aria-label="Yönetim Menüsü" className="flex-1 p-3 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#084C22] text-white border border-white/15'
                    : 'text-white/75 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'leads' && newLeadsCount > 0 && (
                  <span className="font-mono text-xs text-[#D8B978] tabular-nums">
                    {newLeadsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="px-1 pb-1">
            <p className="text-xs font-semibold text-white truncate">{adminEmail}</p>
            <p className="text-[11px] text-white/55">Süper Yönetici</p>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-white text-[#084C22] hover:bg-[#EDF1EC] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Canlı Siteye Dön</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-white/15 text-white/80 hover:bg-white/10 hover:text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Güvenli Çıkış</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#04180B]/65 flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#062411] text-white h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-display text-sm font-bold">LIMCO Yönetim</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Menüyü kapat"
                className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      activeTab === item.id ? 'bg-[#084C22] text-white' : 'text-white/75'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full py-2.5 rounded-lg bg-white text-[#084C22] text-xs font-semibold"
              >
                Canlı Siteye Dön
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full py-2 rounded-lg border border-white/15 text-white/80 text-xs font-medium"
              >
                Güvenli Çıkış
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on Left + 1 Action on Right */}
        <header className="h-16 bg-white border-b border-[#111C15]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Yönetim menüsünü aç"
              className="lg:hidden w-10 h-10 rounded-lg border border-[#111C15]/12 inline-flex items-center justify-center text-[#111C15]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm text-[#4A5A50] truncate">
              <span>LIMCO Yönetim</span>
              <span className="mx-2 text-[#111C15]/30">/</span>
              <span className="font-semibold text-[#111C15]">{activeLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Siteyi Önizle</span>
          </button>
        </header>

        {/* Tab Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111C15]">
                  Hoş Geldiniz — LIMCO İçerik ve SEO Yönetim Paneli
                </h1>
                <p className="text-sm text-[#4A5A50] mt-1">
                  Yaptığınız tüm düzenlemeler anında kurumsal web sitesine yansır ve PHP/Laravel
                  geçişi için yapılandırılmış formatta saklanır.
                </p>
              </div>

              {/* Tabular KPI Strip (Flat 1px border, zero nested clutter) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('sliders')}
                  className="bg-white rounded-xl border border-[#111C15]/10 p-5 text-left hover:border-[#084C22]/40 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-[#4A5A50]">Aktif Hero Slayt</p>
                  <p className="font-display text-3xl font-bold text-[#111C15] tabular-nums mt-2">
                    {activeSlidesCount}
                  </p>
                  <p className="text-xs text-[#084C22] font-medium mt-2">Slaytları yönet →</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('posts')}
                  className="bg-white rounded-xl border border-[#111C15]/10 p-5 text-left hover:border-[#084C22]/40 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-[#4A5A50]">Yayındaki Blog Yazısı</p>
                  <p className="font-display text-3xl font-bold text-[#111C15] tabular-nums mt-2">
                    {publishedPostsCount}
                  </p>
                  <p className="text-xs text-[#084C22] font-medium mt-2">Makale ekle / düzenle →</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('leads')}
                  className="bg-white rounded-xl border border-[#111C15]/10 p-5 text-left hover:border-[#084C22]/40 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-[#4A5A50]">Yeni Gelen Talep</p>
                  <p className="font-display text-3xl font-bold text-[#084C22] tabular-nums mt-2">
                    {newLeadsCount}
                  </p>
                  <p className="text-xs text-[#4A5A50] mt-2 tabular-nums">
                    Toplam {state.leads.length} kayıt
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('faqs')}
                  className="bg-white rounded-xl border border-[#111C15]/10 p-5 text-left hover:border-[#084C22]/40 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-[#4A5A50]">AEO SSS Kaydı</p>
                  <p className="font-display text-3xl font-bold text-[#111C15] tabular-nums mt-2">
                    {state.faqs.length}
                  </p>
                  <p className="text-xs text-[#084C22] font-medium mt-2">FAQPage şeması aktif →</p>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Leads Table */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-[#111C15]/10 overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#111C15]/10 flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-[#111C15]">
                      Son Gelen Teklif ve Hesaplama Talepleri
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('leads')}
                      className="text-xs font-semibold text-[#084C22] cursor-pointer"
                    >
                      Tümünü Gör
                    </button>
                  </div>
                  <div className="divide-y divide-[#111C15]/8">
                    {state.leads.slice(0, 4).map((lead) => (
                      <div
                        key={lead.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111C15] truncate">
                            {lead.fullName} · {lead.company}
                          </p>
                          <p className="text-xs text-[#4A5A50] truncate">
                            {lead.serviceInterest} · {lead.source}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#084C22] whitespace-nowrap shrink-0">
                          {lead.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Factual Technical SEO / GEO / AEO Readiness Checklist */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-[#111C15]/10 p-5 space-y-4">
                  <h2 className="font-display text-sm font-bold text-[#111C15]">
                    Teknik SEO / GEO / AEO Kontrol Listesi
                  </h2>
                  <ul className="space-y-3 text-xs text-[#394A40]">
                    {[
                      'Organization & ProfessionalService JSON-LD aktif',
                      'Diyarbakır (TR-21) GEO koordinat ve bölge etiketleri tanımlı',
                      'FAQPage Schema ile AEO doğrudan yanıt blokları yayında',
                      'Tüm 6 mühendislik hizmeti OfferCatalog olarak indeksli',
                      'Blog yazıları için Türkçe slug ve SERP önizlemesi hazır',
                      'Laravel 11 migration & seed JSON şeması dışa aktarıma hazır',
                    ].map((checkItem) => (
                      <li key={checkItem} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#084C22] shrink-0 mt-0.5" />
                        <span>{checkItem}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3 border-t border-[#111C15]/10">
                    <button
                      type="button"
                      onClick={() => setActiveTab('seo')}
                      className="text-xs font-semibold text-[#084C22] hover:underline cursor-pointer"
                    >
                      JSON-LD ve Laravel Geçiş Dosyalarını İncele →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sliders' && <SliderManager />}
          {activeTab === 'posts' && <BlogManager />}
          {activeTab === 'services' && <ServicesManager />}
          {activeTab === 'faqs' && <FaqManager />}
          {activeTab === 'leads' && <LeadsManager />}
          {activeTab === 'seo' && <SeoLaravelManager />}
        </main>
      </div>
    </div>
  );
}
