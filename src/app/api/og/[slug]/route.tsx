import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || article.status !== "published") notFound();
  const title =
    article.title.length > 110
      ? `${article.title.slice(0, 107).trimEnd()}...`
      : article.title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          color: "#ffffff",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 68%, #991b1b 100%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "2px",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              background: "#dc2626",
              padding: "10px 14px",
              borderRadius: "8px",
            }}
          >
            VWEB NEWS
          </span>
          <span style={{ color: "#cbd5e1" }}>{article.category}</span>
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: "1060px",
            fontSize: 62,
            lineHeight: 1.12,
            fontWeight: 800,
            letterSpacing: "-1.5px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,255,255,.25)",
            paddingTop: "22px",
            color: "#cbd5e1",
            fontSize: 22,
          }}
        >
          <span>Independent Digital Journalism</span>
          <span>{article.author}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
