import fs from "fs";
import path from "path";
import { revalidateTag, unstable_cache } from "next/cache";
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
import {
  createSupabaseServiceClient,
  hasSupabaseServiceConfig,
} from "./supabase";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "vweb-news.json");
const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
)?.replace(/\/$/, "");
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_DATA_ROW_ID = "vweb-news";
const NEWSROOM_DB_CACHE_TAG = "newsroom-db";
const NEWSROOM_MIGRATION_CACHE_TAG = "newsroom-migration";

function invalidateNewsroomDb(): void {
  revalidateTag(NEWSROOM_DB_CACHE_TAG);
}

function hasSupabaseConfig(): boolean {
  return hasSupabaseServiceConfig();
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

function articleToRow(article: Article) {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    summary: article.excerpt || "",
    excerpt: article.excerpt || "",
    content: article.content || "",
    category: article.category,
    image_url: article.featuredImage || "",
    featured_image: article.featuredImage || "",
    author: article.author || "VWEB Desk",
    is_breaking: article.isBreaking,
    is_featured: article.isFeatured,
    views: article.views || 0,
    status: article.status,
    sub_category: article.subCategory || "",
    tags: article.tags || [],
    seo_title: article.seoTitle || "",
    seo_description: article.seoDescription || "",
    scheduled_at: article.scheduledAt || null,
    created_at: article.publishedAt,
    published_at: article.publishedAt,
    updated_at: article.updatedAt || article.publishedAt,
  };
}

function articleFromRow(row: Record<string, unknown>): Article {
  const createdAt = String(row.created_at || row.published_at || new Date().toISOString());
  return {
    id: String(row.id),
    title: String(row.title || ""),
    slug: String(row.slug || ""),
    category: String(row.category || "national"),
    subCategory: String(row.sub_category || ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    excerpt: String(row.summary ?? row.excerpt ?? ""),
    content: String(row.content || ""),
    featuredImage: String(row.image_url ?? row.featured_image ?? ""),
    author: String(row.author || "VWEB Desk"),
    isBreaking: Boolean(row.is_breaking),
    isFeatured: Boolean(row.is_featured),
    status: row.status === "draft" ? "draft" : "published",
    views: Number(row.views || 0),
    seoTitle: String(row.seo_title || ""),
    seoDescription: String(row.seo_description || ""),
    scheduledAt: row.scheduled_at ? String(row.scheduled_at) : undefined,
    publishedAt: String(row.published_at || createdAt),
    updatedAt: String(row.updated_at || createdAt),
  };
}

function videoToRow(video: VideoItem) {
  return {
    id: video.id,
    title: video.title,
    youtube_url: video.videoUrl,
    video_url: video.videoUrl,
    category: video.category,
    is_featured: video.isFeatured,
    status: video.status,
    slug: video.slug,
    video_type: video.videoType,
    thumbnail_url: video.thumbnailUrl || "",
    description: video.description || "",
    views: video.views || 0,
    created_at: video.publishedAt,
    published_at: video.publishedAt,
  };
}

function videoFromRow(row: Record<string, unknown>): VideoItem {
  const publishedAt = String(row.published_at || row.created_at || new Date().toISOString());
  return {
    id: String(row.id),
    title: String(row.title || ""),
    slug: String(row.slug || ""),
    videoUrl: String(row.youtube_url ?? row.video_url ?? ""),
    videoType: row.video_type === "mp4" ? "mp4" : "youtube",
    thumbnailUrl: String(row.thumbnail_url || ""),
    category: String(row.category || "national"),
    description: String(row.description || ""),
    isFeatured: Boolean(row.is_featured),
    status: row.status === "draft" ? "draft" : "published",
    views: Number(row.views || 0),
    publishedAt,
  };
}

function categoryToRow(category: Category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    order: category.order,
    show_in_nav: category.showInNav,
  };
}

function categoryFromRow(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    slug: String(row.slug || ""),
    description: String(row.description || ""),
    order: Number(row.order || 1),
    showInNav: row.show_in_nav !== false,
  };
}

