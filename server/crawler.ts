import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { db, UPLOADS_FILES_DIR, UPLOADS_IMAGES_DIR } from './db.ts';
import {
  translateIndustryDescription,
  translateNewsItem,
  translateText,
} from './translator.ts';

const SOURCE_BASE = 'http://donglaier.geekeyx.com';
const ALLOWED_ASSET_HOSTS = new Set(['donglaier.geekeyx.com', 'de.suncio.com']);

export interface CrawlSummary {
  startedAt: string;
  finishedAt: string;
  categoriesCount: number;
  productsCount: number;
  attachmentsCount: number;
  industriesCount: number;
  newsCount: number;
  partnersCount: number;
  assetsDownloaded: number;
  assetsCached: number;
  errors: string[];
}

function assertAllowedUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl, SOURCE_BASE);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Disallowed protocol: ${parsed.protocol}`);
  }
  if (!ALLOWED_ASSET_HOSTS.has(parsed.hostname)) {
    throw new Error(`Disallowed host: ${parsed.hostname}`);
  }
  return parsed;
}

function safeConfinedPath(baseDir: string, filename: string): string {
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const resolved = path.resolve(baseDir, sanitized);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error(`Path traversal blocked: ${resolved}`);
  }
  return resolved;
}

async function downloadAssetLocally(
  rawUrl: string | undefined | null,
  kind: 'image' | 'file',
  stats: { downloaded: number; cached: number; errors: string[] }
): Promise<string> {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const cleanUrl = rawUrl.trim();
  if (!cleanUrl) return '';
  if (cleanUrl.startsWith('/uploads/')) return cleanUrl;

  try {
    const parsed = assertAllowedUrl(cleanUrl);
    const extMatch = path.extname(parsed.pathname).toLowerCase();
    const ext = extMatch && extMatch.length <= 6 ? extMatch : kind === 'image' ? '.webp' : '.pdf';
    const hash = crypto.createHash('sha1').update(parsed.href).digest('hex').slice(0, 14);
    const baseName = path.basename(parsed.pathname, extMatch).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'asset';
    const fileName = `${baseName}_${hash}${ext}`;

    const targetDir = kind === 'image' ? UPLOADS_IMAGES_DIR : UPLOADS_FILES_DIR;
    const publicPrefix = kind === 'image' ? '/uploads/images' : '/uploads/files';
    const destPath = safeConfinedPath(targetDir, fileName);

    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      stats.cached += 1;
      return `${publicPrefix}/${fileName}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const resp = await fetch(parsed.href, { signal: controller.signal });
      if (!resp.ok) {
        stats.errors.push(`Asset HTTP ${resp.status}: ${parsed.href}`);
        return '';
      }
      const arrayBuf = await resp.arrayBuffer();
      if (arrayBuf.byteLength === 0) return '';
      fs.writeFileSync(destPath, Buffer.from(arrayBuf));
      stats.downloaded += 1;
      return `${publicPrefix}/${fileName}`;
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    stats.errors.push(`Asset download failed (${cleanUrl}): ${err instanceof Error ? err.message : String(err)}`);
    return '';
  }
}

function resolveNuxtPayload(html: string): any {
  const match = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return null;
  const arr = JSON.parse(match[1]);
  const memo = new Map<number, any>();

  const resolve = (idx: any): any => {
    if (typeof idx !== 'number' || idx < 0 || idx >= arr.length) return idx;
    if (memo.has(idx)) return memo.get(idx);
    const val = arr[idx];
    if (Array.isArray(val)) {
      if (val.length >= 2 && (val[0] === 'ShallowReactive' || val[0] === 'Reactive' || val[0] === 'Ref')) {
        const res = resolve(val[1]);
        memo.set(idx, res);
        return res;
      }
      if (val.length >= 1 && val[0] === 'Set') {
        return [];
      }
      const res: any[] = [];
      memo.set(idx, res);
      for (const x of val) res.push(resolve(x));
      return res;
    }
    if (val && typeof val === 'object') {
      const res: Record<string, any> = {};
      memo.set(idx, res);
      for (const [k, v] of Object.entries(val)) {
        res[k] = resolve(v);
      }
      return res;
    }
    return val;
  };

  return resolve(0);
}

async function fetchNuxtPage(pagePath: string): Promise<any> {
  const parsed = assertAllowedUrl(`${SOURCE_BASE}${pagePath}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(parsed.href, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Donglaier-International-Sync/1.0' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${pagePath}`);
    }
    const html = await res.text();
    return resolveNuxtPayload(html);
  } finally {
    clearTimeout(timer);
  }
}

