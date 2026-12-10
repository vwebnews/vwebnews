"use client";

import { useEffect } from "react";
import { AccentColor } from "@/types/news";

export function GlobalScripts({
  headerScripts,
  footerScripts,
  googleVerificationMeta,
  accentColor = "red",
  defaultTheme = "system",
}: {
  headerScripts?: string;
  footerScripts?: string;
  googleVerificationMeta?: string;
  accentColor?: AccentColor;
  defaultTheme?: "light" | "dark" | "system";
}) {
  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accentColor || "red");
    const saved = localStorage.getItem("vweb_theme");
    if (!saved && defaultTheme !== "system") {
      document.documentElement.classList.toggle("dark", defaultTheme === "dark");
    }
  }, [accentColor, defaultTheme]);

  useEffect(() => {
    const marker = "data-vweb-gsc-meta";
    document.querySelectorAll(`[${marker}]`).forEach((n) => n.remove());
    if (!googleVerificationMeta?.trim()) return;
    const meta = document.createElement("meta");
    meta.name = "google-site-verification";
    meta.content = googleVerificationMeta.trim();
    meta.setAttribute(marker, "true");
    document.head.appendChild(meta);
  }, [googleVerificationMeta]);

  useEffect(() => {
    if (!headerScripts?.trim()) return;
    const marker = "data-vweb-header-script";
    document.querySelectorAll(`[${marker}]`).forEach((n) => n.remove());
    const wrapper = document.createElement("div");
    wrapper.setAttribute(marker, "true");
    const range = document.createRange();
    range.selectNode(document.head);
    wrapper.appendChild(range.createContextualFragment(headerScripts));
    document.head.appendChild(wrapper);
  }, [headerScripts]);

  useEffect(() => {
    if (!footerScripts?.trim()) return;
    const marker = "data-vweb-footer-script";
    document.querySelectorAll(`[${marker}]`).forEach((n) => n.remove());
    const wrapper = document.createElement("div");
    wrapper.setAttribute(marker, "true");
    const range = document.createRange();
    range.selectNode(document.body);
    wrapper.appendChild(range.createContextualFragment(footerScripts));
    document.body.appendChild(wrapper);
  }, [footerScripts]);

  return null;
}
