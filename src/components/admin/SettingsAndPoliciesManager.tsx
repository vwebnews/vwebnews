"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  FileText,
  KeyRound,
  Mail,
  MessageSquare,
  Palette,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AccentColor,
  Category,
  CommentItem,
  PolicyPage,
  SiteSettings,
} from "@/types/news";
import { slugify } from "@/lib/utils";
import { RichTextEditor } from "./RichTextEditor";

export function SiteSettingsManager({
  settings,
  categories,
  onSaveSettings,
  onRefresh,
}: {
  settings: SiteSettings;
  categories: Category[];
  onSaveSettings: (s: SiteSettings) => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [catList, setCatList] = useState<Category[]>(categories);
  const [newCatName, setNewCatName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    setCatList(categories);
  }, [categories]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm({ ...form, logoUrl: data.url });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
      await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories: catList }),
      });
      await onRefresh();
      setMsg("Site settings & navigation updated!");
      setTimeout(() => setMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName.trim(),
        slug: slugify(newCatName.trim()),
        order: catList.length + 1,
        showInNav: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCatList([...catList, data.category]);
      setNewCatName("");
      await onRefresh();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setCatList(catList.filter((c) => c.id !== id));
    await onRefresh();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black">
            Site Settings &amp; Navigation Manager
          </h2>
          <p className="text-xs text-slate-500">
            Configure branding, footer contact email &amp; details, social links,
            breaking ticker, and navigation.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Website Name
          </label>
          <input
            type="text"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Tagline
          </label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase mb-1">
            Custom Logo URL (Leave blank for crisp VWEB NEWS badge)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="/uploads/logo.png or https://..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Logo
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase mb-1">
            Footer Copyright Text
          </label>
          <input
            type="text"
            value={form.footerText}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.breakingTickerEnabled}
              onChange={(e) =>
                setForm({ ...form, breakingTickerEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-red-600"
            />
            Show Red Breaking News Ticker Bar Globally
          </label>
        </div>
      </div>

      {/* Footer Contact Details & Social Links */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Mail className="w-4 h-4 text-red-600" />
          Footer Contact Details &amp; Social Links
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Public Contact Email (Footer)
            </label>
            <input
              type="email"
              value={form.contactEmail || ""}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              placeholder="e.g. vwebnews@gmail.com"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Contact Phone (Optional)
            </label>
            <input
              type="text"
              value={form.contactPhone || ""}
              onChange={(e) =>
                setForm({ ...form, contactPhone: e.target.value })
              }
              placeholder="e.g. +91 98765 43210"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase mb-1">
              Newsroom Address (Optional)
            </label>
            <input
              type="text"
              value={form.address || ""}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g. Mumbai, Maharashtra, India"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          {(
            [
              ["facebook", "Facebook URL"],
              ["twitter", "X / Twitter URL"],
              ["youtube", "YouTube URL"],
              ["instagram", "Instagram URL"],
              ["whatsapp", "WhatsApp Channel URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-bold uppercase mb-1">
                {label}
              </label>
              <input
                type="url"
                value={form.socialLinks?.[key] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: {
                      facebook: form.socialLinks?.facebook || "",
                      twitter: form.socialLinks?.twitter || "",
                      youtube: form.socialLinks?.youtube || "",
                      instagram: form.socialLinks?.instagram || "",
                      whatsapp: form.socialLinks?.whatsapp || "",
                      [key]: e.target.value,
                    },
                  })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Appearance & Layout Customizer */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Palette className="w-4 h-4 text-red-600" />
          Appearance &amp; Homepage Layout Customizer
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Primary Brand Accent
            </label>
            <select
              value={form.accentColor || "red"}
              onChange={(e) =>
                setForm({
                  ...form,
                  accentColor: e.target.value as AccentColor,
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="red">Editorial Crimson (Red)</option>
              <option value="blue">Broadcast Royal Blue</option>
              <option value="emerald">Business Emerald</option>
              <option value="amber">Gold / Saffron</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Default Theme Mode
            </label>
            <select
              value={form.defaultTheme || "system"}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultTheme: e.target.value as "light" | "dark" | "system",
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="system">Auto (System Preference)</option>
              <option value="light">Light Mode Default</option>
              <option value="dark">Dark Mode Default</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Most Read Sidebar Count
            </label>
            <input
              type="number"
              min={3}
              max={10}
              value={form.mostReadCount || 5}
              onChange={(e) =>
                setForm({
                  ...form,
                  mostReadCount: Number(e.target.value) || 5,
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.showVideoSectionOnHome !== false}
                onChange={(e) =>
                  setForm({
                    ...form,
                    showVideoSectionOnHome: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-red-600"
              />
              Show Videos on Home
            </label>
          </div>
        </div>
      </div>

      {/* Categories & Navigation Manager */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="font-bold text-base">
          Categories &amp; Top Navigation Menu
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New Category Name (e.g. World, Lifestyle)..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="inline-flex items-center gap-1.5 bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>

        <div className="space-y-2">
          {catList.map((cat, idx) => (
            <div
              key={cat.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={cat.order}
                  onChange={(e) => {
                    const next = [...catList];
                    next[idx] = { ...cat, order: Number(e.target.value) };
                    setCatList(next);
                  }}
                  className="w-14 rounded border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs text-center bg-transparent"
                  title="Order"
                />
                <div>
                  <p className="font-bold text-sm">{cat.name}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    /category/{cat.slug}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cat.showInNav}
                    onChange={(e) => {
                      const next = [...catList];
                      next[idx] = { ...cat, showInNav: e.target.checked };
                      setCatList(next);
                    }}
                    className="accent-red-600"
                  />
                  Show in Header
                </label>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

export function PolicyPagesManager({
  policies,
  onSavePolicies,
}: {
  policies: Record<string, PolicyPage>;
  onSavePolicies: (p: Record<string, PolicyPage>) => Promise<void>;
}) {
  const slugs = Object.keys(policies);
  const [activeSlug, setActiveSlug] = useState(slugs[0] || "about");
  const [localPolicies, setLocalPolicies] =
    useState<Record<string, PolicyPage>>(policies);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const current = localPolicies[activeSlug];

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePolicies(localPolicies);
      setMsg(`Saved "${current.title}"!`);
      setTimeout(() => setMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <FileText className="w-5 h-5 text-red-600" />
            AdSense Compliance &amp; Policy Pages Editor
          </h2>
          <p className="text-xs text-slate-500">
            Edit About Us, Contact Us, Privacy Policy, Disclaimer, Editorial
            Policy &amp; Terms &amp; Conditions.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Policy Page"}
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {slugs.map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => setActiveSlug(slug)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSlug === slug
                ? "bg-red-600 text-white"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500"
            }`}
          >
            {localPolicies[slug].title}
          </button>
        ))}
      </div>

      {current && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Page Title
            </label>
            <input
              type="text"
              value={current.title}
              onChange={(e) =>
                setLocalPolicies({
                  ...localPolicies,
                  [activeSlug]: { ...current, title: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2 text-sm font-bold"
            />
          </div>
          <RichTextEditor
            value={current.content}
            onChange={(html) =>
              setLocalPolicies({
                ...localPolicies,
                [activeSlug]: { ...current, content: html },
              })
            }
          />
        </div>
      )}
    </div>
  );
}

export function CommentsAndSecurityManager({
  comments,
  settings,
  adminEmail,
  adminName,
  onSaveSettings,
  onRefreshComments,
}: {
  comments: CommentItem[];
  settings: SiteSettings;
  adminEmail: string;
  adminName: string;
  onSaveSettings: (s: SiteSettings) => Promise<void>;
  onRefreshComments: () => Promise<void>;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState(adminEmail);
  const [newName, setNewName] = useState(adminName);
  const [secMsg, setSecMsg] = useState("");
  const [isUpdatingCredentials, setIsUpdatingCredentials] = useState(false);
  const [commentFilter, setCommentFilter] = useState<"all" | "pending" | "approved">("all");

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecMsg("");
    setIsUpdatingCredentials(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          newEmail,
          newName,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSecMsg("Admin credentials updated successfully!");
        setCurrentPassword("");
        setNewPassword("");
      } else {
        setSecMsg(data.error || "Failed to update password");
      }
    } catch {
      setSecMsg("Unable to reach the server. Please try again.");
    } finally {
      setIsUpdatingCredentials(false);
    }
  };

  const handleModerate = async (id: string, status: "approved" | "pending") => {
    await fetch("/api/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onRefreshComments();
  };

  const handleDeleteComment = async (id: string) => {
    await fetch(`/api/comments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await onRefreshComments();
  };

  const filteredComments = comments.filter((c) =>
    commentFilter === "all" ? true : c.status === commentFilter
  );
  const pendingCount = comments.filter((c) => c.status === "pending").length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Password Change */}
      <form
        onSubmit={handlePasswordChange}
        className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 h-fit"
      >
        <h3 className="text-lg font-black flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-red-600" />
          Admin Credentials &amp; Password
        </h3>

        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Admin Name
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Admin Email
          </label>
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Current Password *
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            New Password (min 6 chars)
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Leave blank to keep existing password"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
          />
        </div>
        {secMsg && (
          <p className="text-xs font-bold text-red-600">{secMsg}</p>
        )}
        <button
          type="submit"
          disabled={isUpdatingCredentials}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-2.5 rounded-xl transition"
        >
          {isUpdatingCredentials ? "Updating..." : "Update Admin Security"}
        </button>
      </form>

      {/* Comments Moderation */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-black flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-red-600" />
            Reader Comments ({comments.length})
            {pendingCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full">
                {pendingCount} Pending
              </span>
            )}
          </h3>

          <select
            value={settings.commentModerationMode || "auto"}
            onChange={(e) =>
              onSaveSettings({
                ...settings,
                commentModerationMode: e.target.value as "auto" | "manual",
              })
            }
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs font-bold"
          >
            <option value="auto">Auto-Approve Comments</option>
            <option value="manual">Manual Review Queue</option>
          </select>
        </div>

        <div className="flex gap-2 text-xs font-bold">
          {(["all", "pending", "approved"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setCommentFilter(f)}
              className={`px-3 py-1.5 rounded-lg capitalize ${
                commentFilter === f
                  ? "bg-red-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-3 max-h-[450px] overflow-y-auto">
          {filteredComments.length === 0 ? (
            <p className="text-sm text-slate-500">No matching comments.</p>
          ) : (
            filteredComments.map((c) => (
              <div
                key={c.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold">
                      {c.name}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({c.email || "no email"})
                      </span>
                    </p>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        c.status === "approved"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {c.content}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {c.status !== "approved" && (
                    <button
                      type="button"
                      onClick={() => handleModerate(c.id, "approved")}
                      className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                      title="Approve Comment"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Delete Comment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
