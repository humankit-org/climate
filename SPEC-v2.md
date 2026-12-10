# Climateboard v2 — Vision, Technical Specification, and Rebuild Framework

Status: proposal. Phase 1 is implemented in the `v2` worktree.
Baseline: `f11fab4` (v1 production at climate.humankit.org).
Author: engineering review, 2026-12-05.

> **Implementation decision (2026-12-05):** the user chose to keep the
> full-screen slide deck. v2 therefore retains the vertical-tab /
> horizontal-graph scroll-snap shell, with a slim minimap rail and top-right
> arrows. The "scrollable chapter pages" recommendation elsewhere in this
> document was not adopted. The performance rules — no whole-SVG scale, no
> filter-based animation, no on-arc label clutter — still apply.
>
> **Later iteration:** Sources & gases, Warming, and History/cumulative were
> merged into one Climate slide; the country ring gained in-band country
> labels, size-dependent rotation/zoom, a ratio-bar list, horizontal
> sector/fuel bars, a focused member ring for EU/Rest-of-world, and a
> searchable all-countries table. The cumulative ring is now an interactive
> nested explorer with an EU group. See the current-request checklist in
> `PLAN.md` for the authoritative state.

This document is deliberately a clean-sheet specification. It describes what the
site should do, not what the current code does. The current implementation is
useful as a source of data and as a list of failure modes; it is not a
foundation to patch.

---

## 0. Executive summary

Climateboard should be a **sourced, interactive atlas of emissions**: one clear
ring that shows a part-to-whole composition, a side panel that explains the
selected slice, and a small set of lenses that change the question rather than
the layout.

The core questions:

1. **How big is this?** Absolute emissions, share, year, unit.
2. **Compared to what?** Population, world average, other countries, history.
3. **What can change it?** Sector, fuel, consumption, personal action.

The hollow ring is the signature visual, but it is the **entry point**, not the
only chart. Rings are for composition. Bars are for ranking and comparison.
Lines are for time. A waterfall is for attribution. This prevents the current
problem where every question is forced into a rainbow donut.

The site should never give a single answer to "who is at fault". It should give
four accounting lenses and let the user switch:

- **Produced (territorial):** emissions from fuel burned and cement made inside
  a country's borders.
- **Consumed (trade-adjusted):** emissions embodied in the goods and services a
  country consumes, wherever they were produced.
- **Cumulative:** historical emissions since 1750, with a "since 1990" toggle.
- **Per person:** averages, with a clear warning that averages are not verdicts.

Plus two physical lenses: **sector** (what the emissions are for) and **fuel /
gas** (what they physically are). The site should state which lens is active in
the title, the center of the ring, the side panel, and the source footer.

Individual action belongs in its own chapter, framed as **scale**, not guilt:
what one person can change, what systems control, and where the two meet. It
must not be forced into CO2 where the unit is dishonest (plastic, water, land).

---

## 1. Product principles

1. **One primary chart per view.** Secondary charts live below or beside it.
2. **The chart does not move when you click it.** Selection is shown by
   emphasis, a small offset, and a side panel. No full-SVG scale, no explosion
   that pushes the chart off-screen, no layout swap that hides the context.
3. **Hover previews; click pins.** Hover never changes layout. Clicking opens a
   persistent detail state with a breadcrumb and a back action.
4. **Every number has a unit, a year, and a source.** Metric differences (CO2 vs
   CO2e, territorial vs consumption) are visible, not buried in `/about`.
<<<<<<< HEAD
5. **Top N + other, with the full list one click away.** A ring cannot show 213
=======
5. **Top N + other, with the full list one click away.** A ring cannot show 178
>>>>>>> 4d4160c281d53522369f5619ac9a73dc0d906271
   countries honestly. The ring shows the top 10 + EU + rest; the table shows
   all of them.
6. **Labels outside the ring.** At most three on-arc labels; the rest are in a
   legend or table. No label collisions.
7. **No full-screen scroll hijacking.** Keep the full-screen visual language,
   but use normal scrolling and real page routes. Nested scroll-snap is
   unpredictable with trackpads, keyboards, and screen readers.
8. **Static first.** Astro renders the default chart at build time. JavaScript
   only handles selection, drill-down, and animation. The page still reads
   without JS.
9. **Performance is a feature.** No filter-based glow, no scale transforms on
   large SVGs, no animations on more than one chart at a time.
10. **Neutral language.** "Largest emitter", "net importer", "historical
    cumulative" — not "guilty", "worst", "to blame".

---

## 2. Current-state diagnosis

### 2.1 What I measured

Environment: Windows, Chromium via Playwright, local production build
(`astro preview`), 1600×1000 desktop.

| Measurement | Result |
|---|---|
| `dist/index.html` | 181 KB uncompressed |
| Client JS | ~20.5 KB uncompressed (~7.2 KB gzip) |
| First contentful paint, desktop | ~108 ms |
| First contentful paint, 4× CPU + Slow 3G | ~660 ms |
| First click on China (synchronous handler) | ~226 ms |
| Subsequent country selection | ~13 ms |
| Frames after clicking China | p95 ~50 ms, max ~83 ms |
| Frames after clicking EU / Rest of world | **3–14 fps, p95 217–233 ms, max 300–433 ms** |

The site is **not network-bound**. The 181 KB document is acceptable and the
build is fast. The "freeze" is caused by rendering and layout work after a
click, especially group drill-downs.

### 2.2 Root causes

