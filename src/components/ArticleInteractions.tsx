"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, MessageSquare, Send, Share2 } from "lucide-react";
import { CommentItem } from "@/types/news";
import { formatDateTime } from "@/lib/utils";

export function ArticleShareBar({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/article/${slug}`);
  }, [slug]);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl || window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 py-3 border-y border-slate-200 dark:border-slate-800 my-5">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">
        <Share2 className="w-4 h-4 text-red-600" />
        Share Story:
      </span>

      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
      >
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold transition"
      >
        X / Twitter
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
      >
        Facebook
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            Copy Link
          </>
        )}
      </button>
    </div>
  );
}

const trackedSlugsInMemory = new Set<string>();

export function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const storageKey = `vweb_viewed_${slug}`;
    if (trackedSlugsInMemory.has(slug)) return;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignore sessionStorage errors in restricted browser contexts
    }
    trackedSlugsInMemory.add(slug);

    fetch(`/api/articles/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    })
      .then((res) => {
        if (!res.ok) throw new Error("View increment failed");
      })
      .catch(() => {
        trackedSlugsInMemory.delete(slug);
        try {
          window.sessionStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      });
  }, [slug]);
  return null;
}

export function ArticleComments({
  articleId,
  initialComments,
}: {
  articleId: string;
  initialComments: CommentItem[];
}) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;
    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, name, email, content }),
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        if (data.moderation === "pending") {
          setStatusMsg("Comment submitted and awaiting editorial approval!");
        } else {
          setComments((prev) => [data.comment, ...prev]);
          setStatusMsg("Comment published!");
        }
        setName("");
        setEmail("");
        setContent("");
      } else {
        setStatusMsg(data.error || "Could not post comment.");
      }
    } catch {
      setStatusMsg("Network error posting comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h3 className="text-xl font-black font-serif flex items-center gap-2 mb-5">
        <MessageSquare className="w-5 h-5 text-red-600" />
        Reader Discussion ({comments.length})
      </h3>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 mb-6 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name *"
            className="w-full rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional, kept private)"
            className="w-full rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts respectfully..."
          className="w-full rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-red-500"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            {statusMsg}
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-bold px-5 py-2 rounded-lg transition"
          >
            <Send className="w-4 h-4" />
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            No comments yet. Be the first reader to share your perspective!
          </p>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {c.name}
                </span>
                <span className="text-xs text-slate-500">
                  {formatDateTime(c.createdAt)}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {c.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
