import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import { brandColors } from "@/lib/brand-colors";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "UNITERA", template: "%s | UNITERA" },
  description: "UNITERA, tantangan tim lintas divisi.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/union-mark.svg", apple: "/brand/union-apple.png" },
};

export const viewport: Viewport = { themeColor: brandColors.pink };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="id" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
