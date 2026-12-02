import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { Industry, LangCode } from '../types';
import { RoutePath } from '../components/Layout';
import { MediaBox } from '../components/MediaBox';

interface IndustriesPageProps {
  lang: LangCode;
  industries: Industry[];
  initialSlug?: string;
  navigate: (r: RoutePath) => void;
  onOpenRfq: (sku?: string) => void;
}

export const IndustriesPage: React.FC<IndustriesPageProps> = ({
  lang,
  industries,
  initialSlug,
  navigate,
  onOpenRfq,
}) => {
  const t = UI_DICT[lang];
  const [selectedSlug, setSelectedSlug] = useState(initialSlug || industries[0]?.slug || '');

  useEffect(() => {
    if (initialSlug) {
      setSelectedSlug(initialSlug);
    } else if (!selectedSlug && industries[0]?.slug) {
      setSelectedSlug(industries[0].slug);
    }
  }, [initialSlug, industries, selectedSlug]);

  const activeIndustry = industries.find((i) => i.slug === selectedSlug) || industries[0];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-10">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900">
          {t.industriesTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{t.industriesSubtitle}</p>
      </div>

      {activeIndustry && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-4 space-y-2">
            {industries.map((ind, idx) => (
              <button
                key={ind.slug}
                type="button"
                onClick={() => setSelectedSlug(ind.slug)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                  activeIndustry.slug === ind.slug
                    ? 'bg-[#0B1120] border-[#0B1120] text-white'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-[#0284C7]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`font-mono text-xs tabular-nums ${activeIndustry.slug === ind.slug ? 'text-[#38BDF8]' : 'text-slate-400'}`}>
                    0{idx + 1}.
                  </span>
                  <span className="text-sm font-semibold truncate">{pickField(ind, 'name', lang)}</span>
                </div>
                <ArrowRight className={`w-4 h-4 shrink-0 ${activeIndustry.slug === ind.slug ? 'text-[#38BDF8]' : 'text-slate-400'}`} />
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[16/8] bg-slate-900 relative">
              <MediaBox
                src={activeIndustry.image_local || activeIndustry.thumb_local}
                alt={pickField(activeIndustry, 'name', lang)}
                darkFallback
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex items-end p-6 sm:p-8">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  {pickField(activeIndustry, 'name', lang)}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {pickField(activeIndustry, 'description', lang)}
              </p>

              <div className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-500">{t.recommendedModels}</div>
                  <div className="font-mono text-sm text-slate-900">
                    {(activeIndustry.recommended_skus || ['K00-1600', 'EIK00']).join(' · ')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'products' })}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 border border-slate-300 hover:border-slate-900 rounded-md cursor-pointer"
                  >
                    {t.viewAllProducts}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRfq(activeIndustry.recommended_skus?.[0] || '')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md cursor-pointer"
                  >
                    {t.ctaQuote}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
