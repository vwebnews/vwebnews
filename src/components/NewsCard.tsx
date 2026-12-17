import React from "react";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import { Article } from "@/types/news";
import { estimateReadingTime, getArticleTimestampLabel } from "@/lib/utils";

export function NewsCard({
  article,
  variant = "default",
}: {
  article: Article;
  variant?: "default" | "compact";
}) {
  if (variant === "compact") {
    return (
      <Link
        href={`/article/${article.slug}`}
        className="group flex gap-3.5 items-start p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500/50 transition shadow-sm"
      >
        <div className="w-24 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-800">
          <img
            src={article.featuredImage || "/images/cover-national.svg"}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
              {article.category}
            </span>
            {article.isBreaking && (
              <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                Breaking
              </span>
            )}
          </div>
          <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 line-clamp-2 transition">
            {article.title}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {getArticleTimestampLabel(article)}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500/50 transition shadow-sm">
      <Link
        href={`/article/${article.slug}`}
        className="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800"
      >
        <img
          src={article.featuredImage || "/images/cover-national.svg"}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow">
          {article.category}
        </span>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <Link href={`/article/${article.slug}`}>
          <h3 className="text-lg font-bold font-serif leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 line-clamp-2 mb-2 transition">
            {article.title}
          </h3>
        </Link>
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3 flex-1">
          {article.excerpt}
        </p>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
          {getArticleTimestampLabel(article)}
        </p>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            By {article.author}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {estimateReadingTime(article.content)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {article.views.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