| # | Symptom | Cause | Where |
|---|---|---|---|
| 1 | Clicking EU or Rest of world freezes the page | The whole 1200 px SVG is scaled to 3.6× while 37 circles animate dash arrays; the scaled SVG is ~4300 px wide and every segment has a `drop-shadow` filter during hover. | `DonutChart.astro` `setZoomTransform`, `groupAlign`, `tweenDash`; `global.css` `.donut svg`, `.seg:hover` |
| 2 | Clicking another country while zoomed leaves stale highlights / jumps | The state machine is implicit. `countryAlign` does not reset a previous group split; `tween` cancels the rAF without updating `__angle`; `markActive` clears `.active` but not split/member state. | `DonutChart.astro` 196–209, 354–448, 470–497 |
| 3 | "Rest of world" looks like 100% of the world | `groupAlign` replaces the group arc with member arcs and zooms the whole ring. There is no breadcrumb or context that the group is 28% of the world. | `DonutChart.astro` 387–401; `doSplit` |
| 4 | EU detail panel is clipped / first stat hidden | `.country-zoomed` grid + `.country-zoom-info { align-self:center }` + an absolutely positioned `.zoom-header` on top. The first row slides under the title. | `global.css` 408–454; `index.astro` 376–394 |
| 5 | Labels overlap (UK / Indonesia / Germany; Buildings; Rest) | Fixed `labelThreshold` and midpoint placement; long labels are not measured or collision-resolved. Scaling the SVG also scales the fonts. | `DonutChart.astro` 60–63, 136–170 |
| 6 | Hover card covers the chart and other labels | Fixed 320 px card absolutely positioned at `right:0`, vertically centered, over the chart. | `global.css` 194–212 |
| 7 | Temperature chart has overlapping text and a 9-decimal counter | Fixed 1180×700 geometry; caption at `BOTTOM+24`, live counter at `BOTTOM+42`; the counter prints 9 decimals at 14 px and overlaps the axis. | `WarmingBar.astro` 147–189 |
| 8 | Temperature bar says 1.83 °C while warming is ~1.3 °C | Only positive drivers are drawn; cooling drivers are described in text. The stack is gross, not net, but visually reads as the warming total. | `WarmingBar.astro` 57–67, 120–145 |
| 9 | Stats page has huge dead space and meaningless precision | Four cards in a grid with `height:100%`; the warming counter prints 9 decimals; counters rewrite text at 8 fps. | `index.astro` 744–793, 845–871; `global.css` 297–331 |
| 10 | Mobile layout overlaps and cuts content | Title, toggle, chart, and info panel are independently positioned; `.zoom-header` is absolute; the mobile grid uses fixed `dvh` rows. | `global.css` 629–658; screenshot `mobile-country.png` |
| 11 | Numbers don't reconcile across views | Country ring total 38.6 Gt (fossil CO2, 2024); fuel total 43.2 Gt (incl. land use); sector total 52.0 Gt CO2e (2023); gas total 59.0 Gt CO2e (2024). The UI presents them all as "the total". | `data/*.json`; `index.astro` centers |
| 12 | "Trade" bar is misleading | It draws two independently normalized bars ("produced" and "consumed") in a flex row and computes a percentage from `share × max(share)`. That is not a share of anything, and it is not import/export data. | `index.astro` 1115–1171 |
| 13 | "Who" is incomplete | Ring shows top 9 + EU + rest; rest members are top 11 + "Other"; the other 160+ countries are not reachable. There is no search or full table. | `index.astro` 249–344; `country-breakdowns.json` |
| 14 | Colours drift between views | Countries get hard-coded top colours then palette-by-index; sectors use `SECTOR_PALETTE` in the bar but `colorFor` in the ring; reordering data changes colours. | `index.astro` 26–63, 1031–1053 |
| 15 | Accessibility gaps | `<circle>` segments lack `role`/`aria-pressed`; focus outline is removed; no data table; colour-only encoding; no reduced-motion; nested scroll-snap is hostile to keyboard/screen-reader users. | `DonutChart.astro` 91–180; `global.css` 164–175 |
| 16 | Navigation has four competing models | Minimap rail, arrows, swipe, keyboard, and `history.replaceState` on scroll. Active state is inferred from IntersectionObserver thresholds and can desync. | `index.astro` 873–976 |

### 2.3 What is worth keeping

- Astro 5 static site + Cloudflare Workers static assets. The deployment is
  fine; the build is ~1.2 s.
- The `data/` pipeline with co-located `sources` blocks. This is the strongest
  part of the project.
- The dark visual language and the hollow-ring idea.
- The **concept** of EU bundling and "Rest of world", but not the current
  implementation.
- The country stats (emissions, population, per-capita, ratio, cumulative).
- The warming attribution data and the hockey-stick framing.
- The "live estimates are emulated, anchored, and labeled" honesty rule.

### 2.4 What should be thrown away

- The single 46 KB `index.astro` page with six slides mounted at once.
- The 360-line imperative `DonutChart` script and its label-based state.
- Whole-SVG scale transforms, drop-shadow filters, and arc-label placement.
- Nested scroll-snap and the minimap rail.
- The hard-coded top-5 lists in the HTML.
- The fake trade bar and the 9-decimal counters.

---

## 3. Information architecture

### 3.1 Top-level pages

| Page | URL | Question it answers |
|---|---|---|
| **Overview** | `/` | What is the big picture? Where do emissions come from? |
| **Countries** | `/countries` | Who emits, under which accounting lens? |
| **Sectors & fuels** | `/sectors` | What are the emissions for, and what are they physically? |
| **Warming** | `/warming` | Why is the planet warming, and how much? |
| **Actions** | `/actions` | What can one person do, and how does it compare? |
| **Data & sources** | `/data` | What are the numbers, definitions, caveats, and licenses? |
| **About** | `/about` | What is this project, and how is it built? |

`Data & sources` can absorb the current `/about` page. Keep `/about` as a
redirect or a short project page; put methodology and the full source list in
`/data`.

### 3.2 Navigation

- Fixed top bar: brand, five chapter links, and a `Data & sources` link.
- Within a chapter: a row of **lens chips** (segmented control) under the title.
- Drilled-down states use a **breadcrumb** (`World / European Union / Germany`)
  and a visible Back button.
