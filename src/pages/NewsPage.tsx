import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { LangCode, NewsItem } from '../types';
import { MediaBox } from '../components/MediaBox';

interface NewsPageProps {
  lang: LangCode;
  news: NewsItem[];
  initialSlug?: string;
}

export const NewsPage: React.FC<NewsPageProps> = ({ lang, news, initialSlug }) => {
  const t = UI_DICT[lang];
  const [selectedSlug, setSelectedSlug] = useState(initialSlug || '');

  useEffect(() => {
    setSelectedSlug(initialSlug || '');
  }, [initialSlug]);

  const activeArticle = selectedSlug ? news.find((n) => n.slug === selectedSlug) : null;

  if (activeArticle) {
    return (
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-6">
        <button
          type="button"
          onClick={() => setSelectedSlug('')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0284C7] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.viewAllNews}</span>
        </button>

        <article className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {activeArticle.thumb_local && (
            <div className="aspect-[16/8] bg-slate-100 border-b border-slate-200">
              <MediaBox
                src={activeArticle.thumb_local}
                alt={pickField(activeArticle, 'title', lang)}
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{pickField(activeArticle, 'category', lang)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeArticle.publish_date}</span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
              {pickField(activeArticle, 'title', lang)}
            </h1>
            <div className="text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {pickField(activeArticle, 'content', lang) || pickField(activeArticle, 'summary', lang)}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900">{t.newsTitle}</h1>
        <p className="text-sm sm:text-base text-slate-600">{t.newsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {news.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => setSelectedSlug(item.slug)}
            className="group text-left bg-white border border-slate-200 hover:border-[#0284C7] rounded-lg overflow-hidden transition-colors cursor-pointer flex flex-col"
          >
            <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200">
              <MediaBox
                src={item.thumb_local}
                alt={pickField(item, 'title', lang)}
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-2.5 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{pickField(item, 'category', lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.publish_date}</span>
              </div>
              <h2 className="font-display font-semibold text-lg text-slate-900 group-hover:text-[#0284C7] line-clamp-2">
                {pickField(item, 'title', lang)}
              </h2>
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {pickField(item, 'summary', lang)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
