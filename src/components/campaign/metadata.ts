import type { Metadata } from "next";

export function campaignMetadata(path: string, title: string, description: string): Metadata {
  const configuredOrigin = process.env.APP_BASE_URL
    ?? (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3000" : undefined);
  const canonical = configuredOrigin ? new URL(path, configuredOrigin).href : undefined;
  const shareImage = canonical ? new URL("/brand/unitera-share.png", canonical).href : undefined;
  return {
    title: title === "UNITERA" ? { absolute: title } : title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title, description, siteName: "UNITERA", locale: "id_ID", type: "website", url: canonical,
      images: shareImage ? [{ url: shareImage, width: 1200, height: 630, alt: "UNITERA. Beda divisi, satu tim." }] : undefined,
    },
    twitter: shareImage ? { card: "summary_large_image", title, description, images: [shareImage] } : undefined,
    robots: { index: false, follow: false },
  };
}