- No minimap, no arrows, no horizontal swipe between unrelated charts. The
  primary navigation is the page and the lens chips. A "next chapter" link at
  the bottom of each page is enough.
- Keyboard: `Tab` through the chart segments/chips; `Enter`/`Space` selects;
  `Esc` goes back one level; browser Back works.
- URLs carry state:
  - `/countries?lens=produced`
  - `/countries?lens=consumed&group=EU`
  - `/countries?lens=produced&country=CHN`
  - `/sectors?lens=sector&item=transport`
  - `/warming?driver=co2`
  - `/actions?item=flight`
- `history.pushState` on selection; `popstate` restores state. No state is
  inferred from scroll position.

### 3.3 Selection model

One state object per page:

```ts
type Lens = {
  metric: "CO2" | "CO2e";
  accounting: "territorial" | "consumption" | "cumulative";
  year: number;
  unit: string;
};

type Selection =
  | { level: "world" }
  | { level: "group"; groupId: "EU" | "ROW" }
  | { level: "item"; itemId: string; parentId?: "EU" | "ROW" };
```

- **World** is the default. The ring shows the world composition.
- **Group** subdivides the selected group's arc *in place*. The ring does not
  scale or leave the viewport. The center shows the group's total and share of
  the world. The side panel lists members.
- **Item** selects a country/sector/fuel/gas. The ring dims the other segments,
  offsets the selected segment by a few pixels, and the side panel shows detail.
- Clicking the selected item again, clicking the background, pressing `Esc`, or
  using the breadcrumb returns one level.
- `hover` is a separate ephemeral state; it never mutates `Selection` and never
  changes layout.

---

## 4. Chart specifications

### 4.1 Overview — "The world in one ring"

**Purpose:** give a first-time visitor the big picture in under ten seconds,
then offer a way into the detail.

**Hero ring**
- Single ring, 8–12 segments.
- Four lenses, switched by a segmented control:
  - `Country` (default): top 10 + EU + Rest of world; fossil CO2; 2024.
  - `Sector`: 11 sectors; all-GHG CO2e; 2023.
  - `Fuel`: coal, oil, gas, cement, flaring, other industry, land-use change;
    CO2; 2024.
  - `Gas`: CO2 fossil, CO2 land use, methane, N2O, F-gases; CO2e; 2024.
- Center: total + unit + year. On hover: segment name + share + absolute; on
  leave: total.
- Labels: at most three outside labels with leader lines; the rest in a compact
  legend under the ring.
- Click: navigate to the relevant page with that item selected. No drill-down on
  the overview.

**Supporting content**
- Three headline cards with a single number and a one-line definition:
  - "China: 31.8% of fossil CO2" (or the current largest).
  - "Electricity & heat: 32.7% of GHG" (or the current largest sector).
  - "≈1.3 °C above 1850–1900" (current warming).
- A short "How to read this" disclosure: units, territorial vs consumption,
  CO2 vs CO2e, year.
- A source footer.

**Interactions**
- Lens toggle: 180 ms arc morph; no layout shift; keyboard as a radio group.
- Hover: highlight + center caption; no floating card on top of the ring.
- Click: route change; the target page opens in its selected state.
- Mobile: ring ~85vw, legend below, lens chips horizontally scrollable.

**Do not** put the population ring on the overview. The nested ring is the
Countries hero; the overview stays singular and calm.

---

### 4.2 Countries — "Who emits?"

**Purpose:** the core accountability view. Let the user switch lenses without
losing context, drill into groups, and reach every country.

**Hero: nested ring**
- Outer ring: share of world emissions for the active lens.
- Inner ring: share of world population, same segment order and colour.
- Segments: top 10 by emissions + `European Union` + `Rest of world`. The EU is
  a group, clearly marked with a group badge; Rest of world is neutral gray.
- Center: world total + unit + year. When selected: selected name + share +
  absolute, with the world total on a second line.
- Lens chips:
  - `Produced · 2024`
  - `Consumed · 2023`
  - `All time · 1750–2024`
- A second, smaller control: `Share` / `Absolute` / `Per person` for the
  supporting ranking; the hero ring always encodes share (the center carries
  the absolute).
- A note: "Outer = emissions; inner = population. A country above the diagonal
  emits more than its population share."

**Hover**
- Highlight both arcs for the same item.
- Side panel previews the stats (name, share, population share, ratio,
  per-capita, cumulative share).
- No floating card over the ring. On mobile, the panel is a bottom sheet that
  appears on tap, not hover.

**Click: country**
- Select the country. Dim the other segments to ~25% opacity; keep the selected
  segment at full colour and offset it outward by 6 px.
- Center switches to the country name, share, and absolute emissions.
- Side panel becomes the country detail (below).
- URL: `?country=CHN`.
- No scaling, no rotation, no layout replacement. The ring stays in the same
  position so the user keeps context.

**Click: European Union**
- Subdivide the EU arc **inside its existing angular span** into member arcs.
  The total EU arc does not grow. The inner population ring subdivides on the
  same boundaries.
- Center: European Union, share of world, absolute.
- Side panel: member list sorted by emissions, with share, population share,
  per-capita, and a small bar. Search if the list is long.
- Breadcrumb: `World / European Union`. Click a member: `World / European Union /
  Germany`.
- Back: member → EU → world. No zoom, no clipped arcs.

**Click: Rest of world**
- Subdivide the gray arc into the top 8 remaining countries + `Other countries`.
  The arc stays exactly the same angular size; the center says "Rest of world —
  28% of world emissions", so it can never be mistaken for 100%.
- Side panel: a searchable list of all remaining countries, with a note that
  international aviation and shipping are included here.
- Click a country: select it as usual. Back returns to the group, then world.

