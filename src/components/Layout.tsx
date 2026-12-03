import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, FileText, Globe, Menu, X } from 'lucide-react';
import { LANG_LABELS, UI_DICT, pickField } from '../i18n/translations';
import { LangCode, SitePayload } from '../types';

export type RoutePath =
  | { page: 'home' }
  | { page: 'products'; category?: string; system?: string }
  | { page: 'product'; slug: string }
  | { page: 'industries'; slug?: string }
  | { page: 'about' }
  | { page: 'news'; slug?: string }
  | { page: 'downloads' }
  | { page: 'contact'; sku?: string }
  | { page: 'admin' };

interface LayoutProps {
  lang: LangCode;
  onChangeLang: (l: LangCode) => void;
  route: RoutePath;
  navigate: (r: RoutePath) => void;
  onOpenRfq: (sku?: string) => void;
  site: SitePayload | null;
  children: React.ReactNode;
}

const LANG_NATIVE_NAMES: Record<LangCode, string> = {
  en: 'English',
  zh: '简体中文',
  de: 'Deutsch',
  ja: '日本語',
};

export const Layout: React.FC<LayoutProps> = ({
  lang,
  onChangeLang,
  route,
  navigate,
  onOpenRfq,
  site,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const menuTimerRef = useRef<number | null>(null);

  const t = UI_DICT[lang];
  const logoLocal = site?.settings?.brand?.logoLocal;
  const contact = site?.settings?.contact;
  const categories = site?.categories || [];
  const busCategories = categories.filter((c) => c.system_group === 'bus_signal');
  const elecCategories = categories.filter((c) => c.system_group === 'electrical');

  const navItems: Array<{ key: string; label: string; target: RoutePath; active: boolean }> = [
    { key: 'products', label: t.navProducts, target: { page: 'products' }, active: route.page === 'products' || route.page === 'product' },
    { key: 'industries', label: t.navIndustries, target: { page: 'industries' }, active: route.page === 'industries' },
    { key: 'about', label: t.navAbout, target: { page: 'about' }, active: route.page === 'about' },
    { key: 'news', label: t.navNews, target: { page: 'news' }, active: route.page === 'news' },
    { key: 'contact', label: t.navContact, target: { page: 'contact' }, active: route.page === 'contact' },
  ];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false);
        setProductsMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNav = (r: RoutePath) => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    setLangOpen(false);
    navigate(r);
  };

  const openProductsMenu = () => {
    if (menuTimerRef.current) window.clearTimeout(menuTimerRef.current);
    setProductsMenuOpen(true);
  };

  const scheduleCloseProductsMenu = () => {
    if (menuTimerRef.current) window.clearTimeout(menuTimerRef.current);
    menuTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 140);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Unified International Industrial Top Bar (Single Row, 3-Zone Architecture) */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-t-[#0284C7] border-b border-slate-200"
        onMouseLeave={scheduleCloseProductsMenu}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Mark & Full Name */}
          <button
            type="button"
            onClick={() => handleNav({ page: 'home' })}
            className="flex items-center gap-3 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded"
          >
            {logoLocal ? (
              <img
                src={logoLocal}
                alt="Donglaier Logo"
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain shrink-0"
              />
            ) : (
              <svg className="h-7 w-7 shrink-0 text-[#0284C7]" viewBox="0 0 32 32" fill="none">
                <rect x="2" y="2" width="28" height="28" rx="4" stroke="currentColor" strokeWidth="2.5" />
                <path d="M9 10h7a6 6 0 0 1 0 12H9V10Z" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            )}
            <span className="font-display font-semibold text-base sm:text-[17px] tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              {t.brandFull}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const isProducts = item.key === 'products';
              return (
                <div
                  key={item.key}
                  className="relative flex items-center"
                  onMouseEnter={isProducts ? openProductsMenu : () => setProductsMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => handleNav(item.target)}
                    aria-expanded={isProducts ? productsMenuOpen : undefined}
                    className={`relative py-2 inline-flex items-center gap-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      item.active
                        ? 'text-[#0284C7]'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isProducts && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                          productsMenuOpen ? 'rotate-180 text-[#0284C7]' : ''
                        }`}
                      />
                    )}
                    {item.active && (
                      <span className="absolute inset-x-0 -bottom-[16px] h-0.5 bg-[#0284C7]" />
                    )}
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Compact Language Dropdown + Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <div ref={langRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label="Select Language"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 rounded-md bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>{LANG_LABELS[lang]}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${langOpen ? 'rotate-180' : ''}`} />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50">
                  {(['en', 'zh', 'de', 'ja'] as LangCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        onChangeLang(code);
                        setLangOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        lang === code
                          ? 'bg-sky-50 text-[#0284C7] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{LANG_NATIVE_NAMES[code]}</span>
                      <span className="font-mono text-[11px] text-slate-400">{LANG_LABELS[code]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenRfq()}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.ctaQuote}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 text-slate-700 hover:text-slate-950 border border-slate-200 rounded-md min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Industrial Products Mega-Menu */}
        {productsMenuOpen && categories.length > 0 && (
          <div
            onMouseEnter={openProductsMenu}
            onMouseLeave={scheduleCloseProductsMenu}
            className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-lg z-40"
          >
            <div className="max-w-[1280px] mx-auto px-6 py-7">
              <div className="grid grid-cols-12 gap-8">
                {/* Architecture 01: Bus Signal I/O */}
                <div className="col-span-7 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-semibold text-slate-900">{t.sysBusTitle}</span>
                    <button
                      type="button"
                      onClick={() => handleNav({ page: 'products', system: 'bus_signal' })}
                      className="text-xs font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                    >
                      {t.viewCategory}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                    {busCategories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => handleNav({ page: 'products', category: cat.slug })}
                        className="flex items-center justify-between py-1.5 text-left text-xs text-slate-700 hover:text-[#0284C7] transition-colors cursor-pointer"
                      >
                        <span className="truncate pr-2">{pickField(cat, 'name', lang)}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                          {cat.product_count || 0}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Architecture 02: Electrical Connectivity */}
                <div className="col-span-5 space-y-3 pl-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-semibold text-slate-900">{t.sysElecTitle}</span>
                    <button
                      type="button"
                      onClick={() => handleNav({ page: 'products', system: 'electrical' })}
                      className="text-xs font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                    >
                      {t.viewCategory}
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {elecCategories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => handleNav({ page: 'products', category: cat.slug })}
                        className="w-full flex items-center justify-between py-1.5 text-left text-xs text-slate-700 hover:text-[#0284C7] transition-colors cursor-pointer"
                      >
                        <span className="truncate pr-2">{pickField(cat, 'name', lang)}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                          {cat.product_count || 0}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mega-menu bottom action bar */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'downloads' })}
                  className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0284C7] transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.downloadsTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav({ page: 'products' })}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                >
                  <span>{t.viewAllProducts}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <div className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer ${
                    item.active ? 'bg-sky-50 text-[#0284C7]' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav({ page: 'downloads' })}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer ${
                  route.page === 'downloads' ? 'bg-sky-50 text-[#0284C7]' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.navDownloads}
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5">
              {(['en', 'zh', 'de', 'ja'] as LangCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`flex-1 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    lang === code
                      ? 'bg-[#0B1120] text-white border-[#0B1120]'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {LANG_LABELS[code]}
                </button>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenRfq();
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
              >
                {t.ctaQuote}
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Engineering Footer */}
      <footer className="bg-[#0B1120] text-slate-300 border-t border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              {logoLocal && (
                <img
                  src={logoLocal}
                  alt="Donglaier Logo"
                  referrerPolicy="no-referrer"
                  className="h-7 w-auto brightness-0 invert"
                />
              )}
              <span className="font-display font-semibold text-lg text-white tracking-tight">
                {t.brandFull}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {site?.settings?.brand?.mission?.[lang] || t.heroSubtitle}
            </p>
            <div className="pt-2 space-y-1.5 text-xs text-slate-400">
              <p>{contact?.address?.[lang] || contact?.address?.en}</p>
              <p className="font-mono text-slate-300">
                {contact?.phone || '+86 0755-2936 9330'} · {contact?.globalEmail || 'sales@donglaier-automation.com'}
              </p>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-white tracking-wide">{t.navProducts}</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => handleNav({ page: 'products', system: 'bus_signal' })} className="hover:text-white transition-colors cursor-pointer">
                  {t.busSystem}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav({ page: 'products', system: 'electrical' })} className="hover:text-white transition-colors cursor-pointer">
                  {t.electricalSystem}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav({ page: 'downloads' })} className="hover:text-white transition-colors cursor-pointer">
                  {t.navDownloads}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold text-white tracking-wide">{t.navAbout}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-slate-400">
              <button type="button" onClick={() => handleNav({ page: 'industries' })} className="text-left hover:text-white transition-colors cursor-pointer">
                {t.navIndustries}
              </button>
              <button type="button" onClick={() => handleNav({ page: 'about' })} className="text-left hover:text-white transition-colors cursor-pointer">
                {t.navAbout}
              </button>
              <button type="button" onClick={() => handleNav({ page: 'news' })} className="text-left hover:text-white transition-colors cursor-pointer">
                {t.navNews}
              </button>
              <button type="button" onClick={() => handleNav({ page: 'contact' })} className="text-left hover:text-white transition-colors cursor-pointer">
                {t.navContact}
              </button>
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => onOpenRfq()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors cursor-pointer"
              >
                {t.ctaQuote}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {t.footerLegal}</span>
            <span>ISO 9001 · CE · RoHS</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
