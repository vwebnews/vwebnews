"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Tv, X } from "lucide-react";
import { VideoItem } from "@/types/news";
import { extractYouTubeId, formatDate } from "@/lib/utils";

export function VideoChannelSection({
  videos,
  title = "VWEB Video Channel & Bulletins",
  showViewAll = true,
}: {
  videos: VideoItem[];
  title?: string;
  showViewAll?: boolean;
}) {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  if (videos.length === 0) return null;

  const renderPlayer = (video: VideoItem) => {
    const ytId = extractYouTubeId(video.videoUrl);
    if (video.videoType === "youtube" && ytId) {
      return (
        <iframe
          className="w-full aspect-video rounded-xl"
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    return (
      <video
        src={video.videoUrl}
        controls
        autoPlay
        className="w-full aspect-video rounded-xl bg-black"
      />
    );
  };

  return (
    <section className="my-10 rounded-2xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-lg">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <span className="bg-red-600 p-2 rounded-lg">
            <Tv className="w-5 h-5 text-white" />
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              {title}
            </h2>
            <p className="text-xs text-slate-400">
              Ground reports, studio debates &amp; digital bulletins
            </p>
          </div>
        </div>
        {showViewAll && (
          <Link
            href="/videos"
            className="text-xs font-bold uppercase tracking-wider bg-slate-800 hover:bg-red-600 px-3.5 py-2 rounded-lg transition"
          >
            All Videos →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {videos.map((video) => (
          <div
            key={video.id}
            onClick={() => setActiveVideo(video)}
            className="group cursor-pointer rounded-xl overflow-hidden bg-slate-950 border border-slate-800 hover:border-red-500 transition flex flex-col"
          >
            <div className="relative aspect-video bg-slate-800 overflow-hidden">
              <img
                src={video.thumbnailUrl || "/images/cover-national.svg"}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300 opacity-90"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition flex items-center justify-center">
                <span className="w-12 h-12 rounded-full bg-red-600 group-hover:scale-110 transition flex items-center justify-center shadow-xl">
                  <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                </span>
              </div>
              <span className="absolute top-2.5 left-2.5 bg-black/75 text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                {video.category}
              </span>
              {video.isFeatured && (
                <span className="absolute top-2.5 right-2.5 bg-red-600 text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                  Featured
                </span>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <h3 className="font-bold text-sm sm:text-base leading-snug group-hover:text-red-400 line-clamp-2 transition mb-2">
                {video.title}
              </h3>
              <p className="text-xs text-slate-400">
                {formatDate(video.publishedAt)} • {video.videoType.toUpperCase()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Watch Video Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">
                  {activeVideo.category}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                aria-label="Close Video Player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderPlayer(activeVideo)}
            {activeVideo.description && (
              <p className="mt-4 text-sm text-slate-300">
                {activeVideo.description}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
