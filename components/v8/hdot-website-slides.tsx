"use client";
/* The HDOT website: the nine slides on the HDOT software map page (app/hdot-software-map/page.tsx).
   Internal, review version only. The slides are built in the page, not pictures: each one is 16:9 and its type is
   sized from the slide's own width, so a slide scales as one piece; under 820px they stack as plain cards.
   The wording of every slide is written here as plain text, so Edit text can find it. The parts of the two diagrams
   (slides 4 and 8) and the sources line come from lib/content/hdot-software-map.ts.
   Styles: app/hdot-software-map/hdot-software-map.css. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HDOT_MAP as D, type HdotPart } from "@/lib/content/hdot-software-map";

/* A diagram: a centre, the parts around it with a line to each, and a panel that shows the selected part. */
function Hub({ items, kind, onMapArea, children }: { items: HdotPart[]; kind: "sys" | "team"; onMapArea: (area: string) => void; children: ReactNode }) {
  const [cur, setCur] = useState(0);
  const pts = items.map((_, i) => {
    const a = ((-90 + (i * 360) / items.length) * Math.PI) / 180;
    return [(50 + 37 * Math.cos(a)).toFixed(2), (50 + 38 * Math.sin(a)).toFixed(2)];
  });
  const it = items[cur];
  return (
    <div className="hsm-hubrow">
      <div className="hsm-hub">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {pts.map(([x, y], i) => <line key={i} x1="50" y1="50" x2={x} y2={y} className={i === cur ? "hsm-on" : undefined} />)}
        </svg>
        <div className="hsm-core">{children}</div>
        {items.map((p, i) => (
          <button key={i} className="hsm-node" style={{ left: `${pts[i][0]}%`, top: `${pts[i][1]}%` }} aria-pressed={i === cur} onClick={() => setCur(i)}>{p.n}{p.f ? <small>{p.f}</small> : null}</button>
        ))}
      </div>
      <div className="hsm-box hsm-glass hsm-hd" aria-live="polite">
        {kind === "team" ? <p className="hsm-lab">Where it meets this work</p> : <p className="hsm-lab">Systems named in this area</p>}
        <h4>{it.n}</h4>
        <div className="hsm-chips">{it.c.map((c, i) => <span className="hsm-cx" key={i}>{c}</span>)}</div>
        <p className="hsm-x1">{it.t}</p>
        {it.t2 ? <p className="hsm-x2">{it.t2}</p> : null}
        {it.k ? <button className="hsm-go" onClick={() => onMapArea(it.k as string)}>See these on the map</button> : null}
      </div>
    </div>
  );
}

