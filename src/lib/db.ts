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
import { POLICY_CONTENT_VERSION, PUBLIC_POLICY_PAGES } from "./site-config";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "vweb-news.json");
const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_DATA_ROW_ID = "vweb-news";

function hasSupabaseConfig(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

async function readSupabaseDb(): Promise<DatabaseSchema | null> {
  if (!hasSupabaseConfig()) return null;

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/app_data?select=value&id=eq.${SUPABASE_DATA_ROW_ID}`,
    {
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Supabase read failed (${response.status}): ${await response.text()}`
    );
  }

  const rows = (await response.json()) as Array<{ value?: unknown }>;
  if (!rows[0]?.value) return null;
  return mergeWithDefaults(rows[0].value as Partial<DatabaseSchema>);
}

async function writeSupabaseDb(data: DatabaseSchema): Promise<void> {
  if (!hasSupabaseConfig()) return;

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/app_data?on_conflict=id`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        id: SUPABASE_DATA_ROW_ID,
        value: data,
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Supabase write failed (${response.status}): ${await response.text()}`
    );
  }
}

function mergeWithDefaults(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  const defaults = createInitialSeedData();
  const policies = { ...defaults.policies, ...(parsed.policies || {}) };
  for (const page of PUBLIC_POLICY_PAGES) {
    if (parsed.policies?.[page.slug]?.contentVersion !== POLICY_CONTENT_VERSION) {
      policies[page.slug] = defaults.policies[page.slug];
    }
  }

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
    policies,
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

export async function readDb(): Promise<DatabaseSchema> {
  const remoteDb = await readSupabaseDb();
  if (remoteDb) return remoteDb;
  const localDb = ensureDbFile();
  if (hasSupabaseConfig()) {
    await writeSupabaseDb(localDb);
  }
  return localDb;
}

export async function writeDb(data: DatabaseSchema): Promise<void> {
  if (hasSupabaseConfig()) {
    await writeSupabaseDb(data);
    return;
  }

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

export async function getPublishedArticles(options?: {
  category?: string;
  query?: string;
  limit?: number;
}): Promise<Article[]> {
  const db = await readDb();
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

export async function getArticleBySlug(
  slug: string
): Promise<Article | undefined> {
  const db = await readDb();
  return db.articles.find((a) => a.slug === slug);
}

export async function incrementArticleViews(slug: string): Promise<number> {
  const db = await readDb();
  const article = db.articles.find((a) => a.slug === slug);
  if (!article) return 0;
  article.views = (article.views || 0) + 1;
  await writeDb(db);
  return article.views;
}

export async function getPublishedVideos(
  category?: string
): Promise<VideoItem[]> {
  const db = await readDb();
  let vids = db.videos.filter((v) => v.status === "published");
  if (category) {
    vids = vids.filter((v) => v.category === category);
  }
  return vids.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getNavCategories(): Promise<Category[]> {
  const db = await readDb();
  return [...db.categories]
    .filter((c) => c.showInNav)
    .sort((a, b) => a.order - b.order);
}

export async function getAllCategories(): Promise<Category[]> {
  const db = await readDb();
  return [...db.categories].sort((a, b) => a.order - b.order);
}

export async function getCommentsForArticle(
  articleId: string
): Promise<CommentItem[]> {
  const db = await readDb();
  return db.comments
    .filter((c) => c.articleId === articleId && c.status === "approved")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getAuthors(): Promise<AuthorProfile[]> {
  return (await readDb()).authors;
}

export async function getAuthorByName(
  name: string
): Promise<AuthorProfile | undefined> {
  const db = await readDb();
  return db.authors.find(
    (a) => a.name.toLowerCase() === name.trim().toLowerCase()
  );
}

export async function getSubscribers(): Promise<SubscriberItem[]> {
  return (await readDb()).subscribers;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return (await readDb()).settings;
}

export async function getAdSlots(): Promise<
  Record<AdSlotKey, AdSlotConfig>
> {
  return (await readDb()).adSlots;
}

export async function getPolicyPage(
  slug: string
): Promise<PolicyPage | undefined> {
  return (await readDb()).policies[slug];
}

export async function getAllPolicies(): Promise<Record<string, PolicyPage>> {
  return (await readDb()).policies;
}
