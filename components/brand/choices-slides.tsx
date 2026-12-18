/* /brand/choices: the fonts-and-colors version of the brand guide, for the
   team to pick from (Dec 17, 2026). Light pages, no grid, the line with no
   dots (Nicole, Dec 17). Reuses the guide's frame and color data; the full
   guide at /brand is unchanged. */
import type { CSSProperties } from "react";
import { Frame, Head, Sw, type SlideProps } from "@/components/brand/color-slides";
import { Logo, Route } from "@/components/brand/mocks";
import { ACCENTS, SYSTEMS, WORDMARK_FONTS, accentById, contrast, mockVars, systemById, type Avail, type BlueSystem, type Swatch } from "@/lib/content/brand-guide";

const SITE = { navy: "#1D3759", aqua: "#22D3EE" };
const BROCHURE_BLUE = "#1CB8EC";
/* Sample copy from the website review version (a5dbaf1): the area name
   (lib/content/site.ts line 45), the home headline (line 334), and the
   footer line as Nicole edited it Dec 9 (components/v8/footer.tsx line 24). */
const COPY = {
  area: "Program & Project Delivery",
  headline: "Rawlins pairs consulting services with digital solutions to help organizations solve complex challenges at the intersection of strategy, operations, and technology.",
  line: "We find what\u2019s not working, fix it, and stay until it runs.",
};
/* Fonts in alphabetical order, so no option leads */
const FONTS = [...WORDMARK_FONTS].sort((a, b) => a.name.localeCompare(b.name));
/* The swatch whose job names this role (headings, buttons) */
const byJob = (s: BlueSystem, word: string, fallback: string) =>
  [...s.primary, ...s.secondary].find((x) => x.job.toLowerCase().includes(word))?.hex ?? fallback;
/* System lines without absolutes (first-draft wording adjusted) */
const SYS_LINE: Record<string, string> = {
  A: "Closest to today. Keeps today's navy and fills the gaps.",
  D: "Cool and engineered. Grayer blues, with the accent standing out.",
};
const sysLine = (s: BlueSystem) => SYS_LINE[s.id] ?? s.line;
const ratio = (a: string, b: string) => `${contrast(a, b).toFixed(1)}:1`;
const Line = ({ w, h, className = "" }: { w: number; h: number; className?: string }) => <Route w={w} h={h} nodes={0} faint={false} className={className} />;

/* ── cover ────────────────────────────────────────────────────── */
export function FcCover(p: SlideProps) {
  return (
    <Frame {...p} section="Fonts and colors" className="fc-light fc-cv">
      <Line w={1920} h={1080} className="fc-cv-line" />
      <Logo h={64} style={{ position: "relative" }} />
      <div className="fc-cv-copy">
        <p className="bs-k">Brand guide · Draft for the team</p>
        <h1>Fonts and colors</h1>
        <p className="fc-cv-sub">Color and font options for the team to choose from. Nothing is picked yet.</p>
      </div>
      <p className="fc-cv-date">December 17, 2026 · Options only. Nothing here is final.</p>
    </Frame>
  );
}

