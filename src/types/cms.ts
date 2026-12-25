export interface HeroSlide {
  id: string;
  order: number;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: 'services' | 'calculator' | 'blog' | 'contact';
  imageUrl: string;
  imageAlt: string;
  standardRef: string;
  active: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  standard: string;
  shortDescription: string;
  fullDescription: string;
  aeoDirectAnswer: string;
  deliverables: string[];
  sectors: string[];
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
}

export interface BlogFaqPair {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: 'SKDM & CBAM' | 'Karbon & ISO 14064' | 'Su Yönetimi' | 'Yeşil OSB & TSRS';
  excerpt: string;
  aeoSummary: string;
  content: string[];
  author: string;
  authorRole: string;
  publishedAt: string;
  readTimeMinutes: number;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  status: 'published' | 'draft';
  seoTitle: string;
  seoDescription: string;
  geoKeywords: string[];
  faqs: BlogFaqPair[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
}

export type LeadStatus = 'Yeni' | 'İncelendi' | 'Teklif Verildi';
export type LeadSource = 'İletişim Formu' | 'Karbon Hesaplayıcı' | 'Su Hesaplayıcı' | 'Hizmet Detayı';

export interface LeadEntry {
  id: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  serviceInterest: string;
  source: LeadSource;
  message: string;
  metricsSummary?: string;
  status: LeadStatus;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  slogan: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  city: string;
  country: string;
  geoLatitude: string;
  geoLongitude: string;
  serviceArea: string;
  founderExperienceYears: string;
  globalSeoTitle: string;
  globalSeoDescription: string;
  aeoEntityStatement: string;
}

export interface CmsState {
  slides: HeroSlide[];
  services: ServiceItem[];
  posts: BlogPost[];
  faqs: FaqItem[];
  leads: LeadEntry[];
  settings: SiteSettings;
}

export const MEDIA_LIBRARY = [
  {
    label: 'Sürdürülebilir Sanayi Kampüsü (16:9)',
    url: '/src/assets/images/hero_limco_sustainability_1798121420575.jpg',
  },
  {
    label: 'Çevre Mühendisliği & Karbon Analizi (16:9)',
    url: '/src/assets/images/hero_limco_carbon_1798121420950.jpg',
  },
  {
    label: 'Su Havzası & Döngüsel Su Yönetimi (16:9)',
    url: '/src/assets/images/hero_limco_water_1798121422151.jpg',
  },
  {
    label: 'Düşük Karbonlu Sanayi & SKDM (4:3)',
    url: '/src/assets/images/blog_cbam_industry_1798121421489.jpg',
  },
  {
    label: 'Yeşil Organize Sanayi Bölgesi (4:3)',
    url: '/src/assets/images/blog_green_osb_1798121421537.jpg',
  },
] as const;

export const BRAND_ASSETS = {
  logoMark: '/assets/aistudio/Ye_il_Vector_f668468f.jpg',
  logoFull: '/assets/aistudio/Ye_il_Vector_Yaz_l__029decd2.jpg',
} as const;
