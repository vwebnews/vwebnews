const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const vercelHost = process.env.VERCEL_URL;
const siteUrl =
  configuredSiteUrl ||
  (vercelHost ? `https://${vercelHost}` : "https://vwebnews.com");

export const SITE_URL = (/^https?:\/\//i.test(siteUrl)
  ? siteUrl
  : `https://${siteUrl}`
).replace(/\/$/, "");

export const SITE_CONTACT = {
  email: "editorial@vwebnews.com",
  phone: "",
  address: "",
  socialLinks: {
    facebook: "",
    twitter: "",
    youtube: "",
    instagram: "",
    whatsapp: "",
  },
} as const;

export const POLICY_CONTENT_VERSION = 2;

export const PUBLIC_POLICY_PAGES = [
  { slug: "about", title: "About VWEB NEWS" },
  { slug: "contact", title: "Contact VWEB NEWS" },
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "disclaimer", title: "Disclaimer" },
  { slug: "editorial-policy", title: "Editorial Policy" },
] as const;
