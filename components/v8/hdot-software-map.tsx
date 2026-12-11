"use client";
/* HDOT software map (Nicole, Dec 11): the software, platforms and websites named in Rawlins' notes on HDOT, as tiles
   grouped by work area, with a detail panel for each, and a second section with the HDOT website slides
   (components/v8/hdot-website-slides.tsx). Page: app/hdot-software-map/page.tsx.
   Internal: review version only, reached by its address only. Do not reuse any of this on another page.
   The entries come from lib/content/hdot-software-map.ts. The page's own wording is written here as plain text,
   so Edit text can find it. Styles: app/hdot-software-map/hdot-software-map.css.
   The address can carry the view: #software, #everything, #vendors or #slides. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { HDOT_MAP as D, type HdotEntry, type HdotVendor } from "@/lib/content/hdot-software-map";
import { docTop, pinnedOffset } from "@/components/v8/panels";
import HdotWebsiteSlides from "@/components/v8/hdot-website-slides";
import "@/app/hdot-software-map/hdot-software-map.css";

type View = "software" | "everything" | "vendors";
type Row = HdotEntry | HdotVendor;
const VIEWS: [View, string][] = [["software", "Named software and platforms"], ["everything", "Everything in the tools list"], ["vendors", "Vendors and outside parties"]];
const AK = Object.keys(D.areas);
const NAMED = D.hdot.filter((r) => r.k);
const TOTAL: Record<View, number> = { software: NAMED.length, everything: D.hdot.length, vendors: D.vend.length };
const count = (list: HdotEntry[]) => { const o: Record<number, number> = {}; list.forEach((r) => { o[r.st] = (o[r.st] || 0) + 1; }); return o; };

/* Rawlins' recommendation about WordPress: shown under the group "The wiki and its add-ons" and in the detail panel
   of every entry it applies to (rec in the data). */
const Rec = () => (
  <><b>Rawlins recommends moving the wiki off WordPress.</b> The reasons: security upkeep (WordPress and its add-ons have to be kept patched, and a PHP security issue held up access in October), limits on what the site can connect to and automate, and a dated tool. HDOT decides.</>
);

