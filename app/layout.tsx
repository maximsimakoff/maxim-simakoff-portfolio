import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { portfolioContent } from "@/content/portfolio";
import { getSharingMetadata } from "@/lib/sharing-metadata";

const { person, meta } = portfolioContent;
const basePath = process.env.NEXT_PUBLIC_PORTFOLIO_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: {
    default: meta.title,
    template: `%s | ${person.name}`
  },
  description: meta.description,
  ...getSharingMetadata("/", meta.title, meta.description),
  icons: {
    icon: [
      { url: `${basePath}/favicon.ico`, sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: `${basePath}/favicon.svg?v=2`, sizes: "any", type: "image/svg+xml" }
    ],
    apple: { url: `${basePath}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