**Click: cumulative lens**
- Same ring geometry, but the segments are cumulative shares since 1750. The
  center says "1750–2024 · CO2 incl. land use". A toggle `Since 1750` / `Since
  1990` is allowed; both are labeled.
- The "Rest of world" note explains that data coverage is weaker before 1950.

**Side panel — default (no selection)**
- Title: "Top 10 emitters".
- A compact ranked list with a mini bar, share, and ratio.
<<<<<<< HEAD
- A "View all 213 countries" button that opens the table (EU un-bundled;
  Rest of world excluded because it is a group, not a country).
=======
- A "View all 178 countries" button that opens the table.
>>>>>>> 4d4160c281d53522369f5619ac9a73dc0d906271
- A one-sentence "What the rings mean" with a link to the methodology.

**Side panel — country selected**
- Header: country name, ISO, year, close/back.
- Six stat tiles:
  - Emissions (Mt CO2 or Mt CO2e, depending on lens).
  - Share of world.
  - Population share.
  - Ratio to global average per person.
  - Per-capita (t/person).
  - Cumulative share (or "not available").
- **Where it comes from** — two 100% horizontal stacked bars:
  - Sector mix (GHG, CO2e, latest sector year). Top 3 labels + "show all".
  - Fuel mix (CO2, latest fuel year). Top 3 labels + "show all".
- **Produced vs consumed** — two horizontal bars on the same scale (Mt CO2):
  - Produced here (territorial).
  - Consumed here (trade-adjusted).
  - Net difference (consumption − territorial), labeled "net carbon imports"
    when positive, "net carbon exports" when negative. Do not call it
    "import/export percentages"; the data does not support that.
  - A year-mismatch note when the two datasets use different years.
- **Over time** — a line chart for the selected country, 1960–latest, with a
  toggle `Absolute` / `Per person` / `Share of world`. If the series is not
  available, show "not available for this country" with a source note.
- **Compare** — pin up to three countries. The comparison view shows grouped
  bars for emissions, per-capita, and cumulative share. (Phase 2.)
- Source footer with dataset, year, license, and a link to the exact data file.

**Below the hero: four supporting views**
1. **Ranking** — horizontal bars, top 20; toggle share / absolute / per-capita.
   Click a bar selects the country.
2. **Fair share** — dumbbell chart for the top 20: emissions share vs population
   share, connected by a line; a 1× reference line. This is the clearest way to
   show "above or below its population share". Click selects.
3. **Trade** — diverging bars of net carbon imports (consumption − territorial)
   for the top 20; positive = net importer, negative = net exporter. Click
   selects. This is the honest trade lens.
4. **All countries** — a searchable, sortable table with columns: country,
   emissions, share, population share, ratio, per-capita, cumulative share,
   consumption share. Click a row selects. CSV download. This is the complete
   answer to "who"; the ring is the summary.

**Mobile**
- Ring at ~90vw, no on-arc labels; legend collapses to top 5 + "show all".
- Lens chips horizontally scrollable, sticky under the header.
- Selecting opens a bottom sheet with the country detail; the ring remains
  visible above it.
- The table becomes stacked cards with the key numbers; sort/search in a
  toolbar.

**Do not**
- Scale the SVG.
- Replace the ring with a new ring for a group.
- Rotate the ring so labels leave the viewport.
- Hide the world total when a country is selected; show it on a second line.

---

### 4.3 Sectors & fuels — "What are the emissions for, and what are they?"

**Purpose:** connect the country view to the physical and economic structure of
emissions, without mixing incompatible totals.

**Layout:** two columns on desktop; stacked on mobile.

**Lens chips:** `Sector` / `Fuel` / `Gas`.

**Sector ring**
- 11 sectors: electricity & heat, transport, agriculture, manufacturing &
  construction, fugitive emissions, buildings, industry, waste, aviation &
  shipping, other fuel combustion, land-use change & forestry.
- Unit: GHG in CO2e; year: 2023 (or latest common year).
- Center: total CO2e + year.
- Click a sector: select; side panel shows definition, share, absolute,
  sub-sectors if sourced, top countries if sourced, and a source.
- If sub-sectors exist, a `Drill down` button replaces the ring with the
  sub-sectors within the same total; breadcrumb `Sectors / Transport`. If they
  do not exist, the button is absent and the panel says "no verified
  sub-breakdown".
- Transport drill-down is a data task: road / aviation / shipping / rail only
  with a verified source. Do not ship a made-up split.

**Fuel ring**
- 7 sources: coal, oil, gas, cement, flaring, other industry, land-use change.
- Unit: CO2; year: 2024.
- Center: 43.2 Gt CO2 including land use, with a note that the country ring's
  38.6 Gt is fossil-only. This is the key reconciliation the current site
  lacks.
- Click a fuel: side panel shows definition, share, absolute, and a trend line
  if the source provides a time series. Cross-link to the sector view where a
  fuel maps cleanly (e.g., coal → electricity & heat) only if the source
  supports the mapping.

**Gas ring**
- 5 categories: fossil CO2, land-use CO2, methane, N2O, F-gases.
- Unit: CO2e; year: 2024. Center total is the gas dataset's total, explicitly
  labeled; it may differ from the sector inventory. Add a `Why do these totals
  differ?` note.
- Click a gas: side panel shows GWP100, share, absolute, and the F-gas residual
  caveat. No sector/fuel double counting.

**Cross-links**
- A country's sector bar links to `/sectors?lens=sector&item=transport`, opening
  the sector already selected.
- A sector panel lists the top five countries for that sector when the data
  exists; clicking one goes to the country detail.

**Do not**
- Put sector and fuel shares in the same ring.
- Show a 52 Gt total next to a 59 Gt total without a reconciliation note.
- Use different palettes for the same sector in different views.

---

### 4.4 Warming — "Why is it warming?"

