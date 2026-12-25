import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_CMS_DATA } from '../data/initialCmsData';
import {
  BlogPost,
  CmsState,
  FaqItem,
  HeroSlide,
  LeadEntry,
  LeadStatus,
  ServiceItem,
  SiteSettings,
} from '../types/cms';

const STORAGE_KEY = 'limco_cms_state_v1';

interface CmsContextValue {
  state: CmsState;
  saveSlide: (slide: HeroSlide) => void;
  deleteSlide: (id: string) => void;
  reorderSlide: (id: string, direction: 'up' | 'down') => void;
  saveService: (service: ServiceItem) => void;
  savePost: (post: BlogPost) => void;
  deletePost: (id: string) => void;
  saveFaq: (faq: FaqItem) => void;
  deleteFaq: (id: string) => void;
  addLead: (lead: Omit<LeadEntry, 'id' | 'status' | 'createdAt'>) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  deleteLead: (id: string) => void;
  updateSettings: (settings: SiteSettings) => void;
  resetDemoData: () => void;
  generateJsonLdBundle: () => Record<string, unknown>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function loadInitialState(): CmsState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CMS_DATA;
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    if (!parsed.slides || !parsed.services || !parsed.posts || !parsed.settings) {
      return INITIAL_CMS_DATA;
    }
    return {
      slides: parsed.slides,
      services: parsed.services,
      posts: parsed.posts,
      faqs: parsed.faqs ?? INITIAL_CMS_DATA.faqs,
      leads: parsed.leads ?? INITIAL_CMS_DATA.leads,
      settings: { ...INITIAL_CMS_DATA.settings, ...parsed.settings },
    };
  } catch {
    return INITIAL_CMS_DATA;
  }
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CmsState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const generateJsonLdBundle = () => {
    const { settings, services, faqs, posts } = state;
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : settings.website;

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Organization', 'ProfessionalService'],
          '@id': `${settings.website}/#organization`,
          name: settings.brandName,
          slogan: settings.slogan,
          url: settings.website,
          telephone: settings.phone,
          email: settings.email,
          description: settings.aeoEntityStatement,
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressLocality: settings.city,
            addressCountry: 'TR',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: Number(settings.geoLatitude) || 37.925,
            longitude: Number(settings.geoLongitude) || 40.1833,
          },
          areaServed: {
            '@type': 'Country',
            name: 'Türkiye',
          },
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Sürdürülebilirlik ve Çevre Mühendisliği Hizmetleri',
            itemListElement: services.map((s) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: s.title,
                description: s.aeoDirectAnswer,
                serviceType: s.standard,
                url: `${origin}/#hizmetler/${s.slug}`,
              },
            })),
          },
        },
        {
          '@type': 'FAQPage',
          '@id': `${settings.website}/#faq`,
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        },
        {
          '@type': 'Blog',
          '@id': `${settings.website}/#blog`,
          name: `${settings.brandName} Mevzuat ve Bilgi Merkezi`,
          inLanguage: 'tr-TR',
          blogPost: posts
            .filter((p) => p.status === 'published')
            .map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              description: p.aeoSummary,
              datePublished: p.publishedAt,
              author: {
                '@type': 'Organization',
                name: p.author,
              },
              keywords: p.geoKeywords.join(', '),
              url: `${origin}/#blog/${p.slug}`,
            })),
        },
      ],
    };
  };

  useEffect(() => {
    document.title = state.settings.globalSeoTitle;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', state.settings.globalSeoDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', state.settings.globalSeoTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', state.settings.globalSeoDescription);

    let script = document.getElementById('limco-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'limco-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(generateJsonLdBundle());
  }, [state]);

  const saveSlide = (slide: HeroSlide) => {
    setState((prev) => {
      const exists = prev.slides.some((s) => s.id === slide.id);
      const slides = exists
        ? prev.slides.map((s) => (s.id === slide.id ? slide : s))
        : [...prev.slides, { ...slide, order: prev.slides.length + 1 }];
      return { ...prev, slides: slides.sort((a, b) => a.order - b.order) };
    });
  };

  const deleteSlide = (id: string) => {
    setState((prev) => {
      if (prev.slides.length <= 1) return prev;
      return {
        ...prev,
        slides: prev.slides
          .filter((s) => s.id !== id)
          .map((s, idx) => ({ ...s, order: idx + 1 })),
      };
    });
  };

  const reorderSlide = (id: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const sorted = [...prev.slides].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return prev;
      const [moved] = sorted.splice(index, 1);
      sorted.splice(targetIndex, 0, moved);
      return {
        ...prev,
        slides: sorted.map((s, idx) => ({ ...s, order: idx + 1 })),
      };
    });
  };

  const saveService = (service: ServiceItem) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === service.id ? service : s)),
    }));
  };

  const savePost = (post: BlogPost) => {
    setState((prev) => {
      const exists = prev.posts.some((p) => p.id === post.id);
      const posts = exists
        ? prev.posts.map((p) => (p.id === post.id ? post : p))
        : [post, ...prev.posts];
      return { ...prev, posts };
    });
  };

  const deletePost = (id: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== id),
    }));
  };

  const saveFaq = (faq: FaqItem) => {
    setState((prev) => {
      const exists = prev.faqs.some((f) => f.id === faq.id);
      const faqs = exists
        ? prev.faqs.map((f) => (f.id === faq.id ? faq : f))
        : [...prev.faqs, { ...faq, order: prev.faqs.length + 1 }];
      return { ...prev, faqs: faqs.sort((a, b) => a.order - b.order) };
    });
  };

  const deleteFaq = (id: string) => {
    setState((prev) => ({
      ...prev,
      faqs: prev.faqs
        .filter((f) => f.id !== id)
        .map((f, idx) => ({ ...f, order: idx + 1 })),
    }));
  };

  const addLead = (lead: Omit<LeadEntry, 'id' | 'status' | 'createdAt'>) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const newLead: LeadEntry = {
      ...lead,
      id: `lead-${Date.now()}`,
      status: 'Yeni',
      createdAt: formatted,
    };

    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
    }));
  };

  const updateLeadStatus = (id: string, status: LeadStatus) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
  };

  const deleteLead = (id: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== id),
    }));
  };

  const updateSettings = (settings: SiteSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const resetDemoData = () => {
    setState(INITIAL_CMS_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <CmsContext.Provider
      value={{
        state,
        saveSlide,
        deleteSlide,
        reorderSlide,
        saveService,
        savePost,
        deletePost,
        saveFaq,
        deleteFaq,
        addLead,
        updateLeadStatus,
        deleteLead,
        updateSettings,
        resetDemoData,
        generateJsonLdBundle,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
