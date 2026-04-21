import Database from "better-sqlite3";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const dataDir = process.env.PROMPTAI_DATA_DIR || path.join(process.cwd(), ".data");
const dbPath = path.join(dataDir, "promptai.db");

let db: Database.Database | undefined;

export function getDb() {
  if (db) return db;
  mkdirSync(dataDir, { recursive: true });
  try {
    db = new Database(dbPath);
  } catch (error) {
    if (!isNextBuildPhase()) throw error;
    console.warn(
      `SQLite database at ${dbPath} could not be opened during build. Falling back to in-memory SQLite for static generation.`
    );
    db = new Database(":memory:");
  }
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  if (db.name !== ":memory:") migrateLegacyJson(db);
  return db;
}

function migrate(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS runtime_articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      excerpt TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      cover_image TEXT,
      body TEXT NOT NULL,
      author TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
      featured INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,
      updated_at TEXT NOT NULL,
      canonical_url TEXT,
      og_image TEXT,
      faq_items_json TEXT,
      noindex INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_runtime_articles_status ON runtime_articles(status);
    CREATE INDEX IF NOT EXISTS idx_runtime_articles_slug ON runtime_articles(slug);
    CREATE INDEX IF NOT EXISTS idx_runtime_articles_updated_at ON runtime_articles(updated_at);

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      iterations INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      type TEXT NOT NULL,
      status INTEGER NOT NULL,
      actor TEXT,
      ip TEXT,
      article_id TEXT,
      message TEXT,
      event_json TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_audit_events_created_at ON audit_events(created_at);
    CREATE INDEX IF NOT EXISTS idx_audit_events_type ON audit_events(type);

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_media_assets_created_at ON media_assets(created_at);
  `);
}

export function getDbPath() {
  return dbPath;
}

export function getDataDir() {
  return dataDir;
}

function isNextBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build" || process.env.npm_lifecycle_event === "build";
}

function migrateLegacyJson(database: Database.Database) {
  const articlesJsonPath = path.join(dataDir, "articles.json");
  if (existsSync(articlesJsonPath)) {
    try {
      const articles = JSON.parse(readFileSync(articlesJsonPath, "utf8")) as Array<Record<string, unknown>>;
      const insert = database.prepare(`
        INSERT OR IGNORE INTO runtime_articles (
          id, title, slug, excerpt, seo_title, meta_description, cover_image, body, author,
          tags_json, category, status, featured, published_at, updated_at, canonical_url,
          og_image, faq_items_json, noindex
        )
        VALUES (
          @id, @title, @slug, @excerpt, @seo_title, @meta_description, @cover_image, @body, @author,
          @tags_json, @category, @status, @featured, @published_at, @updated_at, @canonical_url,
          @og_image, @faq_items_json, @noindex
        )
      `);
      const transaction = database.transaction(() => {
        for (const article of Array.isArray(articles) ? articles : []) {
          if (!article.id || !article.slug) continue;
          insert.run({
            id: String(article.id),
            title: String(article.title || ""),
            slug: String(article.slug),
            excerpt: String(article.excerpt || ""),
            seo_title: String(article.seoTitle || article.title || ""),
            meta_description: String(article.metaDescription || article.excerpt || ""),
            cover_image: article.coverImage ? String(article.coverImage) : null,
            body: String(article.body || ""),
            author: String(article.author || "tym-promptai"),
            tags_json: JSON.stringify(Array.isArray(article.tags) ? article.tags : []),
            category: String(article.category || "Nezarazeno"),
            status: ["draft", "published", "archived"].includes(String(article.status))
              ? String(article.status)
              : "draft",
            featured: article.featured ? 1 : 0,
            published_at: article.publishedAt ? String(article.publishedAt) : null,
            updated_at: String(article.updatedAt || new Date().toISOString()),
            canonical_url: article.canonicalUrl ? String(article.canonicalUrl) : null,
            og_image: article.ogImage ? String(article.ogImage) : null,
            faq_items_json: article.faqItems ? JSON.stringify(article.faqItems) : null,
            noindex: article.noindex ? 1 : 0
          });
        }
      });
      transaction();
    } catch (error) {
      console.warn(`Legacy articles.json migration skipped: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  const credentialsJsonPath = path.join(dataDir, "admin-credentials.json");
  if (existsSync(credentialsJsonPath)) {
    try {
      const credentials = JSON.parse(readFileSync(credentialsJsonPath, "utf8")) as Record<string, unknown>;
      const existing = database.prepare("SELECT id FROM admin_credentials WHERE id = 1").get();
      if (!existing && credentials.username && credentials.passwordHash && credentials.salt) {
        database
          .prepare(
            `INSERT INTO admin_credentials (id, username, password_hash, salt, iterations, updated_at)
             VALUES (1, @username, @password_hash, @salt, @iterations, @updated_at)`
          )
          .run({
            username: String(credentials.username),
            password_hash: String(credentials.passwordHash),
            salt: String(credentials.salt),
            iterations: Number(credentials.iterations || 210_000),
            updated_at: String(credentials.updatedAt || new Date().toISOString())
          });
      }
    } catch (error) {
      console.warn(
        `Legacy admin-credentials.json migration skipped: ${error instanceof Error ? error.message : "unknown error"}`
      );
    }
  }

  const auditLogPath = path.join(dataDir, "audit.log");
  if (existsSync(auditLogPath)) {
    try {
      const count = database.prepare("SELECT COUNT(*) AS count FROM audit_events").get() as { count: number };
      if (count.count === 0) {
        const insert = database.prepare(
          `INSERT INTO audit_events (created_at, type, status, actor, ip, article_id, message, event_json)
           VALUES (@created_at, @type, @status, @actor, @ip, @article_id, @message, @event_json)`
        );
        const lines = readFileSync(auditLogPath, "utf8").split(/\r?\n/).filter(Boolean);
        const transaction = database.transaction(() => {
          for (const line of lines) {
            const event = JSON.parse(line) as Record<string, unknown>;
            insert.run({
              created_at: String(event.at || new Date().toISOString()),
              type: String(event.type || "legacy"),
              status: Number(event.status || 0),
              actor: event.actor ? String(event.actor) : null,
              ip: event.ip ? String(event.ip) : null,
              article_id: event.articleId ? String(event.articleId) : null,
              message: event.message ? String(event.message) : null,
              event_json: JSON.stringify(event)
            });
          }
        });
        transaction();
      }
    } catch (error) {
      console.warn(`Legacy audit.log migration skipped: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }
}