**Purpose:** show the observed warming and decompose it honestly, including
cooling, with uncertainty and sources.

**Top chart: temperature series**
- A line/area chart, 1850–2024, annual global temperature anomaly vs 1850–1900.
- One thin annual line + one thicker 10-year smoothed line. (Replace the 176
  bars; they are visually heavy and cause axis crowding.)
- Paris 1.5 °C and 2.0 °C dashed lines.
- Current marker at ≈1.3 °C, labeled "2025 · human-induced ≈1.3 °C" with a
  source note. Optionally a second marker for the latest observed single year
  (1.55 °C in 2025), clearly distinguished from the human-induced trend.
- Hover a year: tooltip with the annual value. Click: pin the year and show its
  value in the side panel.
- No brush/zoom in v2; a range slider is a later enhancement.

**Attribution waterfall**
- A vertical waterfall from 0 to net, using the AR6 2010–2019 assessment:
  - CO2 +0.79
  - CH4 +0.51
  - N2O +0.09
  - F-gases +0.10
  - Other warming +0.34
  - Aerosol cooling −0.71
  - Land-use change −0.08
  - Net ≈ +1.04 °C
- Positive segments warm colours; negative segments cool colours/hatched.
- A net bracket and label: "Net human-caused warming ≈ 1.04 °C (2010–2019)".
- A separate "today" marker at ≈1.3 °C, with a note that the periods differ.
- Do not draw a gross positive stack that crosses the 1.5 line without the
  cooling segments; that is the current chart's most misleading feature.
- Uncertainty ranges: show them in the side panel, not as overlapping whiskers
  on every segment (ranges are not additive).

**Click a driver**
- Side panel: definition, best estimate, very likely range, sub-sources
  (e.g., CO2 fossil vs land use; methane fossil vs agriculture/waste), and the
  source. Highlight the segment; no layout shift.

**Current warming card**
- "≈1.3 °C above 1850–1900"
- "+0.27 °C/decade"
- "Updated YYYY-MM-DD · emulated estimate from IGCC/ESSD"
- No 9-decimal counter. If it must tick, show 2 decimals and update at most once
  per minute; pause when the tab is hidden. The counter is a footnote, not the
  hero.

**Methodology note**
- AR6 vs IGCC periods differ by design; uncertainty ranges are not additive;
  the baseline is 1850–1900; the series is re-baselined from HadCRUT5's native
  1961–1990.

---

### 4.5 Actions — "What can one person do?"

**Purpose:** answer the individual question honestly, at the right scale, without
greenwashing or guilt.

**This chapter is data-dependent.** Ship it only with sourced values. If the
data is not ready, ship a "Perspective" page with a small number of sourced
comparisons and a clear "data gaps" note; do not invent a calculator.

**Chart A: personal choices at a glance**
- Horizontal bars in tCO2e per year (or per action), sorted.
- Candidate rows (each needs a source, functional unit, boundary, year):
  - One return transatlantic flight vs one short-haul flight.
  - A year of car commuting (petrol vs EV, with grid mix).
  - Home heating: gas vs heat pump, insulation.
  - Diet: beef-heavy vs plant-forward; food waste.
  - Goods/services: one new phone/laptop, fast fashion.
- Reference lines: global average per capita, selected country average, EU/US
  averages. The user can choose a country from a small selector.
- Click a bar: assumption panel with the calculation, source, and "what this
  does not include."
- A `log scale` toggle only if the range makes linear bars unreadable; label it
  clearly and keep the numeric values visible.

**Chart B: system vs individual**
- A country's emissions by sector, with a note: "Personal choices act mainly in
  buildings, transport, food, and goods; electricity, industry, and land use are
  shaped by infrastructure and policy."
- Three columns of levers:
  - **Personal:** flights, car, home, diet, goods.
  - **Community/civic:** local transport, planning, workplace, advocacy, voting.
  - **System:** grid, industry, buildings, agriculture, land use.
- Do not assign a fake numeric impact to civic actions. Mark them as
  "not quantified here" and link to the sources that discuss them.

**Chart C: scale check**
- A factor chart: one action vs annual per-capita emissions, annotated ×0.1,
  ×1, ×10. This directly delivers the original "100× different scales" idea.
- Separate cards for impacts that should not be forced into CO2: plastic
  production/waste (tonnes), water (litres), land (hectares). Each with its own
  unit and source.

**Tone**
- "These are averages; your mileage varies."
- "Individual action is one lever; systems set the baseline."
- No "carbon footprint" guilt framing; no claims that one action "saves the
  planet."

**Data sources to evaluate**
- OWID per-capita CO2 and food footprints.
- UK DESNZ/DEFRA GHG conversion factors.
- ICCT (aviation, cars).
- IEA (electricity, heat pumps, EVs).
- IPCC AR6 WGIII (mitigation options).
- EPA GHG equivalencies (US).
- Project Drawdown (solution rankings; use only if the unit is clear).

---

### 4.6 Shared chart behaviour

| State | Behaviour |
|---|---|
| Default | Static SSR SVG; no JS required to read; source footer visible. |
| Hover | Highlight matching segments (outer/inner); preview in side panel; no layout change; no floating card over the chart. |
| Focus | Visible focus ring; keyboard `Tab` moves segment to segment; `Enter`/`Space` selects; arrow keys move within a ring. |
| Selected | Dim others; 6 px offset; center updates; side panel detail; URL updates; `Esc`/breadcrumb/back restores. |
| Group | Subdivide the group arc in place; no scale; center shows group total and world share; side panel lists members. |
| Lens change | Keep selection if the item exists in the new lens; otherwise reset to world and show a one-line note. |
| Empty | "No data for this item/year" + source note; never render a zero bar or a blank ring. |
| Loading | Skeleton for lazily loaded detail; never blank the chart. |
| Error | Keep the SSR chart; show a retry in the panel; no console-only failure. |
| Reduced motion | No morph/tween; instant state change; no live counter animation. |

