import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { runCrawlSync } from './server/crawler.ts';
import { db, UPLOADS_FILES_DIR, UPLOADS_IMAGES_DIR, UPLOADS_ROOT } from './server/db.ts';
import { exportSeedSnapshot, importSeedSnapshotIfEmpty } from './server/seed.ts';
import { translateText } from './server/translator.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const app = express();
app.use(express.json({ limit: '4mb' }));

// Serve locally persisted crawled & uploaded assets
app.use('/uploads', express.static(UPLOADS_ROOT, { maxAge: '7d' }));

// Also serve src/assets in dev & prod so generated visuals resolve consistently
app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src/assets')));

// --- Admin Authentication Helpers ---
function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getClaimedAdmin(): { password_hash: string; salt: string } | undefined {
  return db.prepare('SELECT password_hash, salt FROM admin_credentials WHERE id = 1').get() as
    | { password_hash: string; salt: string }
    | undefined;
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

// --- Multer Upload Configuration ---
const ALLOWED_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.svg', '.pdf', '.zip', '.step', '.stp', '.dwg']);
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImage = ['.webp', '.png', '.jpg', '.jpeg', '.svg'].includes(ext);
    cb(null, isImage ? UPLOADS_IMAGES_DIR : UPLOADS_FILES_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) || 'upload';
    const rand = crypto.randomBytes(6).toString('hex');
    cb(null, `${base}_${rand}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      cb(new Error('Unsupported file extension'));
      return;
    }
    cb(null, true);
  },
});

// --- Public Site & Catalog APIs ---
app.get('/api/site', (_req, res) => {
  const settingsRows = db.prepare('SELECT key, value_json FROM site_settings').all() as Array<{ key: string; value_json: string }>;
  const settings: Record<string, any> = {};
  for (const r of settingsRows) {
    try {
      settings[r.key] = JSON.parse(r.value_json);
    } catch {
      settings[r.key] = r.value_json;
    }
  }
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();
  const partners = db.prepare('SELECT * FROM partners ORDER BY sort_order ASC, id ASC').all();
  const counts = {
    products: (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c,
    categories: categories.length,
    industries: (db.prepare('SELECT COUNT(*) as c FROM industries').get() as { c: number }).c,
    attachments: (db.prepare('SELECT COUNT(*) as c FROM attachments').get() as { c: number }).c,
    news: (db.prepare('SELECT COUNT(*) as c FROM news').get() as { c: number }).c,
  };
  res.json({ settings, categories, partners, counts });
});

app.get('/api/products', (req, res) => {
  const categorySlug = String(req.query.category || '').trim();
  const systemGroup = String(req.query.system || '').trim();
  const protocol = String(req.query.protocol || '').trim();
  const ip = String(req.query.ip || '').trim();
  const q = String(req.query.q || '').trim().toLowerCase();
  const featured = req.query.featured === '1';
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));

  const where: string[] = [];
  const params: any[] = [];

  if (categorySlug) {
    where.push('p.category_slug = ?');
    params.push(categorySlug);
  }
  if (systemGroup === 'bus_signal' || systemGroup === 'electrical') {
    where.push('c.system_group = ?');
    params.push(systemGroup);
  }
  if (ip) {
    where.push('p.ip_rating = ?');
    params.push(ip);
  }
  if (protocol) {
    where.push('p.protocols_json LIKE ?');
    params.push(`%${protocol}%`);
  }
  if (featured) {
    where.push('p.is_featured = 1');
  }
  if (q) {
    where.push(
      '(LOWER(p.sku) LIKE ? OR LOWER(p.name_en) LIKE ? OR LOWER(p.name_zh) LIKE ? OR LOWER(p.summary_en) LIKE ? OR LOWER(p.summary_zh) LIKE ? OR LOWER(p.summary_de) LIKE ? OR LOWER(p.summary_ja) LIKE ? OR LOWER(p.protocols_json) LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like, like, like, like);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const totalRow = db
    .prepare(
      `SELECT COUNT(*) AS total FROM products p LEFT JOIN categories c ON p.category_id = c.id ${whereSql}`
    )
    .get(...params) as { total: number };

  const offset = (page - 1) * limit;
  const rows = db
    .prepare(
      `SELECT p.*, c.name_en AS category_name_en, c.name_zh AS category_name_zh, c.name_de AS category_name_de, c.name_ja AS category_name_ja, c.system_group
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereSql}
       ORDER BY p.is_featured DESC, p.sort_order ASC, p.id ASC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as any[];

  const items = rows.map((r) => ({
    ...r,
    features: JSON.parse(r.features_json || '{}'),
    specs: JSON.parse(r.specs_json || '{}'),
    protocols: JSON.parse(r.protocols_json || '[]'),
    images: JSON.parse(r.images_json || '[]'),
    related_slugs: JSON.parse(r.related_slugs_json || '[]'),
  }));

  res.json({
    total: totalRow.total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(totalRow.total / limit)),
    items,
  });
});

