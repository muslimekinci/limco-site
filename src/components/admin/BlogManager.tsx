import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { BlogPost, MEDIA_LIBRARY } from '../../types/cms';
import { formatDateTr, slugifyTr } from '../../utils/slugify';

export function BlogManager() {
  const { state, savePost, deletePost } = useCms();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [paragraphsText, setParagraphsText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [notice, setNotice] = useState('');

  const openEditor = (post: BlogPost) => {
    setEditing(post);
    setParagraphsText(post.content.join('\n\n'));
    setKeywordsText(post.geoKeywords.join(', '));
  };

  const createNewPost = () => {
    const today = new Date().toISOString().slice(0, 10);
    const fresh: BlogPost = {
      id: `post-${Date.now()}`,
      slug: 'yeni-surdurulebilirlik-rehberi',
      title: 'Yeni Mevzuat ve Sürdürülebilirlik Rehberi',
      category: 'SKDM & CBAM',
      excerpt: 'Makalenizin arama sonuçlarında ve kartlarda görünecek kısa özeti.',
      aeoSummary:
        'Yapay zeka arama motorlarının (ChatGPT, Perplexity, Google AI Overviews) doğrudan alıntılayacağı 2-3 cümlelik net yanıt özeti.',
      content: [
        'Birinci paragraf: Konunun temel yasal dayanağı ve işletmelere etkisi.',
        'İkinci paragraf: Uygulama adımları ve LIMCO mühendislik yaklaşımı.',
      ],
      author: 'LIMCO Mühendislik Ekibi',
      authorRole: 'Çevre Mühendisliği & Sürdürülebilirlik',
      publishedAt: today,
      readTimeMinutes: 5,
      imageUrl: MEDIA_LIBRARY[3].url,
      imageAlt: 'Sürdürülebilir sanayi tesisi görseli',
      featured: false,
      status: 'draft',
      seoTitle: 'Yeni Rehber Başlığı | LIMCO Mühendislik',
      seoDescription:
        'ISO 14064, SKDM ve sürdürülebilirlik süreçleri hakkında 120-160 karakter arası net SEO açıklaması.',
      geoKeywords: ['SKDM danışmanlığı', 'ISO 14064-1', 'Diyarbakır çevre danışmanlık'],
      faqs: [],
    };
    openEditor(fresh);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanedParagraphs = paragraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const cleanedKeywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    savePost({
      ...editing,
      slug: slugifyTr(editing.slug || editing.title),
      content: cleanedParagraphs.length > 0 ? cleanedParagraphs : [editing.excerpt],
      geoKeywords: cleanedKeywords,
    });

    setEditing(null);
    setNotice('Makale kaydedildi ve SEO/AEO şeması otomatik güncellendi.');
    window.setTimeout(() => setNotice(''), 2500);
  };

  const seoTitleLen = editing?.seoTitle.length ?? 0;
  const seoDescLen = editing?.seoDescription.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111C15]">
            Blog &amp; SEO / GEO / AEO Makale Yönetimi
          </h2>
          <p className="text-sm text-[#4A5A50]">
            Her yazı için Google önizlemesi, AEO doğrudan yanıt kutusu ve otomatik Türkçe URL slug
            yapısı hazırdır.
          </p>
        </div>
        <button
          type="button"
          onClick={createNewPost}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Makale Yaz</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-lg bg-[#F2F7F3] border border-[#084C22]/25 px-4 py-3 text-sm text-[#084C22] flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      {!editing ? (
        <div className="bg-white rounded-xl border border-[#111C15]/10 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#111C15]/10 text-[11px] font-semibold text-[#4A5A50] bg-[#F7F8F5]">
                <th className="py-3 px-4">Makale Başlığı &amp; Slug</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111C15]/8 text-sm">
              {state.posts.map((post) => (
                <tr key={post.id} className="hover:bg-[#F7F8F5]/70 transition-colors">
                  <td className="py-3.5 px-4 max-w-md">
                    <p className="font-semibold text-[#111C15] truncate">{post.title}</p>
                    <p className="font-mono text-xs text-[#4A5A50] truncate">/blog/{post.slug}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#394A40] whitespace-nowrap">
                    {post.category}
                  </td>
                  <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                    <span
                      className={
                        post.status === 'published'
                          ? 'text-[#084C22] font-semibold'
                          : 'text-[#B45309] font-semibold'
                      }
                    >
                      {post.status === 'published' ? 'Yayında' : 'Taslak'}
                    </span>
                    {post.featured && <span className="text-[#4A5A50]"> · Manşet</span>}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#4A5A50] whitespace-nowrap tabular-nums">
                    {formatDateTr(post.publishedAt)}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditor(post)}
                      className="px-3 py-1.5 rounded-lg border border-[#111C15]/15 hover:border-[#084C22] hover:text-[#084C22] text-xs font-semibold cursor-pointer"
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePost(post.id)}
                      aria-label="Makaleyi sil"
                      className="p-1.5 rounded-lg border border-[#111C15]/12 text-[#B91C1C] hover:bg-red-50 cursor-pointer align-middle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#111C15]/10 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#111C15]/10">
            <h3 className="font-display text-base font-bold text-[#111C15]">
              Makale Editörü (SEO + AEO + GEO)
            </h3>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111C15] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="accent-[#084C22] w-4 h-4"
                />
                <span>Manşet Yazısı</span>
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as 'published' | 'draft',
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-[#111C15]/15 text-xs font-semibold bg-white"
              >
                <option value="published">Yayında</option>
                <option value="draft">Taslak</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Editorial Fields */}
            <div className="lg:col-span-7 space-y-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                  Makale Başlığı (H1)
                </span>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditing({
                      ...editing,
                      title: nextTitle,
                      slug: slugifyTr(nextTitle),
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-medium"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Kategori</span>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as BlogPost['category'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-[#111C15]/15 text-sm bg-white"
                  >
                    <option value="SKDM & CBAM">SKDM &amp; CBAM</option>
                    <option value="Karbon & ISO 14064">Karbon &amp; ISO 14064</option>
                    <option value="Su Yönetimi">Su Yönetimi</option>
                    <option value="Yeşil OSB & TSRS">Yeşil OSB &amp; TSRS</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Yayın Tarihi</span>
                  <input
                    type="date"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#111C15]/15 text-sm font-mono"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#111C15] mb-1.5">Kapak Görseli</span>
                  <select
                    value={editing.imageUrl}
                    onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#111C15]/15 text-sm bg-white"
                  >
                    {MEDIA_LIBRARY.map((m) => (
                      <option key={m.url} value={m.url}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                  Kısa Kart Özeti (Excerpt)
                </span>
                <textarea
                  rows={2}
                  required
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#084C22] mb-1.5">
                  AEO Doğrudan Yanıt Özeti (Yapay Zeka &amp; Öne Çıkan Snippet Kutusu)
                </span>
                <textarea
                  rows={3}
                  required
                  value={editing.aeoSummary}
                  onChange={(e) => setEditing({ ...editing, aeoSummary: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#084C22]/30 bg-[#F2F7F3]/50 text-sm"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                  Makale İçeriği (Paragraflar arası boş satır bırakın)
                </span>
                <textarea
                  rows={7}
                  required
                  value={paragraphsText}
                  onChange={(e) => setParagraphsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#111C15]/15 text-sm leading-relaxed"
                />
              </label>
            </div>

            {/* Right Column: Live SEO / GEO Preview & Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl bg-[#F7F8F5] border border-[#111C15]/10 p-4 space-y-2">
                <p className="text-[11px] font-semibold text-[#4A5A50]">
                  Google Arama Sonucu Canlı Önizleme
                </p>
                <p className="text-xs text-[#084C22] font-mono truncate">
                  www.limco.com.tr › blog › {editing.slug}
                </p>
                <p className="text-base font-semibold text-[#1A0DAB] leading-snug line-clamp-2">
                  {editing.seoTitle || editing.title}
                </p>
                <p className="text-xs text-[#4A5A50] leading-relaxed line-clamp-3">
                  {editing.seoDescription || editing.excerpt}
                </p>
              </div>

              <label className="block">
                <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                  URL Slug (Laravel Route)
                </span>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: slugifyTr(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-xs font-mono"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#111C15]">SEO Meta Başlık (30-60)</span>
                  <span
                    className={`font-mono tabular-nums ${
                      seoTitleLen >= 30 && seoTitleLen <= 65 ? 'text-[#084C22]' : 'text-[#B45309]'
                    }`}
                  >
                    {seoTitleLen} karakter
                  </span>
                </div>
                <input
                  type="text"
                  value={editing.seoTitle}
                  onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-sm"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#111C15]">SEO Meta Açıklama (120-160)</span>
                  <span
                    className={`font-mono tabular-nums ${
                      seoDescLen >= 110 && seoDescLen <= 165 ? 'text-[#084C22]' : 'text-[#B45309]'
                    }`}
                  >
                    {seoDescLen} karakter
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={editing.seoDescription}
                  onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-sm"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                  GEO &amp; Semantik Anahtar Kavramlar (virgülle ayırın)
                </span>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#111C15]/15 text-xs"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#111C15]/10">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-[#111C15]/15 text-sm font-medium text-[#4A5A50] cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold cursor-pointer"
            >
              Makaleyi Kaydet
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
