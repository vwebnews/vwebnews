"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Newspaper,
  Settings,
  Shield,
  Tv,
  Upload,
  Users,
  Video,
} from "lucide-react";
import {
  AdSlotConfig,
  AdSlotKey,
  Article,
  AuthorProfile,
  Category,
  CommentItem,
  PolicyPage,
  SiteSettings,
  SubscriberItem,
  VideoItem,
} from "@/types/news";
import { ArticleManager } from "@/components/admin/ArticleManager";
import { VideoManager } from "@/components/admin/VideoManager";
import { AdSenseManager } from "@/components/admin/AdSenseManager";
import { LiveAndMediaManager } from "@/components/admin/LiveAndMediaManager";
import { AudienceAndAuthorsManager } from "@/components/admin/AudienceAndAuthorsManager";
import {
  CommentsAndSecurityManager,
  PolicyPagesManager,
  SiteSettingsManager,
} from "@/components/admin/SettingsAndPoliciesManager";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { formatDate } from "@/lib/utils";

type AdminTab =
  | "dashboard"
  | "articles"
  | "videos"
  | "livemedia"
  | "audience"
  | "adsense"
  | "policies"
  | "settings"
  | "security";

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email: string; name: string }>({
    email: "",
    name: "",
  });

  // Login state
  const [loginEmail, setLoginEmail] = useState("admin@vwebnews.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loadError, setLoadError] = useState("");

  // Dashboard Data
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [authors, setAuthors] = useState<AuthorProfile[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [adSlots, setAdSlots] = useState<Record<AdSlotKey, AdSlotConfig> | null>(
    null
  );
  const [policies, setPolicies] = useState<Record<string, PolicyPage> | null>(
    null
  );
  const [restoreMsg, setRestoreMsg] = useState("");

  const loadAllAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/data");
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load admin data");
    }

    setArticles(data.articles || []);
    setVideos(data.videos || []);
    setCategories(data.categories || []);
    setSettings(data.settings || null);
    setAdSlots(data.adSlots || null);
    setPolicies(data.policies || null);
    setComments(data.comments || []);
    setAuthors(data.authors || []);
    setSubscribers(data.subscribers || []);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          setAuthenticated(true);
          setAdminUser(data.admin);
          await loadAllAdminData();
        }
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : "Failed to load admin data"
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [loadAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoadError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error || "Invalid credentials");
      return;
    }
    setAuthenticated(true);
    setAdminUser(data.admin);
    try {
      await loadAllAdminData();
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Failed to load admin data"
      );
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setLoginPassword("");
  };

  const saveSettingsPayload = async (payload: {
    settings?: SiteSettings;
    adSlots?: Record<AdSlotKey, AdSlotConfig>;
    policies?: Record<string, PolicyPage>;
  }) => {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      if (data.settings) setSettings(data.settings);
      if (data.adSlots) setAdSlots(data.adSlots);
      if (data.policies) setPolicies(data.policies);
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoreMsg("");
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = await res.json();
      if (res.ok) {
        await loadAllAdminData();
        setRestoreMsg(`Restored ${data.articlesCount} articles from backup!`);
      } else {
        setRestoreMsg(data.error || "Backup restore failed.");
      }
    } catch {
      setRestoreMsg("Invalid JSON backup file.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading VWEB NEWS Admin...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1" />
            <div className="flex items-center justify-center">
              <span className="bg-red-600 text-white font-black px-2.5 py-1 rounded-l text-xl">
                VWEB
              </span>
              <span className="bg-white text-slate-950 font-black px-2.5 py-1 rounded-r text-xl">
                ADMIN
              </span>
            </div>
            <div className="flex flex-1 justify-end">
              <PwaInstallButton />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-1">
            Newsroom Control Panel
          </h1>
          <p className="text-xs text-slate-400 text-center mb-6">
            Sign in to publish articles, manage videos, configure AdSense &amp;
            edit site settings.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-400">{loginError}</p>
            )}
            {loadError && (
              <p role="alert" className="text-xs font-semibold text-red-400">
                {loadError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              Sign In to Admin Panel
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <Link
              href="/"
              className="inline-block text-xs text-red-400 hover:underline"
            >
              ← Back to Public News Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
  const publishedVideos = videos.filter((v) => v.status === "published").length;

  // Compute Category Views Analytics
  const categoryStats = categories.map((c) => {
    const catArticles = articles.filter((a) => a.category === c.slug);
    const views = catArticles.reduce((sum, a) => sum + (a.views || 0), 0);
    return { name: c.name, count: catArticles.length, views };
  });
  const maxCatViews = Math.max(1, ...categoryStats.map((s) => s.views));

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: "articles",
      label: "News & Articles",
      icon: <Newspaper className="w-4 h-4" />,
    },
    {
      id: "videos",
      label: "Video Channel",
      icon: <Video className="w-4 h-4" />,
    },
    {
      id: "livemedia",
      label: "Live TV & Media",
      icon: <Tv className="w-4 h-4" />,
    },
    {
      id: "audience",
      label: "Authors & Subscribers",
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "adsense",
      label: "Ads, SEO & AdSense",
      icon: <Megaphone className="w-4 h-4" />,
    },
    {
      id: "policies",
      label: "Policy Pages",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: "settings",
      label: "Site, Nav & Theme",
      icon: <Settings className="w-4 h-4" />,
    },
    {
      id: "security",
      label: "Comments & Security",
      icon: <Shield className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center">
            <span className="bg-red-600 text-white font-black px-2 py-0.5 rounded-l text-lg">
              VWEB
            </span>
            <span className="bg-white text-slate-950 font-black px-2 py-0.5 rounded-r text-lg">
              ADMIN
            </span>
          </div>
          <div className="flex items-center gap-2">
            <PwaInstallButton />
            <Link
              href="/"
              target="_blank"
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              title="Open Public Site"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <nav className="p-3 flex-1 space-y-1 overflow-x-auto flex lg:flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === item.id
                  ? "bg-red-600 text-white shadow"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold truncate text-white">
              {adminUser.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {adminUser.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {loadError && (
          <p role="alert" className="mb-4 text-sm font-semibold text-red-600">
            {loadError}
          </p>
        )}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black">Dashboard Overview</h1>
                <p className="text-xs text-slate-500">
                  Real-time summary of VWEB NEWS content, views &amp; monetization
                </p>
              </div>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                View Live Portal
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
                  Total Articles
                  <Newspaper className="w-4 h-4 text-red-600" />
                </div>
                <p className="text-3xl font-black mt-2">{articles.length}</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
                  Total Article Views
                  <Eye className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-3xl font-black mt-2">
                  {totalViews.toLocaleString()}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
                  Published Videos
                  <Video className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-3xl font-black mt-2">{publishedVideos}</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
                  Categories / Subscribers
                  <FolderOpen className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-3xl font-black mt-2">
                  {categories.length} / {subscribers.length}
                </p>
              </div>
            </div>

            {/* Category Performance + Database Backup */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                <h2 className="font-black text-base flex items-center gap-2 mb-4">
                  <BarChart3 className="w-4 h-4 text-red-600" />
                  Category Views Analytics
                </h2>
                <div className="space-y-3">
                  {categoryStats.map((stat) => (
                    <div key={stat.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>
                          {stat.name} ({stat.count} articles)
                        </span>
                        <span className="font-mono text-slate-500">
                          {stat.views.toLocaleString()} views
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-red-600 rounded-full"
                          style={{
                            width: `${Math.max(
                              4,
                              Math.round((stat.views / maxCatViews) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-black text-base mb-1">
                    Database Backup &amp; Restore
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Download a complete JSON snapshot of your articles, videos,
                    categories, subscribers, AdSense snippets, and policies — or
                    restore from a saved backup file.
                  </p>
                </div>

                {restoreMsg && (
                  <p className="text-xs font-bold text-emerald-600">
                    {restoreMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <a
                    href="/api/backup"
                    className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
                  >
                    <Download className="w-4 h-4" />
                    Download JSON Backup
                  </a>
                  <label className="inline-flex items-center gap-2 border border-slate-300 dark:border-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer hover:border-red-500">
                    <Upload className="w-4 h-4" />
                    Restore JSON
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleRestoreBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Recent Posts */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-base flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-red-600" />
                  Recent Posts
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("articles")}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Manage All Articles →
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {articles.slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{a.title}</p>
                      <p className="text-xs text-slate-500">
                        {a.category} • {a.author} • {formatDate(a.publishedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs">
                      <span className="font-mono text-slate-500">
                        {a.views.toLocaleString()} views
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          a.status === "published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "articles" && (
          <ArticleManager
            articles={articles}
            categories={categories}
            authors={authors}
            onRefresh={loadAllAdminData}
          />
        )}

        {activeTab === "videos" && (
          <VideoManager
            videos={videos}
            categories={categories}
            onRefresh={loadAllAdminData}
          />
        )}

        {activeTab === "livemedia" && settings && (
          <LiveAndMediaManager
            settings={settings}
            onSaveSettings={async (nextSettings) => {
              await saveSettingsPayload({ settings: nextSettings });
            }}
          />
        )}

        {activeTab === "audience" && (
          <AudienceAndAuthorsManager
            authors={authors}
            subscribers={subscribers}
            onRefresh={loadAllAdminData}
          />
        )}

        {activeTab === "adsense" && adSlots && settings && (
          <AdSenseManager
            adSlots={adSlots}
            settings={settings}
            onSave={async (payload) => {
              await saveSettingsPayload(payload);
            }}
          />
        )}

        {activeTab === "policies" && policies && (
          <PolicyPagesManager
            policies={policies}
            onSavePolicies={async (nextPolicies) => {
              await saveSettingsPayload({ policies: nextPolicies });
            }}
          />
        )}

        {activeTab === "settings" && settings && (
          <SiteSettingsManager
            settings={settings}
            categories={categories}
            onSaveSettings={async (nextSettings) => {
              await saveSettingsPayload({ settings: nextSettings });
            }}
            onRefresh={loadAllAdminData}
          />
        )}

        {activeTab === "security" && settings && (
          <CommentsAndSecurityManager
            comments={comments}
            settings={settings}
            adminEmail={adminUser.email}
            adminName={adminUser.name}
            onSaveSettings={async (nextSettings) => {
              await saveSettingsPayload({ settings: nextSettings });
            }}
            onRefreshComments={loadAllAdminData}
          />
        )}
      </main>
    </div>
  );
}