app.get('/api/products/:slug', (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const row = db
    .prepare(
      `SELECT p.*, c.name_en AS category_name_en, c.name_zh AS category_name_zh, c.name_de AS category_name_de, c.name_ja AS category_name_ja, c.system_group
       FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ?`
    )
    .get(slug) as any;

  if (!row) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const attachments = db.prepare('SELECT * FROM attachments WHERE product_id = ? ORDER BY id ASC').all(row.id);
  const relatedSlugs: string[] = JSON.parse(row.related_slugs_json || '[]');
  let related: any[] = [];
  if (relatedSlugs.length > 0) {
    const placeholders = relatedSlugs.map(() => '?').join(',');
    related = db
      .prepare(`SELECT id, slug, sku, name_en, name_zh, name_de, name_ja, summary_en, summary_zh, summary_de, summary_ja, thumb_local, ip_rating, protocols_json FROM products WHERE slug IN (${placeholders}) LIMIT 4`)
      .all(...relatedSlugs)
      .map((r: any) => ({ ...r, protocols: JSON.parse(r.protocols_json || '[]') }));
  }
  if (related.length === 0 && row.category_id) {
    related = db
      .prepare('SELECT id, slug, sku, name_en, name_zh, name_de, name_ja, summary_en, summary_zh, summary_de, summary_ja, thumb_local, ip_rating, protocols_json FROM products WHERE category_id = ? AND id != ? LIMIT 4')
      .all(row.category_id, row.id)
      .map((r: any) => ({ ...r, protocols: JSON.parse(r.protocols_json || '[]') }));
  }

  res.json({
    ...row,
    features: JSON.parse(row.features_json || '{}'),
    specs: JSON.parse(row.specs_json || '{}'),
    protocols: JSON.parse(row.protocols_json || '[]'),
    images: JSON.parse(row.images_json || '[]'),
    attachments,
    related,
  });
});

app.get('/api/attachments', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const rows = db
    .prepare(
      `SELECT a.*, p.sku AS product_sku, p.slug AS product_slug
       FROM attachments a
       LEFT JOIN products p ON a.product_id = p.id
       ORDER BY a.id DESC`
    )
    .all() as any[];

  const filtered = q
    ? rows.filter((r) =>
        `${r.title_en} ${r.title_zh} ${r.file_type} ${r.product_sku || ''}`.toLowerCase().includes(q)
      )
    : rows;

  res.json({ items: filtered });
});

