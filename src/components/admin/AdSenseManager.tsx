"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Megaphone, Save } from "lucide-react";
import { AdSlotConfig, AdSlotKey, SiteSettings } from "@/types/news";

export function AdSenseManager({
  adSlots,
  settings,
  onSave,
}: {
  adSlots: Record<AdSlotKey, AdSlotConfig>;
  settings: SiteSettings;
  onSave: (payload: {
    adSlots: Record<AdSlotKey, AdSlotConfig>;
    settings: SiteSettings;
  }) => Promise<void>;
}) {
  const [slots, setSlots] = useState<Record<AdSlotKey, AdSlotConfig>>(adSlots);
  const [localSettings, setLocalSettings] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSlotChange = (
    key: AdSlotKey,
    field: "enabled" | "code",
    value: boolean | string
  ) => {
    setSlots((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await onSave({ adSlots: slots, settings: localSettings });
      setSavedMsg("AdSense slots, scripts, and ads.txt saved!");
      setTimeout(() => setSavedMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-red-600" />
            Google AdSense &amp; Ad Snippet Controller
          </h2>
          <p className="text-xs text-slate-500">
            No code needed: paste Google AdSense HTML/JS snippets, toggle slots
            ON/OFF, and edit ads.txt live.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow transition"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save All Ad Settings"}
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-xl text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      {/* Individual Ad Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {(Object.keys(slots) as AdSlotKey[]).map((key) => {
          const slot = slots[key];
          return (
            <div
              key={key}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm">{slot.label}</h3>
                  <p className="text-xs text-slate-500">{slot.description}</p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={slot.enabled}
                    onChange={(e) =>
                      handleSlotChange(key, "enabled", e.target.checked)
                    }
                    className="w-4 h-4 accent-red-600"
                  />
                  <span
                    className={`text-xs font-black px-2 py-0.5 rounded ${
                      slot.enabled
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {slot.enabled ? "ON" : "OFF"}
                  </span>
                </label>
              </div>

              <textarea
                rows={4}
                value={slot.code}
                onChange={(e) => handleSlotChange(key, "code", e.target.value)}
                placeholder="Paste Google AdSense <ins> + <script> or custom HTML ad banner code..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          );
        })}
      </div>

      {/* Global Scripts, SEO Feeds & ads.txt */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-black">
            Global Verification Scripts, SEO Feeds, robots.txt &amp; ads.txt
          </h3>
          <div className="flex flex-wrap gap-3 text-xs font-bold">
            <Link
              href="/sitemap.xml"
              target="_blank"
              className="inline-flex items-center gap-1 text-red-600 hover:underline"
            >
              /sitemap.xml <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/rss.xml"
              target="_blank"
              className="inline-flex items-center gap-1 text-red-600 hover:underline"
            >
              /rss.xml <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/robots.txt"
              target="_blank"
              className="inline-flex items-center gap-1 text-red-600 hover:underline"
            >
              /robots.txt <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/ads.txt"
              target="_blank"
              className="inline-flex items-center gap-1 text-red-600 hover:underline"
            >
              /ads.txt <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase mb-1.5">
            Google Search Console Verification Code (meta content token)
          </label>
          <input
            type="text"
            value={localSettings.googleVerificationMeta || ""}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                googleVerificationMeta: e.target.value,
              })
            }
            placeholder="Paste verification code token (e.g. abc123xyz...)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 font-mono text-xs outline-none"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Global Header Scripts (AdSense Auto-Ads / Google Analytics / Meta Verification)
            </label>
            <textarea
              rows={5}
              value={localSettings.globalHeaderScripts}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  globalHeaderScripts: e.target.value,
                })
              }
              placeholder="<script async src='https://pagead2.googlesyndication.com/...'></script>"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Global Footer Scripts (Tracking / Custom Widgets)
            </label>
            <textarea
              rows={5}
              value={localSettings.globalFooterScripts}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  globalFooterScripts: e.target.value,
                })
              }
              placeholder="<script>/* Footer custom scripts */</script>"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              ads.txt Content (Served live at /ads.txt)
            </label>
            <textarea
              rows={5}
              value={localSettings.adsTxt}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, adsTxt: e.target.value })
              }
              placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              robots.txt Content (Served live at /robots.txt)
            </label>
            <textarea
              rows={5}
              value={localSettings.robotsTxt || ""}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, robotsTxt: e.target.value })
              }
              placeholder="User-agent: *&#10;Allow: /"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
