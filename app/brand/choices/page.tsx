/* /brand/choices: fonts and colors only, for the team to pick from (Dec 17,
   2026). A shorter version of /brand, which stays as it is. Hidden: noindex,
   not in the sitemap, not linked from the site. */
import "../brand.css";
import "./choices.css";
import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import { Deck, type SlideMeta } from "@/components/brand/deck";
import { Today, type SlideProps } from "@/components/brand/color-slides";
import { FcAccents, FcCover, FcFonts, FcFontsSide, FcHow, FcPick, FcQuote, FcSystem, FcSystems } from "@/components/brand/choices-slides";
import { PICK, SYSTEMS, accentById, mockVars, systemById } from "@/lib/content/brand-guide";
import { CHOICE_FONT_VARS } from "./fonts";

export const metadata: Metadata = {
  title: { absolute: "Rawlins fonts and colors: options (draft)" },
  description: "Internal draft.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: null,
  twitter: null,
  alternates: null,
};

type Def = SlideMeta & { C: (p: SlideProps) => ReactNode };
const SLIDES: Def[] = [
  { id: "cover", title: "Fonts and colors", section: "Start", C: FcCover },
  { id: "how", title: "Two things to agree on", section: "Start", C: FcHow },
  { id: "color-today", title: "Today's palette", section: "Color", C: Today },
  { id: "color-systems", title: "Four blue systems", section: "Color", C: FcSystems },
  ...SYSTEMS.map((s) => ({ id: `system-${s.id.toLowerCase()}`, title: `System ${s.id}: ${s.name}`, section: "Color", C: (p: SlideProps) => <FcSystem s={s} {...p} /> })),
  { id: "accents", title: "Accent options", section: "Color", C: FcAccents },
  { id: "fonts", title: "Six main fonts, side by side", section: "Fonts", C: FcFontsSide },
  { id: "fonts-where", title: "Where each font works", section: "Fonts", C: FcFonts },
  { id: "quote-font", title: "A second font for quotes?", section: "Fonts", C: FcQuote },
  { id: "pick", title: "What the team picks", section: "Decide", C: FcPick },
];

export default function BrandChoicesPage() {
  const total = SLIDES.length;
  const vars = mockVars(systemById(PICK.system), accentById(PICK.accent)) as CSSProperties;
  return (
    <main className={`bd-root fc-root ${CHOICE_FONT_VARS}`} style={vars}>
      <Deck slides={SLIDES.map(({ id, title, section }) => ({ id, title, section }))}>
        {SLIDES.map(({ id, C }, k) => <C key={id} n={k + 1} total={total} />)}
      </Deck>
    </main>
  );
}
