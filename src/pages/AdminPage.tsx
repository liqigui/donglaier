import React, { useEffect, useState } from 'react';
import { Lock, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { UI_DICT, pickField } from '../i18n/translations';
import { Category, LangCode, NewsItem, Product, RfqInquiry, SitePayload } from '../types';

interface AdminPageProps {
  lang: LangCode;
  site: SitePayload | null;
  categories: Category[];
  onSiteUpdated: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  lang,
  site,
  categories,
  onSiteUpdated,
}) => {
  const t = UI_DICT[lang];

  // Token strictly kept in React memory (never localStorage)
  const [token, setToken] = useState('');
  const [needsClaim, setNeedsClaim] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'inquiries' | 'products' | 'news' | 'sync'>('inquiries');
  const [inquiries, setInquiries] = useState<RfqInquiry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string>('');

  // New Product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newSku, setNewSku] = useState('');
  const [newCatSlug, setNewCatSlug] = useState(categories[0]?.slug || 'kapianshiIO');
  const [newSummaryEn, setNewSummaryEn] = useState('');
  const [newSummaryZh, setNewSummaryZh] = useState('');
  const [newIpRating, setNewIpRating] = useState('IP20');
  const [newProtocols, setNewProtocols] = useState('EtherCAT, PROFINET');
  const [newThumbLocal, setNewThumbLocal] = useState('');
  const [newAttachmentPath, setNewAttachmentPath] = useState('');

  // New News form
  const [showAddNews, setShowAddNews] = useState(false);
  const [newsTitleEn, setNewsTitleEn] = useState('');
  const [newsTitleZh, setNewsTitleZh] = useState('');
  const [newsSummaryEn, setNewsSummaryEn] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((d) => setNeedsClaim(Boolean(d.needsClaim)))
      .catch(() => setNeedsClaim(false));
  }, []);

  const authHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  const loadAdminData = async (tok: string) => {
    const hdr = { Authorization: `Bearer ${tok}` };
    const [inqRes, prodRes, newsRes] = await Promise.all([
      fetch('/api/admin/inquiries', { headers: hdr }),
      fetch('/api/products?limit=100'),
      fetch('/api/news'),
    ]);
    if (inqRes.ok) {
      const d = await inqRes.json();
      setInquiries(d.items || []);
    }
    if (prodRes.ok) {
      const d = await prodRes.json();
      setProducts(d.items || []);
    }
    if (newsRes.ok) {
      const d = await newsRes.json();
      setNews(d.items || []);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = needsClaim ? '/api/admin/auth/claim' : '/api/admin/auth/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed');
      return;
    }
    setToken(data.token);
    setPassword('');
    setNeedsClaim(false);
    await loadAdminData(data.token);
  };

  const handleUploadFile = async (file: File, target: 'thumb' | 'attachment') => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (res.ok && data.localPath) {
      if (target === 'thumb') setNewThumbLocal(data.localPath);
      else setNewAttachmentPath(data.localPath);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        sku: newSku,
        category_slug: newCatSlug,
        name_en: newSku,
        name_zh: newSku,
        summary_en: newSummaryEn,
        summary_zh: newSummaryZh || newSummaryEn,
        ip_rating: newIpRating,
        protocols: newProtocols.split(',').map((s) => s.trim()).filter(Boolean),
        thumb_local: newThumbLocal,
        attachment_path: newAttachmentPath,
      }),
    });
    if (res.ok) {
      setShowAddProduct(false);
      setNewSku('');
      setNewSummaryEn('');
      setNewSummaryZh('');
      setNewThumbLocal('');
      setNewAttachmentPath('');
      await loadAdminData(token);
      onSiteUpdated();
    }
  };

  const handleDeleteProduct = async (id: number) => {
    await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadAdminData(token);
    onSiteUpdated();
  };

  const handleUpdateInquiryStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    await loadAdminData(token);
  };

  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/news', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        title_en: newsTitleEn,
        title_zh: newsTitleZh || newsTitleEn,
        summary_en: newsSummaryEn,
        content_en: newsSummaryEn,
      }),
    });
    if (res.ok) {
      setShowAddNews(false);
      setNewsTitleEn('');
      setNewsTitleZh('');
      setNewsSummaryEn('');
      await loadAdminData(token);
      onSiteUpdated();
    }
  };

  const handleDeleteNews = async (id: number) => {
    await fetch(`/api/admin/news/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadAdminData(token);
    onSiteUpdated();
  };

  const handleRunCrawl = async () => {
    setSyncing(true);
    setSyncResult('');
    try {
      const res = await fetch('/api/admin/crawl', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.summary) {
        setSyncResult(
          `Synced ${data.summary.productsCount} products, ${data.summary.categoriesCount} categories, ${data.summary.attachmentsCount} attachments (${data.summary.assetsDownloaded} new files downloaded).`
        );
        await loadAdminData(token);
        onSiteUpdated();
      } else {
        setSyncResult(data.error || 'Sync failed');
      }
    } finally {
      setSyncing(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-slate-900 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-slate-900">
                {needsClaim ? t.adminClaimTitle : t.adminLoginTitle}
              </h1>
              <p className="text-xs text-slate-500">
                {needsClaim ? t.adminClaimDesc : t.adminSubtitle}
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.adminPasswordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0284C7]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md cursor-pointer"
            >
              {needsClaim ? t.adminClaimBtn : t.adminLoginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">{t.adminTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.adminSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setToken('')}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-white rounded-md self-start cursor-pointer"
        >
          {t.adminLogout}
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {(
          [
            { id: 'inquiries', label: `${t.adminTabInquiries} (${inquiries.length})` },
            { id: 'products', label: `${t.adminTabProducts} (${products.length})` },
            { id: 'news', label: `${t.adminTabNews} (${news.length})` },
            { id: 'sync', label: t.adminTabSync },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Inquiries */}
      {activeTab === 'inquiries' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Target SKU</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">
                    No RFQ inquiries recorded yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {inq.reference_code}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-slate-900">{inq.name} · {inq.company}</div>
                      <div className="text-slate-500 font-mono">{inq.email} {inq.country ? `· ${inq.country}` : ''}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {inq.product_sku || '—'} {inq.quantity ? `(${inq.quantity})` : ''}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{inq.message}</td>
                    <td className="px-4 py-3">
                      <select
                        value={inq.status}
                        onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Products CRUD */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddProduct(!showAddProduct)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addProductBtn}</span>
            </button>
          </div>

          {showAddProduct && (
            <form onSubmit={handleCreateProduct} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SKU / Model *</label>
                  <input
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="K01-3200"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newCatSlug}
                    onChange={(e) => setNewCatSlug(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {pickField(c, 'name', lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">IP Rating</label>
                  <select
                    value={newIpRating}
                    onChange={(e) => setNewIpRating(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    <option value="IP20">IP20</option>
                    <option value="IP67">IP67</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Summary (English) *</label>
                  <input
                    required
                    value={newSummaryEn}
                    onChange={(e) => setNewSummaryEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Summary (中文)</label>
                  <input
                    value={newSummaryZh}
                    onChange={(e) => setNewSummaryZh(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Protocols (comma separated)</label>
                  <input
                    value={newProtocols}
                    onChange={(e) => setNewProtocols(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Image (Local Upload)</label>
                  <label className="flex items-center gap-2 px-3 py-2 text-xs border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                    <Upload className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span className="truncate">{newThumbLocal || 'Choose Image...'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadFile(e.target.files[0], 'thumb')}
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Datasheet PDF (Local Upload)</label>
                  <label className="flex items-center gap-2 px-3 py-2 text-xs border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                    <Upload className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span className="truncate">{newAttachmentPath || 'Choose PDF...'}</span>
                    <input
                      type="file"
                      accept=".pdf,.zip,.step,.stp"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUploadFile(e.target.files[0], 'attachment')}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
              >
                {t.saveProductBtn}
              </button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Summary (EN)</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">{p.sku}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{pickField(p, 'category_name', lang)}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 max-w-md truncate">{p.summary_en}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{p.ip_rating}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.deleteBtn}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: News CRUD */}
      {activeTab === 'news' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddNews(!showAddNews)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Article</span>
            </button>
          </div>

          {showAddNews && (
            <form onSubmit={handleCreateNews} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  value={newsTitleEn}
                  onChange={(e) => setNewsTitleEn(e.target.value)}
                  placeholder="Title (English)"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <input
                  value={newsTitleZh}
                  onChange={(e) => setNewsTitleZh(e.target.value)}
                  placeholder="Title (中文)"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <textarea
                required
                rows={3}
                value={newsSummaryEn}
                onChange={(e) => setNewsSummaryEn(e.target.value)}
                placeholder="Article Summary & Body"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0284C7] rounded-md cursor-pointer"
              >
                Publish Article
              </button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {news.map((n) => (
              <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{pickField(n, 'title', lang)}</div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">{n.publish_date}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNews(n.id)}
                  className="text-xs text-red-600 hover:underline cursor-pointer shrink-0"
                >
                  {t.deleteBtn}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Crawler & SQLite Sync */}
      {activeTab === 'sync' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {site?.counts.products || 0}
              </div>
              <div className="text-xs text-slate-500">SQLite Products</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {site?.counts.categories || 0}
              </div>
              <div className="text-xs text-slate-500">Categories</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {site?.counts.attachments || 0}
              </div>
              <div className="text-xs text-slate-500">Local Attachments</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {site?.counts.industries || 0}
              </div>
              <div className="text-xs text-slate-500">Industries</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {site?.counts.news || 0}
              </div>
              <div className="text-xs text-slate-500">News Articles</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs text-slate-500 font-mono">
              Source URL: http://donglaier.geekeyx.com/ · Last Sync: {site?.settings?.last_crawl?.finishedAt || 'Ready'}
            </div>
            <button
              type="button"
              disabled={syncing}
              onClick={handleRunCrawl}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-md cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? t.syncRunning : t.syncNowBtn}</span>
            </button>
            {syncResult && (
              <div className="p-3 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-md">
                {syncResult}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
