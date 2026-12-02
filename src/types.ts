export type LangCode = 'en' | 'zh' | 'de' | 'ja';

export interface MultiLangMap {
  en: string;
  zh: string;
  de: string;
  ja: string;
}

export interface Category {
  id: number;
  source_id: number | null;
  parent_id: number | null;
  slug: string;
  name_en: string;
  name_zh: string;
  name_de: string;
  name_ja: string;
  system_group: 'bus_signal' | 'electrical' | 'other';
  icon_local: string;
  sort_order: number;
  product_count?: number;
}

export interface SpecGroup {
  group: string;
  items: Array<{ label: string; value: string }>;
}

export interface Attachment {
  id: number;
  product_id: number | null;
  title_en: string;
  title_zh: string;
  title_de: string;
  title_ja: string;
  file_type: string;
  local_path: string;
  original_url?: string;
  file_size: number;
  publish_date: string;
  product_sku?: string;
  product_slug?: string;
}

export interface Product {
  id: number;
  source_id: number | null;
  slug: string;
  sku: string;
  category_id: number | null;
  category_slug: string;
  category_name_en?: string;
  category_name_zh?: string;
  category_name_de?: string;
  category_name_ja?: string;
  system_group?: string;
  name_en: string;
  name_zh: string;
  name_de: string;
  name_ja: string;
  summary_en: string;
  summary_zh: string;
  summary_de: string;
  summary_ja: string;
  features: {
    en: string[];
    zh: string[];
    de: string[];
    ja: string[];
  };
  specs: {
    en: SpecGroup[];
    zh: SpecGroup[];
    de: SpecGroup[];
    ja: SpecGroup[];
  };
  protocols: string[];
  ip_rating: string;
  thumb_local: string;
  images: string[];
  related_slugs?: string[];
  attachments?: Attachment[];
  related?: Product[];
  is_featured: number;
  sort_order: number;
}

export interface Industry {
  id: number;
  slug: string;
  name_en: string;
  name_zh: string;
  name_de: string;
  name_ja: string;
  summary_en: string;
  summary_zh: string;
  summary_de: string;
  summary_ja: string;
  description_en: string;
  description_zh: string;
  description_de: string;
  description_ja: string;
  image_local: string;
  thumb_local: string;
  icon_local: string;
  recommended_skus: string[];
  sort_order: number;
}

export interface NewsItem {
  id: number;
  slug: string;
  category_en: string;
  category_zh: string;
  category_de: string;
  category_ja: string;
  title_en: string;
  title_zh: string;
  title_de: string;
  title_ja: string;
  summary_en: string;
  summary_zh: string;
  summary_de: string;
  summary_ja: string;
  content_en: string;
  content_zh: string;
  content_de: string;
  content_ja: string;
  thumb_local: string;
  publish_date: string;
}

export interface Partner {
  id: number;
  name: string;
  tier: number;
  logo_local: string;
  sort_order: number;
}

export interface SitePayload {
  settings: {
    brand?: {
      logoLocal?: string;
      shortName?: string;
      fullName?: MultiLangMap;
      mission?: MultiLangMap;
    };
    contact?: {
      address?: MultiLangMap;
      phone?: string;
      email?: string;
      globalEmail?: string;
    };
    metrics?: {
      companyStrength?: Array<{ value: string; label: MultiLangMap }>;
      rdStrength?: Array<{ value: string; label: MultiLangMap }>;
    };
    last_crawl?: {
      finishedAt: string;
      productsCount: number;
      categoriesCount: number;
      attachmentsCount: number;
      assetsDownloaded: number;
    };
  };
  categories: Category[];
  partners: Partner[];
  counts: {
    products: number;
    categories: number;
    industries: number;
    attachments: number;
    news: number;
  };
}

export interface RfqInquiry {
  id: number;
  reference_code: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  product_sku: string;
  quantity: string;
  message: string;
  language: string;
  status: 'new' | 'contacted' | 'quoted' | 'archived';
  created_at: string;
}
