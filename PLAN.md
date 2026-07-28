# PLAN — Climateboard

Living roadmap. For architecture rules and data sourcing, see AGENTS.md;
for dataset documentation, see data/README.md.

## Done

- **Full-screen slide shell** — vertical swipe = tabs, horizontal = graphs;
  dots-minimap rail, prev/next arrows, deep links (`/#slide-<id>`), dark fade.
- **Emissions tab**
  - *By country*: nested donut (outer = emissions, inner = population),
    outer-ring morph territorial ↔ trade-adjusted, EU-27 bundled with
    member breakdown, "Rest of world" zooms in place with breakdown panel,
    per-country zoom panels (stats + import/export bars), ranked ratio lists.
  - *By sector*: donut (Climate Watch sectors).
  - *By source & by gas*: two bar charts on one slide.
- **Temperature tab** — faded HadCRUT5 hockey stick + vertical warming-driver
  bar (IPCC AR6), Paris limit lines, live °C counter with matching marker line,
  clickable segments with breakdowns.
- **Stats tab** — emulated counters: CO2 ppm, human-induced warming, fossil
  CO2 this year, plastic production. Each labeled with anchor + rate.
- **Historical tab** — cumulative all-time CO2 by country.
- **/about** — accuracy caveats + full source list with licenses/DOIs.
- **Data pipeline** — `npm run fetch-data` regenerates data/*.json (OWID,
  NOAA, HadCRUT5); every file carries a `sources` block.

## Next (queued ideas, unsorted)

- Aviation drill-down (passenger / cargo / private) — needs a verified
  source first (ICCT, IEA, Transport & Environment).
- Transport sub-sectors (road / rail / aviation / shipping) — Climate Watch.
- "Perspective" section: personal actions at real relative scales (flight vs
  driving vs diet vs straws); EV battery production; AI-training energy &
  water; plastics and other hard-to-quantify impacts. Different units per
  story — never forced into CO2.
- Physical-output shares (steel, cement, electricity) as an alternative
  "share of world output" lens (GDP already explored; kept in data/).
- Curated, sourced per-country "why" notes for zoom panels.
- Performance pass for low-end Linux/Firefox machines (SVG filter usage,
  scroll-snap tuning) if reports persist.
- Light theme (colors are already CSS custom properties).

## Working agreements

- UI iterations happen via todo.md notes → implement → screenshot-verify
  with `node scripts/screenshot.mjs` (needs playwright + chromium installed
  and the site served locally).
- Numbers ship only with a visible source; caveats live on /about and in
  the data file's `notes`.
- todo.md is the user's scratch list — clear or archive it after each batch.
