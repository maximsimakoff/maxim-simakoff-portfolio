import type { Metadata } from "next";

export const siteOrigin = "https://max.simakoff.com";
const shareImage = {
  url: `${siteOrigin}/live-systems-v1.png`,
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "Three circuit boards with a glowing orange chip bearing Maxim Simakoff's monogram."
};

export function getSharingMetadata(
  path: "/" | "/resume/",
  title: string,
  description: string
): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const canonical = `${siteOrigin}${path}`;

  return {
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      images: [shareImage]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: shareImage.url, alt: shareImage.alt }]
    }
  };
}
