import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "VWEB NEWS — Digital News Portal & Media Channel",
  description:
    "Trusted breaking news, national affairs, politics, business, sports, technology, and video journalism from VWEB NEWS.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      {
        url: "/icons/vwebnews-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        url: "/icons/vwebnews-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
    apple: "/icons/vwebnews-192.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VWEB NEWS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
