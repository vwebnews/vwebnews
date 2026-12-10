import fs from "fs";
import path from "path";
import {
  AdSlotConfig,
  AdSlotKey,
  Article,
  AuthorProfile,
  Category,
  CommentItem,
  DatabaseSchema,
  PolicyPage,
  SiteSettings,
  SubscriberItem,
  VideoItem,
} from "@/types/news";
import { createInitialSeedData } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "vweb-news.json");

function mergeWithDefaults(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  const defaults = createInitialSeedData();
  return {
    admin: parsed.admin || defaults.admin,
    settings: { ...defaults.settings, ...(parsed.settings || {}) },
    categories: parsed.categories || defaults.categories,
    articles: parsed.articles || defaults.articles,
    videos: parsed.videos || defaults.videos,
    comments: parsed.comments || defaults.comments,
    subscribers: parsed.subscribers || defaults.subscribers,
    authors: parsed.authors || defaults.authors,
    adSlots: { ...defaults.adSlots, ...(parsed.adSlots || {}) },
    policies: { ...defaults.policies, ...(parsed.policies || {}) },
  };
}

function ensureDbFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return mergeWithDefaults(JSON.parse(raw) as Partial<DatabaseSchema>);
}

export function readDb(): DatabaseSchema {
  return ensureDbFile();
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = path.join(DATA_DIR, `vweb-news.${Date.now()}.tmp`);
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempFile, DB_FILE);
}

export function isArticleLive(article: Article): boolean {
  if (article.status !== "published") return false;
  if (article.scheduledAt) {
    const schedTime = new Date(article.scheduledAt).getTime();
    if (!Number.isNaN(schedTime) && schedTime > Date.now()) {
      return false;
    }
  }
  return true;
}

// ---------- Public / Filtered Queries ----------

export function getPublishedArticles(options?: {
  category?: string;
  query?: string;
  limit?: number;
}): Article[] {
  const db = readDb();
  let items = db.articles.filter(isArticleLive);
  if (options?.category) {
    items = items.filter((a) => a.category === options.category);
  }
  if (options?.query) {
    const q = options.query.toLowerCase().trim();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
    );
  }
  items.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  if (options?.limit) {
    items = items.slice(0, options.limit);
  }
  return items;
}

export function getArticleBySlug(slug: string): Article | undefined {
  const db = readDb();
  return db.articles.find((a) => a.slug === slug);
}

export function incrementArticleViews(slug: string): number {
  const db = readDb();
  const article = db.articles.find((a) => a.slug === slug);
  if (!article) return 0;
  article.views = (article.views || 0) + 1;
  writeDb(db);
  return article.views;
}

export function getPublishedVideos(category?: string): VideoItem[] {
  const db = readDb();
  let vids = db.videos.filter((v) => v.status === "published");
  if (category) {
    vids = vids.filter((v) => v.category === category);
  }
  return vids.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getNavCategories(): Category[] {
  const db = readDb();
  return [...db.categories]
    .filter((c) => c.showInNav)
    .sort((a, b) => a.order - b.order);
}

export function getAllCategories(): Category[] {
  const db = readDb();
  return [...db.categories].sort((a, b) => a.order - b.order);
}

export function getCommentsForArticle(articleId: string): CommentItem[] {
  const db = readDb();
  return db.comments
    .filter((c) => c.articleId === articleId && c.status === "approved")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function getAuthors(): AuthorProfile[] {
  return readDb().authors;
}

export function getAuthorByName(name: string): AuthorProfile | undefined {
  const db = readDb();
  return db.authors.find(
    (a) => a.name.toLowerCase() === name.trim().toLowerCase()
  );
}

export function getSubscribers(): SubscriberItem[] {
  return readDb().subscribers;
}

export function getSiteSettings(): SiteSettings {
  return readDb().settings;
}

export function getAdSlots(): Record<AdSlotKey, AdSlotConfig> {
  return readDb().adSlots;
}

export function getPolicyPage(slug: string): PolicyPage | undefined {
  return readDb().policies[slug];
}

export function getAllPolicies(): Record<string, PolicyPage> {
  return readDb().policies;
}
