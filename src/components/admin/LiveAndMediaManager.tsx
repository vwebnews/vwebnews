"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  Radio,
  Save,
  Trash2,
  Tv,
  Upload,
} from "lucide-react";
import { SiteSettings } from "@/types/news";

interface MediaAsset {
  name: string;
  url: string;
  folder: "uploads" | "images";
  sizeBytes: number;
  updatedAt: string;
  deletable: boolean;
}

export function LiveAndMediaManager({
  settings,
  onSaveSettings,
}: {
  settings: SiteSettings;
  onSaveSettings: (s: SiteSettings) => Promise<void>;
}) {
  const [liveEnabled, setLiveEnabled] = useState(settings.liveTvEnabled);
  const [liveTitle, setLiveTitle] = useState(settings.liveTvTitle || "");
  const [liveUrl, setLiveUrl] = useState(settings.liveTvUrl || "");
  const [savingLive, setSavingLive] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");

  const [files, setFiles] = useState<MediaAsset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState("");

  const loadMedia = useCallback(async () => {
    const res = await fetch("/api/media");
    if (res.ok) {
      const data = await res.json();
      setFiles(data.files || []);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleSaveLive = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLive(true);
    setLiveMsg("");
    try {
      await onSaveSettings({
        ...settings,
        liveTvEnabled: liveEnabled,
        liveTvTitle: liveTitle,
        liveTvUrl: liveUrl,
      });
      setLiveMsg("Live TV broadcast settings updated!");
      setTimeout(() => setLiveMsg(""), 3000);
    } finally {
      setSavingLive(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        await loadMedia();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(""), 1800);
  };

  const handleDelete = async (name: string) => {
    if (!window.confirm(`Delete "${name}" from uploads?`)) return;
    const res = await fetch(`/api/media?name=${encodeURIComponent(name)}`, {
      method: "DELETE",
    });
    if (res.ok) await loadMedia();
  };

  return (
    <div className="space-y-8">
      {/* Live TV Controller */}
      <form
        onSubmit={handleSaveLive}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <Tv className="w-5 h-5 text-red-600" />
              24×7 Live TV &amp; Breaking Broadcast Controller
            </h2>
            <p className="text-xs text-slate-500">
              Show a glowing LIVE TV button in the portal header with an instant
              YouTube Live / MP4 stream player modal.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingLive}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow"
          >
            <Save className="w-4 h-4" />
            {savingLive ? "Saving..." : "Save Live TV"}
          </button>
        </div>

        {liveMsg && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2.5 rounded-xl text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            {liveMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="inline-flex items-center gap-2.5 font-bold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={liveEnabled}
                onChange={(e) => setLiveEnabled(e.target.checked)}
                className="w-4 h-4 accent-red-600"
              />
              <Radio className="w-4 h-4 text-red-600" />
              Enable LIVE TV Button in Top Header
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Broadcast Stream Title
            </label>
            <input
              type="text"
              value={liveTitle}
              onChange={(e) => setLiveTitle(e.target.value)}
              placeholder="VWEB NEWS 24x7 Live Digital Broadcast"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              YouTube Live / Video URL or Direct MP4 Stream
            </label>
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </form>

      {/* Media Library */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-red-600" />
              Media Library ({files.length} Assets)
            </h2>
            <p className="text-xs text-slate-500">
              Upload, browse, copy URLs, or delete uploaded newsroom images.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-sm font-bold px-4 py-2.5 rounded-xl cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload New Image"}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file) => (
            <div
              key={file.url}
              className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col"
            >
              <div className="aspect-video bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <img
                  src={file.url}
                  alt={file.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <p className="text-xs font-bold truncate" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {file.folder} • {Math.max(1, Math.round(file.sizeBytes / 1024))} KB
                  </p>
                </div>
                <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleCopy(file.url)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-red-500"
                  >
                    {copiedUrl === file.url ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy URL
                      </>
                    )}
                  </button>
                  {file.deletable && (
                    <button
                      type="button"
                      onClick={() => handleDelete(file.name)}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Delete file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