export default function HdotWebsiteSlides({ shown, onMapArea }: { shown: boolean; onMapArea: (area: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null), deck = useRef<HTMLDivElement>(null);
  const at = useRef(0); // the slide in view
  const [cur, setCur] = useState(0);
  const [caps, setCaps] = useState<string[]>([]); // each slide's caption, read from the slides themselves (data-t)

  const figs = () => Array.from(deck.current?.querySelectorAll<HTMLElement>(".hsm-slide") ?? []);
  const left = (f: HTMLElement[], i: number) => f[i].offsetLeft - f[0].offsetLeft;
  const ui = (i: number) => { at.current = i; setCur(i); };
  const go = useCallback((i: number) => {
    const f = figs();
    if (!f.length || !deck.current) return;
    i = Math.max(0, Math.min(f.length - 1, i));
    const rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    deck.current.scrollTo({ left: left(f, i), behavior: rm ? "auto" : "smooth" });
    ui(i);
  }, []);
  /* the slide nearest the left edge of the scroller is the one in view */
  const sync = useCallback(() => {
    const f = figs();
    if (!f.length || !deck.current) return;
    const x = deck.current.scrollLeft;
    let best = 0, d = 1e9;
    for (let i = 0; i < f.length; i++) { const dd = Math.abs(left(f, i) - x); if (dd < d) { d = dd; best = i; } }
    ui(best);
  }, []);
  const align = useCallback(() => {
    const f = figs();
    if (!f.length || !deck.current) return;
    deck.current.scrollLeft = left(f, Math.min(at.current, f.length - 1));
    sync();
  }, [sync]);

  useEffect(() => { setCaps(figs().map((f) => f.dataset.t || "")); }, []);
  /* swiping or scrolling the slides sideways moves the counter and dots too */
  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    let tick = 0;
    const onScroll = () => { window.clearTimeout(tick); tick = window.setTimeout(sync, 140); };
    el.addEventListener("scroll", onScroll);
    return () => { el.removeEventListener("scroll", onScroll); window.clearTimeout(tick); };
  }, [sync]);
  /* back on the slides, a new window size, into or out of full screen: line the same slide up again */
  useEffect(() => {
    if (!shown) return;
    align();
    window.addEventListener("resize", align);
    return () => window.removeEventListener("resize", align);
  }, [shown, align]);
  /* left and right arrow keys, except while typing (the search box, or a line being changed with Edit text) */
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const a = document.activeElement as HTMLElement | null;
      if (/INPUT|TEXTAREA/.test(a?.tagName || "") || a?.isContentEditable) return;
      go(at.current + (e.key === "ArrowRight" ? 1 : -1));
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown, go]);

  const fullScreen = () => {
    const w = wrap.current;
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (w?.requestFullscreen) { const p = w.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    } catch { /* full screen is not allowed here: the slides stay as they are */ }
  };

  return (
    <section className="hsm-wrap hsm-slides" hidden={!shown}>
      <h2 className="hsm-h">Proposed HDOT site</h2>
      <div className="hsm-why">
        <p className="hsm-eyebrow">Why this is on the software map page</p>
        <p>Many of the systems on the map are ones the HDOT website could connect to. These slides lay out the website work for the Rawlins team: step 1 is moving today's wiki to HDOT as it is, and after that Rawlins recommends a new build that could connect to HDOT's systems and work as a tool itself.</p>
        <p>Knowing what the site can do helps the team as it assesses HDOT's platforms and software, creates processes and makes recommendations. This version is internal. An HDOT version can follow if it is wanted.</p>
      </div>
      <div className="hsm-deckwrap" ref={wrap}>
        <div className="hsm-deck" ref={deck} tabIndex={0} aria-label="Slides">
        <section className="hsm-slide" data-t="From today's wiki to one connected HDOT site"><div className="hsm-stage hsm-dark">
          <p className="hsm-eb">The HDOT website</p>
          <h3 style={{ fontSize: "3em" }}>From today's wiki to one connected HDOT site</h3>
          <div className="hsm-body">
            <div className="hsm-steps">
              <article className="hsm-box hsm-glass hsm-step"><div className="hsm-top1"><span className="hsm-num">1</span><span className="hsm-lab">Part 1 · Now</span></div><h4>Move the wiki to HDOT as it is</h4><p className="hsm-d">Then HDOT owns the site, the accounts and the hosting. Nothing changes for staff.</p><span className="hsm-glowtag">Before March 2027</span></article>
              <span className="hsm-arr"></span>
              <article className="hsm-box hsm-glass hsm-step"><div className="hsm-top1"><span className="hsm-num">2</span><span className="hsm-lab">Part 2 · Next</span></div><h4>Build the wiki new</h4><p className="hsm-d">The same guidance, forms and training, on a platform HDOT can keep current.</p><span className="hsm-glowtag">Rawlins' recommendation</span></article>
              <span className="hsm-arr"></span>
              <article className="hsm-box hsm-glass hsm-step"><div className="hsm-top1"><span className="hsm-num">3</span><span className="hsm-lab">Part 2 · The bigger picture</span></div><h4>Connect it to HDOT's systems</h4><p className="hsm-d">One site that works with HDOT's teams and systems, as far as HDOT chooses.</p><span className="hsm-glowtag">In stages</span></article>
            </div>
            <div><p className="hsm-big">More than a wiki: a technology backbone that touches work across HDOT.</p><p className="hsm-sub">The move is the task. The new build is Rawlins' recommendation, and HDOT decides.</p></div>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>1</span></div>
        </div></section>

        <section className="hsm-slide" data-t="Part 1: move the wiki to HDOT as it is"><div className="hsm-stage">
          <p className="hsm-eb">Part 1 · The move</p>
          <h3>Move the wiki to HDOT as it is</h3>
          <p className="hsm-sub">Step 1, now. The wiki stays live and works as it is; nothing changes for staff.</p>
          <div className="hsm-body">
            <div className="hsm-flow">
              <div className="hsm-box"><p className="hsm-lab">Today</p><p className="hsm-t">hdot.wiki holds HDOT's construction guidance, forms and training</p><p className="hsm-t">QRSE supports it until March 2027</p></div>
              <span className="hsm-arr"></span>
              <div className="hsm-box hsm-pale"><p className="hsm-lab">The handover</p><div className="hsm-prog"><i className="hsm-on"></i><i className="hsm-on"></i><i className="hsm-on"></i><i></i><i></i></div>
                <ul className="hsm-check">
                  <li><span className="hsm-st hsm-done">Done</span>WordPress admin access (Dec 4)</li>
                  <li><span className="hsm-st hsm-done">Done</span>Site export (Dec 4)</li>
                  <li><span className="hsm-st hsm-recv">Received</span>Hosting account invite (Dec 8)</li>
                  <li><span className="hsm-st hsm-need">Needed</span>Domain (hdot.wiki) login</li>
                  <li><span className="hsm-st hsm-need">Needed</span>HDOT owners for hosting, domain and content</li>
                </ul></div>
              <span className="hsm-arr"></span>
              <div className="hsm-box hsm-navy"><p className="hsm-lab">After the move</p><p className="hsm-t">The site and hosting are in HDOT's name, and HDOT owns it</p><p className="hsm-t">Rawlins can maintain it, for example on a retainer, or train HDOT staff</p></div>
            </div>
            <p className="hsm-goal"><b>Goal:</b> HDOT has the full site, the accounts and an owner for each before QRSE support ends in <b>March 2027</b>.</p>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>2</span></div>
        </div></section>

        <section className="hsm-slide" data-t="Why Rawlins recommends a new build"><div className="hsm-stage">
          <p className="hsm-eb">From Part 1 to Part 2</p>
          <h3>Why Rawlins recommends a new build</h3>
          <p className="hsm-sub">The move gives HDOT its site. What comes next is a recommendation, and HDOT decides.</p>
          <div className="hsm-body">
            <div className="hsm-two">
              <div className="hsm-box hsm-pale"><p className="hsm-lab">Why not keep today's site as it is</p>
                <ol className="hsm-reasons">
                  <li><b>Upkeep and security</b><span>It runs on WordPress with many add-ons to keep patched. A PHP security issue held up access during the transfer in October.</span></li>
                  <li><b>Limited functionality</b><span>An older tool, with limits on what it can connect to and automate.</span></li>
                  <li><b>The content is changing anyway</b><span>Forms, manuals and specs are being updated, so perfecting today's copy would mean doing the work twice.</span></li>
                  <li><b>HDOT has to be able to keep it up</b><span>Today's site takes far more manual upkeep from HDOT than a new build would. HDOT should not be left with a site it cannot maintain.</span></li>
                </ol></div>
              <div className="hsm-box hsm-navy"><p className="hsm-lab">What Rawlins recommends</p>
                <ul className="hsm-recs">
                  <li>Move the wiki off WordPress<span>: security upkeep, limited functionality and a dated tool</span></li>
                  <li>Build the wiki new, for the same job: guidance, forms and training</li>
                  <li>New hosting in HDOT's name</li>
                  <li>A platform built to connect to HDOT's systems</li>
                  <li>Content that staff can update without a developer</li>
                  <li>Rawlins can build and maintain it, or train HDOT staff</li>
                  <li>Staff keep using today's site as it is while the new one is built, so their work is not disrupted</li>
                </ul></div>
            </div>
            <div className="hsm-notes2"><p className="hsm-box"><b>The rebuild is the first step, not an extra:</b> even if HDOT keeps today's site as it is, Rawlins would recommend not leaving it on WordPress or its current hosting, which means a rebuild either way. That rebuild is the start of the new build: built once, then connected as far as HDOT chooses.</p><p className="hsm-box"><b>What decides the build:</b> who will maintain it, and any State rules on where and how it is built.</p></div>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>3</span></div>
        </div></section>

        <section className="hsm-slide" data-t="One site that connects HDOT's systems"><div className="hsm-stage hsm-dark">
          <p className="hsm-eb">Part 2 · The bigger picture</p>
          <h3>One site that connects HDOT's systems</h3>
          <p className="hsm-sub">One place for staff, connected to the systems where HDOT's records are kept. Select an area.</p>
          <div className="hsm-body">
            <Hub items={D.hub} kind="sys" onMapArea={onMapArea}><b>One HDOT site</b><span>one web address</span></Hub>
            <p className="hsm-fine">Examples from Rawlins' assessment, not a final list. What HDOT keeps, adds or drops is still being assessed. Each connection depends on what a system's API allows and what HDOT approves.</p>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>4</span></div>
        </div></section>

        <section className="hsm-slide" data-t="One site as HDOT's technology backbone"><div className="hsm-stage">
          <p className="hsm-eb">Part 2 · The bigger picture</p>
          <h3>One site as HDOT's technology backbone</h3>
          <p className="hsm-sub">The same idea in layers: who uses the site, what could live there, and what it connects to.</p>
          <div className="hsm-body">
            <div className="hsm-layers">
              <div className="hsm-box hsm-pale hsm-lay"><p className="hsm-lab">Who uses it</p><div className="hsm-chips"><span className="hsm-cx">Construction</span><span className="hsm-cx">Project delivery and design</span><span className="hsm-cx">Administration</span><span className="hsm-cx">Maintenance</span><span className="hsm-cx">Airports</span><span className="hsm-cx">Harbors</span></div></div>
              <div className="hsm-down"></div>
              <div className="hsm-box hsm-navy hsm-lay"><div><p className="hsm-lab">The site</p><p className="hsm-h1">One HDOT site, one web address</p></div><div><p className="hsm-lab">What could live there</p><div className="hsm-chips" style={{ marginTop: ".4em" }}><span className="hsm-cx">Guidance and manuals</span><span className="hsm-cx">Forms</span><span className="hsm-cx">Training and how-to videos</span><span className="hsm-cx">Dashboards</span><span className="hsm-cx">Search and AI answers</span><span className="hsm-cx">Project delivery guide (PDN)</span></div><p className="hsm-fine">The PDN can sit inside the one site or on its own.</p></div></div>
              <div className="hsm-box hsm-lay"><p className="hsm-lab">Connections</p><p style={{ fontSize: "1.1em" }}><b style={{ color: "var(--glow-ink)" }}>APIs:</b> how one system lets another read or send information, with HDOT's permission.</p></div>
              <div className="hsm-box hsm-lay"><div><p className="hsm-lab">HDOT's systems</p><p className="hsm-h1" style={{ color: "var(--navy)" }}>Where the records are kept</p></div>
                <div className="hsm-sys"><p><b>Planning and design:</b> Masterworks, Capital Planning, MRTP, E Step, PSS, ArcGIS, Engage</p><p><b>Construction:</b> HeadLight, ACC/Forma, PlanGrid, HaulHub, Survey123</p><p><b>Materials:</b> LIMS (not decided), HeadLight sampling and testing</p><p><b>Funding and compliance:</b> FEMIS, H4, FARM, CCCMS, Socrata</p><p><b>Administration:</b> Salesforce, permitting, correspondence</p><p><b>Maintenance:</b> AtomAI; fleet, condition, work-order and contract records</p></div></div>
            </div>
            <p className="hsm-fine">Examples from Rawlins' assessment, not a final list. What HDOT keeps, adds or drops is still being assessed. Also named: Power BI, eBuilder.</p>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>5</span></div>
        </div></section>

        <section className="hsm-slide" data-t="What a connected site could do"><div className="hsm-stage">
          <p className="hsm-eb">Part 2 · What it could do</p>
          <h3>What a connected site could do</h3>
          <p className="hsm-sub">A starting list, not a final one. Each depends on what a system's API allows and what HDOT approves.</p>
          <div className="hsm-body">
            <div className="hsm-fgrid">
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/></svg></span><h4>Find</h4><p>One search across manuals, specs, forms and training.</p><p className="hsm-ex"><b>Example:</b> Search a topic and get the spec, the form and the video together.</p></div>
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><path d="M12 4v12M6.5 11l5.5 5.5 5.5-5.5M5 20h14"/></svg></span><h4>Pull</h4><p>Reads information from a connected system, so staff don't re-type it.</p><p className="hsm-ex"><b>Example:</b> A project page shows the latest inspection from HeadLight.</p></div>
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><path d="M5 20V11M12 20V5M19 20v-7"/></svg></span><h4>Show</h4><p>Dashboards built from the data that is fed in.</p><p className="hsm-ex"><b>Example:</b> Leadership sees projects by district, status and decisions due.</p></div>
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><path d="M5 6l6 6-6 6M13 6l6 6-6 6"/></svg></span><h4>Automate</h4><p>A form filled in once goes where it needs to go.</p><p className="hsm-ex"><b>Example:</b> A field form goes to HeadLight, its reviewer, then the invoice.</p></div>
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg></span><h4>Answer</h4><p>An AI helper answers from HDOT's own manuals and specs.</p><p className="hsm-ex"><b>Example:</b> Ask in plain words and get the answer with a link to its source.</p></div>
              <div className="hsm-box hsm-fn"><span className="hsm-ic"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></span><h4>Teach</h4><p>Short how-to videos next to the guidance they explain.</p><p className="hsm-ex"><b>Example:</b> Two minutes on submitting an inspection form in HeadLight.</p></div>
            </div>
            <p className="hsm-band"><span className="hsm-lab">A working example</span>The Louisiana DOTD PDN website, built by Rawlins: a guide, a resource library and comment routing in one place</p>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>6</span></div>
        </div></section>

        <section className="hsm-slide" data-t="The pieces shape each other, so plan them together"><div className="hsm-stage">
          <p className="hsm-eb">Part 2 · Why now</p>
          <h3>The pieces shape each other, so plan them together</h3>
          <p className="hsm-sub">Platform, process and form decisions are in play now. Each one changes what the site has to do.</p>
          <div className="hsm-body">
            <div className="hsm-pr">
              <div className="hsm-pairs">
                <div className="hsm-pair hsm-hdr"><p className="hsm-lab">A decision in play</p><span></span><p className="hsm-lab">What it changes for the site</p></div>
                <div className="hsm-pair"><p className="hsm-d">Which forms move to HeadLight</p><span className="hsm-ar"></span><p className="hsm-c">Where staff find, start and track each form</p></div>
                <div className="hsm-pair"><p className="hsm-d">Masterworks and the 5-Year Work Program</p><span className="hsm-ar"></span><p className="hsm-c">The project data a project page and PDN tools could draw on</p></div>
                <div className="hsm-pair"><p className="hsm-d">The PDN for project delivery</p><span className="hsm-ar"></span><p className="hsm-c">Whether it sits inside the one site or links from it</p></div>
                <div className="hsm-pair"><p className="hsm-d">Data and AI governance</p><span className="hsm-ar"></span><p className="hsm-c">What an AI search may read and answer from</p></div>
                <div className="hsm-pair"><p className="hsm-d hsm-nd">LIMS (not decided)</p><span className="hsm-ar"></span><p className="hsm-c">Whether lab results can sit with the project</p></div>
                <p className="hsm-fine" style={{ marginTop: ".3em" }}>Examples from Rawlins' notes and assessment. What HDOT uses is still being assessed.</p>
              </div>
              <div className="hsm-box hsm-navy hsm-ask"><p className="hsm-lab">What this asks of us</p><p className="hsm-q">When a platform, process or form comes up with HDOT, ask what the website should do with it.</p><p className="hsm-s">Planned together, the pieces can be built once. Decided separately, they are harder to connect later.</p></div>
            </div>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>7</span></div>
        </div></section>

        <section className="hsm-slide" data-t="How Part 2 connects to our work"><div className="hsm-stage hsm-dark">
          <p className="hsm-eb">Part 2 · Internal, for the Rawlins team</p>
          <h3>How Part 2 connects to our work</h3>
          <p className="hsm-sub">The connected site meets work the team already has under way. Select a name.</p>
          <div className="hsm-body">
            <Hub items={D.team} kind="team" onMapArea={onMapArea}><b>Part 2</b><span>one connected HDOT site</span></Hub>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>8</span></div>
        </div></section>

        <section className="hsm-slide" data-t="Questions for HDOT"><div className="hsm-stage">
          <p className="hsm-eb">Part 1 and Part 2</p>
          <h3>Questions for HDOT</h3>
          <p className="hsm-sub">The best build depends on knowing these pieces.</p>
          <div className="hsm-body">
            <div className="hsm-qs">
              <div className="hsm-qcol"><p className="hsm-lab">The bigger picture</p><ol>
                <li><span className="hsm-qn">1</span><p>What are HDOT's big priorities, department-wide?<small>Recorded so far: connecting systems through Salesforce, a statewide AI policy with training, and permitting (Administration); one current source of truth (Highways); an AI strategy by 2029 (Director).</small></p></li>
                <li><span className="hsm-qn">2</span><p>What isn't working today, and how would you like your processes to work?</p></li>
                <li><span className="hsm-qn">3</span><p>Which integrations are under way or planned (for example HaulHub and HeadLight), who are the contacts, and can Rawlins join?</p></li>
              </ol></div>
              <div className="hsm-qcol"><p className="hsm-lab">The move and the build</p><ol>
                <li><span className="hsm-qn">4</span><p>Who owns and posts content after the move?</p></li>
                <li><span className="hsm-qn">5</span><p>Who will maintain the site, and do they see any issue with how it's built?</p></li>
                <li><span className="hsm-qn">6</span><p>Are there State or HDOT rules on where and how the site is built?</p></li>
                <li><span className="hsm-qn">7</span><p>Should the construction wiki stay a standalone site, and how should it relate to HDOT's other sites?</p></li>
              </ol></div>
            </div>
            <p className="hsm-cta">Which of these can HDOT answer this week?</p>
          </div>
          <div className="hsm-sf"><span>HDOT website · internal draft</span><span>9</span></div>
        </div></section>
        </div>
        <div className="hsm-deckbar">
          <button disabled={cur === 0} onClick={() => go(at.current - 1)}>Previous</button>
          <button disabled={caps.length > 0 && cur === caps.length - 1} onClick={() => go(at.current + 1)}>Next</button>
          <span className="hsm-cap"><span>Slide {cur + 1} of {caps.length}</span> · <span>{caps[cur] || ""}</span></span>
          <span className="hsm-dots">{caps.map((_, i) => <button key={i} aria-label={`Go to slide ${i + 1}`} aria-current={i === cur} onClick={() => go(i)} />)}</span>
          <button onClick={fullScreen}>Full screen</button>
        </div>
      </div>
      <details className="hsm-src"><summary>Sources for this slide</summary><p>{D.src[cur] || ""}</p></details>
    </section>
  );
}
