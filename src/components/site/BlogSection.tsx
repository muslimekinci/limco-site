import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { BlogPost } from '../../types/cms';
import { formatDateTr } from '../../utils/slugify';
import { SafeImage } from '../common/SafeImage';

interface BlogSectionProps {
  onNavigateContact: (topic?: string) => void;
}

const CATEGORIES = [
  'Tümü',
  'SKDM & CBAM',
  'Karbon & ISO 14064',
  'Su Yönetimi',
  'Yeşil OSB & TSRS',
] as const;

export function BlogSection({ onNavigateContact }: BlogSectionProps) {
  const { state } = useCms();
  const [activeCategory, setActiveCategory] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null);

  const publishedPosts = useMemo(
    () => state.posts.filter((p) => p.status === 'published'),
    [state.posts]
  );

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((post) => {
      const matchesCat = activeCategory === 'Tümü' || post.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.geoKeywords.some((k) => k.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [publishedPosts, activeCategory, searchQuery]);

  const featuredPost =
    filteredPosts.find((p) => p.featured) ?? filteredPosts[0] ?? null;
  const secondaryPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : [];

  return (
    <section
      id="blog"
      aria-labelledby="blog-baslik"
      className="py-20 lg:py-28 bg-white border-y border-[#111C15]/10"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#084C22] mb-3">
              Mevzuat, Standartlar &amp; Bilgi Merkezi
            </p>
            <h2
              id="blog-baslik"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111C15]"
            >
              Sürdürülebilirlik ve Çevre Mühendisliği Rehberleri
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#4A5A50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SKDM, ISO 14064, Yeşil OSB ara..."
              aria-label="Blog yazılarında ara"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F7F8F5] border border-[#111C15]/15 text-sm text-[#111C15] placeholder:text-[#4A5A50]/70 focus:border-[#084C22] focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Blog Kategorileri"
          className="flex flex-wrap items-center gap-2 pb-8 mb-10 border-b border-[#111C15]/10"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#084C22] text-white'
                    : 'bg-[#F2F5F2] text-[#394A40] hover:bg-[#E5ECE6] hover:text-[#111C15]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F8F5] border border-[#111C15]/10 p-12 text-center">
            <BookOpen className="w-8 h-8 text-[#084C22] mx-auto mb-3 opacity-75" />
            <p className="font-display text-lg font-semibold text-[#111C15] mb-1">
              Aramanızla eşleşen içerik bulunamadı
            </p>
            <p className="text-sm text-[#4A5A50] mb-5">
              Farklı bir anahtar kelime deneyin veya tüm kategorileri görüntüleyin.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Tümü');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-[#084C22] text-white text-sm font-semibold cursor-pointer"
            >
              Filtreyi Temizle
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Editorial Lead Feature Article */}
            {featuredPost && (
              <article
                onClick={() => setReadingPost(featuredPost)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setReadingPost(featuredPost);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${featuredPost.title} makalesini oku`}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch rounded-2xl bg-[#F7F8F5] border border-[#111C15]/10 overflow-hidden cursor-pointer hover:border-[#084C22]/40 transition-colors focus-visible:ring-2 focus-visible:ring-[#084C22]"
              >
                <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto overflow-hidden bg-[#084C22]">
                  <SafeImage
                    src={featuredPost.imageUrl}
                    alt={featuredPost.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={featuredPost.title}
                  />
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    {/* Clean Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5A50] mb-4">
                      <span className="font-semibold text-[#084C22]">
                        {featuredPost.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featuredPost.publishedAt}>
                        {formatDateTr(featuredPost.publishedAt)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>{featuredPost.readTimeMinutes} dk okuma</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111C15] group-hover:text-[#084C22] transition-colors mb-4">
                      {featuredPost.title}
                    </h3>

                    <p className="text-sm sm:text-base text-[#4A5A50] leading-relaxed mb-6">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#111C15]/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#4A5A50]">{featuredPost.authorRole}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#084C22] whitespace-nowrap">
                      <span>Rehberi Oku</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Articles Grid */}
            {secondaryPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setReadingPost(post)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setReadingPost(post);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${post.title} makalesini oku`}
                    className="group rounded-xl bg-white border border-[#111C15]/10 overflow-hidden flex flex-col cursor-pointer hover:border-[#084C22]/40 transition-colors focus-visible:ring-2 focus-visible:ring-[#084C22]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#084C22]">
                      <SafeImage
                        src={post.imageUrl}
                        alt={post.imageAlt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallbackTitle={post.title}
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5A50] mb-3">
                          <span className="font-semibold text-[#084C22]">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <time dateTime={post.publishedAt}>
                            {formatDateTr(post.publishedAt)}
                          </time>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTimeMinutes} dk</span>
                        </div>
                        <h3 className="font-display text-lg font-bold tracking-tight text-[#111C15] group-hover:text-[#084C22] transition-colors mb-2.5">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[#4A5A50] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#111C15]/8 flex items-center justify-between text-xs font-semibold text-[#084C22]">
                        <span>Devamını Oku</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Editorial Article Reader Modal (AEO / GEO Optimized Structure) */}
      {readingPost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 bg-[#06180D]/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setReadingPost(null)}
        >
          <article
            className="bg-white rounded-2xl max-w-3xl w-full border border-[#111C15]/10 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="px-6 sm:px-8 py-4 border-b border-[#111C15]/10 flex items-center justify-between gap-4 bg-[#F7F8F5]">
              <div className="flex items-center gap-2 text-xs text-[#4A5A50] truncate">
                <span className="font-semibold text-[#084C22]">{readingPost.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={readingPost.publishedAt}>
                  {formatDateTr(readingPost.publishedAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{readingPost.readTimeMinutes} dk okuma</span>
              </div>
              <button
                type="button"
                onClick={() => setReadingPost(null)}
                aria-label="Makaleyi kapat"
                className="w-9 h-9 rounded-lg border border-[#111C15]/15 hover:bg-white inline-flex items-center justify-center text-[#111C15] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Editorial Body */}
            <div className="overflow-y-auto">
              <div className="aspect-[16/9] max-h-[300px] w-full overflow-hidden bg-[#084C22]">
                <SafeImage
                  src={readingPost.imageUrl}
                  alt={readingPost.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackTitle={readingPost.title}
                />
              </div>

              <div className="p-6 sm:p-10 space-y-6">
                <header>
                  <h3
                    id="article-modal-title"
                    className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111C15] mb-3"
                  >
                    {readingPost.title}
                  </h3>
                  <p className="text-xs text-[#4A5A50]">
                    Yazar: <strong className="text-[#111C15]">{readingPost.author}</strong> —{' '}
                    {readingPost.authorRole}
                  </p>
                </header>

                {/* AEO Direct Answer / Executive Summary Box */}
                <div className="rounded-xl bg-[#F2F7F3] border border-[#084C22]/15 p-5">
                  <p className="text-xs font-semibold text-[#084C22] mb-1.5">
                    Özet Yanıt (AEO Yönetici Özeti)
                  </p>
                  <p className="text-sm text-[#111C15] leading-relaxed">
                    {readingPost.aeoSummary}
                  </p>
                </div>

                {/* Main Article Paragraphs */}
                <div className="space-y-4 text-[15px] sm:text-base text-[#2D3B32] leading-[1.75]">
                  {readingPost.content.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {/* Article-Specific FAQs */}
                {readingPost.faqs.length > 0 && (
                  <div className="pt-6 border-t border-[#111C15]/10 space-y-4">
                    <h4 className="font-display text-lg font-bold text-[#111C15]">
                      Bu Konuda Sık Sorulan Sorular
                    </h4>
                    <div className="space-y-4">
                      {readingPost.faqs.map((faq, idx) => (
                        <div key={idx} className="rounded-xl bg-[#F7F8F5] p-4 border border-[#111C15]/8">
                          <p className="font-display text-sm font-bold text-[#111C15] mb-1">
                            {faq.question}
                          </p>
                          <p className="text-sm text-[#4A5A50] leading-relaxed">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEO/GEO Metadata Footer inside reader */}
                <div className="pt-5 border-t border-[#111C15]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#4A5A50]">
                  <span>Konular: {readingPost.geoKeywords.join(' · ')}</span>
                  <span className="font-mono">/blog/{readingPost.slug}</span>
                </div>
              </div>
            </div>

            {/* Reader Bottom Action */}
            <div className="px-6 sm:px-8 py-4 bg-[#F7F8F5] border-t border-[#111C15]/10 flex items-center justify-between gap-4">
              <span className="text-xs text-[#4A5A50] hidden sm:inline">
                Tesisiniz için güncel mevzuat değerlendirmesi mi gerekiyor?
              </span>
              <button
                type="button"
                onClick={() => {
                  const title = readingPost.category;
                  setReadingPost(null);
                  onNavigateContact(title);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer whitespace-nowrap ml-auto"
              >
                Uzmanımızla Görüşün
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
