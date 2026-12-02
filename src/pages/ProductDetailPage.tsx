import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { LangCode, Product } from '../types';
import { RoutePath } from '../components/Layout';
import { MediaBox } from '../components/MediaBox';

interface ProductDetailPageProps {
  slug: string;
  lang: LangCode;
  navigate: (r: RoutePath) => void;
  onOpenRfq: (sku?: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  lang,
  navigate,
  onOpenRfq,
}) => {
  const t = UI_DICT[lang];
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Product | null) => {
        if (!active) return;
        setProduct(data);
        setActiveImage(data?.images?.[0] || data?.thumb_local || '');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="h-96 bg-white border border-slate-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <p className="text-slate-600">{t.noProductsFound}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'products' })}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
        >
          {t.backToCatalog}
        </button>
      </div>
    );
  }

  const features = product.features?.[lang] || product.features?.en || [];
  const specs = product.specs?.[lang] || product.specs?.en || [];
  const gallery = product.images && product.images.length > 0 ? product.images : product.thumb_local ? [product.thumb_local] : [];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-12">
      <div>
        <button
          type="button"
          onClick={() => navigate({ page: 'products', category: product.category_slug })}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0284C7] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.backToCatalog}</span>
        </button>
      </div>

      {/* Main Split Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="aspect-[4/3] bg-slate-50 border border-slate-200 rounded-lg p-6 flex items-center justify-center">
            <MediaBox
              src={activeImage || product.thumb_local}
              alt={product.sku}
              label={product.sku}
              className="w-full h-full"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-16 rounded border p-1 bg-slate-50 shrink-0 cursor-pointer ${
                    activeImage === img ? 'border-[#0284C7]' : 'border-slate-200'
                  }`}
                >
                  <MediaBox src={img} alt={`${product.sku} view ${i + 1}`} className="w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span>{pickField(product, 'category_name', lang) || product.category_slug}</span>
              <span aria-hidden="true">·</span>
              <span>{product.ip_rating || 'IP20'}</span>
              {product.protocols && product.protocols.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.protocols.join(' / ')}</span>
                </>
              )}
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
              {product.sku}
            </h1>
            <p className="text-base text-slate-700 leading-relaxed">
              {pickField(product, 'summary', lang)}
            </p>
          </div>

          {features.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold text-slate-900 tracking-wide">
                {t.keyFeatures}
              </h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-[#0284C7] mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenRfq(product.sku)}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors cursor-pointer"
            >
              {t.requestModelQuote}
            </button>
          </div>
        </div>
      </div>

      {/* Technical Parameter Tables */}
      {specs.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display font-semibold text-2xl text-slate-900">{t.techSpecs}</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {specs.map((grp, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 font-display font-semibold text-sm text-slate-900">
                  {grp.group}
                </div>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-200/80">
                    {grp.items.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/70">
                        <td className="px-5 py-2.5 text-slate-500 w-2/5 text-xs sm:text-sm">
                          {row.label}
                        </td>
                        <td className="px-5 py-2.5 text-slate-900 font-mono text-xs sm:text-sm tabular-nums">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Local Attachments / CE Certifications / Datasheets */}
      {product.attachments && product.attachments.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display font-semibold text-xl text-slate-900">{t.downloadsLabel}</h2>
          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {product.attachments.map((att) => (
              <div key={att.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {pickField(att, 'title', lang)}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      {att.file_type} · {att.publish_date || 'PDF'}
                    </div>
                  </div>
                </div>
                <a
                  href={`/api/attachments/${att.id}/download`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0284C7] border border-sky-200 hover:bg-sky-50 rounded-md self-start sm:self-auto shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadFile}</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Modules */}
      {product.related && product.related.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display font-semibold text-xl text-slate-900">{t.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {product.related.map((rel) => (
              <button
                key={rel.slug}
                type="button"
                onClick={() => navigate({ page: 'product', slug: rel.slug })}
                className="text-left border border-slate-200 hover:border-[#0284C7] rounded-lg bg-white p-4 space-y-2 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] bg-slate-50 rounded p-3 flex items-center justify-center">
                  <MediaBox src={rel.thumb_local} alt={rel.sku} label={rel.sku} className="w-full h-full" />
                </div>
                <div className="font-display font-semibold text-sm text-slate-900 truncate">{rel.sku}</div>
                <div className="text-xs text-slate-600 line-clamp-2">{pickField(rel, 'summary', lang)}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