function slugFromUrl(urlStr: string, fallback: string): string {
  const cleaned = (urlStr || '').split('?')[0].split('/').filter(Boolean).pop();
  return (cleaned || fallback).replace(/[^a-zA-Z0-9_-]/g, '');
}

function classifySystemGroup(slug: string, zhName: string): 'bus_signal' | 'electrical' {
  const electricalKeywords = ['duanzitai', 'jidianqi', 'chuanganqi', 'lyuboqi', 'gongyeyitaiwangxian', 'Junctionbox', 'Accessory', 'gongyejiaohuanji'];
  if (electricalKeywords.includes(slug)) return 'electrical';
  if (/端子|继电器|传感器|滤波|以太网线|接线盒|配件|交换机/.test(zhName)) return 'electrical';
  return 'bus_signal';
}

function stripHtmlTags(html: string): string {
  return (html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function runCrawlSync(): Promise<CrawlSummary> {
  const startedAt = new Date().toISOString();
  const stats = { downloaded: 0, cached: 0, errors: [] as string[] };

  // 1. Fetch Home & Common Data
  const homePayload = await fetchNuxtPage('/');
  const connData = homePayload?.data?.['conn-data']?.data || {};
  const homeData = homePayload?.data?.['home']?.data || {};

  const logoLocal = await downloadAssetLocally(connData?.header?.logo, 'image', stats);

  // Partners
  const partnersList: Array<{ name: string; tier: number; logo_local: string; sort_order: number }> = [];
  const partnerGroups = [
    { tier: 1, items: homeData?.partners?.content?.first || [] },
    { tier: 2, items: homeData?.partners?.content?.second || [] },
    { tier: 3, items: homeData?.partners?.content?.third || [] },
  ];
  let partnerOrder = 1;
  for (const grp of partnerGroups) {
    for (const p of grp.items) {
      const localLogo = await downloadAssetLocally(p.thumb, 'image', stats);
      if (localLogo) {
        partnersList.push({
          name: (p.title || 'Partner').replace(/\d+$/, '').trim(),
          tier: grp.tier,
          logo_local: localLogo,
          sort_order: partnerOrder++,
        });
      }
    }
  }

  // Persist brand, contact, metrics, and partners immediately
  db.prepare('DELETE FROM partners').run();
  const insertPartnerEarly = db.prepare('INSERT INTO partners (name, tier, logo_local, sort_order) VALUES (?, ?, ?, ?)');
  for (const p of partnersList) {
    insertPartnerEarly.run(p.name, p.tier, p.logo_local, p.sort_order);
  }
  const upsertSettingEarly = db.prepare(`
    INSERT INTO site_settings (key, value_json) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
  `);
  upsertSettingEarly.run(
    'brand',
    JSON.stringify({
      logoLocal,
      shortName: 'DONGLAIER',
      fullName: {
        en: 'Donglaier Intelligent Technology',
        zh: '深圳市东莱尔智能科技有限公司',
        de: 'Donglaier Intelligent Technology',
        ja: 'Donglaier Intelligent Technology',
      },
      mission: {
        en: 'Simplifying Smart Manufacturing with Deterministic Connectivity',
        zh: '践行“让智造更简单”的使命，专注工业自动化系统联接解决方案',
        de: 'Intelligente Fertigung vereinfachen durch deterministische Verbindungstechnik',
        ja: '確かな接続技術でスマートマニュファクチャリングをよりシンプルに',
      },
    })
  );
  upsertSettingEarly.run(
    'contact',
    JSON.stringify({
      address: {
        en: '6F, Building B, Edmonto Industrial Park, Keyu 9th Rd, Guangming District, Shenzhen, China',
        zh: '深圳市光明新区公明科裕九路南侧田园路东侧埃迪蒙托工业园B栋6楼',
        de: '6. OG, Geb. B, Edmonto Industriepark, Guangming, Shenzhen, China',
        ja: '中国深圳市光明新区公明科裕九路エドモント工業園B棟6階',
      },
      phone: '+86 0755-2936 9330',
      email: 'yfdtzc@163.com',
      globalEmail: 'sales@donglaier-automation.com',
    })
  );
  upsertSettingEarly.run(
    'metrics',
    JSON.stringify({
      companyStrength: [
        { value: '14+', label: { en: 'Years in Industrial Connectivity', zh: '专注工业自动化联接领域（年）', de: 'Jahre Industrieerfahrung', ja: '産業用接続分野での実績（年）' } },
        { value: '30+', label: { en: 'Field Application Deployments', zh: '客户现场应用案例（万+）', de: 'Feldanwendungen weltweit', ja: '現場導入実績' } },
        { value: '5,000+', label: { en: 'Product Certifications & SKUs', zh: '产品资质与认证', de: 'Zertifizierungen & Varianten', ja: '製品認証・資格数' } },
        { value: '10,000+ m²', label: { en: 'Manufacturing Facility Area', zh: '生产制造基地面积', de: 'Produktionsfläche', ja: '生産製造拠点面積' } },
      ],
      rdStrength: [
        { value: '200+', label: { en: 'R&D Engineers', zh: '研发工程师', de: 'F&E-Ingenieure', ja: '研究開発エンジニア' } },
        { value: '50+', label: { en: 'Invention Patents', zh: '发明专利', de: 'Erfindungspatente', ja: '発明特許' } },
        { value: '30+', label: { en: 'University Research Partners', zh: '合作高校院所', de: 'Hochschulkooperationen', ja: '提携大学・研究機関' } },
        { value: '10+', label: { en: 'EMC & Reliability Labs', zh: '研发实验室', de: 'F&E-Prüflabore', ja: '研究開発試験ラボ' } },
      ],
    })
  );

  // 2. Fetch Product Catalog & Categories
  const prodPage1 = await fetchNuxtPage('/product');
  const prodData1 = prodPage1?.data?.['products-lists-0-1']?.data || {};
  const menuCats = Array.isArray(prodData1.menu) ? prodData1.menu : [];
  const filterGroups = Array.isArray(prodData1.filter) ? prodData1.filter : [];

  // Build protocol lookup from filterGroups (id -> name)
  const filterIdToLabel = new Map<number, string>();
  for (const fg of filterGroups) {
    if (Array.isArray(fg.child)) {
      for (const ch of fg.child) {
        if (ch.id && ch.catname) {
          filterIdToLabel.set(Number(ch.id), String(ch.catname).trim());
        }
      }
    }
  }

  const upsertCategory = db.prepare(`
    INSERT INTO categories (source_id, parent_id, slug, name_en, name_zh, name_de, name_ja, system_group, icon_local, sort_order)
    VALUES (@source_id, @parent_id, @slug, @name_en, @name_zh, @name_de, @name_ja, @system_group, @icon_local, @sort_order)
    ON CONFLICT(slug) DO UPDATE SET
      source_id = excluded.source_id,
      name_en = excluded.name_en,
      name_zh = excluded.name_zh,
      name_de = excluded.name_de,
      name_ja = excluded.name_ja,
      system_group = excluded.system_group,
      icon_local = COALESCE(NULLIF(excluded.icon_local, ''), categories.icon_local),
      sort_order = excluded.sort_order
  `);

  const categoryRows: Array<{ id: number; slug: string }> = [];
  let catOrder = 1;
  for (const cat of menuCats) {
    const zhName = String(cat.catname || '').trim();
    const slug = String(cat.catdir || slugFromUrl(cat.url, `cat-${cat.id}`));
    const tr = translateText(zhName);
    const iconLocal = await downloadAssetLocally(cat.icon, 'image', stats);
    upsertCategory.run({
      source_id: Number(cat.id),
      parent_id: null,
      slug,
      name_en: tr.en,
      name_zh: tr.zh,
      name_de: tr.de,
      name_ja: tr.ja,
      system_group: classifySystemGroup(slug, zhName),
      icon_local: iconLocal,
      sort_order: catOrder++,
    });
    const row = db.prepare('SELECT id, slug FROM categories WHERE slug = ?').get(slug) as { id: number; slug: string } | undefined;
    if (row) categoryRows.push(row);
  }

  // Collect all product list pages in parallel
  const lastPage = Number(prodData1?.lists?.last_page || 1);
  console.log(`[crawler] Categories: ${categoryRows.length}, Product pages: ${lastPage}`);
  const rawProducts: any[] = [...(prodData1?.lists?.data || [])];
  const pageNums = Array.from({ length: Math.max(0, lastPage - 1) }, (_, k) => k + 2);
  await Promise.all(
    pageNums.map(async (page) => {
      try {
        const pagePayload = await fetchNuxtPage(`/product?page=${page}`);
        const listObj = Object.entries(pagePayload?.data || {}).find(([k]) => k.startsWith('products-lists-'))?.[1] as any;
        const pageItems = listObj?.data?.lists?.data || [];
        console.log(`[crawler] Page ${page}/${lastPage}: ${pageItems.length} items`);
        rawProducts.push(...pageItems);
      } catch (err) {
        stats.errors.push(`Product page ${page} failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    })
  );

  // Deduplicate by url/id
  const uniqueProductsMap = new Map<string, any>();
  for (const item of rawProducts) {
    if (item?.url) uniqueProductsMap.set(item.url, item);
  }
  const uniqueList = Array.from(uniqueProductsMap.values());
  console.log(`[crawler] Unique products queued: ${uniqueList.length}`);

  const upsertProduct = db.prepare(`
    INSERT INTO products (
      source_id, slug, sku, category_id, category_slug,
      name_en, name_zh, name_de, name_ja,
      summary_en, summary_zh, summary_de, summary_ja,
      features_json, specs_json, protocols_json, ip_rating,
      thumb_local, images_json, related_slugs_json, is_featured, sort_order, updated_at
    ) VALUES (
      @source_id, @slug, @sku, @category_id, @category_slug,
      @name_en, @name_zh, @name_de, @name_ja,
      @summary_en, @summary_zh, @summary_de, @summary_ja,
      @features_json, @specs_json, @protocols_json, @ip_rating,
      @thumb_local, @images_json, @related_slugs_json, @is_featured, @sort_order, datetime('now')
    )
    ON CONFLICT(slug) DO UPDATE SET
      source_id = excluded.source_id,
      sku = excluded.sku,
      category_id = excluded.category_id,
      category_slug = excluded.category_slug,
      name_en = excluded.name_en,
      name_zh = excluded.name_zh,
      name_de = excluded.name_de,
      name_ja = excluded.name_ja,
      summary_en = excluded.summary_en,
      summary_zh = excluded.summary_zh,
      summary_de = excluded.summary_de,
      summary_ja = excluded.summary_ja,
      features_json = excluded.features_json,
      specs_json = excluded.specs_json,
      protocols_json = excluded.protocols_json,
      ip_rating = excluded.ip_rating,
      thumb_local = COALESCE(NULLIF(excluded.thumb_local, ''), products.thumb_local),
      images_json = excluded.images_json,
      related_slugs_json = excluded.related_slugs_json,
      is_featured = excluded.is_featured,
      sort_order = excluded.sort_order,
      updated_at = datetime('now')
  `);

  const deleteProductAttachments = db.prepare('DELETE FROM attachments WHERE product_id = ?');
  const insertAttachment = db.prepare(`
    INSERT INTO attachments (product_id, title_en, title_zh, title_de, title_ja, file_type, local_path, original_url, file_size, publish_date)
    VALUES (@product_id, @title_en, @title_zh, @title_de, @title_ja, @file_type, @local_path, @original_url, @file_size, @publish_date)
  `);

  let productCount = 0;
  let attachmentCount = 0;
  const seenAttachmentFiles = new Set<string>();

  // Process product details in batches of 12
  const BATCH_SIZE = 12;
  for (let i = 0; i < uniqueList.length; i += BATCH_SIZE) {
    const batch = uniqueList.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (item, idx) => {
        const pUrl = String(item.url || '');
        const slug = slugFromUrl(pUrl, `prod-${item.id}`);
        let detail: any = null;
        try {
          const detPayload = await fetchNuxtPage(pUrl);
          const detEntry = Object.entries(detPayload?.data || {}).find(([k]) => k.startsWith('product-detail-'))?.[1] as any;
          detail = detEntry?.data || null;
        } catch (err) {
          stats.errors.push(`Product detail ${pUrl} failed: ${err instanceof Error ? err.message : String(err)}`);
        }

        const sku = String(detail?.title || item.title || slug).trim();
        const zhSummary = String(detail?.msg || item.msg || '').trim();
        const nameTr = translateText(sku);
        const summaryTr = translateText(zhSummary);

        // Determine category from catpos
        let matchedCatSlug = '';
        let matchedCatId: number | null = null;
        if (Array.isArray(detail?.catpos)) {
          for (const cp of detail.catpos) {
            const m = String(cp?.to || '').match(/catid=(\d+)/);
            if (m) {
              const cid = Number(m[1]);
              const catRow = db.prepare('SELECT id, slug FROM categories WHERE source_id = ?').get(cid) as { id: number; slug: string } | undefined;
              if (catRow) {
                matchedCatId = catRow.id;
                matchedCatSlug = catRow.slug;
                break;
              }
            }
          }
        }
        if (!matchedCatSlug && categoryRows.length > 0) {
          // Fallback match by title keywords
          if (/IP67/i.test(sku + zhSummary)) matchedCatSlug = 'IP67yuanchengIOmokuai';
          else if (/阀岛/.test(sku + zhSummary)) matchedCatSlug = 'zongxianfadao';
          else if (/交换机/.test(sku + zhSummary)) matchedCatSlug = 'gongyejiaohuanji';
          else if (/IO-Link/i.test(sku + zhSummary)) matchedCatSlug = 'IOLINKmokuai';
          else if (/K0\d/.test(sku)) matchedCatSlug = 'kapianshiIO';
          else matchedCatSlug = categoryRows[0].slug;

          const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(matchedCatSlug) as { id: number } | undefined;
          matchedCatId = row?.id || categoryRows[0].id;
        }

        // Thumb & gallery images
        const thumbLocal = await downloadAssetLocally(detail?.thumb || item.thumb, 'image', stats);
        const galleryLocals: string[] = [];
        if (thumbLocal) galleryLocals.push(thumbLocal);
        if (Array.isArray(detail?.images)) {
          for (const imgObj of detail.images) {
            const loc = await downloadAssetLocally(imgObj?.image || imgObj?.file, 'image', stats);
            if (loc && !galleryLocals.includes(loc)) galleryLocals.push(loc);
          }
        }

        // Features (desc)
        const featEn: string[] = [];
        const featZh: string[] = [];
        const featDe: string[] = [];
        const featJa: string[] = [];
        if (Array.isArray(detail?.desc)) {
          for (const d of detail.desc) {
            const txt = String(d?.title || '').trim();
            if (txt) {
              const tr = translateText(txt);
              featEn.push(tr.en);
              featZh.push(tr.zh);
              featDe.push(tr.de);
              featJa.push(tr.ja);
            }
          }
        }

        // Specs (param groups)
        const specsEn: Array<{ group: string; items: Array<{ label: string; value: string }> }> = [];
        const specsZh: Array<{ group: string; items: Array<{ label: string; value: string }> }> = [];
        const specsDe: Array<{ group: string; items: Array<{ label: string; value: string }> }> = [];
        const specsJa: Array<{ group: string; items: Array<{ label: string; value: string }> }> = [];
        let ipRating = matchedCatSlug === 'IP67yuanchengIOmokuai' || /IP67/i.test(sku + zhSummary) ? 'IP67' : 'IP20';

        if (Array.isArray(detail?.param)) {
          for (const grp of detail.param) {
            const grpTr = translateText(String(grp?.title || 'Specifications'));
            const itemsEn: Array<{ label: string; value: string }> = [];
            const itemsZh: Array<{ label: string; value: string }> = [];
            const itemsDe: Array<{ label: string; value: string }> = [];
            const itemsJa: Array<{ label: string; value: string }> = [];

            if (Array.isArray(grp.params)) {
              for (const prm of grp.params) {
                const lbl = String(prm?.title || '').trim();
                const val = String(prm?.value || '').trim();
                if (!lbl || !val) continue;
                if (/IP6[578]/i.test(val)) ipRating = val.match(/IP6[578]/i)?.[0].toUpperCase() || ipRating;
                const lTr = translateText(lbl);
                const vTr = translateText(val);
                itemsEn.push({ label: lTr.en, value: vTr.en });
                itemsZh.push({ label: lTr.zh, value: vTr.zh });
                itemsDe.push({ label: lTr.de, value: vTr.de });
                itemsJa.push({ label: lTr.ja, value: vTr.ja });
              }
            }
            if (itemsEn.length > 0) {
              specsEn.push({ group: grpTr.en, items: itemsEn });
              specsZh.push({ group: grpTr.zh, items: itemsZh });
              specsDe.push({ group: grpTr.de, items: itemsDe });
              specsJa.push({ group: grpTr.ja, items: itemsJa });
            }
          }
        }

        // Protocols detection
        const protocols = new Set<string>();
        const combinedText = `${sku} ${zhSummary} ${featZh.join(' ')} ${JSON.stringify(specsZh)}`;
        for (const proto of ['EtherCAT', 'PROFINET', 'EtherNet/IP', 'Modbus TCP', 'CC-Link IE', 'CC-Link', 'IO-Link', 'CANopen', 'DeviceNet', 'Mechatrolink-III']) {
          if (combinedText.toLowerCase().includes(proto.toLowerCase())) {
            protocols.add(proto);
          }
        }
        if (typeof detail?.filter === 'string') {
          for (const fid of detail.filter.split(',')) {
            const lbl = filterIdToLabel.get(Number(fid.trim()));
            if (lbl && /EtherCAT|PROFINET|CC-Link|Modbus|IO-Link|CAN|EtherNet|Mechatrolink/i.test(lbl)) {
              protocols.add(lbl);
            }
          }
        }

        // Related products
        const relatedSlugs: string[] = [];
        if (Array.isArray(detail?.about)) {
          for (const rel of detail.about) {
            if (rel?.url) relatedSlugs.push(slugFromUrl(rel.url, ''));
          }
        }

        const isFeatured = i + idx < 8 || /K01|K00|EIK|IP67/i.test(sku) ? 1 : 0;

        upsertProduct.run({
          source_id: Number(detail?.id || item.id),
          slug,
          sku,
          category_id: matchedCatId,
          category_slug: matchedCatSlug,
          name_en: nameTr.en,
          name_zh: nameTr.zh,
          name_de: nameTr.de,
          name_ja: nameTr.ja,
          summary_en: summaryTr.en,
          summary_zh: summaryTr.zh,
          summary_de: summaryTr.de,
          summary_ja: summaryTr.ja,
          features_json: JSON.stringify({ en: featEn, zh: featZh, de: featDe, ja: featJa }),
          specs_json: JSON.stringify({ en: specsEn, zh: specsZh, de: specsDe, ja: specsJa }),
          protocols_json: JSON.stringify(Array.from(protocols)),
          ip_rating: ipRating,
          thumb_local: thumbLocal,
          images_json: JSON.stringify(galleryLocals),
          related_slugs_json: JSON.stringify(relatedSlugs.filter(Boolean)),
          is_featured: isFeatured,
          sort_order: Number(detail?.listorder || i + idx + 1),
        });
        productCount++;

        const productRow = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug) as { id: number } | undefined;
        if (productRow && Array.isArray(detail?.download)) {
          deleteProductAttachments.run(productRow.id);
          for (const dl of detail.download) {
            const rawDlUrl = String(dl?.download || '').trim();
            if (!rawDlUrl) continue;
            const localFile = await downloadAssetLocally(rawDlUrl, 'file', stats);
            if (!localFile) continue;

            const titleTr = translateText(String(dl?.title || 'Technical Document'));
            const typeTr = translateText(String(dl?.type || 'Document'));
            const absDiskPath = path.join(process.cwd(), localFile.replace(/^\//, ''));
            const fileSize = fs.existsSync(absDiskPath) ? fs.statSync(absDiskPath).size : 0;

            insertAttachment.run({
              product_id: productRow.id,
              title_en: titleTr.en,
              title_zh: titleTr.zh,
              title_de: titleTr.de,
              title_ja: titleTr.ja,
              file_type: typeTr.en,
              local_path: localFile,
              original_url: rawDlUrl,
              file_size: fileSize,
              publish_date: String(dl?.publish_time || ''),
            });
            if (!seenAttachmentFiles.has(localFile)) {
              seenAttachmentFiles.add(localFile);
              attachmentCount++;
            }
          }
        }
      })
    );
  }

  // 3. Fetch Industries
  const indPayload = await fetchNuxtPage('/industries');
  const indLists = indPayload?.data?.['industry-data']?.data?.lists || [];
  const upsertIndustry = db.prepare(`
    INSERT INTO industries (
      source_id, slug, name_en, name_zh, name_de, name_ja,
      summary_en, summary_zh, summary_de, summary_ja,
      description_en, description_zh, description_de, description_ja,
      image_local, thumb_local, icon_local, recommended_skus_json, sort_order
    ) VALUES (
      @source_id, @slug, @name_en, @name_zh, @name_de, @name_ja,
      @summary_en, @summary_zh, @summary_de, @summary_ja,
      @description_en, @description_zh, @description_de, @description_ja,
      @image_local, @thumb_local, @icon_local, @recommended_skus_json, @sort_order
    )
    ON CONFLICT(slug) DO UPDATE SET
      name_en = excluded.name_en,
      name_zh = excluded.name_zh,
      name_de = excluded.name_de,
      name_ja = excluded.name_ja,
      summary_en = excluded.summary_en,
      summary_zh = excluded.summary_zh,
      summary_de = excluded.summary_de,
      summary_ja = excluded.summary_ja,
      description_en = excluded.description_en,
      description_zh = excluded.description_zh,
      description_de = excluded.description_de,
      description_ja = excluded.description_ja,
      image_local = COALESCE(NULLIF(excluded.image_local, ''), industries.image_local),
      thumb_local = COALESCE(NULLIF(excluded.thumb_local, ''), industries.thumb_local),
      icon_local = COALESCE(NULLIF(excluded.icon_local, ''), industries.icon_local),
      sort_order = excluded.sort_order
  `);

  let industriesCount = 0;
  for (let idx = 0; idx < indLists.length; idx++) {
    const ind = indLists[idx];
    const slug = String(ind.catdir || slugFromUrl(ind.url, `ind-${ind.id}`));
    const nameTr = translateText(String(ind.catname || ''));
    const zhDesc = String(ind.description || '').replace(/\*\*/g, '').trim();
    const descTr = translateIndustryDescription(slug, nameTr, zhDesc);

    const imgLocal = await downloadAssetLocally(ind.image, 'image', stats);
    const iconLocal = await downloadAssetLocally(ind.icon, 'image', stats);

    // Match home solution thumb if available
    const homeSol = (homeData?.solution?.content || []).find((s: any) =>
      String(s.title || '').includes(nameTr.zh.slice(0, 2))
    );
    const thumbLocal = (await downloadAssetLocally(homeSol?.thumb, 'image', stats)) || imgLocal;

    upsertIndustry.run({
      source_id: Number(ind.id),
      slug,
      name_en: nameTr.en,
      name_zh: nameTr.zh,
      name_de: nameTr.de,
      name_ja: nameTr.ja,
      summary_en: descTr.en.slice(0, 140),
      summary_zh: descTr.zh.slice(0, 100),
      summary_de: descTr.de.slice(0, 140),
      summary_ja: descTr.ja.slice(0, 100),
      description_en: descTr.en,
      description_zh: descTr.zh,
      description_de: descTr.de,
      description_ja: descTr.ja,
      image_local: imgLocal,
      thumb_local: thumbLocal,
      icon_local: iconLocal,
      recommended_skus_json: JSON.stringify(['K00-1600', 'EIK00']),
      sort_order: idx + 1,
    });
    industriesCount++;
  }

  // 4. Fetch News
  const newsPayload = await fetchNuxtPage('/news');
  const newsData = newsPayload?.data?.['news-lists-']?.data || {};
  const rawNewsList: any[] = [
    ...(Array.isArray(newsData.top) ? newsData.top : []),
    ...(Array.isArray(newsData.list?.data) ? newsData.list.data : []),
    ...(Array.isArray(homeData?.news?.imgContent) ? homeData.news.imgContent : []),
    ...(Array.isArray(homeData?.news?.noImgContent) ? homeData.news.noImgContent : []),
  ];

  const uniqueNewsMap = new Map<string, any>();
  for (const n of rawNewsList) {
    if (n?.url) uniqueNewsMap.set(n.url, n);
  }

  const upsertNews = db.prepare(`
    INSERT INTO news (
      source_id, slug, category_en, category_zh, category_de, category_ja,
      title_en, title_zh, title_de, title_ja,
      summary_en, summary_zh, summary_de, summary_ja,
      content_en, content_zh, content_de, content_ja,
      thumb_local, publish_date
    ) VALUES (
      @source_id, @slug, @category_en, @category_zh, @category_de, @category_ja,
      @title_en, @title_zh, @title_de, @title_ja,
      @summary_en, @summary_zh, @summary_de, @summary_ja,
      @content_en, @content_zh, @content_de, @content_ja,
      @thumb_local, @publish_date
    )
    ON CONFLICT(slug) DO UPDATE SET
      title_en = excluded.title_en,
      title_zh = excluded.title_zh,
      title_de = excluded.title_de,
      title_ja = excluded.title_ja,
      summary_en = excluded.summary_en,
      summary_zh = excluded.summary_zh,
      summary_de = excluded.summary_de,
      summary_ja = excluded.summary_ja,
      content_en = excluded.content_en,
      content_zh = excluded.content_zh,
      content_de = excluded.content_de,
      content_ja = excluded.content_ja,
      thumb_local = COALESCE(NULLIF(excluded.thumb_local, ''), news.thumb_local),
      publish_date = excluded.publish_date
  `);

  let newsCount = 0;
  for (const n of uniqueNewsMap.values()) {
    const slug = slugFromUrl(n.url, `news-${n.id}`);
    let detailContent = '';
    let detailThumb = n.thumb || '';
    try {
      const nDet = await fetchNuxtPage(n.url);
      const detObj = Object.entries(nDet?.data || {}).find(([k]) => k.includes('news-detail') || k.includes('detail'))?.[1] as any;
      if (detObj?.data) {
        detailContent = stripHtmlTags(detObj.data.content || detObj.data.description || '');
        detailThumb = detObj.data.thumb || detailThumb;
      }
    } catch {
      // use listing fields
    }
    const catTr = translateText(String(n.catname || '公司动态'));
    const tr = translateNewsItem(String(n.title || ''), String(n.description || ''), detailContent);
    const thumbLocal = await downloadAssetLocally(detailThumb, 'image', stats);
    const rawDate = String(n.publish_time || '').replace(/年|月/g, '-').replace(/日/g, '').trim() || '2026-09-29';

    upsertNews.run({
      source_id: Number(n.id || newsCount + 1),
      slug,
      category_en: catTr.en,
      category_zh: catTr.zh,
      category_de: catTr.de,
      category_ja: catTr.ja,
      title_en: tr.title.en,
      title_zh: tr.title.zh,
      title_de: tr.title.de,
      title_ja: tr.title.ja,
      summary_en: tr.summary.en,
      summary_zh: tr.summary.zh,
      summary_de: tr.summary.de,
      summary_ja: tr.summary.ja,
      content_en: tr.content.en,
      content_zh: tr.content.zh,
      content_de: tr.content.de,
      content_ja: tr.content.ja,
      thumb_local: thumbLocal,
      publish_date: rawDate,
    });
    newsCount++;
  }

  // Replace partners cleanly
  db.prepare('DELETE FROM partners').run();
  const insertPartner = db.prepare('INSERT INTO partners (name, tier, logo_local, sort_order) VALUES (?, ?, ?, ?)');
  for (const p of partnersList) {
    insertPartner.run(p.name, p.tier, p.logo_local, p.sort_order);
  }

  // Save site settings & stats
  const finishedAt = new Date().toISOString();
  const summary: CrawlSummary = {
    startedAt,
    finishedAt,
    categoriesCount: categoryRows.length,
    productsCount: productCount,
    attachmentsCount: attachmentCount,
    industriesCount,
    newsCount,
    partnersCount: partnersList.length,
    assetsDownloaded: stats.downloaded,
    assetsCached: stats.cached,
    errors: stats.errors,
  };

  const upsertSetting = db.prepare(`
    INSERT INTO site_settings (key, value_json) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
  `);

  upsertSetting.run(
    'brand',
    JSON.stringify({
      logoLocal,
      shortName: 'DONGLAIER',
      fullName: {
        en: 'Donglaier Intelligent Technology',
        zh: '深圳市东莱尔智能科技有限公司',
        de: 'Donglaier Intelligent Technology',
        ja: 'Donglaier Intelligent Technology',
      },
      mission: {
        en: 'Simplifying Smart Manufacturing with Deterministic Connectivity',
        zh: '践行“让智造更简单”的使命，专注工业自动化系统联接解决方案',
        de: 'Intelligente Fertigung vereinfachen durch deterministische Verbindungstechnik',
        ja: '確かな接続技術でスマートマニュファクチャリングをよりシンプルに',
      },
    })
  );

  upsertSetting.run(
    'contact',
    JSON.stringify({
      address: {
        en: '6F, Building B, Edmonto Industrial Park, Keyu 9th Rd, Guangming District, Shenzhen, China',
        zh: '深圳市光明新区公明科裕九路南侧田园路东侧埃迪蒙托工业园B栋6楼',
        de: '6. OG, Geb. B, Edmonto Industriepark, Guangming, Shenzhen, China',
        ja: '中国深圳市光明新区公明科裕九路エドモント工業園B棟6階',
      },
      phone: '+86 0755-2936 9330',
      email: 'yfdtzc@163.com',
      globalEmail: 'sales@donglaier-automation.com',
    })
  );

  upsertSetting.run(
    'metrics',
    JSON.stringify({
      companyStrength: [
        { value: '14+', label: { en: 'Years in Industrial Connectivity', zh: '专注工业自动化联接领域（年）', de: 'Jahre Industrieerfahrung', ja: '産業用接続分野での実績（年）' } },
        { value: '30+', label: { en: 'Field Application Deployments', zh: '客户现场应用案例（万+）', de: 'Feldanwendungen weltweit', ja: '現場導入実績' } },
        { value: '5,000+', label: { en: 'Product Certifications & SKUs', zh: '产品资质与认证', de: 'Zertifizierungen & Varianten', ja: '製品認証・資格数' } },
        { value: '10,000+ m²', label: { en: 'Manufacturing Facility Area', zh: '生产制造基地面积', de: 'Produktionsfläche', ja: '生産製造拠点面積' } },
      ],
      rdStrength: [
        { value: '200+', label: { en: 'R&D Engineers', zh: '研发工程师', de: 'F&E-Ingenieure', ja: '研究開発エンジニア' } },
        { value: '50+', label: { en: 'Invention Patents', zh: '发明专利', de: 'Erfindungspatente', ja: '発明特許' } },
        { value: '30+', label: { en: 'University Research Partners', zh: '合作高校院所', de: 'Hochschulkooperationen', ja: '提携大学・研究機関' } },
        { value: '10+', label: { en: 'EMC & Reliability Labs', zh: '研发实验室', de: 'F&E-Prüflabore', ja: '研究開発試験ラボ' } },
      ],
    })
  );

  upsertSetting.run('last_crawl', JSON.stringify(summary));
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch {
    // ignore if busy
  }

  return summary;
}
