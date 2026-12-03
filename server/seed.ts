import fs from 'fs';
import path from 'path';
import { db } from './db.ts';

const SEED_FILE_PATH = path.resolve(process.cwd(), 'server', 'seed-data.json');

interface SeedPayload {
  exportedAt: string;
  site_settings: Array<{ key: string; value_json: string }>;
  categories: Array<Record<string, any>>;
  products: Array<Record<string, any>>;
  attachments: Array<Record<string, any>>;
  industries: Array<Record<string, any>>;
  news: Array<Record<string, any>>;
  partners: Array<Record<string, any>>;
}

export function exportSeedSnapshot(): string {
  const site_settings = db
    .prepare('SELECT key, value_json FROM site_settings ORDER BY key ASC')
    .all() as Array<{ key: string; value_json: string }>;

  const categories = db
    .prepare(
      `SELECT source_id, slug, name_en, name_zh, name_de, name_ja, system_group, icon_local, sort_order
       FROM categories ORDER BY sort_order ASC, id ASC`
    )
    .all() as Array<Record<string, any>>;

  const products = db
    .prepare(
      `SELECT p.source_id, p.slug, p.sku, p.category_slug,
              p.name_en, p.name_zh, p.name_de, p.name_ja,
              p.summary_en, p.summary_zh, p.summary_de, p.summary_ja,
              p.features_json, p.specs_json, p.protocols_json, p.ip_rating,
              p.thumb_local, p.images_json, p.related_slugs_json, p.is_featured, p.sort_order
       FROM products p ORDER BY p.sort_order ASC, p.id ASC`
    )
    .all() as Array<Record<string, any>>;

  const attachments = db
    .prepare(
      `SELECT p.slug AS product_slug,
              a.title_en, a.title_zh, a.title_de, a.title_ja,
              a.file_type, a.local_path, a.original_url, a.file_size, a.publish_date
       FROM attachments a
       LEFT JOIN products p ON p.id = a.product_id
       ORDER BY a.id ASC`
    )
    .all() as Array<Record<string, any>>;

  const industries = db
    .prepare(
      `SELECT source_id, slug, name_en, name_zh, name_de, name_ja,
              summary_en, summary_zh, summary_de, summary_ja,
              description_en, description_zh, description_de, description_ja,
              image_local, thumb_local, icon_local, recommended_skus_json, sort_order
       FROM industries ORDER BY sort_order ASC, id ASC`
    )
    .all() as Array<Record<string, any>>;

  const news = db
    .prepare(
      `SELECT source_id, slug, category_en, category_zh, category_de, category_ja,
              title_en, title_zh, title_de, title_ja,
              summary_en, summary_zh, summary_de, summary_ja,
              content_en, content_zh, content_de, content_ja,
              thumb_local, publish_date
       FROM news ORDER BY publish_date DESC, id DESC`
    )
    .all() as Array<Record<string, any>>;

  const partners = db
    .prepare('SELECT name, tier, logo_local, sort_order FROM partners ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, any>>;

  const payload: SeedPayload = {
    exportedAt: new Date().toISOString(),
    site_settings,
    categories,
    products,
    attachments,
    industries,
    news,
    partners,
  };

  fs.writeFileSync(SEED_FILE_PATH, JSON.stringify(payload, null, 2), 'utf8');
  return SEED_FILE_PATH;
}

export function importSeedSnapshotIfEmpty(): boolean {
  const row = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
  if (row.c > 0) return false;
  if (!fs.existsSync(SEED_FILE_PATH)) return false;

  const raw = fs.readFileSync(SEED_FILE_PATH, 'utf8');
  const data = JSON.parse(raw) as SeedPayload;

  const runTx = db.transaction(() => {
    const upsertSetting = db.prepare(`
      INSERT INTO site_settings (key, value_json) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json
    `);
    for (const s of data.site_settings || []) {
      upsertSetting.run(s.key, s.value_json);
    }

    const upsertCat = db.prepare(`
      INSERT INTO categories (source_id, parent_id, slug, name_en, name_zh, name_de, name_ja, system_group, icon_local, sort_order)
      VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET
        name_en = excluded.name_en,
        name_zh = excluded.name_zh,
        name_de = excluded.name_de,
        name_ja = excluded.name_ja,
        system_group = excluded.system_group,
        icon_local = excluded.icon_local,
        sort_order = excluded.sort_order
    `);
    for (const c of data.categories || []) {
      upsertCat.run(
        c.source_id ?? null,
        c.slug,
        c.name_en,
        c.name_zh,
        c.name_de,
        c.name_ja,
        c.system_group || 'bus_signal',
        c.icon_local || '',
        c.sort_order ?? 100
      );
    }

    const catSlugToId = new Map<string, number>();
    for (const r of db.prepare('SELECT id, slug FROM categories').all() as Array<{ id: number; slug: string }>) {
      catSlugToId.set(r.slug, r.id);
    }

    const upsertProd = db.prepare(`
      INSERT INTO products (
        source_id, slug, sku, category_id, category_slug,
        name_en, name_zh, name_de, name_ja,
        summary_en, summary_zh, summary_de, summary_ja,
        features_json, specs_json, protocols_json, ip_rating,
        thumb_local, images_json, related_slugs_json, is_featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO NOTHING
    `);
    for (const p of data.products || []) {
      const catId = p.category_slug ? catSlugToId.get(p.category_slug) ?? null : null;
      upsertProd.run(
        p.source_id ?? null,
        p.slug,
        p.sku,
        catId,
        p.category_slug || '',
        p.name_en,
        p.name_zh,
        p.name_de,
        p.name_ja,
        p.summary_en || '',
        p.summary_zh || '',
        p.summary_de || '',
        p.summary_ja || '',
        p.features_json || '{}',
        p.specs_json || '{}',
        p.protocols_json || '[]',
        p.ip_rating || 'IP20',
        p.thumb_local || '',
        p.images_json || '[]',
        p.related_slugs_json || '[]',
        p.is_featured ? 1 : 0,
        p.sort_order ?? 100
      );
    }

    const prodSlugToId = new Map<string, number>();
    for (const r of db.prepare('SELECT id, slug FROM products').all() as Array<{ id: number; slug: string }>) {
      prodSlugToId.set(r.slug, r.id);
    }

    const existingAttCount = (db.prepare('SELECT COUNT(*) as c FROM attachments').get() as { c: number }).c;
    if (existingAttCount === 0) {
      const insertAtt = db.prepare(`
        INSERT INTO attachments (product_id, title_en, title_zh, title_de, title_ja, file_type, local_path, original_url, file_size, publish_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const a of data.attachments || []) {
        const pid = a.product_slug ? prodSlugToId.get(a.product_slug) ?? null : null;
        insertAtt.run(
          pid,
          a.title_en,
          a.title_zh,
          a.title_de,
          a.title_ja,
          a.file_type || 'Document',
          a.local_path,
          a.original_url || '',
          a.file_size ?? 0,
          a.publish_date || ''
        );
      }
    }

    const upsertInd = db.prepare(`
      INSERT INTO industries (
        source_id, slug, name_en, name_zh, name_de, name_ja,
        summary_en, summary_zh, summary_de, summary_ja,
        description_en, description_zh, description_de, description_ja,
        image_local, thumb_local, icon_local, recommended_skus_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO NOTHING
    `);
    for (const ind of data.industries || []) {
      upsertInd.run(
        ind.source_id ?? null,
        ind.slug,
        ind.name_en,
        ind.name_zh,
        ind.name_de,
        ind.name_ja,
        ind.summary_en || '',
        ind.summary_zh || '',
        ind.summary_de || '',
        ind.summary_ja || '',
        ind.description_en || '',
        ind.description_zh || '',
        ind.description_de || '',
        ind.description_ja || '',
        ind.image_local || '',
        ind.thumb_local || '',
        ind.icon_local || '',
        ind.recommended_skus_json || '[]',
        ind.sort_order ?? 100
      );
    }

    const upsertNews = db.prepare(`
      INSERT INTO news (
        source_id, slug, category_en, category_zh, category_de, category_ja,
        title_en, title_zh, title_de, title_ja,
        summary_en, summary_zh, summary_de, summary_ja,
        content_en, content_zh, content_de, content_ja,
        thumb_local, publish_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO NOTHING
    `);
    for (const n of data.news || []) {
      upsertNews.run(
        n.source_id ?? null,
        n.slug,
        n.category_en || 'Company News',
        n.category_zh || '公司动态',
        n.category_de || 'Unternehmensnews',
        n.category_ja || '企業ニュース',
        n.title_en,
        n.title_zh,
        n.title_de,
        n.title_ja,
        n.summary_en || '',
        n.summary_zh || '',
        n.summary_de || '',
        n.summary_ja || '',
        n.content_en || '',
        n.content_zh || '',
        n.content_de || '',
        n.content_ja || '',
        n.thumb_local || '',
        n.publish_date || ''
      );
    }

    const existingPartnersCount = (db.prepare('SELECT COUNT(*) as c FROM partners').get() as { c: number }).c;
    if (existingPartnersCount === 0) {
      const insertPartner = db.prepare('INSERT INTO partners (name, tier, logo_local, sort_order) VALUES (?, ?, ?, ?)');
      for (const p of data.partners || []) {
        insertPartner.run(p.name, p.tier ?? 1, p.logo_local, p.sort_order ?? 100);
      }
    }
  });

  runTx();
  return true;
}