---

## 5. Visual system

### 5.1 Layout

- Desktop: 12-column grid, max width 1440 px. Hero chart 7 columns; side panel
  4 columns; 1 column gutter. Secondary charts full width below.
- The ring is centered in its column; the side panel is fixed-width (360–420
  px) and does not overlap the chart.
- The chart has a minimum size of 480×480; it scales down to 320×320 on small
  screens.
- No element is positioned over the chart except a small tooltip that follows
  the pointer and flips to stay in view.

### 5.2 Ring geometry

- Outer radius ≈ 42% of the min(width, height); ring thickness ≈ 18% of radius.
- Inner ring radius ≈ 26%; thickness ≈ 14%.
- 2 px gap between segments.
- A neutral track behind each ring.
- No drop shadows. Hover = +8% lightness and a 1 px lighter stroke; selected =
  6 px outward offset and a 2 px stroke.
- Use `<path>` donut segments (fill), not `<circle>` with dash arrays. This
  gives a large hit area and avoids the current thin-arc click targets.
- Labels: max 3 outside labels with leader lines; legend for the rest. If the
  ring is used on mobile, no outside labels; legend only.

### 5.3 Colour

- One stable colour per entity ID, defined in `src/lib/colors.ts`, not by array
  index. Country colours for the top 20; a neutral blue-gray for all others.
- The inner population ring uses the same hue at 45% opacity (or a consistent
  neutral with the selected country highlighted). It must be visually
  subordinate to the outer ring.
- Sector colours are a separate semantic palette, consistent across the sector
  ring, country sector bars, and tables.
- Fuel colours: coal gray, oil amber, gas blue, cement light gray, flaring
  orange, other industry purple, land use green. Keep them stable.
- Use a colour-blind-safe palette; always pair colour with a label.
- Text contrast ≥ 4.5:1; graphic contrast ≥ 3:1.

### 5.4 Typography and numbers

- Two type scales: UI (12/14/16) and display (20/28/48).
- Tabular numbers for all stats.
- One decimal for percentages and per-capita; integer for Mt; no more than two
  decimals anywhere. The live counter is the only exception, capped at two
  decimals.
- Always include the unit next to the number, not only in the axis.
- Center labels: 3 lines max.

### 5.5 Motion

- 150–250 ms ease-out for selection and lens changes.
- Animate only opacity, stroke-width, and arc geometry on the active chart.
- No `filter`, no `drop-shadow`, no `transform: scale()` on the SVG.
- One rAF loop at a time; cancel on new selection.
- Respect `prefers-reduced-motion`.

---

## 6. Data model and pipeline

### 6.1 Canonical view format

```json
{
  "id": "countries-produced",
  "title": "Fossil CO2 emissions by country",
  "metric": "CO2",
  "accounting": "territorial",
  "year": 2024,
  "unit": "Mt CO2",
  "total": 38599,
  "items": [
    {
      "id": "CHN",
      "label": "China",
      "iso": "CHN",
      "value": 12289,
      "share": 0.3184,
      "populationShare": 0.1739,
      "perCapitaT": 8.66,
      "ratio": 1.83,
      "cumulativeShare": 0.1307,
      "sourceIds": ["owid-co2"]
    }
  ],
  "sources": [
    {
      "id": "owid-co2",
      "name": "Our World in Data — CO2 and Greenhouse Gas Emissions",
      "publisher": "Our World in Data",
      "url": "https://github.com/owid/co2-data",
      "rawUrl": "https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv",
      "license": "CC-BY 4.0",
      "fetchedAt": "2026-12-05"
    }
  ],
  "notes": []
}
```

Rules:
- Use IDs, not labels, for selection, colours, and joins.
- Every item has a source. Every view has a year, metric, accounting, and unit.
- Shares sum to 1 ± 0.001; totals equal the sum ± rounding. If not, the build
  fails.
- No `NaN`, no `undefined`, no mixed units in one view.
- The EU is a group with an explicit `memberIds` list; `Rest of world` is a
  group with a `memberIds` list or a generated `other` bucket.

### 6.2 Files

```
data/
  views/
    home.json                 # four lens subsets, small
    countries.json            # all countries, 3 lenses
    country-details.json      # sector/fuel mixes + series (lazy)
    sectors.json
    fuels.json
    gases.json
    warming.json
    actions.json
  manifest.json               # versions, years, checksums, source index
```

The current `country-breakdowns.json` (293 KB) should not be embedded in the
HTML. It becomes the lazy `country-details.json`.

### 6.3 Pipeline

- Split `scripts/fetch-data.mjs` into:
  - `fetch-owid.mjs`
  - `fetch-noaa.mjs`
  - `fetch-hadcrut.mjs`
  - `fetch-igcc.mjs`
  - `build-views.mjs`
  - `validate-data.mjs`
- Keep fetched raw files out of the HTML; write view files at build time.
- Add a `manifest.json` with `generatedAt`, `dataVersion`, source index, and
  per-view checksums.
- Validate totals, shares, years, and sources in CI.
- Reconcile the global totals explicitly:
  - Fossil CO2 2024: 38.6 Gt.
  - CO2 incl. land use 2024: 43.2 Gt.
  - All-GHG CO2e: choose one canonical inventory (sector, 52.0 Gt) and use it
    for the sector view; if the gas view uses a different inventory (59.0 Gt),
    label it as a separate dataset and explain the difference. Do not present
    both as "the" total.
- Country detail:
  - Sector mix: GHG CO2e, latest sector year per country.
  - Fuel mix: CO2, latest fuel year per country.
  - Net imports: consumptionMt − territorialMt, with a year-mismatch note.
  - Time series: 1960–latest, absolute, per-capita, share.
