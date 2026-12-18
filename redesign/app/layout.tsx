import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Serif_Display, Inter, Manrope } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const serifA = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--f-serif-a", display: "swap" });
const sansA = Inter({ subsets: ["latin"], variable: "--f-sans-a", display: "swap" });
const serifB = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--f-serif-b", display: "swap" });
const sansB = Manrope({ subsets: ["latin"], variable: "--f-sans-b", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.liveUrl),
  title: { default: `${site.name}: new design (staging)`, template: `%s` },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serifA.variable} ${sansA.variable} ${serifB.variable} ${sansB.variable}`}>
      <body>{children}</body>
    </html>
  );
}