async function ensureStructuredContentMigration(
  legacyData: DatabaseSchema
): Promise<void> {
  const supabase = createSupabaseServiceClient();
  const migrationKey = "structured_newsroom_content_v1";
  const { data: migration, error: migrationError } = await supabase
    .from("newsroom_migrations")
    .select("migration_key")
    .eq("migration_key", migrationKey)
    .maybeSingle();
  if (migrationError) {
    throw new Error(`Supabase migration check failed: ${migrationError.message}`);
  }
  if (migration) return;

  const [articleRows, videoRows, categoryRows, adRows] = await Promise.all([
    supabase.from("articles").select("id").limit(1),
    supabase.from("videos").select("id").limit(1),
    supabase.from("categories").select("id").limit(1),
    supabase.from("ad_slots").select("slot_name").limit(1),
  ]);
  for (const result of [articleRows, videoRows, categoryRows, adRows]) {
    if (result.error) {
      throw new Error(`Supabase content migration check failed: ${result.error.message}`);
    }
  }

  if (!categoryRows.data?.length && legacyData.categories.length) {
    const { error } = await supabase
      .from("categories")
      .upsert(legacyData.categories.map(categoryToRow), { onConflict: "id" });
    if (error) {
      throw new Error(`Supabase category migration failed: ${error.message}`);
    }
  }

  const importTasks = [];
  if (!articleRows.data?.length && legacyData.articles.length) {
    importTasks.push(
      supabase.from("articles").upsert(legacyData.articles.map(articleToRow), {
        onConflict: "id",
      })
    );
  }
  if (!videoRows.data?.length && legacyData.videos.length) {
    importTasks.push(
      supabase.from("videos").upsert(legacyData.videos.map(videoToRow), {
        onConflict: "id",
      })
    );
  }
  if (!adRows.data?.length) {
    importTasks.push(
      supabase.from("ad_slots").upsert(
        Object.values(legacyData.adSlots).map((slot) => ({
          slot_name: slot.key,
          ad_code: slot.code || "",
          is_active: slot.enabled,
        })),
        { onConflict: "slot_name" }
      )
    );
  }

  const results = await Promise.all(importTasks);
  const failedImport = results.find((result) => result.error);
  if (failedImport?.error) {
    throw new Error(`Supabase content migration failed: ${failedImport.error.message}`);
  }
  const { error: markerError } = await supabase
    .from("newsroom_migrations")
    .upsert({ migration_key: migrationKey }, { onConflict: "migration_key" });
  if (markerError) {
    throw new Error(`Supabase migration marker failed: ${markerError.message}`);
  }
}

const ensureCachedStructuredContentMigration = unstable_cache(
  async () => {
    await ensureStructuredContentMigration(createInitialSeedData());
  },
  ["newsroom-structured-content-migration-v1"],
  {
    revalidate: 86_400,
    tags: [NEWSROOM_MIGRATION_CACHE_TAG],
  }
);

