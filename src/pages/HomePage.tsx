import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, FileText } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { Industry, LangCode, NewsItem, Product, SitePayload } from '../types';
import { RoutePath } from '../components/Layout';
import { MediaBox } from '../components/MediaBox';

interface HomePageProps {
  lang: LangCode;
  site: SitePayload | null;
  featuredProducts: Product[];
  industries: Industry[];
  news: NewsItem[];
  navigate: (r: RoutePath) => void;
  onOpenRfq: (sku?: string) => void;
}

const PROTOCOL_ECOSYSTEM = [
  'EtherCAT',
  'PROFINET',
  'EtherNet/IP',
  'Modbus TCP',
  'CC-Link IE',
  'IO-Link',
  'Mechatrolink-III',
  'ISO 9001 · CE · RoHS',
];

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  site,
  featuredProducts,
  industries,
  news,
  navigate,
  onOpenRfq,
}) => {
  const t = UI_DICT[lang];
  const categories = site?.categories || [];
  const busCategories = categories.filter((c) => c.system_group === 'bus_signal');
  const elecCategories = categories.filter((c) => c.system_group === 'electrical');
  const companyMetrics = site?.settings?.metrics?.companyStrength || [];
  const rdMetrics = site?.settings?.metrics?.rdStrength || [];
  const partners = site?.partners || [];

  // Interactive WYSIWYG Product Showcase Tabs
  const [activeCatSlug, setActiveCatSlug] = useState<string>('featured');
  const [tabProducts, setTabProducts] = useState<Product[]>(featuredProducts);
  const [tabLoading, setTabLoading] = useState(false);

  useEffect(() => {
    if (activeCatSlug === 'featured') {
      setTabProducts(featuredProducts);
    }
  }, [activeCatSlug, featuredProducts]);

  const handleSelectShowcaseTab = async (slug: string) => {
    setActiveCatSlug(slug);
    if (slug === 'featured') {
      setTabProducts(featuredProducts);
      return;
    }
    setTabLoading(true);
    try {
      const res = await fetch(`/api/products?category=${encodeURIComponent(slug)}&limit=8`);
      if (res.ok) {
        const data = await res.json();
        setTabProducts(data.items || []);
      }
    } finally {
      setTabLoading(false);
    }
  };

  const showcaseTabs = [
    { slug: 'featured', label: t.tabAllFeatured || 'Flagship Modules' },
    ...categories.slice(0, 6).map((c) => ({
      slug: c.slug,
      label: pickField(c, 'name', lang),
    })),
  ];

  const heroQuickModels = featuredProducts.slice(0, 3);

  return (
    <div>
      {/* 1. Standard International Precision Hero (WYSIWYG Hardware + Advantages) */}
      <section className="bg-[#0B1120] text-white border-b border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-medium text-[#38BDF8] tracking-wide">
                  {t.heroEyebrow}
                </p>
                <h1 className="font-display font-bold text-[clamp(2.1rem,3.8vw,3.35rem)] leading-[1.1] tracking-tight text-white text-balance">
                  {t.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  {t.heroSubtitle}
                </p>
              </div>

              {/* 4 Concrete Engineering Advantages Above the Fold */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  { title: t.heroHighlight1Title, desc: t.heroHighlight1Desc },
                  { title: t.heroHighlight2Title, desc: t.heroHighlight2Desc },
                  { title: t.heroHighlight3Title, desc: t.heroHighlight3Desc },
                  { title: t.heroHighlight4Title, desc: t.heroHighlight4Desc },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-800 bg-slate-900/60 rounded-md px-4 py-3 space-y-0.5"
                  >
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="text-xs text-slate-400 font-mono">{item.desc}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'products' })}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors cursor-pointer"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRfq()}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 rounded-md transition-colors cursor-pointer"
                >
                  <span>{t.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Hardware Hero Visual + WYSIWYG Live Module Strip */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="flex-1 min-h-[240px] rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                <img
                  src="/src/assets/images/hero_industrial_automation_1796194011203.jpg"
                  alt="Donglaier DIN-Rail EtherCAT Remote I/O Control Cabinet"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {heroQuickModels.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {heroQuickModels.map((prod) => (
                    <button
                      key={prod.slug}
                      type="button"
                      onClick={() => navigate({ page: 'product', slug: prod.slug })}
                      className="group bg-slate-900/90 border border-slate-800 hover:border-[#0284C7] rounded-md p-2.5 text-left transition-colors cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-white rounded p-1.5 mb-2 flex items-center justify-center">
                        <MediaBox
                          src={prod.thumb_local}
                          alt={prod.sku}
                          label={prod.sku}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="font-mono text-xs font-semibold text-white group-hover:text-[#38BDF8] truncate">
                        {prod.sku}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {prod.ip_rating || 'IP20'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Protocol Compatibility + 4-Column Quantified KPIs */}
          <div className="mt-10 pt-7 border-t border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400 font-medium">{t.protocolBarLabel}</span>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-slate-200">
                {PROTOCOL_ECOSYSTEM.map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-slate-800/70">
              {(companyMetrics.length > 0
                ? companyMetrics
                : [
                    { value: '14+', label: { en: 'Years in Industrial Connectivity', zh: '专注工业自动化联接（年）', de: 'Jahre Industrieerfahrung', ja: '産業接続分野の実績' } },
                    { value: '30+', label: { en: 'Field Application Deployments', zh: '客户现场应用案例', de: 'Feldanwendungen', ja: '導入実績' } },
                    { value: '5,000+', label: { en: 'Product Certifications & SKUs', zh: '产品资质与认证', de: 'Zertifizierungen', ja: '認証・製品数' } },
                    { value: '10,000+ m²', label: { en: 'Manufacturing Facility Area', zh: '生产制造基地面积', de: 'Produktionsfläche', ja: '製造拠点面積' } },
                  ]
              ).map((kpi, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400">
                    {kpi.label[lang] || kpi.label.en}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why Global OEMs Choose Donglaier (Core Competitive Advantages) */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl space-y-2 mb-10">
            <h2 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight text-slate-900 text-balance">
              {t.advTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{t.advSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: t.adv1Title, desc: t.adv1Desc },
              { title: t.adv2Title, desc: t.adv2Desc },
              { title: t.adv3Title, desc: t.adv3Desc },
              { title: t.adv4Title, desc: t.adv4Desc },
            ].map((adv, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-lg p-6 bg-[#F8FAFC] space-y-3"
              >
                <h3 className="font-display font-semibold text-base text-slate-900">{adv.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{adv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive "What You See Is What You Get" Hardware Showcase */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight text-slate-900">
              {t.wysiwygTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{t.wysiwygSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'products' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] shrink-0 cursor-pointer"
          >
            <span>{t.viewAllProducts}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-slate-200">
          {showcaseTabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => handleSelectShowcaseTab(tab.slug)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCatSlug === tab.slug
                  ? 'bg-[#0B1120] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0284C7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {tabLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-72 bg-white border border-slate-200 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tabProducts.slice(0, 8).map((prod) => (
              <article
                key={prod.slug}
                className="group border border-slate-200 rounded-lg bg-white hover:border-[#0284C7] transition-colors flex flex-col justify-between overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => navigate({ page: 'product', slug: prod.slug })}
                  className="w-full text-left cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-slate-50 border-b border-slate-200 p-4 flex items-center justify-center">
                    <MediaBox
                      src={prod.thumb_local}
                      alt={prod.sku}
                      label={prod.sku}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                      <span>{prod.ip_rating || 'IP20'}</span>
                      {prod.protocols && prod.protocols.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{prod.protocols.slice(0, 2).join(' / ')}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display font-semibold text-base text-slate-900 group-hover:text-[#0284C7] truncate">
                      {prod.sku}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {pickField(prod, 'summary', lang)}
                    </p>
                  </div>
                </button>

                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', slug: prod.slug })}
                    className="text-xs font-semibold text-slate-700 hover:text-[#0284C7] cursor-pointer"
                  >
                    {t.viewSpecs}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRfq(prod.sku)}
                    className="text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                  >
                    {t.ctaQuote}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Dual Architecture Directory Below Showcase */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-xl text-slate-900">{t.sysBusTitle}</h3>
                <p className="text-sm text-slate-600 mt-1.5 max-w-xl leading-relaxed">{t.sysBusDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'products', system: 'bus_signal' })}
                className="px-3 py-1.5 text-xs font-semibold text-[#0284C7] border border-sky-200 hover:bg-sky-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.viewCategory}
              </button>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {busCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate({ page: 'products', category: cat.slug })}
                  className="group flex items-center gap-3 p-3 text-left border border-slate-200/80 hover:border-[#0284C7] rounded-md transition-colors cursor-pointer bg-slate-50/50 hover:bg-white"
                >
                  <MediaBox
                    src={cat.icon_local}
                    alt={pickField(cat, 'name', lang)}
                    className="w-11 h-11 rounded bg-white border border-slate-200 shrink-0 p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-[#0284C7] truncate">
                      {pickField(cat, 'name', lang)}
                    </div>
                    <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                      {cat.product_count || 0} {t.modelsCount}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-xl text-slate-900">{t.sysElecTitle}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t.sysElecDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'products', system: 'electrical' })}
                className="px-3 py-1.5 text-xs font-semibold text-[#0284C7] border border-sky-200 hover:bg-sky-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.viewCategory}
              </button>
            </div>
            <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
              {elecCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate({ page: 'products', category: cat.slug })}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-[#0284C7] transition-colors cursor-pointer"
                >
                  <span className="text-sm font-medium text-slate-800 hover:text-[#0284C7] truncate">
                    {pickField(cat, 'name', lang)}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {cat.product_count || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Industry Applications (Dark Contrast Showcase) */}
      <section className="bg-[#0B1120] text-white border-y border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight text-white">
                {t.industriesTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-400">{t.industriesSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'industries' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38BDF8] hover:text-white shrink-0 cursor-pointer"
            >
              <span>{t.exploreIndustries}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {industries.slice(0, 8).map((ind) => (
              <button
                key={ind.slug}
                type="button"
                onClick={() => navigate({ page: 'industries', slug: ind.slug })}
                className="group text-left rounded-lg overflow-hidden border border-slate-800 hover:border-[#0284C7] bg-slate-900/60 transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                  <MediaBox
                    src={ind.thumb_local || ind.image_local}
                    alt={pickField(ind, 'name', lang)}
                    label={pickField(ind, 'name', lang)}
                    darkFallback
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <h3 className="font-display font-semibold text-base text-white group-hover:text-[#38BDF8]">
                    {pickField(ind, 'name', lang)}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {pickField(ind, 'summary', lang)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Manufacturing & R&D Proof + Partners */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#0284C7] tracking-wide">{t.aboutEyebrow}</p>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight text-slate-900 text-balance">
              {t.aboutTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.aboutBody}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
              {rdMetrics.map((m, idx) => (
                <div key={idx} className="pt-3">
                  <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">{m.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{m.label[lang] || m.label.en}</div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'about' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-900 border border-slate-300 hover:border-slate-900 rounded-md transition-colors cursor-pointer"
              >
                <span>{t.learnMoreAbout}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-white min-h-[240px]">
              <img
                src="/src/assets/images/facility_smart_manufacturing_1796194012801.jpg"
                alt="Donglaier Automated SMT Manufacturing Facility"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-white min-h-[240px]">
              <img
                src="/src/assets/images/rd_testing_laboratory_1796194013517.jpg"
                alt="Donglaier EMC and Signal Integrity Lab"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Partner Logo Grid */}
        {partners.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <h3 className="font-display font-semibold text-lg text-slate-900">{t.partnersTitle}</h3>
              <p className="text-xs text-slate-500">{t.partnersSubtitle}</p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-3">
              {partners.slice(0, 14).map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-md h-16 px-3 flex items-center justify-center"
                  title={p.name}
                >
                  <MediaBox
                    src={p.logo_local}
                    alt={p.name}
                    label={p.name}
                    className="max-h-9 w-full"
                    imgClassName="max-h-9 w-auto mx-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. News & Insights */}
      {news.length > 0 && (
        <section className="bg-white border-t border-slate-200">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display font-semibold text-2xl text-slate-900">{t.newsTitle}</h2>
                <p className="text-sm text-slate-600 mt-1">{t.newsSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'news' })}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
              >
                <span>{t.viewAllNews}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.slice(0, 3).map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => navigate({ page: 'news', slug: item.slug })}
                  className="group text-left border border-slate-200 hover:border-[#0284C7] rounded-lg overflow-hidden bg-[#F8FAFC] hover:bg-white transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200 overflow-hidden">
                    <MediaBox
                      src={item.thumb_local}
                      alt={pickField(item, 'title', lang)}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{pickField(item, 'category', lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.publish_date}</span>
                    </div>
                    <h3 className="font-display font-semibold text-base text-slate-900 group-hover:text-[#0284C7] line-clamp-2">
                      {pickField(item, 'title', lang)}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {pickField(item, 'summary', lang)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Bottom Engineering Conversion Band */}
      <section className="bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display font-semibold text-xl sm:text-2xl text-white">
              {t.ctaBandTitle}
            </h2>
            <p className="text-sm text-slate-300">{t.ctaBandSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenRfq()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors cursor-pointer"
            >
              {t.ctaQuote}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'downloads' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 rounded-md transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{t.ctaBandSecondary}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