- Actions: every row has `id`, `label`, `category`, `value`, `unit`,
  `functionalUnit`, `boundary`, `year`, `region`, `sourceId`, `notes`. No row
  without a source.

### 6.4 Data gaps to resolve before shipping

- Company-level accountability (Carbon Majors) — optional later; not in the
  current data.
- Transport sub-sectors (road/aviation/shipping/rail) — Climate Watch or ICCT;
  only with a verified source.
- Personal action values — DEFRA/ICCT/IEA/OWID; only with a source.
- Same-year territorial vs consumption comparison — currently 2024 vs 2023.
- All-GHG total reconciliation — 52 vs 59 Gt.
- Historical country coverage before 1950 — label the uncertainty.

---

## 7. Technical architecture

### 7.1 Stack decision

**Keep Astro 5 + static output + Cloudflare Workers static assets.** The stack
is not the problem. The build is fast, the deployment works, the data pipeline
is good, and the output is plain HTML/CSS/JS. Rewriting in another framework
would add dependencies without fixing the root cause.

**Replace the chart layer.** The current `DonutChart` is a 360-line imperative
script with an implicit state machine, label-based lookups, whole-SVG transforms,
and filter-based effects. That is the source of the bugs and the jank.

Recommended client approach:

- **Astro pages + TypeScript modules** with a tiny store and pure render
  functions. No React/Svelte runtime.
- Optional: Svelte 5 islands if the team wants component ergonomics. This is a
  reasonable alternative, but it adds ~10–15 KB gzip and a framework; the
  interactions here are simple enough for plain TS.
- Use `d3-scale`/`d3-shape` only if needed; hand-rolled arc and line math is
  small and avoids a large dependency. No Chart.js/ECharts; they cannot express
  the custom ring/selection behaviour cleanly and add weight.

### 7.2 Rendering model

- **SSR the default state** of every chart as SVG at build time. The page is
  readable and indexable without JS.
- **Hydrate only the active chart controller** on each page. Do not mount all
  chapters.
- **Pure render functions**:
  - `renderRing(state, data) -> SVG`
  - `renderBars(state, data) -> SVG`
  - `renderLine(state, data) -> SVG`
  - `renderWaterfall(state, data) -> SVG`
- A controller owns the state, calls the render function, and updates the side
  panel. No direct DOM state classes like `.country-zoomed`; the state drives
  the DOM.
- Use `<path>` arcs with fill; no dash-array circles, no filters, no whole-SVG
  scale.
- Animate arcs by interpolating angles with rAF for 180 ms; one animation at a
  time; cancel on new selection.
- Use `ResizeObserver` to recompute the viewBox and label positions; debounce.
- Lazy-load `country-details.json` on first selection; cache the promise;
  prefetch on pointer-enter after 100 ms.

### 7.3 File structure

```
src/
  pages/
    index.astro
    countries.astro
    sectors.astro
    warming.astro
    actions.astro
    data.astro
    about.astro
  components/
    shell/Header.astro
    shell/ChapterNav.astro
    shell/SourceFooter.astro
    charts/RingChart.astro
    charts/BarChart.astro
    charts/LineChart.astro
    charts/DumbbellChart.astro
    charts/Waterfall.astro
    panels/CountryPanel.astro
    panels/SectorPanel.astro
    panels/WarmingPanel.astro
    DataTable.astro
    LensChips.astro
    Breadcrumb.astro
  client/
    store.ts
    controllers/countries.ts
    controllers/sectors.ts
    controllers/warming.ts
    controllers/actions.ts
    render/ring.ts
    render/bars.ts
    render/line.ts
    render/waterfall.ts
    format.ts
    colors.ts
    arc.ts
    url.ts
  lib/
    data.ts          # typed loaders
    types.ts
    validate.ts
  styles/
    tokens.css
    base.css
```

### 7.4 Performance budgets

| Budget | Target |
|---|---|
| HTML per page | < 120 KB uncompressed; < 30 KB gzip |
| JS per page | < 25 KB gzip; no framework runtime |
| LCP (4× CPU, Slow 3G) | < 2.5 s |
| FCP (4× CPU, Slow 3G) | < 1.5 s |
| TBT | < 200 ms |
| CLS | < 0.1 |
| Click-to-panel | < 100 ms desktop; < 200 ms mobile |
| Animation frame | no frame > 50 ms; 60 fps target, 30 fps minimum |
| DOM nodes per chart | < 250 |
| SVG nodes per chart | < 200 |
| Concurrent rAF loops | 1 |
| Filter/scale transforms on active SVG | none |

Implementation rules:
- No `filter: drop-shadow` on chart elements.
- No `transform: scale()` on the SVG.
- No layout switch during selection; the side panel is a fixed grid column.
- `content-visibility: auto` only for below-the-fold secondary charts, if all
  are SSR'd.
- Counters: one interval, pause on `visibilitychange`, update at ≤ 4 Hz, max two
  decimals.

### 7.5 Accessibility

- Every chart is a `<figure>` with `<figcaption>`; a visually hidden `<table>`
  provides the data. A visible "View data" link opens the table.
- Segments are `<path role="button" tabindex="0" aria-pressed>` with an
  `aria-label` that includes name, share, absolute value, and unit.
- Keyboard: `Tab`/`Shift+Tab` through segments; `Enter`/`Space` selects;
  `ArrowLeft`/`ArrowRight` moves within a ring; `Esc` goes back one level.
- Visible focus ring with ≥ 3:1 contrast; do not set `outline: none` without a
  replacement.
- Do not rely on colour alone; labels and patterns where needed.
- `prefers-reduced-motion` disables all non-essential animation.
- Live counters use `aria-live="off"`; do not spam screen readers.
- Touch targets ≥ 44×44 px. On mobile, selecting a segment opens a bottom sheet;
  no hover-only information.
- Test with axe and a keyboard-only pass at 360 px, 768 px, and 1280 px.

