"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Moon,
  PlayCircle,
  Radio,
  Search,
  ShieldCheck,
  Sun,
  Tv,
  X,
} from "lucide-react";
import { Article, Category, SiteSettings } from "@/types/news";
import { useTheme } from "./ThemeProvider";
import { extractYouTubeId } from "@/lib/utils";
import { PwaInstallButton } from "./PwaInstallButton";

export function SiteHeader({
  settings,
  categories,
  breakingNews,
  activeCategory,
}: {
  settings: SiteSettings;
  categories: Category[];
  breakingNews: Article[];
  activeCategory?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [nowText, setNowText] = useState<string>("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveTvOpen, setLiveTvOpen] = useState(false);
  const uniqueBreakingNews = Array.from(
    new Map(
      breakingNews
        .filter((item) => item.title.trim())
        .map((item) => [
          item.title.trim().replace(/\s+/g, " ").toLocaleLowerCase("en-IN"),
          item,
        ])
    ).values()
  );

  useEffect(() => {
    const update = () => {
      setNowText(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
          timeZoneName: "short",
        }).format(new Date())
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Top Utility Bar */}
      <div className="bg-slate-900 dark:bg-black text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-red-400 font-semibold">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              LIVE EDITION
            </span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="text-slate-300 font-mono text-[11px] sm:text-xs">
              {nowText || "IST"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {settings.liveTvEnabled && settings.liveTvUrl && (
              <button
                type="button"
                onClick={() => setLiveTvOpen(true)}
                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-2.5 py-0.5 rounded text-[11px] font-bold transition shadow-sm"
              >
                <Tv className="w-3 h-3" />
                LIVE TV
              </button>
            )}
            <Link
              href="/videos"
              className="hidden sm:inline-flex items-center gap-1 text-slate-300 hover:text-white transition"
            >
              <PlayCircle className="w-3.5 h-3.5 text-red-500" />
              Watch Live &amp; Videos
            </Link>
            <PwaInstallButton />
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-100 px-2.5 py-0.5 rounded text-[11px] font-medium transition"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Admin Panel
            </Link>
          </div>
        </div>
      </div>

      {/* Main Brand & Search Row */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <div className="flex items-center">
                <span className="bg-red-600 text-white font-black px-2.5 py-1 rounded-l text-lg sm:text-xl tracking-tight group-hover:bg-red-700 transition">
                  VWEB
                </span>
                <span className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black px-2.5 py-1 rounded-r text-lg sm:text-xl tracking-tight">
                  NEWS
                </span>
              </div>
            )}
            <span className="hidden md:block text-xs text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-3 max-w-[200px] leading-tight">
              {settings.tagline}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1.5 w-64 focus-within:ring-2 focus-within:ring-red-500"
          >
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search breaking news, topics..."
              className="bg-transparent text-sm w-full outline-none placeholder:text-slate-400"
            />
          </form>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="md:hidden p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Dark/Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
            aria-label="Toggle Dark or Light Mode"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2"
          >
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search news..."
              className="bg-transparent text-sm w-full outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded ml-2"
            >
              Go
            </button>
          </form>
        </div>
      )}

      {/* Category Navigation Bar */}
      <nav className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <ul className="hidden lg:flex items-center gap-1 overflow-x-auto py-1.5 text-sm font-semibold">
            <li>
              <Link
                href="/"
                className={`px-3 py-1.5 rounded-md whitespace-nowrap transition ${
                  !activeCategory
                    ? "bg-red-600 text-white"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                Home
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.slug}`}
                  className={`px-3 py-1.5 rounded-md whitespace-nowrap transition ${
                    activeCategory === cat.slug
                      ? "bg-red-600 text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/videos"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md whitespace-nowrap transition ${
                  activeCategory === "videos"
                    ? "bg-red-600 text-white"
                    : "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                }`}
              >
                <PlayCircle className="w-4 h-4" />
                Videos
              </Link>
            </li>
          </ul>

          {/* Mobile Drawer Nav */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-1.5 text-sm font-semibold">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded bg-slate-100 dark:bg-slate-800"
              >
                Home
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {cat.name}
                </Link>
              ))}
              <Link
                href="/videos"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded text-red-600 font-bold hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                Videos
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Breaking News Ticker */}
      {settings.breakingTickerEnabled && uniqueBreakingNews.length > 0 && (
        <div className="bg-red-600 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 flex items-center h-9">
            <span className="bg-slate-950 text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded mr-3 shrink-0 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              BREAKING
            </span>
            <div className="overflow-hidden flex-1 relative">
              <div className="ticker-track flex items-center whitespace-nowrap animate-ticker w-max">
                {uniqueBreakingNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/article/${item.slug}`}
                    className="text-xs sm:text-sm font-semibold hover:underline mx-6 inline-flex items-center gap-2"
                  >
                    <span className="text-red-200">•</span>
                    <span>{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live TV Stream Modal */}
      {liveTvOpen && settings.liveTvUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLiveTvOpen(false)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="bg-red-600 text-white text-[11px] font-black px-2.5 py-1 rounded uppercase animate-pulse">
                  LIVE NOW
                </span>
                <h3 className="text-base sm:text-lg font-bold">
                  {settings.liveTvTitle || "VWEB NEWS Live Broadcast"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLiveTvOpen(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                aria-label="Close Live TV"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {(() => {
              const ytId = extractYouTubeId(settings.liveTvUrl);
              if (ytId) {
                return (
                  <iframe
                    className="w-full aspect-video rounded-xl"
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                    title={settings.liveTvTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                );
              }
              return (
                <video
                  src={settings.liveTvUrl}
                  controls
                  autoPlay
                  className="w-full aspect-video rounded-xl bg-black"
                />
              );
            })()}
          </div>
        </div>
      )}
    </header>
  );
}
