import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Outfit, Source_Serif_4 } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isProductionSite } from "@/lib/deploy-env";
import { siteDescription, siteUrl } from "@/lib/site";
import "./globals.css";

// Preview builds also set NODE_ENV to production. Only the live site loads GA4.
const loadGoogleAnalytics = isProductionSite();

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jake Rutter",
    template: "%s — Jake Rutter",
  },
  description: siteDescription,
  applicationName: "Jake Rutter",
  authors: [{ name: "Jake Rutter", url: siteUrl }],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Jake Rutter",
    url: siteUrl,
    title: "Jake Rutter",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    description: siteDescription,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${sourceSerif.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Analytics />
        <SpeedInsights />
      </body>
      {loadGoogleAnalytics ? <GoogleAnalytics gaId="G-QFFMGPLB3J" /> : null}
    </html>
  );
}