export default function HdotSoftwareMap({ vars }: { vars: CSSProperties }) {
  const [sec, setSec] = useState<"map" | "slides">("map");
  const [view, setView] = useState<View>("software");
  const [typed, setTyped] = useState(""); // the search box as typed
  const [st, setSt] = useState<number | null>(null);
  const [hc, setHc] = useState(false); // the charts hidden
  const [area, setArea] = useState<string | null>(null);
  const [sel, setSel] = useState<Row | null>(null);
  const [ready, setReady] = useState(false); // in the browser: the detail panel can be drawn
  const keep = useRef<string | null>(null); // an area to keep when the address changes to #software
  const jump = useRef(false); // scroll to the map once it is showing
  const mapSec = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const q = typed.trim();
  const isH = view !== "vendors"; // an HDOT view (status and area apply), not the vendors list
  const base: Row[] = view === "vendors" ? D.vend : view === "software" ? NAMED : D.hdot;
  const match = (r: Row) => { if (!q) return true; const t = (r.nm + " " + r.aka + " " + r.o + " " + r.s + " " + r.c).toLowerCase(); return q.toLowerCase().split(/\s+/).every((w) => t.indexOf(w) >= 0); };
  /* the entries showing; "skip" leaves one filter out, so its own bar can show what it would give */
  const rows = (skip?: "st" | "area") => base.filter((r) => match(r) && (!isH || ((skip === "st" || st === null || (r as HdotEntry).st === st) && (skip === "area" || !area || (r as HdotEntry).a === area))));
  const cur = rows();

  const showView = useCallback((v: string) => {
    setView(VIEWS.some((x) => x[0] === v) ? (v as View) : "software");
    setSt(null); setArea(null); setSel(null);
  }, []);
  /* the address says what shows: #slides, or a view of the map */
  const route = useCallback(() => {
    const h = window.location.hash.slice(1);
    if (h === "slides") { setSec("slides"); setSel(null); return; }
    setSec("map");
    showView(h || "software");
    if (keep.current) { setArea(keep.current); keep.current = null; }
  }, [showView]);
  useEffect(() => {
    setReady(true);
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, [route]);

  const setHash = (h: string) => { try { window.location.hash = h; } catch { /* the address can't be changed here */ } return window.location.hash.slice(1) === h; };
  const pickSection = (s: "map" | "slides") => {
    const h = s === "slides" ? "slides" : view;
    if (setHash(h)) return; // the address changed: route() shows it
    if (h === "slides") { setSec("slides"); setSel(null); } else { setSec("map"); showView(h); }
  };
  const pickView = (v: View) => { showView(v); setHash(v); };
  /* "See these on the map" on slide 4: the map, named software, that area */
  const seeOnMap = useCallback((k: string) => {
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch { /* not in full screen */ }
    setSec("map"); showView("software"); setArea(k);
    jump.current = true;
    if (window.location.hash.slice(1) !== "software") { keep.current = k; try { window.location.hash = "software"; } catch { keep.current = null; } }
  }, [showView]);
  useEffect(() => {
    if (!jump.current || sec !== "map" || !mapSec.current) return;
    jump.current = false;
    const top = Math.max(0, docTop(mapSec.current) - pinnedOffset() + 1); // under the site's header
    if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true }); else window.scrollTo(0, top);
  });
  const openEntry = (j: number) => { const o = D.hdot[j]; if (view !== "everything" && !o.k) setView("everything"); setSel(o); setSt(null); setArea(null); };
  const clear = () => { setTyped(""); setSt(null); setArea(null); };

  useEffect(() => { if (sel) closeBtn.current?.focus(); }, [sel]);
  /* Escape closes the detail panel (not while a line is being changed with Edit text) */
  useEffect(() => {
    if (!sel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !(e.target as HTMLElement | null)?.isContentEditable) setSel(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sel]);

  /* By status and By area */
  const forSt = isH ? (rows("st") as HdotEntry[]) : [], c = count(forSt), tot = forSt.length || 1;
  const forArea = isH ? (rows("area") as HdotEntry[]) : [];
  const per: Record<string, HdotEntry[]> = {};
  let max = 1;
  AK.forEach((k) => { per[k] = forArea.filter((r) => r.a === k); if (per[k].length > max) max = per[k].length; });

  const tile = (r: Row) => {
    const e = r as HdotEntry;
    return (
      <button key={r.n} className={`hsm-tile${isH && !e.k ? " hsm-other" : ""}`} aria-pressed={sel?.n === r.n} onClick={() => setSel(r)}>
        <span className={`hsm-dot hsm-s${isH ? e.st : 0}`} />
        <span className="hsm-nm">{r.nm}</span>
        {isH ? <span className="hsm-stx">{D.stat[e.st]}{e.df ? " · sources differ" : ""}</span> : null}
      </button>
    );
  };
  const e = sel as HdotEntry | null;

  return (
    <>
      <section className="hsm hsm-page" style={vars}>
        <div className="hsm-hero"><div className="hsm-wrap">
          <p className="hsm-eyebrow">Hawaii DOT · internal draft for the Rawlins team</p>
          <h1>HDOT software map</h1>
          <p className="hsm-lead">The software, platforms and websites named in Rawlins' assessment documents, meetings and emails about HDOT, grouped by work area. Select a tile to read what the sources say about it.</p>
          <p className="hsm-caution"><b>Draft, not confirmed by HDOT.</b> This map shows what Rawlins' sources say. Some entries may be inaccurate, incomplete or out of date. What HDOT uses, keeps, adds or drops is still being assessed.</p>
        </div></div>

        <div className="hsm-wrap"><div className="hsm-secnav" role="group" aria-label="Sections">
          <button className="hsm-pill" aria-pressed={sec === "map"} onClick={() => pickSection("map")}>Software map</button>
          <button className="hsm-pill" aria-pressed={sec === "slides"} onClick={() => pickSection("slides")}>Proposed HDOT site</button>
        </div></div>

        <div ref={mapSec} hidden={sec !== "map"}>
          <div className="hsm-wrap">
            <div className="hsm-tabs">
              {VIEWS.map(([v, label]) => <button key={v} className="hsm-tab" aria-pressed={view === v} onClick={() => pickView(v)}>{label}<small>{TOTAL[v]}</small></button>)}
            </div>
            <div className="hsm-chtog" hidden={!isH}><button type="button" onClick={() => setHc(!hc)}>{hc ? "Show the charts" : "Hide the charts"}</button></div>
            <section className="hsm-panel" hidden={!isH || hc}>
              <h2 className="hsm-eyebrow">By status</h2>
              <div className="hsm-sbar">
                {D.stat.map((s, i) => (c[i] ? <button key={i} className={`hsm-seg hsm-s${i}`} style={{ width: `${(100 * c[i]) / tot}%` }} title={`${s}: ${c[i]}`} aria-label={`${s}: ${c[i]}`} onClick={() => setSt(st === i ? null : i)} /> : null))}
              </div>
              <div className="hsm-legend">
                {D.stat.map((s, i) => <button key={i} className="hsm-chip" aria-pressed={st === i} onClick={() => setSt(st === i ? null : i)}><span className={`hsm-dot hsm-s${i}`} />{s} <b>{c[i] || 0}</b></button>)}
              </div>
            </section>
            <section className="hsm-panel" hidden={!isH || hc}>
              <h2 className="hsm-eyebrow">By area</h2>
              <div className="hsm-areas">
                {AK.filter((k) => per[k].length).map((k) => {
                  const cc = count(per[k]);
                  return (
                    <div className="hsm-arow" key={k}>
                      <button className="hsm-aname" aria-pressed={area === k} onClick={() => setArea(area === k ? null : k)}>{D.areas[k]}</button>
                      <div className="hsm-abar" style={{ width: `${(100 * per[k].length) / max}%` }}>
                        {D.stat.map((s, i) => (cc[i] ? <span key={i} className={`hsm-seg hsm-s${i}`} style={{ width: `${(100 * cc[i]) / per[k].length}%` }} title={`${s}: ${cc[i]}`} /> : null))}
                      </div>
                      <span className="hsm-cnt">{per[k].length}</span>
                    </div>
                  );
                })}
              </div>
            </section>
            <div className="hsm-tools">
              <input type="search" placeholder="Search a name, owner or anything in the notes" aria-label="Search" value={typed} onChange={(ev) => setTyped(ev.target.value)} />
              <span className="hsm-count">{cur.length} shown of {base.length}</span>
              <button className="hsm-clear" hidden={!(q || st !== null || area)} onClick={clear}>Clear filters</button>
            </div>
          </div>

          <div className="hsm-wrap">
            {!cur.length ? <p className="hsm-empty">Nothing matches. Clear the search or the filters.</p> : isH ? (
              AK.map((k) => {
                const g = cur.filter((r) => (r as HdotEntry).a === k);
                if (!g.length) return null;
                return (
                  <section className="hsm-group" key={k}>
                    <h3>{D.areas[k]}<span>{g.length}</span></h3>
                    {k === D.recArea ? <p className="hsm-gnote"><Rec /></p> : null}
                    <div className="hsm-grid">{g.map(tile)}</div>
                  </section>
                );
              })
            ) : (
              <section className="hsm-group">
                <h3>{VIEWS.filter((v) => v[0] === view)[0][1]}<span>{cur.length}</span></h3>
                <div className="hsm-grid">{cur.map(tile)}</div>
              </section>
            )}
          </div>
          <div className="hsm-wrap"><div className="hsm-notes">
            <p><b>Not confirmed.</b> This is not an inventory HDOT has confirmed. Some entries may be inaccurate, incomplete or out of date, and what HDOT uses, keeps, adds or drops is still being assessed.</p>
            <p><b>Where it comes from.</b> Rawlins' master list of notes on HDOT (version 2, section 32), built on December 9, 2026 from Rawlins' assessment documents, meeting recordings, emails and chats. The detail panel copies each entry's own lines; long ones are cut and continue in the Excel table, "HDOT software and tools table - draft v2 Dec 10 2026.xlsx".</p>
            <p><b>How it was grouped.</b> The area a tile sits in, whether it counts as named software, and its status are a reading of the sources' words made with Claude. They have not been checked entry by entry. Where the master list says its sources disagree, the tile says "sources differ". LIMS is shown as not decided: HDOT has not said it will use it.</p>
          </div></div>
        </div>

        <HdotWebsiteSlides shown={sec === "slides"} onMapArea={seeOnMap} />
      </section>

      {/* The detail panel. It is drawn at the end of the page's body, not inside <main>, so it stays above the footer. */}
      {ready ? createPortal(
        <div className="hsm" style={vars}>
          <aside className={`hsm-detail${sel ? " hsm-open" : ""}`} aria-label="Details" data-lenis-prevent>
            {sel && e ? (
              <>
                <button className="hsm-x" ref={closeBtn} onClick={() => setSel(null)}>Close</button>
                <h2>{sel.nm}</h2>
                <p className="hsm-meta">Entry {sel.n} in the tools list · master list v2, line {sel.ln} · not confirmed by HDOT</p>
                {isH ? (
                  <div className="hsm-tags">
                    <span className="hsm-tag">{D.areas[e.a]}</span>
                    <span className="hsm-tag"><span className={`hsm-dot hsm-s${e.st}`} />{D.stat[e.st]}</span>
                    {e.df ? <span className="hsm-tag hsm-warn">Sources differ</span> : null}
                    {e.k ? null : <span className="hsm-tag">Not a named system</span>}
                  </div>
                ) : null}
                <h4>Also written as</h4><p>{sel.aka}</p>
                {isH ? <h4>Division or owner, as given</h4> : <h4>What they do or supply, as given</h4>}<p>{sel.o}</p>
                {isH ? <h4>Status, as given</h4> : <h4>Status or relationship, as given</h4>}<p>{sel.s}</p>
                <h4>Connections, as given</h4><p>{sel.c}</p>
                {isH && e.m.length ? (
                  <>
                    <h4>Its notes also mention</h4>
                    <div className="hsm-links">{e.m.map((j) => <button key={j} onClick={() => openEntry(j)}>{D.hdot[j].nm}</button>)}</div>
                  </>
                ) : null}
                {isH && e.rec ? <p className="hsm-rec"><Rec /></p> : null}
              </>
            ) : null}
          </aside>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
