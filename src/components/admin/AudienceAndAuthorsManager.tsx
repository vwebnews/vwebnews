"use client";

import React, { useState } from "react";
import {
  Download,
  Edit3,
  Mail,
  Plus,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import { AuthorProfile, SubscriberItem } from "@/types/news";
import { formatDateTime } from "@/lib/utils";

export function AudienceAndAuthorsManager({
  authors,
  subscribers,
  onRefresh,
}: {
  authors: AuthorProfile[];
  subscribers: SubscriberItem[];
  onRefresh: () => Promise<void>;
}) {
  const [editingAuthor, setEditingAuthor] = useState<Partial<AuthorProfile> | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingAuthor) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setEditingAuthor({ ...editingAuthor, avatarUrl: data.url });
    }
  };

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAuthor?.name?.trim()) return;
    setSaving(true);
    try {
      const method = editingAuthor.id ? "PATCH" : "POST";
      const res = await fetch("/api/authors", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingAuthor),
      });
      if (res.ok) {
        await onRefresh();
        setEditingAuthor(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAuthor = async (id: string, name: string) => {
    if (!window.confirm(`Remove author profile "${name}"?`)) return;
    await fetch(`/api/authors?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await onRefresh();
  };

  const handleDeleteSubscriber = async (id: string) => {
    await fetch(`/api/subscribers?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* Authors & Reporters Directory */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-red-600" />
              Authors &amp; Reporters Directory (E-E-A-T)
            </h2>
            <p className="text-xs text-slate-500">
              Journalist bios automatically display on matching article pages to
              boost reader trust &amp; AdSense E-E-A-T credibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingAuthor({
                name: "",
                role: "Staff Correspondent",
                bio: "",
                avatarUrl: "",
                email: "",
                twitter: "",
              })
            }
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-4 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            Add Reporter
          </button>
        </div>

        {editingAuthor && (
          <form
            onSubmit={handleSaveAuthor}
            className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingAuthor.id ? "Edit Reporter Profile" : "New Reporter"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingAuthor(null)}
                className="p-1.5 rounded bg-slate-200 dark:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={editingAuthor.name || ""}
                onChange={(e) =>
                  setEditingAuthor({ ...editingAuthor, name: e.target.value })
                }
                placeholder="Full Name (must match article Author Name) *"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={editingAuthor.role || ""}
                onChange={(e) =>
                  setEditingAuthor({ ...editingAuthor, role: e.target.value })
                }
                placeholder="Role / Designation (e.g. Senior Editor)"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
              <input
                type="email"
                value={editingAuthor.email || ""}
                onChange={(e) =>
                  setEditingAuthor({ ...editingAuthor, email: e.target.value })
                }
                placeholder="Newsroom Email"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingAuthor.avatarUrl || ""}
                  onChange={(e) =>
                    setEditingAuthor({
                      ...editingAuthor,
                      avatarUrl: e.target.value,
                    })
                  }
                  placeholder="Avatar Photo URL"
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={2}
                value={editingAuthor.bio || ""}
                onChange={(e) =>
                  setEditingAuthor({ ...editingAuthor, bio: e.target.value })
                }
                placeholder="Short journalist bio..."
                className="md:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2 rounded-xl"
              >
                {saving ? "Saving..." : "Save Reporter"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {authors.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                {a.avatarUrl ? (
                  <img
                    src={a.avatarUrl}
                    alt={a.name}
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-red-600 text-white font-black flex items-center justify-center shrink-0">
                    {a.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-sm">{a.name}</h4>
                  <p className="text-[11px] font-semibold text-red-600">
                    {a.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {a.bio}
                  </p>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingAuthor(a)}
                  className="p-1.5 rounded text-blue-600 hover:bg-blue-50"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAuthor(a.id, a.name)}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Subscribers */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <Mail className="w-5 h-5 text-red-600" />
              Newsletter Subscribers ({subscribers.length})
            </h2>
            <p className="text-xs text-slate-500">
              Emails collected from the footer &ldquo;Subscribe Free&rdquo;
              dispatch form.
            </p>
          </div>
          <a
            href="/api/subscribers?format=csv"
            className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </a>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {subscribers.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No subscribers yet.
            </p>
          ) : (
            subscribers.map((sub) => (
              <div
                key={sub.id}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <span className="font-semibold">{sub.email}</span>
                  <span className="text-xs text-slate-500 ml-3">
                    Subscribed {formatDateTime(sub.subscribedAt)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSubscriber(sub.id)}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50"
                  title="Remove subscriber"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
