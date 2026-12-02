import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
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
  const t = UI_DICT[lang];
  const logoLocal = site?.settings?.brand?.logoLocal;
  const contact = site?.settings?.contact;

  const navItems: Array<{ key: string; label: string; target: RoutePath; active: boolean }> = [
    { key: 'products', label: t.navProducts, target: { page: 'products' }, active: route.page === 'products' || route.page === 'product' },
    { key: 'industries', label: t.navIndustries, target: { page: 'industries' }, active: route.page === 'industries' },
    { key: 'about', label: t.navAbout, target: { page: 'about' }, active: route.page === 'about' },
    { key: 'news', label: t.navNews, target: { page: 'news' }, active: route.page === 'news' },
    { key: 'contact', label: t.navContact, target: { page: 'contact' }, active: route.page === 'contact' },
  ];

  const handleNav = (r: RoutePath) => {
    setMobileOpen(false);
    navigate(r);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Non-sticky Global Language & Utility Strip */}
      <div className="bg-[#0B1120] text-slate-300 border-b border-slate-800/80 text-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <button
              type="button"
              onClick={() => handleNav({ page: 'downloads' })}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navDownloads}
            </button>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-slate-400 font-mono truncate">
              {contact?.globalEmail || 'sales@donglaier-automation.com'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-800 rounded p-0.5" role="group" aria-label="Language switcher">
              {(['en', 'zh', 'de', 'ja'] as LangCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === code
                      ? 'bg-[#0284C7] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {LANG_LABELS[code]}
                </button>
              ))}
            </div>
            <span className="text-slate-700" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => handleNav({ page: 'admin' })}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.page === 'admin' ? 'text-[#38BDF8] font-medium' : 'text-slate-400'
              }`}
            >
              {t.navAdmin}
            </button>
          </div>
        </div>
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Original Logo + English Full Name */}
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
            <span className="font-display font-semibold text-base sm:text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              {t.brandFull}
            </span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  item.active
                    ? 'text-[#0284C7]'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                {item.active && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#0284C7]" />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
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

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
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
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md cursor-pointer"
            >
              {t.navDownloads}
            </button>
            <div className="pt-2">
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
              <button type="button" onClick={() => handleNav({ page: 'admin' })} className="text-left hover:text-white transition-colors cursor-pointer">
                {t.navAdmin}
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
