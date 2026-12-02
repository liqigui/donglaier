import React, { useEffect, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { Attachment, LangCode } from '../types';
import { RoutePath } from '../components/Layout';

interface DownloadsPageProps {
  lang: LangCode;
  navigate: (r: RoutePath) => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ lang, navigate }) => {
  const t = UI_DICT[lang];
  const [items, setItems] = useState<Attachment[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/attachments?q=${encodeURIComponent(query.trim())}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setItems(d.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  const formatBytes = (bytes: number) => {
    if (!bytes) return 'PDF';
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display font-bold text-3xl tracking-tight text-slate-900">
            {t.downloadsTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{t.downloadsSubtitle}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchDownloads}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 rounded" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No documents found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">{t.downloadsLabel}</th>
                  <th className="px-5 py-3.5">{t.fileType}</th>
                  <th className="px-5 py-3.5">{t.linkedModel}</th>
                  <th className="px-5 py-3.5">{t.publishDate}</th>
                  <th className="px-5 py-3.5 text-right">{t.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#0284C7] shrink-0" />
                        <span className="font-medium text-slate-900">
                          {pickField(att, 'title', lang)}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {att.file_type} · {formatBytes(att.file_size)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {att.product_slug ? (
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'product', slug: att.product_slug! })}
                          className="text-[#0284C7] hover:underline cursor-pointer"
                        >
                          {att.product_sku}
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {att.publish_date || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={`/api/attachments/${att.id}/download`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0284C7] border border-sky-200 hover:bg-sky-50 rounded-md"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t.downloadFile}</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
