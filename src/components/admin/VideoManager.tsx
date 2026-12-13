"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2, Upload, Video, X } from "lucide-react";
import { Category, VideoItem } from "@/types/news";
import { formatDate, getYouTubeThumbnail } from "@/lib/utils";
import { compressImageForUpload } from "@/lib/client-image";

interface VideoFormState {
  id?: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  category: string;
  description: string;
  isFeatured: boolean;
  status: "published" | "draft";
}

const emptyVideoForm = (defaultCat: string): VideoFormState => ({
  title: "",
  videoUrl: "",
  thumbnailUrl: "",
  category: defaultCat || "national",
  description: "",
  isFeatured: false,
  status: "published",
});

export function VideoManager({
  videos,
  categories,
  onRefresh,
}: {
  videos: VideoItem[];
  categories: Category[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<VideoFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleVideoUrlChange = (url: string) => {
    if (!editing) return;
    const ytThumb = getYouTubeThumbnail(url);
    setEditing({
      ...editing,
      videoUrl: url,
      thumbnailUrl: ytThumb || editing.thumbnailUrl,
    });
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setFeedback("");
    try {
      const fd = new FormData();
      fd.append("file", await compressImageForUpload(file));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Image upload failed");
      setEditing({ ...editing, thumbnailUrl: data.url });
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
    try {
      const url = editing.id ? `/api/videos/${editing.id}` : "/api/videos";
      const method = editing.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        await onRefresh();
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete video "${title}"?`)) return;
    await fetch(`/api/videos/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  if (editing) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-black">
            {editing.id ? "Edit Video News" : "Add Video News / YouTube Link"}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Video Title *
            </label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              YouTube URL or Direct MP4 Link * (Auto-fetches YouTube thumbnail)
            </label>
            <input
              type="url"
              required
              value={editing.videoUrl}
              onChange={(e) => handleVideoUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Thumbnail URL (or Upload Custom)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.thumbnailUrl}
                  onChange={(e) =>
                    setEditing({ ...editing, thumbnailUrl: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {uploading && (
                <p className="mt-1 text-xs text-slate-500">Uploading image...</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isFeatured}
                onChange={(e) =>
                  setEditing({ ...editing, isFeatured: e.target.checked })
                }
                className="w-4 h-4 accent-red-600"
              />
              Featured Video
            </label>

            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  status: e.target.value as "published" | "draft",
                })
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          {feedback && (
            <p role="alert" className="text-sm text-red-600">
              {feedback}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
            >
              {saving ? "Saving..." : "Save Video"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black">
            Video Link &amp; Channel Manager
          </h2>
          <p className="text-xs text-slate-500">
            Paste YouTube or MP4 video links with automatic thumbnail fetch
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing(emptyVideoForm(categories[0]?.slug || "national"))
          }
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          Add Video
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
          >
            <div className="relative aspect-video bg-slate-800">
              <img
                src={v.thumbnailUrl || "/images/cover-national.svg"}
                alt={v.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 bg-black/75 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded inline-flex items-center gap-1">
                <Video className="w-3 h-3" />
                {v.videoType}
              </span>
              {v.isFeatured && (
                <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                  Featured
                </span>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-red-600 mb-1">
                  {v.category} • {v.status}
                </p>
                <h3 className="font-bold text-sm line-clamp-2 mb-2">
                  {v.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {formatDate(v.publishedAt)}
                </p>
              </div>
              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: v.id,
                      title: v.title,
                      videoUrl: v.videoUrl,
                      thumbnailUrl: v.thumbnailUrl,
                      category: v.category,
                      description: v.description,
                      isFeatured: v.isFeatured,
                      status: v.status,
                    })
                  }
                  className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(v.id, v.title)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
