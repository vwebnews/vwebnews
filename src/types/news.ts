export type ArticleStatus = "draft" | "published";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  showInNav: boolean;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: string; // category slug
  subCategory?: string;
  tags: string[];
  excerpt: string;
  content: string; // HTML rich text
  featuredImage: string;
  author: string;
  isBreaking: boolean;
  isFeatured: boolean;
  status: ArticleStatus;
  views: number;
  seoTitle?: string;
  seoDescription?: string;
  scheduledAt?: string;
  publishedAt: string;
  updatedAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  slug: string;
  videoUrl: string; // YouTube URL or MP4 URL
  videoType: "youtube" | "mp4";
  thumbnailUrl: string;
  category: string;
  description: string;
  isFeatured: boolean;
  status: ArticleStatus;
  views: number;
  publishedAt: string;
}

export interface CommentItem {
  id: string;
  articleId: string;
  name: string;
  email: string;
  content: string;
  status: "approved" | "pending";
  createdAt: string;
}

export interface SubscriberItem {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface AuthorProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  email: string;
  twitter: string;
}

export type AdSlotKey =
  | "headerBanner"
  | "sidebarTop"
  | "inArticleTop"
  | "inArticleMiddle"
  | "inArticleBottom"
  | "footerBanner"
  | "mobileSticky";

export interface AdSlotConfig {
  key: AdSlotKey;
  label: string;
  description: string;
  enabled: boolean;
  code: string;
}

export interface PolicyPage {
  slug: string;
  title: string;
  content: string; // HTML rich text
  updatedAt: string;
  contentVersion?: number;
}

export type AccentColor = "red" | "blue" | "emerald" | "amber";

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoText: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: {
    facebook: string;
    twitter: string;
    youtube: string;
    instagram: string;
    whatsapp: string;
  };
  footerText: string;
  breakingTickerEnabled: boolean;
  globalHeaderScripts: string;
  globalFooterScripts: string;
  adsTxt: string;
  adsensePublisherId: string;
  robotsTxt: string;
  googleVerificationMeta: string;
  commentModerationMode: "auto" | "manual";
  liveTvEnabled: boolean;
  liveTvTitle: string;
  liveTvUrl: string;
  accentColor: AccentColor;
  defaultTheme: "light" | "dark" | "system";
  showVideoSectionOnHome: boolean;
  mostReadCount: number;
}

export interface AdminCredentials {
  email: string;
  passwordHash: string;
  salt: string;
  name: string;
}

export interface DatabaseSchema {
  admin: AdminCredentials;
  settings: SiteSettings;
  categories: Category[];
  articles: Article[];
  videos: VideoItem[];
  comments: CommentItem[];
  subscribers: SubscriberItem[];
  authors: AuthorProfile[];
  adSlots: Record<AdSlotKey, AdSlotConfig>;
  policies: Record<string, PolicyPage>;
}
