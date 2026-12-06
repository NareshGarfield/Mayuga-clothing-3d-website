import type { Metadata } from "next";
import { Bebas_Neue, Cormorant_Garamond, Inter } from "next/font/google";
// @ts-expect-error CSS side-effect imports are handled by Next.js.
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/layout/Providers";
import Ticker from "@/components/layout/Ticker";
import { site } from "@/data/site";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-serif",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const cond = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-cond" });

export const metadata: Metadata = {
  title: `${site.brand} — ${site.tagline}`,
  description: "A scroll-driven silk saree boutique built with Next.js, GSAP and Three.js.",
  icons: { icon: site.logo },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${cond.variable}`} suppressHydrationWarning>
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