import React from 'react';
import { UI_DICT } from '../i18n/translations';
import { LangCode, SitePayload } from '../types';
import { MediaBox } from '../components/MediaBox';

interface AboutPageProps {
  lang: LangCode;
  site: SitePayload | null;
  onOpenRfq: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang, site, onOpenRfq }) => {
  const t = UI_DICT[lang];
  const companyMetrics = site?.settings?.metrics?.companyStrength || [];
  const rdMetrics = site?.settings?.metrics?.rdStrength || [];
  const partners = site?.partners || [];

  return (
    <div>
      <section className="bg-[#0B1120] text-white border-b border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#38BDF8]">{t.aboutEyebrow}</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
              {t.aboutTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{t.aboutBody}</p>
            <div className="pt-3">
              <button
                type="button"
                onClick={onOpenRfq}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md cursor-pointer"
              >
                {t.ctaQuote}
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 rounded-lg overflow-hidden border border-slate-800 aspect-[16/10]">
            <img
              src="/src/assets/images/facility_smart_manufacturing_1796194012801.jpg"
              alt="Donglaier Smart Manufacturing Base"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-semibold text-xl text-slate-900">{t.companyStrengthTitle}</h2>
            <div className="grid grid-cols-2 gap-6">
              {companyMetrics.map((m, idx) => (
                <div key={idx} className="border-t border-slate-200 pt-3">
                  <div className="font-mono text-2xl font-semibold text-[#0284C7] tabular-nums">{m.value}</div>
                  <div className="text-xs text-slate-600 mt-1">{m.label[lang] || m.label.en}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-semibold text-xl text-slate-900">{t.rdStrengthTitle}</h2>
            <div className="grid grid-cols-2 gap-6">
              {rdMetrics.map((m, idx) => (
                <div key={idx} className="border-t border-slate-200 pt-3">
                  <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">{m.value}</div>
                  <div className="text-xs text-slate-600 mt-1">{m.label[lang] || m.label.en}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="lg:col-span-5 rounded-md overflow-hidden border border-slate-200 aspect-[4/3]">
            <img
              src="/src/assets/images/rd_testing_laboratory_1796194013517.jpg"
              alt="Donglaier Reliability Testing Laboratory"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-semibold text-2xl text-slate-900">{t.partnersTitle}</h2>
            <p className="text-sm text-slate-600">{t.partnersSubtitle}</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
              {partners.map((p) => (
                <div
                  key={p.id}
                  className="border border-slate-200 rounded h-14 px-2 flex items-center justify-center bg-slate-50/50"
                  title={p.name}
                >
                  <MediaBox
                    src={p.logo_local}
                    alt={p.name}
                    label={p.name}
                    className="max-h-8 w-full"
                    imgClassName="max-h-8 w-auto mx-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
