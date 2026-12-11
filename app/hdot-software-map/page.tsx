/* HDOT software map (Nicole, Dec 11), at /hdot-software-map: an internal page for the Rawlins team. Review version only: anywhere else
   this address doesn't exist. It is reached by its address only: no menu, footer, site map, sitemap.xml or search
   entry points to it, and search engines are told not to list it. Its content is internal: do not reuse any
   of it on another page.
   The map and slides: components/v8/hdot-software-map.tsx and components/v8/hdot-website-slides.tsx.
   The entries: lib/content/hdot-software-map.ts. Styles: ./hdot-software-map.css. */
import type { Metadata } from "next";
import type { ComponentType, CSSProperties } from "react";
import { notFound } from "next/navigation";
import { isReviewVersion } from "@/lib/preview-gh";
import { BRAND } from "@/lib/content/v8";
import { Shell } from "@/components/site/ui";

/* The page's name shows only where the page does; everywhere it is kept out of search engines. */
export function generateMetadata(): Metadata {
  const robots = { index: false, follow: false };
  return process.env.VERCEL_ENV === "preview" && isReviewVersion() ? { title: "HDOT software map", robots } : { robots };
}

/* Only a preview build carries the page's words, data and styles. In a production build this is null and those
   files are left out of what is built (RAWLINS_ENV is set at build time in next.config.js). */
const HdotSoftwareMap: ComponentType<{ vars: CSSProperties }> | null =
  process.env.RAWLINS_ENV === "preview" ? require("@/components/v8/hdot-software-map").default : null;

/* the site's own colours (BRAND), handed to the page's styles as variables */
const VARS = {
  "--navy": BRAND.navy, "--deep": BRAND.deep, "--ink": BRAND.black, "--slate": BRAND.slate, "--pale": BRAND.paleBlue,
  "--light": BRAND.lightBlue, "--glow": BRAND.glow, "--glow-soft": BRAND.glowSoft, "--glow-ink": BRAND.glowInk,
} as CSSProperties;

export default function Page() {
  if (process.env.VERCEL_ENV !== "preview" || !isReviewVersion()) notFound();
  if (!HdotSoftwareMap) notFound();
  return (
    <Shell>
      <HdotSoftwareMap vars={VARS} />
    </Shell>
  );
}
