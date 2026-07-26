# Climateboard — climate.humankit.org

## What this is

Climateboard is a tool within **HumanKit** (humankit.org), a collection of
independent open-source web tools. Its job: a clear, honest, well-sourced
overview of **what is actually driving climate change** — greenhouse gas
emissions broken down by sector, gas, and country — as a fast static dashboard.

Tone: factual, not activist. Show the numbers, cite them, let them speak.

## Current status

**v1 prototype built.** Astro 5 static site; all three tabs implemented with
real sourced data: swipeable donut deck (Tab 1), warming-attribution
waterfall with drill-down popovers (Tab 2), emulated live counters (Tab 3).
Data pipeline (`scripts/fetch-data.mjs`) regenerates `data/*.json` from OWID
and NOAA; curated IPCC/IGCC files are hand-maintained. See `data/README.md`.

Stack: **Astro 5** (chosen 2026-07), static output to `dist/`. Rationale:
pre-renders SVG charts from data at build time, ships plain HTML/CSS/JS,
zero framework JS to the browser. Nothing in the product spec is limited by
Astro; ejecting later is easy since output is near-handwritten HTML.

Deployment: Cloudflare Pages, git-connected (user set this up). Build
command `npm run build`, output dir `dist`. Assume pushes to the connected
branch go live.

## Product spec (v1)

Goal: put climate impact **in proportion**. Counter greenwashed micro-guilt
(plastic straws, bags) by showing where emissions actually come from — by
country, sector, and fuel — and which personal choices matter at 100x
different scales. The tone rule still applies: no editorializing or "blame"
copy on the page. The numbers do the reframing; we cite them.

Structure: tabbed dashboard, tabs across the top.

### Tab 1 — Greenhouse gas emissions

Swipeable deck of hollow donut charts (touch swipe / scroll-snap, plus
prev/next buttons for desktop). Planned charts:

- **By country** — nested double donut: outer ring = share of emissions,
  inner ring = share of world population, same color per country.
- **By sector / end-use** — electricity & heat, transport (road, aviation,
  shipping, rail), buildings, industry, agriculture & land use. Drill-downs
  where data allows (e.g. aviation → passenger vs cargo vs private — the
  private-jet split needs a verified source before it ships).
- **By fuel / source** — coal, oil, gas, cement, flaring, land-use change.
- Candidates (to confirm): by gas (CO2 / CH4 / N2O / F-gases), cumulative
  historical emissions by country, per-capita by country, consumption-based
  (trade-adjusted) emissions.

### Tab 2 — Temperature (warming attribution)

One big stacked bar: observed warming (~1.3 °C in the 2020s vs 1850–1900)
decomposed by driver — CO2, methane, N2O, F-gases, minus aerosol cooling —
drawn on a 0 → 2 °C scale with markers at the 1.5 °C and 2 °C Paris limits.
Hover/tap a segment → popover breaking that driver into sub-sources.
Source: IPCC AR6 attribution figures (cited, with reference period).

### Tab 3 — Live counters (emulated real-time)

Debt-clock style big numbers, computed client-side as
`anchor value + elapsed time × documented rate`:

- Atmospheric CO2 (ppm) — NOAA Mauna Loa monthly mean + annual trend.
- Global temperature anomaly (°C) — latest annual value + long-term trend.
- Optionally: CO2 emitted so far this year (tonnes) — Global Carbon Project.

Each counter must be visibly labeled as an emulated estimate, showing the
anchor value, anchor date, and rate. No pretending it's a live sensor feed.

### Terminology corrections (settled)

- The climate gas is carbon **dioxide** (CO2); carbon monoxide is not a
  meaningful warming driver. Never let "CO" slip into copy.
- Warming today is ~1.3 °C, **not** 2 °C. 1.5/2 °C are the Paris limits —
  Tab 2 frames attribution as progress toward those limits.

## Architecture constraints (settled — don't re-litigate)

- **Static site only.** No backend, no database, no user accounts, no comments,
  no user-generated content. This is a deliberate umbrella-level decision.