async function readStructuredContent(defaults: DatabaseSchema): Promise<DatabaseSchema> {
  if (!hasSupabaseConfig()) return defaults;
  await ensureCachedStructuredContentMigration();
  const supabase = createSupabaseServiceClient();
  const [articles, videos, categories, slots] = await Promise.all([
    supabase.from("articles").select("*").order("published_at", { ascending: false }),
    supabase.from("videos").select("*").order("published_at", { ascending: false }),
    supabase.from("categories").select("*").order("order", { ascending: true }),
    supabase.from("ad_slots").select("*"),
  ]);
  for (const result of [articles, videos, categories, slots]) {
    if (result.error) {
      throw new Error(`Supabase newsroom query failed: ${result.error.message}`);
    }
  }

  const adSlots = { ...defaults.adSlots };
  for (const row of slots.data || []) {
    const key = String(row.slot_name) as AdSlotKey;
    if (!adSlots[key]) continue;
    adSlots[key] = {
      ...adSlots[key],
      code: String(row.ad_code || ""),
      enabled: Boolean(row.is_active),
    };
  }
  return {
    ...defaults,
    articles: (articles.data || []).map((row) =>
      articleFromRow(row as Record<string, unknown>)
    ),
    videos: (videos.data || []).map((row) =>
      videoFromRow(row as Record<string, unknown>)
    ),
    categories: (categories.data || []).map((row) =>
      categoryFromRow(row as Record<string, unknown>)
    ),
    adSlots,
  };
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
    settings: {
      ...defaults.settings,
      ...(parsed.settings || {}),
      socialLinks: {
        ...defaults.settings.socialLinks,
        ...(parsed.settings?.socialLinks || {}),
      },
    },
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

async function loadDb(): Promise<DatabaseSchema> {
  const remoteDb = await readSupabaseDb();
  const db = remoteDb || ensureDbFile();
  if (!hasSupabaseConfig()) return db;
  if (!remoteDb) {
    await writeSupabaseDb(db);
  }
  return readStructuredContent(db);
}

const getCachedDb = unstable_cache(loadDb, ["newsroom-db"], {
  revalidate: 60,
  tags: [NEWSROOM_DB_CACHE_TAG],
});

export async function readDb(): Promise<DatabaseSchema> {
  return structuredClone(await getCachedDb());
}

export async function writeDb(data: DatabaseSchema): Promise<void> {
  if (hasSupabaseConfig()) {
    await writeSupabaseDb(data);
  } else {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = path.join(DATA_DIR, `vweb-news.${Date.now()}.tmp`);
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempFile, DB_FILE);
  }
  invalidateNewsroomDb();
}

