import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import "./globals.css";

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,600&display=swap";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} | ${siteConfig.title}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.title}`,
    description: siteConfig.tagline,
    type: "website",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 675, alt: siteConfig.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#F3EAE2" };

/**
 * The first visit shows the intro: this script runs before the first paint, so the dark intro screen is already there
 * (no flash of the page, no wait for JavaScript). It sets nothing when the intro was already seen or motion is reduced.
 */
const introGuard = `try{var p=location.pathname;if(/^[/](home[/]?)?$/.test(p)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&(sessionStorage.getItem(${JSON.stringify(siteConfig.introSeenKey)})!=="1"||/[?&]intro=1/.test(location.search))){var d=document.documentElement;d.dataset.intro="run";d.style.overflow="hidden"}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: introGuard }} />
        {/* Fonts never block the first paint. */}
        <link rel="stylesheet" href={FONTS_URL} media="print" id="zk-fonts" suppressHydrationWarning />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var l=document.getElementById("zk-fonts");if(!l)return;function a(){l.media="all"}l.sheet?a():l.addEventListener("load",a)})()`,
          }}
        />
        <noscript>
          <link rel="stylesheet" href={FONTS_URL} />
          <style>{`.reveal,.rv{opacity:1!important;transform:none!important}.zk-intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