- **Data lives in this repo** as committed JSON/CSV files. Global emissions
  data changes roughly yearly — a database would be over-engineering.
- **No runtime calls to third-party APIs** needed to render the site. Instead:
  fetch → transform → commit the data, via a small documented script
  (e.g. `scripts/`), so the build is reproducible and the data is versioned.
- Keep dependencies light. Plain HTML/CSS/JS is acceptable; Astro is acceptable
  if it earns its keep. Justify anything heavier (e.g. a charting library —
  hand-rolled SVG is fine for simple bars).

## Data sources & licensing

- **Our World in Data** (`owid-co2-data.csv`, grapher sector CSV) — CC-BY 4.0.
  Attribution is legally required: every chart/figure derived from OWID must
  credit them visibly. GDP column = Maddison Project, PPP 2011 intl-$ (lags
  ~2 years: latest 2022).
- **IPCC AR6** — figure *data* is CC-BY 4.0 (CEDA). Warming attribution comes
  from the AR6 WGI SPM Figure SPM.2 underlying CSVs; cite figure + DOI.
- **NOAA GML** — public domain. NOTE: the old `webdata/.../co2_mm_mlo.txt`
  mirror is frozen at 2018; use `aftp/products/trends/co2/co2_mm_mlo.txt`.
- **IGCC/ESSD** (Forster et al.) — CC-BY 4.0. **WMO**, **UNEP GMA** — cited.
- Rule: every number shown on the page has a visible source and reference year.
  Unsourced claims do not ship.
- **Co-location rule (user decision):** every file in `data/` carries a
  `sources` block (publisher, url, rawUrl, license, reference period, fetch
  date). The site renders citations from these blocks. Keep number and source
  side by side so any figure can be re-verified by opening one file. Fetched
  files are regenerated by script; curated files change only with a source
  in hand.

## Non-goals

Policy advocacy, real-time/live data, personalization, user tracking, accounts.

## Local development

Node.js 20 (via nvm) and npm.

- `npm install` — install (Astro is the only dependency)
- `npm run dev` — local preview
- `npm run build` — production build to `dist/`
- `npm run fetch-data` — regenerate `data/*.json` from OWID + NOAA (run
  ~yearly; review the diff before committing)

## Future UI direction (user decision, 2026-07 — not yet scheduled)

The current card-deck UI is a **prototype shell**. The target design:

- Each graph fills the entire screen, with an info panel on the right.
- Swiping up/down moves between tabs; swiping left/right moves between
  graphs within a tab — the whole screen transitions.
- Graphs become highly interactive: e.g. clicking the US arc of a donut
  zooms into it and re-divides the arc into sub-segments (that country's
  sectors/sources).

Consequence for code written now: **chart components must stay
layout-agnostic** — plain data in, SVG out, no assumptions about cards,
decks, or screen size. The shell (tabs, deck, future full-screen pager)
owns layout; charts and `data/*.json` survive a redesign untouched.
Theme: dark first; a light/dark switcher may come later (colors are already
CSS custom properties for this reason).

## Backlog / ideas (not scheduled)

- **Aviation drill-down** (passenger vs cargo vs private jets) — ship only
  with a verified source (candidates: ICCT, IEA, Transport & Environment).
- Transport sub-sectors (road/rail/aviation/shipping) — check Climate Watch.
- **"Perspective" section** (user idea): personal actions at their real
  relative scales (flying vs driving vs diet vs straws); EV battery
  production; AI-training energy & water use; plastics and other
  hard-to-quantify impacts (marine life). Different units — do NOT force
  these into CO2; each needs its own honest visualization.
- Alternatives to GDP for "share of world output": physical production
  shares (steel, cement, electricity) if a good source exists.

## Related

- Umbrella project context lives in `../AGENTS.md` (local-only file, not
  tracked in any repo). Key inherited rules: static-first, no UGC, open source
  (MIT code), no secrets committed.
- Landing page: github.com/humankit-org/landing (links here as
  `climate.humankit.org`).
