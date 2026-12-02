import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { Category, LangCode, Product } from '../types';
import { RoutePath } from '../components/Layout';
import { MediaBox } from '../components/MediaBox';

interface ProductsPageProps {
  lang: LangCode;
  categories: Category[];
  initialCategory?: string;
  initialSystem?: string;
  navigate: (r: RoutePath) => void;
  onOpenRfq: (sku?: string) => void;
}

const PROTOCOLS = ['EtherCAT', 'PROFINET', 'EtherNet/IP', 'Modbus TCP', 'CC-Link IE', 'IO-Link'];
const IP_RATINGS = ['IP20', 'IP67'];

export const ProductsPage: React.FC<ProductsPageProps> = ({
  lang,
  categories,
  initialCategory = '',
  initialSystem = '',
  navigate,
  onOpenRfq,
}) => {
  const t = UI_DICT[lang];
  const [systemGroup, setSystemGroup] = useState(initialSystem);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [protocol, setProtocol] = useState('');
  const [ipRating, setIpRating] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategorySlug(initialCategory);
    setSystemGroup(initialSystem);
    setPage(1);
  }, [initialCategory, initialSystem]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (categorySlug) params.set('category', categorySlug);
    if (systemGroup) params.set('system', systemGroup);
    if (protocol) params.set('protocol', protocol);
    if (ipRating) params.set('ip', ipRating);
    if (search.trim()) params.set('q', search.trim());
    params.set('page', String(page));
    params.set('limit', '24');

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug, systemGroup, protocol, ipRating, search, page]);

  const handleReset = () => {
    setSystemGroup('');
    setCategorySlug('');
    setProtocol('');
    setIpRating('');
    setSearch('');
    setPage(1);
  };

  const visibleCategories = systemGroup
    ? categories.filter((c) => c.system_group === systemGroup)
    : categories;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900">
            {t.catalogTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{t.catalogSubtitle}</p>
        </div>

        {/* System Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto">
          {[
            { id: '', label: t.allSystems },
            { id: 'bus_signal', label: t.busSystem },
            { id: 'electrical', label: t.electricalSystem },
          ].map((tab) => (
            <button
              key={tab.id || 'all'}
              type="button"
              onClick={() => {
                setSystemGroup(tab.id);
                setCategorySlug('');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                systemGroup === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Engineering Filter Rail */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>{t.allCategories}</span>
              </div>
              {(categorySlug || protocol || ipRating || search || systemGroup) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-medium text-[#0284C7] hover:underline cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              )}
            </div>

            <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => {
                  setCategorySlug('');
                  setPage(1);
                }}
                className={`w-full text-left px-2.5 py-2 text-xs rounded-md transition-colors cursor-pointer flex items-center justify-between ${
                  categorySlug === ''
                    ? 'bg-sky-50 text-[#0284C7] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{t.allCategories}</span>
              </button>
              {visibleCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setCategorySlug(cat.slug);
                    setPage(1);
                  }}
                  className={`w-full text-left px-2.5 py-2 text-xs rounded-md transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    categorySlug === cat.slug
                      ? 'bg-sky-50 text-[#0284C7] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{pickField(cat, 'name', lang)}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                    {cat.product_count || 0}
                  </span>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              <label className="block text-xs font-semibold text-slate-900">{t.allProtocols}</label>
              <select
                value={protocol}
                onChange={(e) => {
                  setProtocol(e.target.value);
                  setPage(1);
                }}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0284C7]"
              >
                <option value="">{t.allProtocols}</option>
                {PROTOCOLS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              <label className="block text-xs font-semibold text-slate-900">{t.allRatings}</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIpRating('');
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                    ipRating === '' ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] font-semibold' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  All
                </button>
                {IP_RATINGS.map((ip) => (
                  <button
                    key={ip}
                    type="button"
                    onClick={() => {
                      setIpRating(ipRating === ip ? '' : ip);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer ${
                      ipRating === ip ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] font-semibold' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {ip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Product Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
              />
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums shrink-0">
              {t.showingResults} {items.length} {t.ofResults} {total} {t.productsUnit}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-slate-200 rounded-lg bg-white p-4 space-y-3 animate-pulse">
                  <div className="aspect-[4/3] bg-slate-100 rounded" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-slate-200 rounded-lg bg-white p-12 text-center space-y-3">
              <p className="text-sm text-slate-600">{t.noProductsFound}</p>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((prod) => (
                <article
                  key={prod.slug}
                  className="group border border-slate-200 hover:border-[#0284C7] rounded-lg bg-white transition-colors flex flex-col justify-between overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', slug: prod.slug })}
                    className="text-left cursor-pointer"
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
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono truncate">
                        <span>{prod.ip_rating || 'IP20'}</span>
                        {prod.category_name_en && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate font-sans">
                              {pickField(prod, 'category_name', lang)}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display font-semibold text-base text-slate-900 group-hover:text-[#0284C7] truncate">
                        {prod.sku}
                      </h2>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {pickField(prod, 'summary', lang)}
                      </p>
                      {prod.protocols && prod.protocols.length > 0 && (
                        <p className="font-mono text-[11px] text-slate-500 truncate pt-1">
                          {prod.protocols.slice(0, 3).join(' · ')}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60">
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => {
                      setPage(pNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                      page === pNum
                        ? 'bg-[#0284C7] border-[#0284C7] text-white font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
