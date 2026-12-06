import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource/bebas-neue/latin-400.css";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/layout/Providers";
import Ticker from "@/components/layout/Ticker";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `${site.brand} — ${site.tagline}`,
  description: "A scroll-driven silk saree boutique built with Next.js, GSAP and Three.js.",
  icons: { icon: site.logo },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>
          <SmoothScroll />
          <Navbar />
          <main>{children}</main>
          <Ticker />
        </Providers>
      </body>
    </html>
  );
}