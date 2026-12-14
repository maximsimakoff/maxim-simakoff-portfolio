import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { portfolioContent } from "@/content/portfolio";
import { getSharingMetadata } from "@/lib/sharing-metadata";

const { person, meta } = portfolioContent;
export const metadata: Metadata = {
  title: {
    default: meta.title,
    template: `%s | ${person.name}`
  },
  description: meta.description,
  ...getSharingMetadata("/", meta.title, meta.description),
  icons: {
    icon: [{ url: `${process.env.NEXT_PUBLIC_PORTFOLIO_BASE_PATH ?? ""}/favicon.svg`, type: "image/svg+xml" }]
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
