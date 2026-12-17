"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Bell,
  CheckCircle2,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { AdSlotConfig, Category, SiteSettings } from "@/types/news";
import { AdSlotRenderer } from "./AdSlotRenderer";
import { SITE_CONTACT } from "@/lib/site-config";

export function SiteFooter({
  settings,
  categories,
  footerAd,
  mobileStickyAd,
}: {
  settings: SiteSettings;
  categories: Category[];
  footerAd?: AdSlotConfig;
  mobileStickyAd?: AdSlotConfig;
}) {
  const [alertEmail, setAlertEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const policyLinks = [
    { slug: "about", label: "About Us" },
    { slug: "contact", label: "Contact Us" },
    { slug: "privacy-policy", label: "Privacy Policy" },
    { slug: "disclaimer", label: "Disclaimer" },
    { slug: "editorial-policy", label: "Editorial Policy" },
    { slug: "terms", label: "Terms & Conditions" },
  ];

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: alertEmail.trim() }),
      });
      if (res.ok) {
        setSubscribed(true);
        setAlertEmail("");
      }
    } catch {
      // ignore
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const contactEmail = settings.contactEmail?.trim() || SITE_CONTACT.email;
  const contactPhone = settings.contactPhone?.trim() || SITE_CONTACT.phone;
  const contactAddress = settings.address?.trim() || SITE_CONTACT.address;
  const socialLinks = {
    ...SITE_CONTACT.socialLinks,
    ...(settings.socialLinks || {}),
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <AdSlotRenderer slot={footerAd} />
      </div>

      <footer className="relative mt-14 bg-[#070B14] text-slate-300 overflow-hidden border-t-4 border-red-600">
        {/* Subtle Editorial Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[220px] rounded-full bg-red-600/10 blur-3xl"
        />

        {/* Top Newsletter & Live Alerts Strip */}
        <div className="relative border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-red-400">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                24×7 Digital Newsroom Dispatch
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-serif text-white tracking-tight">
                Stay Ahead of Every Breaking Headline
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Get morning briefings, market wrap-ups, and verified national
                alerts from {settings.siteName}.
              </p>
            </div>

            {subscribed ? (
              <div className="inline-flex items-center gap-2.5 bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 px-5 py-3 rounded-xl text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                Subscribed! Breaking alerts will arrive in your inbox.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[420px]"
              >
                <div className="relative flex-1">
                  <Bell className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="Enter your email for daily digest..."
                    className="w-full rounded-xl bg-slate-950/90 border border-slate-700/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/30 transition"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-red-600/20 transition whitespace-nowrap"
                >
                  Subscribe Free
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Main 12-Column Editorial Footer Grid */}
        <div className="relative max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand & Desk Contact (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center group">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div className="flex items-center shadow-lg">
                  <span className="bg-red-600 text-white font-black px-3 py-1 rounded-l-md text-xl tracking-tight group-hover:bg-red-500 transition">
                    VWEB
                  </span>
                  <span className="bg-white text-slate-950 font-black px-3 py-1 rounded-r-md text-xl tracking-tight">
                    NEWS
                  </span>
                </div>
              )}
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {settings.tagline}
            </p>

            <div className="space-y-2.5 text-xs text-slate-400 pt-1">
              {contactAddress && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{contactAddress}</span>
                </div>
              )}
              {contactEmail && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-red-500 shrink-0" />
                  <a
                    href={`mailto:${contactEmail}`}
                    className="hover:text-white transition"
                  >
                    {contactEmail}
                  </a>
                </div>
              )}
              {contactPhone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-red-500 shrink-0" />
                  <a href={`tel:${contactPhone}`} className="hover:text-white transition">
                    {contactPhone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* News Sections (3 cols) */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-black uppercase text-xs tracking-widest pb-2.5 mb-4 border-b border-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-600 rounded-full" />
              News Sections
            </h3>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-y-2.5 gap-x-4 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-red-500 group-hover:translate-x-0.5 transition" />
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/videos"
                  className="group inline-flex items-center gap-1.5 text-red-400 hover:text-red-300 font-semibold transition"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  Video Channel
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & AdSense Compliance (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-black uppercase text-xs tracking-widest pb-2.5 mb-4 border-b border-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-600 rounded-full" />
              Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              {policyLinks.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={p.slug === "terms" ? "/policy/terms" : `/${p.slug}`}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-red-500 group-hover:translate-x-0.5 transition" />
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Newsroom Portal Card (3 cols) */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="text-white font-black uppercase text-xs tracking-widest pb-2.5 mb-4 border-b border-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-600 rounded-full" />
              Follow VWEB NEWS
            </h3>

            <div className="flex flex-wrap gap-2">
              {Object.entries(socialLinks)
                .filter(([, url]) => Boolean(url && url.trim()))
                .map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-red-500/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 capitalize transition shadow-sm"
                  >
                    {network}
                  </a>
                ))}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Editorial &amp; Ad Control
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Publish stories, manage YouTube bulletins, and configure AdSense
                slots from the secure desk.
              </p>
              <Link
                href="/admin"
                className="inline-flex items-center justify-center w-full text-xs bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl transition shadow shadow-red-600/20"
              >
                Newsroom Admin Login
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back-to-Top Bar */}
        <div className="relative border-t border-slate-800/90 bg-black/40">
          <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p className="text-center sm:text-left">{settings.footerText}</p>
            <div className="flex items-center gap-4 shrink-0">
              <Link
                href="/ads.txt"
                className="hover:text-slate-300 transition font-mono"
              >
                ads.txt
              </Link>
              <Link
                href="/privacy-policy"
                className="hover:text-slate-300 transition"
              >
                Privacy
              </Link>
              <Link
                href="/policy/terms"
                className="hover:text-slate-300 transition"
              >
                Terms
              </Link>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-red-500/60 text-slate-300 hover:text-white font-semibold transition"
              >
                Top
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Ad */}
      {mobileStickyAd?.enabled && mobileStickyAd.code?.trim() && (
        <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-1">
          <AdSlotRenderer slot={mobileStickyAd} className="!my-0" />
        </div>
      )}
    </>
  );
}
