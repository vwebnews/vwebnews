"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Copy,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Article, AuthorProfile, Category } from "@/types/news";
import { formatDate, slugify } from "@/lib/utils";
import { compressImageForUpload } from "@/lib/client-image";
import { RichTextEditor } from "./RichTextEditor";

interface ArticleFormState {
  id?: string;
  title: string;
  slug: string;
  category: string;
  subCategory: string;
  tags: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  author: string;
  isBreaking: boolean;
  isFeatured: boolean;
  status: "draft" | "published";
  scheduledAt: string;
  seoTitle: string;
  seoDescription: string;
}

const emptyForm = (defaultCat: string): ArticleFormState => ({
  title: "",
  slug: "",
  category: defaultCat || "national",
  subCategory: "",
  tags: "",
  excerpt: "",
  content: "<p>Write your full news report here...</p>",
  featuredImage: "",
  author: "VWEB Desk",
  isBreaking: false,
  isFeatured: false,
  status: "published",
  scheduledAt: "",
  seoTitle: "",
  seoDescription: "",
});

export function ArticleManager({
  articles,
  categories,
  authors = [],
  onRefresh,
}: {
  articles: Article[];
  categories: Category[];
  authors?: AuthorProfile[];
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<ArticleFormState | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<{ name: string; url: string }[]>(
    []
  );

  const filtered = articles.filter((a) => {
    if (filterCategory && a.category !== filterCategory) return false;
    if (filterStatus && a.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const openCreate = () => {
    setSlugLocked(false);
    setFeedback("");
    setEditing(emptyForm(categories[0]?.slug || "national"));
  };

  const openEdit = (article: Article) => {
    setSlugLocked(true);
    setFeedback("");
    const localSched = article.scheduledAt
      ? new Date(article.scheduledAt).toISOString().slice(0, 16)
      : "";
    setEditing({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category,
      subCategory: article.subCategory || "",
      tags: article.tags.join(", "),
      excerpt: article.excerpt,
      content: article.content,
      featuredImage: article.featuredImage,
      author: article.author,
      isBreaking: article.isBreaking,
      isFeatured: article.isFeatured,
      status: article.status,
      scheduledAt: localSched,
      seoTitle: article.seoTitle || "",
      seoDescription: article.seoDescription || "",
    });
  };

  const openMediaPicker = async () => {
    const res = await fetch("/api/media");
    if (res.ok) {
      const data = await res.json();
      setMediaAssets(data.files || []);
    }
    setMediaPickerOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", await compressImageForUpload(file));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed");
      }
      setEditing({ ...editing, featuredImage: data.url });
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Image upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback("");
    try {
      const isUpdate = Boolean(editing.id);
      const url = isUpdate ? `/api/articles/${editing.id}` : "/api/articles";
      const method = isUpdate ? "PATCH" : "POST";
      const payload = {
        ...editing,
        scheduledAt: editing.scheduledAt
          ? new Date(editing.scheduledAt).toISOString()
          : undefined,
      };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Failed to save article");
        return;
      }
      await onRefresh();
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete article "${title}"?`)) return;
    await fetch(`/api/articles/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  const handleDuplicate = async (id: string) => {
    await fetch("/api/articles/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", id }),
    });
    await onRefresh();
  };

  const handleBulkAction = async (action: string) => {
    if (selectedIds.length === 0) return;
    if (
      action === "delete" &&
      !window.confirm(`Delete ${selectedIds.length} selected articles?`)
    ) {
      return;
    }
    await fetch("/api/articles/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    setSelectedIds([]);
    await onRefresh();
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((a) => a.id));
    }
  };

  if (editing) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-black">
            {editing.id ? "Edit News Article" : "Publish New Article"}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase mb-1.5">
                Headline / Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: slugLocked ? editing.slug : slugify(title),
                  });
                }}
                placeholder="Enter compelling headline..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                URL Slug (auto-generated + editable)
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setEditing({ ...editing, slug: slugify(e.target.value) });
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Sub-Category
              </label>
              <input
                type="text"
                value={editing.subCategory}
                onChange={(e) =>
                  setEditing({ ...editing, subCategory: e.target.value })
                }
                placeholder="e.g. Parliament, Cricket, AI"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={editing.tags}
                onChange={(e) =>
                  setEditing({ ...editing, tags: e.target.value })
                }
                placeholder="Breaking, Economy, India"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Author Name
              </label>
              <input
                type="text"
                list="vweb-authors-list"
                value={editing.author}
                onChange={(e) =>
                  setEditing({ ...editing, author: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm outline-none"
              />
              <datalist id="vweb-authors-list">
                {authors.map((a) => (
                  <option key={a.id} value={a.name} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5">
                  Publish Status
                </label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as "draft" | "published",
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5">
                  Schedule (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={editing.scheduledAt}
                  onChange={(e) =>
                    setEditing({ ...editing, scheduledAt: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-2.5 py-2 text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* Featured Image URL + Upload + Media Library Picker */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="md:col-span-8 space-y-2">
              <label className="block text-xs font-bold uppercase">
                Featured Image (URL, Local Upload, or Media Library)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={editing.featuredImage}
                  onChange={(e) =>
                    setEditing({ ...editing, featuredImage: e.target.value })
                  }
                  placeholder="/images/cover-national.svg or https://..."
                  className="flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {uploading ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={openMediaPicker}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold hover:border-red-500"
                >
                  <ImageIcon className="w-4 h-4" />
                  Media Library
                </button>
              </div>
            </div>
            <div className="md:col-span-4">
              <img
                src={editing.featuredImage || "/images/cover-national.svg"}
                alt="Preview"
                className="w-full h-24 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Summary / Excerpt
            </label>
            <textarea
              rows={2}
              value={editing.excerpt}
              onChange={(e) =>
                setEditing({ ...editing, excerpt: e.target.value })
              }
              placeholder="Short 1-2 sentence summary shown on cards and hero..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Article Content (Rich Text Editor)
            </label>
            <RichTextEditor
              value={editing.content}
              onChange={(html) => setEditing({ ...editing, content: html })}
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isBreaking}
                onChange={(e) =>
                  setEditing({ ...editing, isBreaking: e.target.checked })
                }
                className="w-4 h-4 accent-red-600"
              />
              <span className="text-sm font-bold">
                Breaking News Ticker (ON/OFF)
              </span>
            </label>

            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isFeatured}
                onChange={(e) =>
                  setEditing({ ...editing, isFeatured: e.target.checked })
                }
                className="w-4 h-4 accent-red-600"
              />
              <span className="text-sm font-bold">
                Featured Hero Lead Story (ON/OFF)
              </span>
            </label>
          </div>

          {/* SEO */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                SEO Meta Title
              </label>
              <input
                type="text"
                value={editing.seoTitle}
                onChange={(e) =>
                  setEditing({ ...editing, seoTitle: e.target.value })
                }
                placeholder="Defaults to article title"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={editing.seoDescription}
                onChange={(e) =>
                  setEditing({ ...editing, seoDescription: e.target.value })
                }
                placeholder="Defaults to excerpt"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2 text-sm outline-none"
              />
            </div>
          </div>

          {feedback && (
            <p className="text-sm font-semibold text-red-600">{feedback}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition"
            >
              {uploading
                ? "Uploading image..."
                : saving
                  ? "Saving..."
                  : editing.id
                    ? "Update Article"
                    : "Publish Article"}
            </button>
          </div>
        </form>

        {/* Media Library Picker Modal */}
        {mediaPickerOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
            onClick={() => setMediaPickerOpen(false)}
          >
            <div
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Select from Media Library</h3>
                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(false)}
                  className="p-1.5 rounded bg-slate-100 dark:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {mediaAssets.map((m) => (
                  <button
                    key={m.url}
                    type="button"
                    onClick={() => {
                      setEditing({ ...editing, featuredImage: m.url });
                      setMediaPickerOpen(false);
                    }}
                    className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-red-600 text-left"
                  >
                    <img
                      src={m.url}
                      alt={m.name}
                      className="w-full h-24 object-cover"
                    />
                    <p className="p-2 text-[11px] font-semibold truncate">
                      {m.name}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">News &amp; Article Manager</h2>
          <p className="text-xs text-slate-500">
            Create, schedule, clone, bulk-edit, or publish stories
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow transition"
        >
          <Plus className="w-4 h-4" />
          New Article
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, tags..."
            className="bg-transparent text-sm w-full outline-none"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-transparent"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-transparent"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white px-4 py-3 rounded-2xl text-xs font-bold">
          <span>{selectedIds.length} article(s) selected</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleBulkAction("publish")}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => handleBulkAction("draft")}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700"
            >
              Move to Draft
            </button>
            <button
              type="button"
              onClick={() => handleBulkAction("breaking_on")}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700"
            >
              Breaking ON
            </button>
            <button
              type="button"
              onClick={() => handleBulkAction("breaking_off")}
              className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              Breaking OFF
            </button>
            <button
              type="button"
              onClick={() => handleBulkAction("delete")}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={
                    filtered.length > 0 && selectedIds.length === filtered.length
                  }
                  onChange={toggleSelectAll}
                  className="accent-red-600"
                />
              </th>
              <th className="px-4 py-3">Article</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((art) => (
              <tr
                key={art.id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(art.id)}
                    onChange={(e) => {
                      setSelectedIds((prev) =>
                        e.target.checked
                          ? [...prev, art.id]
                          : prev.filter((id) => id !== art.id)
                      );
                    }}
                    className="accent-red-600"
                  />
                </td>
                <td className="px-4 py-3 max-w-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={art.featuredImage || "/images/cover-national.svg"}
                      alt=""
                      className="w-14 h-10 rounded object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold truncate">{art.title}</p>
                      <p className="text-xs text-slate-500">
                        {art.author} • {formatDate(art.publishedAt)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize font-medium">
                  {art.category}
                </td>
                <td className="px-4 py-3 space-x-1">
                  {art.isFeatured && (
                    <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">
                      HERO
                    </span>
                  )}
                  {art.isBreaking && (
                    <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded">
                      BREAKING
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      art.status === "published"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {art.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {art.views.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      href={`/article/${art.slug}`}
                      target="_blank"
                      className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                      title="View Live"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(art.id)}
                      className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                      title="Clone / Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(art)}
                      className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-950 text-blue-600"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(art.id, art.title)}
                      className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-950 text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
