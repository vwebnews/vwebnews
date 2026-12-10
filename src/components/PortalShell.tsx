import React from "react";
import { AdSlotConfig, Article, Category, SiteSettings } from "@/types/news";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { GlobalScripts } from "./GlobalScripts";
import { AdSlotRenderer } from "./AdSlotRenderer";

export function PortalShell({
  settings,
  categories,
  breakingNews,
  adSlots,
  activeCategory,
  children,
}: {
  settings: SiteSettings;
  categories: Category[];
  breakingNews: Article[];
  adSlots: Record<string, AdSlotConfig>;
  activeCategory?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <GlobalScripts
        headerScripts={settings.globalHeaderScripts}
        footerScripts={settings.globalFooterScripts}
        googleVerificationMeta={settings.googleVerificationMeta}
        accentColor={settings.accentColor}
        defaultTheme={settings.defaultTheme}
      />
      <SiteHeader
        settings={settings}
        categories={categories}
        breakingNews={breakingNews}
        activeCategory={activeCategory}
      />

      {/* Header Banner Ad Slot */}
      <div className="max-w-7xl mx-auto w-full px-4">
        <AdSlotRenderer slot={adSlots.headerBanner} />
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      <SiteFooter
        settings={settings}
        categories={categories}
        footerAd={adSlots.footerBanner}
        mobileStickyAd={adSlots.mobileSticky}
      />
    </div>
  );
}
