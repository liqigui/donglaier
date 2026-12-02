import { useCallback, useEffect, useState } from 'react';
import { Layout, RoutePath } from './components/Layout';
import { RfqDrawer } from './components/RfqDrawer';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { HomePage } from './pages/HomePage';
import { IndustriesPage } from './pages/IndustriesPage';
import { NewsPage } from './pages/NewsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { Industry, LangCode, NewsItem, Product, SitePayload } from './types';

function parseHashRoute(): RoutePath {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === '/') return { page: 'home' };
  const [pathPart, queryPart] = hash.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segs = pathPart.split('/').filter(Boolean);

  if (segs[0] === 'products') {
    return {
      page: 'products',
      category: params.get('category') || undefined,
      system: params.get('system') || undefined,
    };
  }
  if (segs[0] === 'product' && segs[1]) {
    return { page: 'product', slug: segs[1] };
  }
  if (segs[0] === 'industries') {
    return { page: 'industries', slug: segs[1] };
  }
  if (segs[0] === 'about') return { page: 'about' };
  if (segs[0] === 'news') return { page: 'news', slug: segs[1] };
  if (segs[0] === 'downloads') return { page: 'downloads' };
  if (segs[0] === 'contact') return { page: 'contact', sku: params.get('sku') || undefined };
  if (segs[0] === 'admin') return { page: 'admin' };
  return { page: 'home' };
}

function buildHash(r: RoutePath): string {
  switch (r.page) {
    case 'home':
      return '#/';
    case 'products': {
      const p = new URLSearchParams();
      if (r.category) p.set('category', r.category);
      if (r.system) p.set('system', r.system);
      const qs = p.toString();
      return qs ? `#/products?${qs}` : '#/products';
    }
    case 'product':
      return `#/product/${r.slug}`;
    case 'industries':
      return r.slug ? `#/industries/${r.slug}` : '#/industries';
    case 'about':
      return '#/about';
    case 'news':
      return r.slug ? `#/news/${r.slug}` : '#/news';
    case 'downloads':
      return '#/downloads';
    case 'contact':
      return r.sku ? `#/contact?sku=${encodeURIComponent(r.sku)}` : '#/contact';
    case 'admin':
      return '#/admin';
  }
}

export default function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [rfqOpen, setRfqOpen] = useState(false);
  const [rfqSku, setRfqSku] = useState('');

  const [site, setSite] = useState<SitePayload | null>(null);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);

  const loadSiteData = useCallback(async () => {
    const [siteRes, featRes, indRes, newsRes] = await Promise.all([
      fetch('/api/site'),
      fetch('/api/products?featured=1&limit=8'),
      fetch('/api/industries'),
      fetch('/api/news'),
    ]);
    if (siteRes.ok) setSite(await siteRes.json());
    if (featRes.ok) {
      const d = await featRes.json();
      setFeaturedProducts(d.items || []);
    }
    if (indRes.ok) {
      const d = await indRes.json();
      setIndustries(d.items || []);
    }
    if (newsRes.ok) {
      const d = await newsRes.json();
      setNews(d.items || []);
    }
  }, []);

  useEffect(() => {
    loadSiteData().catch(() => {});
  }, [loadSiteData]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((r: RoutePath) => {
    window.location.hash = buildHash(r);
    setRoute(r);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenRfq = useCallback((sku?: string) => {
    setRfqSku(sku || '');
    setRfqOpen(true);
  }, []);

  return (
    <Layout
      lang={lang}
      onChangeLang={setLang}
      route={route}
      navigate={navigate}
      onOpenRfq={handleOpenRfq}
      site={site}
    >
      {route.page === 'home' && (
        <HomePage
          lang={lang}
          site={site}
          featuredProducts={featuredProducts}
          industries={industries}
          news={news}
          navigate={navigate}
          onOpenRfq={handleOpenRfq}
        />
      )}

      {route.page === 'products' && (
        <ProductsPage
          lang={lang}
          categories={site?.categories || []}
          initialCategory={route.category}
          initialSystem={route.system}
          navigate={navigate}
          onOpenRfq={handleOpenRfq}
        />
      )}

      {route.page === 'product' && (
        <ProductDetailPage
          slug={route.slug}
          lang={lang}
          navigate={navigate}
          onOpenRfq={handleOpenRfq}
        />
      )}

      {route.page === 'industries' && (
        <IndustriesPage
          lang={lang}
          industries={industries}
          initialSlug={route.slug}
          navigate={navigate}
          onOpenRfq={handleOpenRfq}
        />
      )}

      {route.page === 'about' && (
        <AboutPage lang={lang} site={site} onOpenRfq={() => handleOpenRfq()} />
      )}

      {route.page === 'news' && (
        <NewsPage lang={lang} news={news} initialSlug={route.slug} />
      )}

      {route.page === 'downloads' && (
        <DownloadsPage lang={lang} navigate={navigate} />
      )}

      {route.page === 'contact' && (
        <ContactPage lang={lang} site={site} initialSku={route.sku} />
      )}

      {route.page === 'admin' && (
        <AdminPage
          lang={lang}
          site={site}
          categories={site?.categories || []}
          onSiteUpdated={loadSiteData}
        />
      )}

      <RfqDrawer
        open={rfqOpen}
        initialSku={rfqSku}
        lang={lang}
        onClose={() => setRfqOpen(false)}
      />
    </Layout>
  );
}