/* ── how to use ───────────────────────────────────────────────── */
export function FcHow(p: SlideProps) {
  return (
    <Frame {...p} section="Start" className="fc-light fc-how">
      <Head k="How to use this" t="Two choices for the team" sub="Look through the options, then mark a pick for each line on the last slide." />
      <div className="fc-how-row">
        <ol className="fc-how-list">
          <li><b>1</b><div><h3>Colors</h3><p>One blue system (A, B, C or D) and one accent color.</p><em>Slides 3 to 9</em></div></li>
          <li><b>2</b><div><h3>Fonts</h3><p>One main font, and whether quotes get a second font.</p><em>Slides 10 to 12. Fonts are listed in alphabetical order, with no recommendation.</em></div></li>
        </ol>
        <div className="fc-now">
          <p className="fc-now-h">In use now (not final)</p>
          <div className="fc-now-item">
            <p className="fc-now-t">Website, review version (not the live site)</p>
            <p className="fc-chips"><span><i style={{ background: SITE.navy }} />Navy {SITE.navy}</span><span><i style={{ background: SITE.aqua }} />Aqua {SITE.aqua}</span></p>
          </div>
          <div className="fc-now-item">
            <p className="fc-now-t">Company brochure draft (Canva, Dec 17)</p>
            <p className="fc-chips"><span><i style={{ background: BROCHURE_BLUE }} />Bright blue {BROCHURE_BLUE}</span></p>
          </div>
          <p className="fc-now-note">Both use Source Sans 3 for now; not final. This deck is set in it too, only because the preview site is. The live site (rawlinsic.com) still uses DM Sans and Cormorant Garamond, with navy #1A3251.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ── four systems at a glance ─────────────────────────────────── */
export function FcSystems(p: SlideProps) {
  return (
    <Frame {...p} section="Color" className="fc-light fc-ss">
      <Head k="Color · Blue systems" t="Four blue systems" sub="Each one fills the same jobs: headings, buttons and links, text, backgrounds. Different moods." />
      <div className="fc-ss-row">
        {SYSTEMS.map((s) => {
          const t = s.theme;
          return (
            <article key={s.id} className="fc-ss-card">
              <div className="fc-ss-bars">
                <i style={{ background: s.primary[0].hex, flex: 2 }} />
                <i style={{ background: s.primary[1].hex, flex: 1.6 }} />
                <i style={{ background: t.secondary, flex: 2 }} />
                <i style={{ background: t.support, flex: 1.4 }} />
                <i style={{ background: t.light, flex: 1.2 }} />
                <i style={{ background: t.pale, flex: 1 }} />
                <i style={{ background: t.tint, flex: 1 }} />
              </div>
              <h3><b style={{ background: t.primary }}>{s.id}</b>{s.name}</h3>
              <p>{sysLine(s)}</p>
            </article>
          );
        })}
      </div>
    </Frame>
  );
}

/* ── one system, on a light page ──────────────────────────────── */
export function FcSystem({ s, ...p }: SlideProps & { s: BlueSystem }) {
  const t = s.theme;
  const head = byJob(s, "heading", t.primary), btn = byJob(s, "button", t.secondary);
  const hasKept = [...s.primary, ...s.secondary, ...s.neutrals, ...s.surfaces].some((x) => x.kept);
  const groups: [string, Swatch[]][] = [["Primary", s.primary], ["Secondary", s.secondary], ["Neutrals", s.neutrals], ["Surfaces", s.surfaces]];
  return (
    <Frame {...p} section="Color" className="fc-light sy fc-sy" style={mockVars(s, accentById("aqua")) as CSSProperties}>
      <div className="fc-sy-in">
        <div>
          <Head k={`Color · Blue system ${s.id}`} t={<><span className="sy-id">{s.id}</span>{s.name}</>} sub={sysLine(s)} />
          <div className="sy-groups">
            {groups.map(([g, list]) => (
              <div key={g} className="sy-group">
                <p className="sy-g">{g}</p>
                <div className="sy-sw">{list.map((x) => <Sw key={x.hex + x.name} s={x} />)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="fc-sample" style={{ background: t.paper }}>
          <p className="fc-sample-lab">On a page</p>
          <div className="fc-sample-page">
            <p className="fc-sample-k" style={{ color: t.support }}>Service line</p>
            <p className="fc-sample-h" style={{ color: head }}>{COPY.area}</p>
            <Line w={520} h={70} className="fc-sample-line" />
            <p className="fc-sample-b" style={{ color: t.ink }}>{COPY.line}</p>
            <p className="fc-sample-c" style={{ color: t.body }}>Caption or note</p>
            <p className="fc-sample-btns"><span style={{ background: btn, color: "#fff" }}>Button</span><span style={{ color: btn, borderColor: btn }}>Link</span></p>
          </div>
          <div className="fc-sample-band" style={{ background: t.tint, borderTop: `1px solid ${t.rule}` }}>
            <p style={{ color: head }}>Alternate section</p>
            <span style={{ background: t.pale, color: t.ink }}>Card on a panel</span>
          </div>
          <div className="fc-sample-band" style={{ background: head }}>
            <p style={{ color: "#fff" }}>Dark band, used in small doses</p>
            <span style={{ color: t.light }}>Light text on it</span>
          </div>
          <p className="fc-sample-note">{hasKept && <><span className="sw-kept">2025</span> = same value as the 2025 guide. </>}Line shown in Aqua. CMYK values are starting points: proof before printing.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ── accents ──────────────────────────────────────────────────── */
type Opt = { key: string; name: string; line: string; glow: string; ink?: string };
const OPTS: Opt[] = [
  { key: "aqua", name: "Aqua Glow", line: "On the website review version", glow: accentById("aqua").glow.hex, ink: accentById("aqua").ink.hex },
  { key: "electric", name: "Electric Blue", line: "From the first draft of the guide", glow: accentById("electric").glow.hex, ink: accentById("electric").ink.hex },
  { key: "bright", name: `Bright blue ${BROCHURE_BLUE}`, line: "On the brochure draft (Dec 17)", glow: BROCHURE_BLUE },
];
export function FcAccents(p: SlideProps) {
  const a = systemById("A").theme;
  const dropped = ACCENTS.filter((x) => !OPTS.some((o) => o.key === x.id)).map((x) => x.name);
  return (
    <Frame {...p} section="Color" className="fc-light fc-ac">
      <Head k="Color · Accent" t="Accent options" sub="One bright color, used sparingly: the line, one highlight per page. Shown with System A. The first draft recommended Aqua Glow." />
      <div className="fc-ac-row">
        {OPTS.map((o) => (
          <article key={o.key} className="fc-ac-col" style={{ "--g": o.glow } as CSSProperties}>
            <div className="fc-ac-art"><Line w={460} h={150} /></div>
            <p className="fc-ac-btns"><span style={{ background: o.glow, color: a.ink }}>See what we do</span><span className="fc-ac-navy" style={{ background: a.primary, color: o.glow }}>On navy</span></p>
            <h3>{o.name}</h3>
            <p className="fc-ac-line">{o.line}</p>
            <p className="fc-chips"><span><i style={{ background: o.glow }} />{o.glow}</span>{o.ink && <span><i style={{ background: o.ink }} />{o.ink} (text on white)</span>}</p>
            <dl className="fc-ac-ct">
              <div><dt>On navy</dt><dd>{ratio(o.glow, a.primary)}</dd></div>
              <div><dt>As text on white</dt><dd>{ratio(o.glow, "#FFFFFF")} · not for text</dd></div>
              <div><dt>Darker shade for text</dt><dd>{o.ink ? ratio(o.ink, "#FFFFFF") : "Not made yet"}</dd></div>
            </dl>
          </article>
        ))}
      </div>
      <p className="fc-ac-note">Left out from the first draft: {dropped.join(", ")}. The website's color rule (Nov 5) took out purple, green and orange.</p>
    </Frame>
  );
}

/* ── main font, side by side ──────────────────────────────────── */
const CHOICE_VARS: Record<string, string> = {
  "Source Sans 3": "var(--font-sans)", Montserrat: "var(--f-montserrat)", Outfit: "var(--f-outfit)", Figtree: "var(--f-figtree)", Inter: "var(--f-inter)", "IBM Plex Sans": "var(--f-plex)",
};
export function FcFontsSide(p: SlideProps) {
  return (
    <Frame {...p} section="Fonts" className="fc-light fc-fs">
      <Head k="Fonts · Main font" t="Six main fonts, side by side" sub="The same heading and text in each, at slide size. In alphabetical order." />
      <div className="fc-fs-grid">
        {FONTS.map((f) => (
          <section key={f.name} className="fc-fs-card" style={{ fontFamily: CHOICE_VARS[f.name] } as CSSProperties}>
            <p className="fc-fs-name">{f.name}</p>
            <p className="fc-fs-h">{COPY.area}</p>
            <p className="fc-fs-b">{COPY.headline}</p>
          </section>
        ))}
      </div>
    </Frame>
  );
}

/* ── main font, where each works ──────────────────────────────── */
const ADOBE: Avail = { ok: "part", label: "Adobe Fonts *" };
const SOURCE_SANS_CANVA: Avail = { ok: "yes", label: "Yes (seen in Canva)" };
export function FcFonts(p: SlideProps) {
  return (
    <Frame {...p} section="Fonts" className="fc-light fc-fo">
      <Head k="Fonts · Main font" t="Where each font works" sub="All six are free for print and commercial use (SIL Open Font License). Headings at Semibold, text at Regular." />
      <div className="fc-fo-table">
        <p className="fc-fo-hd"><span>Font</span><span>Heading and text</span><span>Word, PowerPoint</span><span>Canva</span><span>Adobe Express</span></p>
        {FONTS.map((f) => {
          const canva = f.name === "Source Sans 3" ? SOURCE_SANS_CANVA : f.canva;
          return (
            <div key={f.name} className="fc-fo-row" style={{ fontFamily: CHOICE_VARS[f.name] } as CSSProperties}>
              <p className="fc-fo-name">{f.name}</p>
              <p className="fc-fo-sample"><b>{COPY.area}</b><span>{COPY.line}</span></p>
              {[f.office, canva, ADOBE].map((v, k) => <span key={k} className={`fc-v fc-${v.ok}`}>{v.label}</span>)}
            </div>
          );
        })}
      </div>
      <p className="fc-fo-note"><b>Word and PowerPoint:</b> Source Sans 3 is built in as Source Sans Pro, its earlier release. The other five have to be installed on each computer and embedded in each file. <b>Canva:</b> the other five not checked yet; any of them can be uploaded on Canva Pro or Teams. <b>* Adobe Express:</b> all six are in Adobe Fonts; free plans get part of Adobe Fonts, and which fonts that covers is not checked.</p>
    </Frame>
  );
}

/* ── quote font ───────────────────────────────────────────────── */
export function FcQuote(p: SlideProps) {
  return (
    <Frame {...p} section="Fonts" className="fc-light fc-qu">
      <Head k="Fonts · Quotes" t="A second font for quotes?" sub="For client quotes. The same sample in both." />
      <div className="fc-qu-row">
        <section className="fc-qu-card">
          <p className="fc-qu-opt">Option 1 · One font</p>
          <p className="fc-qu-sample" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>&ldquo;{COPY.line}&rdquo;</p>
          <p className="fc-qu-name">The main font, no italics</p>
          <p className="fc-qu-where">Quotes in whichever main font the team picks (shown here in Source Sans 3). What the website review version does now.</p>
        </section>
        <section className="fc-qu-card">
          <p className="fc-qu-opt">Option 2 · Add a serif for quotes</p>
          <p className="fc-qu-sample" style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontWeight: 400 }}>&ldquo;{COPY.line}&rdquo;</p>
          <p className="fc-qu-name">Source Serif 4 italic</p>
          <p className="fc-qu-where">What the first draft of the guide showed. In Word and PowerPoint it would be Georgia Italic, which comes with Office.</p>
        </section>
      </div>
    </Frame>
  );
}

/* ── pick sheet ───────────────────────────────────────────────── */
export function FcPick(p: SlideProps) {
  const rows: { q: string; opts: string[]; now: string }[] = [
    { q: "Blue system", opts: SYSTEMS.map((s) => `${s.id} · ${s.name}`), now: "The first draft recommended A · Refined Navy, the closest to today's navy; runner-up C · Open Sky." },
    { q: "Accent", opts: OPTS.map((o) => o.name), now: `First draft recommended Aqua Glow. In use now: Aqua on the website review version, ${BROCHURE_BLUE} on the brochure draft.` },
    { q: "Main font", opts: FONTS.map((f) => f.name), now: "Open. No recommendation." },
    { q: "Quote font", opts: ["One font", "Source Serif 4 italic"], now: "Open." },
  ];
  return (
    <Frame {...p} section="Decide" className="fc-light fc-pk">
      <Head k="Decide" t="What the team picks" sub="One pick per line." />
      <div className="fc-pk-rows">
        {rows.map((r) => (
          <div key={r.q} className="fc-pk-row">
            <p className="fc-pk-q">{r.q}</p>
            <div className="fc-pk-opts">{r.opts.map((o) => <span key={o}><i />{o}</span>)}</div>
            <p className="fc-pk-now">{r.now}</p>
          </div>
        ))}
      </div>
      <p className="fc-pk-after">Once these are picked, the brochure and the rest of the brand guide are updated to match, and Office, Canva and Adobe Express kits can be made for the team.</p>
    </Frame>
  );
}
