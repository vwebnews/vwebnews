"use client";

import React, { useEffect, useRef } from "react";
import { AdSlotConfig } from "@/types/news";

export function AdSlotRenderer({
  slot,
  className = "",
}: {
  slot?: AdSlotConfig;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !slot?.enabled || !slot.code?.trim()) return;

    el.innerHTML = "";
    const range = document.createRange();
    range.selectNode(el);
    const fragment = range.createContextualFragment(slot.code);
    el.appendChild(fragment);
  }, [slot?.enabled, slot?.code]);

  if (!slot?.enabled || !slot.code?.trim()) return null;

  return (
    <div
      className={`my-3 overflow-hidden ${className}`}
      aria-label={`Advertisement: ${slot.label}`}
    >
      <div className="text-[10px] uppercase tracking-widest text-slate-400 text-center mb-1">
        Advertisement
      </div>
      <div
        ref={containerRef}
        className="flex justify-center items-center w-full"
      />
    </div>
  );
}
