import type { Metadata } from "next";
import { Inter_Tight, Literata } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const literata = Literata({ variable: "--font-literata", subsets: ["latin"] });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Insurax | Insurance brokers in New Delhi", template: "%s | Insurax" },
  description: site.description,
  openGraph: { title: "Insurax", description: site.description, type: "website", siteName: "Insurax", locale: "en_IN" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${literata.variable} ${interTight.variable}`} data-scroll-behavior="smooth">
      <body className="font-sans tracking-[-0.01em] antialiased">{children}</body>
    </html>
  );
}