### 7.6 Testing

- **Unit (Vitest):** arc math, formatting, colour mapping, data validation,
  state transitions (`select`, `back`, `lens`).
- **E2E (Playwright):**
  - Load each page; assert the SSR chart is present.
  - Select a country; assert the panel, URL, and back button.
  - Select EU; assert the group split, member list, member selection, and back.
  - Select Rest of world; assert the arc stays the same size and the center
    shows the world share.
  - Switch lenses; assert totals and units update.
  - Keyboard-only selection and Escape.
  - Mobile bottom sheet.
- **Visual:** screenshots for default, selected, group, and mobile states;
  compare against baselines.
- **Performance:** a Playwright test with 4× CPU throttle that clicks EU/Rest
  and asserts no frame > 50 ms and no long task > 200 ms. This directly guards
  the regression that caused the freeze.
- **Data:** build fails if shares/totals/sources are invalid.

---

## 8. Migration plan

Build v2 in a branch or worktree; keep v1 deployed until parity.

### Phase 0 — Alignment (1–2 days)
- Sign off on this spec and the navigation choice.
- Create a `v2` branch/worktree.
- Add the performance harness and screenshots as the baseline.
- Audit data totals and sources.

### Phase 1 — Shell + Countries (3–5 days)
- New header, page routes, lens chips, breadcrumb, source footer.
- `RingChart` with SSR + pure render + click/keyboard.
- Countries hero: top 10 + EU + rest; true in-place group split; side panel;
  URL state.
- Country detail: stats, sector/fuel bars, produced/consumed, trend.
- All-countries table and search.
- Performance test for the group drill-down.

### Phase 2 — Sectors, fuels, gases, warming (3–4 days)
- Reuse `RingChart`, `BarChart`, `Waterfall`.
- Sector/fuel/gas lenses and drill-down only where sourced.
- Warming line + waterfall + driver panel.
- Metric reconciliation notes.

### Phase 3 — History, trade, fair share, actions (2–4 days)
- Cumulative lens, trend series, net-import bars, dumbbell.
- Actions page if data is ready; otherwise a sourced "Perspective" page.
- Data pipeline extensions and validation.

### Phase 4 — Polish and cutover (2 days)
- Mobile bottom sheets, accessibility pass, reduced motion.
- Redirect old `/#slide-*` URLs to the new routes.
- Visual regression, Lighthouse, cross-browser.
- Deploy; keep v1 for rollback.

Rough total: 2–3 weeks for one developer, with data work as the main unknown.

---

## 9. Acceptance criteria

A v2 release is ready when:

- [ ] The overview answers "what is the big picture?" in one screen.
<<<<<<< HEAD
- [ ] The Countries page can reach all 213 countries via search/table.
- [ ] EU and Rest of world open a focused member ring; the panel keeps the
      group's real share of the world, and the EU exposes all 27 member arcs.
=======
- [ ] The Countries page can reach all 178 countries via search/table.
- [ ] EU and Rest of world split **in place**; the arc never grows to 100%; the
      center always states the group's share of the world.
>>>>>>> 4d4160c281d53522369f5619ac9a73dc0d906271
- [ ] Selecting a country never scales the SVG, never clips the ring, and never
      moves the chart out of view.
- [ ] Click-to-panel is < 100 ms on desktop; no frame > 50 ms during a group
      split on a 4× CPU throttle.
- [ ] No label overlaps at 360, 768, 1280, and 1920 px.
- [ ] Every chart has a visible title with metric + geography + year, a center
      total with unit, and a source footer.
- [ ] CO2 vs CO2e, territorial vs consumption, and annual vs cumulative are
      visible in the UI, not buried in `/about`.
- [ ] The warming chart includes cooling drivers and a net total; the gross
      stack is not presented as the warming total.
- [ ] No 9-decimal counters; live estimates show anchor, rate, and update date.
- [ ] Keyboard-only users can traverse, select, drill down, and go back.
- [ ] Each chart has a data table fallback.
- [ ] Mobile has no horizontal scroll, no title/chart overlap, and 44 px touch
      targets.
- [ ] Deep links and browser Back work for every selection.
- [ ] `npm run build` and the data validation pass in CI.

---

## 10. Decisions needed before implementation

<<<<<<< HEAD
1. **Navigation:** resolved — keep the full-screen deck with the nested
   scroll-snap shell, a slim minimap rail, and top-right arrows. The chart
   layer is rewritten so navigation never triggers the v1 zoom freeze.
=======
1. **Navigation:** scrollable chapter pages (recommended) or keep a full-screen
   deck? Recommendation: scrollable pages with a full-screen hero; no nested
   scroll-snap.
>>>>>>> 4d4160c281d53522369f5619ac9a73dc0d906271
2. **Actions scope:** ship in v2 or phase 2? Recommendation: phase 2, because it
   needs new sourced data; reserve the nav item.
3. **Company-level accountability:** add Carbon Majors as a separate lens now,
   or later? Recommendation: later; it is a different dataset and a different
   question.
4. **EU bundling:** keep EU-27 bundled by default with an in-place member split?
   Recommendation: yes.
5. **Global totals:** which all-GHG inventory is canonical? Recommendation: the
   sector inventory (52 Gt CO2e) for the sector view; label the gas dataset
   separately and explain the difference.
6. **Consumption year:** hold territorial and consumption to the same year for
   comparison, or show 2024/2023 with a prominent note? Recommendation: try for
   the same year; if impossible, show both years in the title and the panel.
7. **Country count on the ring:** top 10 + EU + rest (recommended) or top 12?
   Recommendation: top 10 + EU + rest; the table carries the rest.

---

## 11. One-sentence version

**One ring, one question at a time: click a slice to see who or what it is,
switch the lens to see responsibility from another angle, and always show the
source.**