export async function saveArticleRecord(article: Article): Promise<Article> {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseServiceClient();
    if (article.isFeatured) {
      const { error: clearError } = await supabase
        .from("articles")
        .update({ is_featured: false })
        .neq("id", article.id);
      if (clearError) throw new Error(`Could not update featured article: ${clearError.message}`);
    }
    const { data, error } = await supabase
      .from("articles")
      .upsert(articleToRow(article), { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(`Could not save article: ${error.message}`);
    invalidateNewsroomDb();
    return articleFromRow(data as Record<string, unknown>);
  }
  const db = await readDb();
  if (article.isFeatured) {
    db.articles.forEach((item) => {
      item.isFeatured = item.id === article.id;
    });
  }
  const index = db.articles.findIndex((item) => item.id === article.id);
  if (index >= 0) db.articles[index] = article;
  else db.articles.unshift(article);
  await writeDb(db);
  return article;
}

export async function saveArticleCollection(articles: Article[]): Promise<void> {
  if (hasSupabaseConfig()) {
    if (!articles.length) return;
    const { error } = await createSupabaseServiceClient()
      .from("articles")
      .upsert(articles.map(articleToRow), { onConflict: "id" });
    if (error) throw new Error(`Could not save article changes: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  const updates = new Map(articles.map((article) => [article.id, article]));
  db.articles = db.articles.map(
    (article) => updates.get(article.id) || article
  );
  await writeDb(db);
}

export async function deleteArticleRecords(ids: string[]): Promise<void> {
  if (!ids.length) return;
  if (hasSupabaseConfig()) {
    const { error } = await createSupabaseServiceClient()
      .from("articles")
      .delete()
      .in("id", ids);
    if (error) throw new Error(`Could not delete articles: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  const selectedIds = new Set(ids);
  db.articles = db.articles.filter((article) => !selectedIds.has(article.id));
  await writeDb(db);
}

export async function deleteArticleRecord(id: string): Promise<void> {
  await deleteArticleRecords([id]);
}

export async function saveVideoRecord(video: VideoItem): Promise<VideoItem> {
  if (hasSupabaseConfig()) {
    const supabase = createSupabaseServiceClient();
    if (video.isFeatured) {
      const { error: clearError } = await supabase
        .from("videos")
        .update({ is_featured: false })
        .neq("id", video.id);
      if (clearError) throw new Error(`Could not update featured video: ${clearError.message}`);
    }
    const { data, error } = await supabase
      .from("videos")
      .upsert(videoToRow(video), { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(`Could not save video: ${error.message}`);
    invalidateNewsroomDb();
    return videoFromRow(data as Record<string, unknown>);
  }
  const db = await readDb();
  if (video.isFeatured) {
    db.videos.forEach((item) => {
      item.isFeatured = item.id === video.id;
    });
  }
  const index = db.videos.findIndex((item) => item.id === video.id);
  if (index >= 0) db.videos[index] = video;
  else db.videos.unshift(video);
  await writeDb(db);
  return video;
}

export async function deleteVideoRecord(id: string): Promise<void> {
  if (hasSupabaseConfig()) {
    const { error } = await createSupabaseServiceClient()
      .from("videos")
      .delete()
      .eq("id", id);
    if (error) throw new Error(`Could not delete video: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  db.videos = db.videos.filter((video) => video.id !== id);
  await writeDb(db);
}

export async function saveVideoCollection(videos: VideoItem[]): Promise<void> {
  if (hasSupabaseConfig()) {
    if (!videos.length) return;
    const { error } = await createSupabaseServiceClient()
      .from("videos")
      .upsert(videos.map(videoToRow), { onConflict: "id" });
    if (error) throw new Error(`Could not save videos: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  const updates = new Map(videos.map((video) => [video.id, video]));
  db.videos = db.videos.map((video) => updates.get(video.id) || video);
  await writeDb(db);
}

export async function saveAdSlots(
  slots: Record<AdSlotKey, AdSlotConfig>
): Promise<void> {
  if (hasSupabaseConfig()) {
    const { error } = await createSupabaseServiceClient()
      .from("ad_slots")
      .upsert(
        Object.values(slots).map((slot) => ({
          slot_name: slot.key,
          ad_code: slot.code || "",
          is_active: slot.enabled,
        })),
        { onConflict: "slot_name" }
      );
    if (error) throw new Error(`Could not save advertising slots: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  db.adSlots = slots;
  await writeDb(db);
}

export async function saveCategories(categories: Category[]): Promise<void> {
  if (hasSupabaseConfig()) {
    if (categories.length) {
      const { error } = await createSupabaseServiceClient()
        .from("categories")
        .upsert(categories.map(categoryToRow), { onConflict: "id" });
      if (error) throw new Error(`Could not save categories: ${error.message}`);
      invalidateNewsroomDb();
    }
    return;
  }
  const db = await readDb();
  db.categories = categories;
  await writeDb(db);
}

export async function saveCategoryRecord(category: Category): Promise<void> {
  if (hasSupabaseConfig()) {
    const { error } = await createSupabaseServiceClient()
      .from("categories")
      .upsert(categoryToRow(category), { onConflict: "id" });
    if (error) throw new Error(`Could not save category: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  const index = db.categories.findIndex((item) => item.id === category.id);
  if (index >= 0) db.categories[index] = category;
  else db.categories.push(category);
  await writeDb(db);
}

export async function deleteCategoryRecord(id: string): Promise<void> {
  if (hasSupabaseConfig()) {
    const { error } = await createSupabaseServiceClient()
      .from("categories")
      .delete()
      .eq("id", id);
    if (error) throw new Error(`Could not delete category: ${error.message}`);
    invalidateNewsroomDb();
    return;
  }
  const db = await readDb();
  db.categories = db.categories.filter((category) => category.id !== id);
  await writeDb(db);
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
  return db.articles.find((article) => article.slug === slug && isArticleLive(article));
}

export async function incrementArticleViews(slug: string): Promise<number> {
  if (hasSupabaseConfig()) {
    const { data, error } = await createSupabaseServiceClient().rpc(
      "increment_article_views",
      { article_slug: slug }
    );
    if (error) throw new Error(`Could not increment article views: ${error.message}`);
    invalidateNewsroomDb();
    return Number(data || 0);
  }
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
