import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'donglaier.db');

export const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
export const UPLOADS_IMAGES_DIR = path.join(UPLOADS_ROOT, 'images');
export const UPLOADS_FILES_DIR = path.join(UPLOADS_ROOT, 'files');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_IMAGES_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_FILES_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = DELETE');
db.pragma('busy_timeout = 5000');
db.pragma('foreign_keys = ON');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER UNIQUE,
      parent_id INTEGER,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_zh TEXT NOT NULL,
      name_de TEXT NOT NULL,
      name_ja TEXT NOT NULL,
      system_group TEXT NOT NULL DEFAULT 'bus_signal',
      icon_local TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 100
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER UNIQUE,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT NOT NULL,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      category_slug TEXT DEFAULT '',
      name_en TEXT NOT NULL,
      name_zh TEXT NOT NULL,
      name_de TEXT NOT NULL,
      name_ja TEXT NOT NULL,
      summary_en TEXT DEFAULT '',
      summary_zh TEXT DEFAULT '',
      summary_de TEXT DEFAULT '',
      summary_ja TEXT DEFAULT '',
      features_json TEXT DEFAULT '{}',
      specs_json TEXT DEFAULT '{}',
      protocols_json TEXT DEFAULT '[]',
      ip_rating TEXT DEFAULT 'IP20',
      thumb_local TEXT DEFAULT '',
      images_json TEXT DEFAULT '[]',
      related_slugs_json TEXT DEFAULT '[]',
      is_featured INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 100,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attachments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      title_en TEXT NOT NULL,
      title_zh TEXT NOT NULL,
      title_de TEXT NOT NULL,
      title_ja TEXT NOT NULL,
      file_type TEXT DEFAULT 'Document',
      local_path TEXT NOT NULL,
      original_url TEXT DEFAULT '',
      file_size INTEGER DEFAULT 0,
      publish_date TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS industries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER UNIQUE,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_zh TEXT NOT NULL,
      name_de TEXT NOT NULL,
      name_ja TEXT NOT NULL,
      summary_en TEXT DEFAULT '',
      summary_zh TEXT DEFAULT '',
      summary_de TEXT DEFAULT '',
      summary_ja TEXT DEFAULT '',
      description_en TEXT DEFAULT '',
      description_zh TEXT DEFAULT '',
      description_de TEXT DEFAULT '',
      description_ja TEXT DEFAULT '',
      image_local TEXT DEFAULT '',
      thumb_local TEXT DEFAULT '',
      icon_local TEXT DEFAULT '',
      recommended_skus_json TEXT DEFAULT '[]',
      sort_order INTEGER DEFAULT 100
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER UNIQUE,
      slug TEXT UNIQUE NOT NULL,
      category_en TEXT DEFAULT 'Company News',
      category_zh TEXT DEFAULT '公司动态',
      category_de TEXT DEFAULT 'Unternehmensnews',
      category_ja TEXT DEFAULT '企業ニュース',
      title_en TEXT NOT NULL,
      title_zh TEXT NOT NULL,
      title_de TEXT NOT NULL,
      title_ja TEXT NOT NULL,
      summary_en TEXT DEFAULT '',
      summary_zh TEXT DEFAULT '',
      summary_de TEXT DEFAULT '',
      summary_ja TEXT DEFAULT '',
      content_en TEXT DEFAULT '',
      content_zh TEXT DEFAULT '',
      content_de TEXT DEFAULT '',
      content_ja TEXT DEFAULT '',
      thumb_local TEXT DEFAULT '',
      publish_date TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS partners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      tier INTEGER DEFAULT 1,
      logo_local TEXT NOT NULL,
      sort_order INTEGER DEFAULT 100
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rfq_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      country TEXT DEFAULT '',
      product_sku TEXT DEFAULT '',
      quantity TEXT DEFAULT '',
      message TEXT NOT NULL,
      language TEXT DEFAULT 'en',
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      claimed_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category_slug ON products(category_slug);
    CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
    CREATE INDEX IF NOT EXISTS idx_attachments_product_id ON attachments(product_id);
  `);
}

initSchema();