app.get('/api/attachments/:id/download', (req, res) => {
  const id = Number(req.params.id);
  const att = db.prepare('SELECT * FROM attachments WHERE id = ?').get(id) as any;
  if (!att || !att.local_path) {
    res.status(404).json({ error: 'Attachment not found' });
    return;
  }
  const rel = String(att.local_path).replace(/^\/uploads\//, '');
  const resolved = path.resolve(UPLOADS_ROOT, rel);
  if (!resolved.startsWith(UPLOADS_ROOT + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File missing on disk' });
    return;
  }
  const ext = path.extname(resolved) || '.pdf';
  const safeDownloadName = `${(att.title_en || 'document').replace(/[^a-zA-Z0-9._-]/g, '_')}${ext}`;
  res.download(resolved, safeDownloadName);
});

app.get('/api/industries', (_req, res) => {
  const items = db.prepare('SELECT * FROM industries ORDER BY sort_order ASC, id ASC').all().map((r: any) => ({
    ...r,
    recommended_skus: JSON.parse(r.recommended_skus_json || '[]'),
  }));
  res.json({ items });
});

app.get('/api/news', (_req, res) => {
  const items = db.prepare('SELECT * FROM news ORDER BY publish_date DESC, id DESC').all();
  res.json({ items });
});

app.get('/api/news/:slug', (req, res) => {
  const item = db.prepare('SELECT * FROM news WHERE slug = ?').get(String(req.params.slug || '').trim());
  if (!item) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json(item);
});

// --- Public RFQ Submission ---
app.post('/api/rfq', (req, res) => {
  const { name, company, email, phone, country, product_sku, quantity, message, language } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanCompany = String(company || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanMsg = String(message || '').trim();

  if (!cleanName || !cleanCompany || !cleanEmail || !cleanMsg) {
    res.status(400).json({ error: 'Please complete all required fields.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Invalid email address format.' });
    return;
  }
  if (cleanName.length > 120 || cleanCompany.length > 160 || cleanMsg.length > 4000) {
    res.status(400).json({ error: 'Input length exceeds limits.' });
    return;
  }

  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  const referenceCode = `RFQ-${dateTag}-${rand}`;

  const info = db
    .prepare(
      `INSERT INTO rfq_inquiries (reference_code, name, company, email, phone, country, product_sku, quantity, message, language)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      referenceCode,
      cleanName,
      cleanCompany,
      cleanEmail,
      String(phone || '').slice(0, 60),
      String(country || '').slice(0, 80),
      String(product_sku || '').slice(0, 120),
      String(quantity || '').slice(0, 60),
      cleanMsg,
      ['en', 'zh', 'de', 'ja'].includes(String(language)) ? String(language) : 'en'
    );

  res.status(201).json({ id: info.lastInsertRowid, referenceCode });
});

// --- Admin Auth Endpoints ---
app.get('/api/admin/auth/status', (_req, res) => {
  const envConfigured = Boolean(getEnvPasscode());
  const claimed = Boolean(getClaimedAdmin());
  res.json({
    configured: envConfigured || claimed,
    needsClaim: !envConfigured && !claimed,
    envOverride: envConfigured,
  });
});

app.post('/api/admin/auth/claim', (req, res) => {
  if (getEnvPasscode() || getClaimedAdmin()) {
    res.status(409).json({ error: 'Admin password already configured.' });
    return;
  }
  const password = String(req.body?.password || '');
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  db.prepare('INSERT INTO admin_credentials (id, password_hash, salt) VALUES (1, ?, ?)').run(hash, salt);
  res.json({ token: signAdminToken() });
});

app.post('/api/admin/auth/login', (req, res) => {
  const password = String(req.body?.password || '');
  const envPass = getEnvPasscode();
  if (envPass) {
    const a = crypto.createHash('sha256').update(password).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    res.json({ token: signAdminToken() });
    return;
  }

  const claimed = getClaimedAdmin();
  if (!claimed) {
    res.status(400).json({ error: 'Admin password not yet initialized.' });
    return;
  }
  const derived = crypto.scryptSync(password, claimed.salt, 64);
  const stored = Buffer.from(claimed.password_hash, 'hex');
  if (derived.length !== stored.length || !crypto.timingSafeEqual(derived, stored)) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }
  res.json({ token: signAdminToken() });
});

// --- Admin Protected Endpoints ---
app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  const items = db.prepare('SELECT * FROM rfq_inquiries ORDER BY id DESC').all();
  res.json({ items });
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!['new', 'contacted', 'quoted', 'archived'].includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }
  db.prepare('UPDATE rfq_inquiries SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  const isImage = req.file.destination === UPLOADS_IMAGES_DIR;
  const localPath = `${isImage ? '/uploads/images' : '/uploads/files'}/${req.file.filename}`;
  res.json({
    localPath,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const body = req.body || {};
  const sku = String(body.sku || '').trim();
  if (!sku) {
    res.status(400).json({ error: 'SKU is required' });
    return;
  }
  const slug = String(body.slug || sku).toLowerCase().replace(/[^a-z0-9_-]/g, '-') + '-' + crypto.randomBytes(2).toString('hex');
  const categorySlug = String(body.category_slug || 'kapianshiIO');
  const catRow = db.prepare('SELECT id FROM categories WHERE slug = ?').get(categorySlug) as { id: number } | undefined;

  const summaryZh = String(body.summary_zh || body.summary_en || sku);
  const summaryTr = translateText(summaryZh, String(body.summary_en || summaryZh));

  const featuresObj = body.features || {
    en: body.features_en ? String(body.features_en).split('\n').filter(Boolean) : [],
    zh: body.features_zh ? String(body.features_zh).split('\n').filter(Boolean) : [],
    de: body.features_de ? String(body.features_de).split('\n').filter(Boolean) : [],
    ja: body.features_ja ? String(body.features_ja).split('\n').filter(Boolean) : [],
  };

  const info = db
    .prepare(
      `INSERT INTO products (
        slug, sku, category_id, category_slug,
        name_en, name_zh, name_de, name_ja,
        summary_en, summary_zh, summary_de, summary_ja,
        features_json, specs_json, protocols_json, ip_rating,
        thumb_local, images_json, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      sku,
      catRow?.id || null,
      categorySlug,
      String(body.name_en || sku),
      String(body.name_zh || sku),
      String(body.name_de || body.name_en || sku),
      String(body.name_ja || body.name_en || sku),
      String(body.summary_en || summaryTr.en),
      summaryZh,
      String(body.summary_de || summaryTr.de),
      String(body.summary_ja || summaryTr.ja),
      JSON.stringify(featuresObj),
      JSON.stringify(body.specs || { en: [], zh: [], de: [], ja: [] }),
      JSON.stringify(Array.isArray(body.protocols) ? body.protocols : []),
      String(body.ip_rating || 'IP20'),
      String(body.thumb_local || ''),
      JSON.stringify(body.thumb_local ? [body.thumb_local] : []),
      body.is_featured ? 1 : 0
    );

  if (body.attachment_path) {
    db.prepare(
      `INSERT INTO attachments (product_id, title_en, title_zh, title_de, title_ja, file_type, local_path, publish_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      info.lastInsertRowid,
      `${sku} Datasheet`,
      `${sku} 规格书`,
      `${sku} Datenblatt`,
      `${sku} データシート`,
      'Datasheet',
      String(body.attachment_path),
      new Date().toISOString().slice(0, 10)
    );
  }

  exportSeedSnapshot();
  res.status(201).json({ id: info.lastInsertRowid, slug });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const body = req.body || {};
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  const catSlug = String(body.category_slug || existing.category_slug);
  const catRow = db.prepare('SELECT id FROM categories WHERE slug = ?').get(catSlug) as { id: number } | undefined;

  db.prepare(
    `UPDATE products SET
      sku = ?, category_id = ?, category_slug = ?,
      name_en = ?, name_zh = ?, name_de = ?, name_ja = ?,
      summary_en = ?, summary_zh = ?, summary_de = ?, summary_ja = ?,
      protocols_json = ?, ip_rating = ?, thumb_local = ?, is_featured = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    String(body.sku || existing.sku),
    catRow?.id || existing.category_id,
    catSlug,
    String(body.name_en ?? existing.name_en),
    String(body.name_zh ?? existing.name_zh),
    String(body.name_de ?? existing.name_de),
    String(body.name_ja ?? existing.name_ja),
    String(body.summary_en ?? existing.summary_en),
    String(body.summary_zh ?? existing.summary_zh),
    String(body.summary_de ?? existing.summary_de),
    String(body.summary_ja ?? existing.summary_ja),
    JSON.stringify(Array.isArray(body.protocols) ? body.protocols : JSON.parse(existing.protocols_json || '[]')),
    String(body.ip_rating ?? existing.ip_rating),
    String(body.thumb_local ?? existing.thumb_local),
    body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
    id
  );
  exportSeedSnapshot();
  res.json({ ok: true });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  exportSeedSnapshot();
  res.json({ ok: true });
});

app.post('/api/admin/news', requireAdmin, (req, res) => {
  const b = req.body || {};
  const titleEn = String(b.title_en || b.title_zh || '').trim();
  if (!titleEn) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }
  const slug = `news-${Date.now().toString(36)}`;
  const info = db
    .prepare(
      `INSERT INTO news (
        slug, category_en, category_zh, category_de, category_ja,
        title_en, title_zh, title_de, title_ja,
        summary_en, summary_zh, summary_de, summary_ja,
        content_en, content_zh, content_de, content_ja,
        thumb_local, publish_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      String(b.category_en || 'Company News'),
      String(b.category_zh || '公司动态'),
      String(b.category_de || 'Unternehmensnews'),
      String(b.category_ja || '企業ニュース'),
      titleEn,
      String(b.title_zh || titleEn),
      String(b.title_de || titleEn),
      String(b.title_ja || titleEn),
      String(b.summary_en || ''),
      String(b.summary_zh || b.summary_en || ''),
      String(b.summary_de || b.summary_en || ''),
      String(b.summary_ja || b.summary_en || ''),
      String(b.content_en || b.summary_en || ''),
      String(b.content_zh || b.summary_zh || ''),
      String(b.content_de || b.summary_de || b.content_en || ''),
      String(b.content_ja || b.summary_ja || b.summary_en || ''),
      String(b.thumb_local || ''),
      String(b.publish_date || new Date().toISOString().slice(0, 10))
    );
  exportSeedSnapshot();
  res.status(201).json({ id: info.lastInsertRowid, slug });
});

app.delete('/api/admin/news/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM news WHERE id = ?').run(Number(req.params.id));
  exportSeedSnapshot();
  res.json({ ok: true });
});

let crawlInProgress = false;
app.post('/api/admin/crawl', requireAdmin, async (_req, res) => {
  if (crawlInProgress) {
    res.status(409).json({ error: 'Sync already in progress' });
    return;
  }
  crawlInProgress = true;
  try {
    const summary = await runCrawlSync();
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Crawl failed' });
  } finally {
    crawlInProgress = false;
  }
});

// Structured API error handler (prevents raw stack traces on upload/validation errors)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (req.path.startsWith('/api/')) {
    res.status(err?.status || 400).json({ error: err?.message || 'Request failed' });
    return;
  }
  next(err);
});

// --- Vite Dev Middleware or Production Dist ---
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Restore from GitHub-tracked JSON seed if SQLite is empty
  const importedFromSeed = importSeedSnapshotIfEmpty();
  if (importedFromSeed) {
    console.log('Restored catalog from server/seed-data.json into SQLite.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Donglaier server listening on http://0.0.0.0:${PORT}`);
    // Auto-crawl if database is still empty or local uploads folder has no images yet
    const row = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
    const hasLocalImages = fs.existsSync(UPLOADS_IMAGES_DIR) && fs.readdirSync(UPLOADS_IMAGES_DIR).length > 0;
    if (row.c === 0 || !hasLocalImages) {
      const preserveExistingText = row.c > 0;
      console.log(
        preserveExistingText
          ? 'Local uploads missing — hydrating image and datasheet files in background...'
          : 'Database empty — running initial crawl sync in background...'
      );
      runCrawlSync({ preserveExistingText })
        .then((s) => console.log('Sync complete:', s.productsCount, 'products,', s.assetsDownloaded, 'downloaded'))
        .catch((e) => console.error('Initial crawl error:', e));
    }
  });
}

startServer();
