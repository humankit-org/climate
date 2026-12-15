# Climateboard — climate.humankit.org

## What this is

Climateboard is a tool within **HumanKit** (humankit.org), a collection of
independent open-source web tools. Its job: a clear, honest, well-sourced
overview of **what is actually driving climate change** — greenhouse gas
emissions broken down by sector, gas, and country — as a fast static dashboard.

Tone: factual, not activist. Show the numbers, cite them, let them speak.

## Current status

**v2 built: clean-sheet chart layer, same full-screen deck.** Astro 5 static
site. Vertical tabs and horizontal graphs via nested scroll-snap; a slim
minimap rail (active pill, labels on hover) and top-right slide arrows.
**Three tabs:** Emissions (Countries, Sectors), Climate (one combined science
slide), Stats (live counters with context popups, then Everyday emissions).

The Countries slide uses a thicker nested ring (outer emissions, inner
population) with a Produced ↔ Consumed toggle, defaulting to **Consumed**.
Country names are drawn inside the outer band where the arc has room; the
center only explains the inner ring. Rows carry a ratio bar (emissions share ÷
population share). Selecting a country rotates both rings so its arcs face
right, applies a size-dependent zoom (US ~1.31×, EU member ~1.8×, small member
up to 1.9×), enlarges the panel to up to 600 px, and opens a detail panel with
horizontal sector/fuel bars. The ring's left shift grows with zoom and adds a
zoom-proportional extra gap before the panel, so the circle does not sit against
the panel for small countries. The hover tooltip follows the pointer bottom-right
and disappears as soon as the pointer leaves an arc. Leaving the Country slide
dispatches `country:reset`, so the ring returns to the world view.

EU and Rest of world open a **focused member ring** only after an explicit
**See 27 members / See countries** button. Clicking the group first selects it
like any other country and shows its normal detail panel; the button sits at the
top right of the ring, just left of the panel. Clicking it expands the group's
outer and inner arcs to a full circle over 620 ms, then fades into the member
ring. The panel keeps the group's world share with four stat tiles, and the EU
shows all 27 member arcs plus the searchable member list. Clicking any member
keeps the group focus and selects that member; back returns to the world. The
all-countries overlay (213 countries) has search/sort and rows that select a
country; its share and ratio columns follow the selected lens, while Mt CO₂,
per-person and cumulative values stay territorial/current.

The Sectors slide is interactive: click a sector (or a row) to rotate it to the
right and zoom it, then show what it includes/excludes, why it matters, what
part of daily life it touches, and a source. It also shows three country bar
lists: largest contributors to that sector, most concentrated (country sector
share ÷ global sector share), and least concentrated. The two concentration
lists share one scale based on the most-concentrated maximum. The data-gap note
explains why company-level rankings are not shipped. Sector copy lives in
`data/sector-context.json` (curated, qualitative).

The Climate slide combines a taller temperature chart, shorter CO2-by-source
and greenhouse-gas bar panels, and the cumulative ring. There is no permanent
info panel; clicking a panel expands it. The temperature popup is larger than
the other science popups: the temperature line and its range slider share one
bordered box, with the current-warming label parked in a right-hand gutter.
Below it, the warming drivers are an annual 1850–2025 stacked area (IGCC 2025,
Walsh et al. method) with a clickable legend, a dashed “without aerosols” line,
and the net human-influence line. Hovering a band uses the same fixed tooltip
style as the country ring and shows only the driver name and its 2025 value;
there is no note column or text under the drivers chart. The source and gas
popups open with a full pie chart and a legend to its right, both sorted largest
first. A thin vertical rule separates that left panel from the right-hand
“In daily life” panel; the daily-life items are curated and visually weighted
(primary large/bright, secondary medium, tertiary small/faint), with the source
bottom right (`data/use-context.json`). The compact cumulative panel shows a
vertically stacked country bar chart below the ring,
with Rest of world last; the expanded view is a fixed-size, larger nested ring
(outer cumulative share, inner population share) with hover, click-to-toggle,
and EU/Rest groups. Closing it resets the ring to the world view. Selecting a
country shows four large stat boxes stacked vertically down the right side. The
two rings rotate independently so a selected country's cumulative and population
arcs both face right. Clicking the EU or Rest of world selects it and shows a
**See members / See countries** button; the same arc-expansion animation then
opens the member ring. The Rest group is built from the 159 countries with
cumulative data (top 12 + an Other-countries bundle), keeping the group's real
world share in the panel.

The Stats tab is one scrollable dashboard. The first screen is five live
counters — human-induced warming, fossil CO₂ emitted, plastic produced,
freshwater withdrawn, and ocean surface pH change since 1850 — followed by
"Everyday emissions". Cards show only the label and big counter; method and
source live in the popup. The warming counter is shown to nine decimals and the
freshwater counter in million litres so both visibly tick. Each counter opens a
context popup with the large counter on the left (no card box), a thin vertical
rule, and the info text on the right; method and source sit as small grey text
at the bottom right. The freshwater popup is the exception: it stacks two
full-width boxes vertically — a live counter box on top, then one box with the
withdrawals text, source bar chart and consuming-activities list stacked
vertically. The ocean counter is negative (−0.11 pH since 1850) and its popup
has no H⁺ chart. There is no per-capita strip and no "Beyond carbon" section;
land/biodiversity and nutrients are deferred to `PLAN.md`.

"Everyday" has a Daily scale / Large scale toggle. Daily keeps personal,
human-day items (including the transatlantic flight) and adds lifecycle rows for
1 kWh of coal, gas, solar and wind electricity. Large keeps the industrial/global
rows (including the barrel of oil and tonne of cement), adds a private
transatlantic return flight, and starts at the flight and above. Every row stays
in the DOM and the list scrolls; the viewport is sized for 15 visible entries,
so changing the scale never changes the chart height or the number of entries.
Every row is a single larger linked item name — the flavour/source line below
it is gone; each name links to its entry on `/about#<source-anchor>`. By default
the mouse wheel changes the scale smoothly instead of scrolling the rows. While
the scale moves, the list follows continuously to keep exactly one too-large
lookahead: it scrolls down when all visible bars fit, and scrolls up when two or
more no longer fit. Using the slider explicitly disables this wheel-scale mode
and allows native row scrolling; the Fit button (inside the bar track, clear of
the days/kg columns) fits the visible bars and re-enables wheel-scale mode. The
slider's maximum differs by scale (2.5 t Daily, 100 kt Large). When the whole
chart is not visible, its own scrolling is disabled so the wheel scrolls the
page instead. Wheel up over the chart never scrolls the page up (auto mode
captures all wheel directions; manual rows use `overscroll-behavior: contain`).
Clicking a legend category cycles: first click outlines the button and dims
other rows, second click fills the button and filters to only that category,
third click resets; clicking another category resets to the first step for the
new category. Filtering changes chart height: `applyCategory` keeps the chart
in view if it was fully visible before the change. The Daily/Large toggle sits
in `.evbar` on the same row as EU/US/World. Reference lines are 4 px with
repeated 10/5 px dashes and larger top labels; over-scale day counts are
muted grey rather than red, and the day/kg columns use larger type and wider
columns. The right-hand count is person-days, never years. The default budget is the EU; distance rows
use km and L/100 km. The Stats minimap has one dot; the deck arrows are hidden
for single-slide tabs. The dashboard scroll chains to the deck at the top.
Clicking a live card moves that actual card into the overlay; closing restores
it to the grid.

Ring data and geometry primitives are in `src/lib/ring.ts`,
`src/lib/country.ts`, and `src/lib/colors.ts`. The spec/rationale is
`SPEC-v2.md`; roadmap is `PLAN.md`; the subnational data verdict is
`SUBNATIONAL.md`.

Data pipeline (`scripts/fetch-data.mjs`) regenerates `data/*.json` from OWID,
NOAA, HadCRUT5; curated files (`sector-context`, `use-context`, `everyday`,
`beyond-carbon`) are hand-maintained with their sources. See `data/README.md`.

Gotchas learned (don't reintroduce):
- **Do not return to the v1 whole-SVG zoom.** A small wrapper scale
  (≤1.1) without filters is fine; the v1 3.6× scale dropped to 3–14 fps with
  300–433 ms frames. Rotate/resize by re-rendering arc geometry, not by scaling
  a huge filtered layer.
- **No implicit DOM-class state machines.** Keep one typed state object
  (`expanded`, `selected`, `mode`, rotations) and re-render the small path list
  from it. Label-based lookups caused stale highlights and back-button bugs.
- Use `<path>` annular sectors with fill, not `<circle>` dash arrays; this
  gives a proper hit area and avoids gaps/transform issues.
- Band labels must be measured against arc length. Only draw a name when the
  arc is long enough; never force every segment label. At ≤1150 px the SVG band
  labels are hidden and the panel legend carries the names.
- When a group is expanded, subdivide its arc **without growing it to 100%**.
  The group’s real share lives in the panel; a selected country outside the
  visible split gets the badge above the ring.
- The country panel is a flex column: `.panel-top` must flex so the source
  note sits at the bottom and the panel content scrolls.
- The detail panel grows to 600 px and the ring uses a size-dependent
  `--ring-zoom` (`zoomForShare`) with `.is-country`; group focus is 1.2× and
  all 27 EU members fill the ring. `--ring-shift` is derived from the zoom and
  stage width, using the outer arc radius (340/410 of the wrapper half, not the
  wrapper half) so the selected arc lands before the panel. A further
  `(zoom - 1.2) × 20` percentage points push the circle left, so the gap grows
  noticeably for small countries instead of nearly touching the panel. The
  hover tooltip is fixed, follows the pointer bottom-right, and hides as soon as
  the pointer leaves an arc.
- **Normalise group positions before computing a selection angle.** `buildArcs`
  normalises shares within the visible ring (an EU member's world share becomes
  its share of the EU ring). `positionVisible` must divide by the visible total
  too; mixing raw world shares with normalised geometry points the selected
  arc at the wrong angle. The same rule applies to the cumulative explorer,
  which also needs separate outer/inner rotations because cumulative and
  population shares place a country at different angles.
- `buildArcs` returns `frac` (the normalised share); use `arc.frac` for label
  thresholds and aria/tooltips, not the raw `arc.share`.
- The group-focus axis label is hidden, as is the axis label when a country is
  selected; the panel carries the world/group share and four stat tiles. Do not
  reintroduce the tiny in-place group split — it made EU members unclickable.
- Use `ringMembers(expanded)` (which prefers `allMembers`) when testing whether
  a clicked country belongs to the focused group. Checking only
  `expanded.members` drops the group for EU members outside the top-nine split.
- **Group selection is two-step.** Clicking EU/Rest selects the group as a normal
  detail, not `expanded`; the `.group-open` / `.ce-open` button drives the
  expansion. Do not reintroduce the old immediate `expanded = node` branch — it
  skips the detail state and the button.
- The group expansion is a temporary SVG overlay inside the ring wrapper: two
  paths (`annularPath`) grow symmetrically from the group's current outer/inner
  arcs to full circles, then the real member ring renders underneath and the
  overlay fades for 420 ms. Keep the overlay based on current rotations; don't
  mutate `expanded` until the expansion finishes. Escape must cancel it.
- The cumulative Rest components group is derived in `index.astro` from the
  countries that have `cumulativeShare` data (159 at the 2026-12-05 fetch; top
  12 + an Other-countries bundle). Its share/pop are the real remainder from the
  named items, not the sum of the sampled members; update this if the cumulative
  data is refreshed.
- Leaving the Country slide dispatches `country:reset`; do not let the rotated
  /zoomed state leak into another slide.
- Sector detail copy lives in `data/sector-context.json`. **Emissions by
  company** is a future addition (see `PLAN.md`); no verified sector/company
  mapping is shipped yet, so the panel no longer carries the old disclaimer.
  The two concentration lists pass the most-concentrated maximum into both
  `contributorRows` calls; do not re-normalise each list independently.
- The compact cumulative bar chart is one vertical column (10 rows) and the
  expanded cumulative info boxes (EU group and Rest) share the four-metric
  `.ce-stats` block. The expanded popup is content-height and its `.ce-chart`
  min-height tracks `--ce-zoom`, so zooming reserves real layout space instead
  of overflowing. The ring uses a cropped `60 60 640 640` viewBox and a
  `--ce-shift` translate; the fixed tooltip lives outside `.ce-ring` because a
  transformed ancestor would trap it. Do not restore the old 68vh ring or a
  fixed-height cumulative overlay.
- Stats popup chart/fact data is passed through the `data-stat-charts` JSON
  script and rendered by the overlay script; do not duplicate those numbers in
  the client code. Plastic, freshwater and ocean popups share the same
  `statFacts` mechanism.
- Stats cards are physically moved into the overlay and restored through a
  placeholder on close; the live counter keeps ticking because the DOM node is
  preserved.
- The temperature popup needs separate wide, medium and tall SVG variants. A
  single full-width viewBox with `max-height` shrinks the chart and collides with
  the drivers chart at 1024 px; do not collapse them back to one instance, and
  do not reintroduce a two-column `.warming-grid` rule in the 1080 px media
  query.
- **Warming drivers are a time series, not a 2010–2019 waterfall.** The values
  in `data/warming-drivers.json` come from IGCC 2025 (Walsh et al. method) and
  cover 1850–2025; the AR6 file is kept for driver definitions and sub-source
  notes only. The range slider lives inside `.temp-box` with the temperature
  chart; the drivers chart is a stacked area with a clickable legend and a
  fixed hover tooltip. Do not put the old note column or bottom note back.
- **The country mix carousel remembers its tab.** `mixTab` is module state in
  `CountryRing.astro`; `setupMixCarousel` restores the scroll position after
  every selection, and `country:reset` clears it. Rebuilding the panel without
  restoring `mixTab` snaps every new country back to “By sector”.
- **Everyday wheel-scale mode owns the wheel; the window follows the scale
  continuously.** While `autoScale` is true, the wheel changes the maximum
  smoothly and each scale-animation frame calls `syncWindowToScale`, which
  computes `desiredWindowRow` from the live max (last fitting row + one
  lookahead) and sets the smooth scroll target directly. Do not go back to
  queued one-row `adjustWindow` steps or waiting for the scale animation to
  end: fast wheel input must glide through any number of rows in sync with the
  bars. Fit sits inside the bar track at the top right (clear of the days/kg
  columns), fits visible bars without auto-scrolling, and re-enables
  `autoScale`; initial and `evx-refit` fitting also do not sync-scroll. Native row scrolling is allowed
  only when `autoScale` is false (explicit slider). `syncPageScrollMode` allows
  native overflow only when the whole chart is visible *and* `autoScale` is
  false; otherwise hidden overflow lets the page scroll. `stepScroll` settles
  within 2.5 px and uses a ~60 ms easing time constant because Chromium rounds
  `scrollTop`.
- **Everyday category filtering is a 3-state cycle.** `categoryMode` is
  0 (off), 1 (`.has-category-dim`, outline the legend button), 2
  (`.has-category-filter`, fill the button and `display:none` other rows).
  `activeRows()` drives `desiredWindowRow()` so auto-scaling ignores hidden
  rows. `Fit` sits inside the bar track (`right: 208px` desktop, adjusted on
  mobile) rather than over the days/kg columns. Row detail text is removed;
  `.evx-label > a` links item names to `/about#<sourceAnchor>`.
- **Every visible source credit is a `source` link to `/about#<anchor>`.**
  `src/lib/sources.ts` defines `sourceAnchor(name)`; `about.astro` gives every
  unique source entry that `id` and includes `use-context.json` sources too.
  Components render only the word `source` (with the full source name in
  `title`) via `a.source-link`; do not put source names back into visible
  credits, everyday tooltips, or science footers. Stats source links are
  generated from the embedded `data-stat-sources` JSON in `index.astro`.
- **About page scrolls on the whole document.** `Base.astro` adds
  `body.is-about` when on `/about`; `body.is-about` gets `overflow-y: auto` and
  `.page` drops its fixed height/own scroll so wheel/touch works over the side
  margins too. Keep `scroll-margin-top` on `.src:target` for anchor jumps.
- **Category reset must keep the chart fully visible.** `.stats-scroll`
  clamps/jumps when filtered rows shrink and expanding them can leave the
  chart bottom off-screen, which makes `chartFullyVisible()` false and the
  wheel guard stops scaling. `keepChartInView()` runs on category state
  changes, and `syncPageScrollMode` tracks both visibility and native-overflow
  state so `.is-page-scroll`/`overscroll-behavior` stay in sync.
- **Everyday row columns are `100px 84px` for the bigger day/kg type.**
  Keep `.evx-axis` and `.evx-row` grids identical; parcel rows are named
  “by ship” / “by air” — no duplicate labels within a scale.
- **Stats page is wide for long bars.** `.stats-page` is
  `min(1720px, 100%)` and `.slide-stats` uses `padding-left: 64px;
  padding-right: 18px` on desktop (mobile `.slide` padding still wins), making
  the embedded Everyday chart nearly full-width and the bar track ~980 px at
  1600 px. Do not shrink it back to 1360 px.
- **Stats cards are bare counters.** Do not put the method note or source back
  under the big number. `LiveCounter` stores the method in `data-note`; the
  popup combines it with the `data-stat-sources` source link list in the small
  grey `.stat-source` line at the bottom right. The popup left is the moved card with its border,
  background and padding removed; the right side has a thin vertical rule.
- **The CO₂/gas expanded detail is a full pie.** `UseBars` computes the slices
  in the frontmatter, sorts them largest first, and puts the legend to the right
  of the pie. A thin vertical rule separates that left panel from the curated
  “In daily life” panel. Daily-life items carry a `primary`/`secondary`/`tertiary`
  tier so unequal causes are not shown at equal weight; `use-context.json`
  stores them in `dailyLife`. Do not restore the 100% stacked bar, the old
  inline legend, or the flat `daily` string.
- **The cumulative popup has a fixed size.** Do not reintroduce the
  `--ce-zoom` min-height or a content-height panel; the ring transforms inside a
  fixed chart area. Closing the popup dispatches `cumulative:reset`, which
  returns the explorer to the world view. Country selection adds `is-country`
  and stacks four large stats down the right side.
- **Ocean pH is a change since 1850, not an absolute pH.** The anchor is
  `beyond.ocean.value − 8.15` (−0.11) and the rate is the 1850–2024 average.
  The popup has one paragraph and no H⁺ chart.
- **The freshwater popup stacks two full-width boxes.** `.stat-modal.is-water`
  uses one column: a boxed live counter on top, then a second box with
  `.stat-water-split` as a vertical flex column — withdrawals text, source bar
  chart, then consuming activities, not side-by-side columns. The water facts
  render value + label only, with no `detail` or per-row source. Keep the
  combined source line at the bottom right.
- **Closing the CO₂/gas popup clears its selected row.** `ScienceSlide.close`
  removes `is-open`, sets `aria-expanded=false`, and hides `[data-use-detail]`
  for every `[data-use-row]` in source/gas panels. Do not leave a selected
  fuel/gas highlighted after exiting.
- **Everyday axis labels and row reference lines share the same grid.** The
  `.evx-axis` must use the row grid (`300px minmax(0,1fr) 88px 72px`), with the
  track in column 2; otherwise the day labels drift away from the dotted lines.
- **The Everyday legend is a category filter.** Legend entries are buttons with
  `data-evx-category`; clicking toggles `has-category-filter` on the chart and
  dims every row without `.is-category`. Keep the label and bar dimming together.
- The source/gas expanded cards use `align-content: start`; without it the
  header row stretches to ~176 px and leaves a false gap. Their end-use rows
  must be scoped to the panel, or opening one panel closes the other panel's
  default row.
- The cumulative ring/list sorts Rest of world last unconditionally. Do not
  sort purely by share again.
- “Everyday” is a linear comparison chart with a zoom slider, not a log axis.
  It has a Daily scale / Large scale toggle. Every row stays in the DOM and the
  list scrolls; the viewport is sized for 15 visible entries. Do not reintroduce
  a rolling window that hides rows when the scale shrinks — the chart height and
  the entry count must stay fixed. Both scales include the transatlantic flight;
  Daily also includes the four kWh lifecycle rows, and Large includes the
  industrial/global rows and the private transatlantic return flight. The chart
  maximum animates in log space, so bars grow and shrink smoothly. The slider
  maxima differ by scale (2.5 t Daily, 100 kt Large). In auto mode the wheel
  changes the scale and the window continuously follows it (down when all fit,
  up when two or more are clipped); an explicit slider change enables free row
  scrolling and shows Fit, which fits visible bars and re-enables wheel-scale
  mode. The right-hand count is person-days (the selected region's
  fossil-CO₂ share per person per day), never years; 10,000 d means 10,000
  people for one day. The budget is an equal share of a national fossil-CO₂
  total, not a personal allowance. Action values are kg CO₂e, so day counts are
  a comparison, not an audit. The old Nationwide (US) sector view was removed.
- The Stats counters keep every pressure in its own unit. Do not convert
  plastic, freshwater or ocean acidity to CO₂e; the different units are the
  point. Land/biodiversity and nitrogen/phosphorus were cut from the page and
  must return as a proper section, not squeezed into the counter grid.
- Live counter values must not wrap. The fossil counter is ~15 digits with
  “tons CO₂”; the mobile font is deliberately smaller so it fits a 330 px card.
  Keep `white-space: nowrap` and check both 1600 px and 390 px after changes.
- Readability floor: critical labels and values are ≥0.8rem, method/source notes
  ≥0.72rem, and `--text-faint` is the minimum secondary colour. Do not add new
  0.5–0.6rem critical copy; the site is meant to be readable at a glance.
- On mobile, the country and sector slides use fixed grid rows with an
  internally scrolling panel; the Climate slide stacks its panels with natural
  heights and scrolls (do not keep the desktop `flex:1` grid height on mobile,
  or the cumulative ring/bars overlap the panels); hide the slide arrows to
  avoid overlaying them. The Stats dashboard is one tall scrolling slide; on
  mobile let `#slide-stats` scroll and make `.stats-scroll` overflow visible.

UI verification: headless Firefox cannot render in this environment
(SWGL framebuffer error); use Playwright + Chromium installed to screenshot
slides (`/#slide-<id>` deep links work). Measure group clicks with the browser
CPU throttled; there should be no frame above ~50 ms.

Stack: **Astro 5** (chosen 2026-07), static output to `dist/`. Rationale:
pre-renders SVG charts from data at build time, ships plain HTML/CSS/JS,
zero framework JS to the browser. Nothing in the product spec is limited by
Astro; ejecting later is easy since output is near-handwritten HTML.

Deployment: **Cloudflare Workers Static Assets**, git-connected (Cloudflare's
autoconfig set it up as a Workers project, not Pages). `wrangler.jsonc`
must keep `assets.directory = "./dist"` — the bot initially guessed `"."`,
which served a stale placeholder `index.html` from the repo root. Build
command in the Cloudflare dashboard: `npm run build`; deploy command
`npx wrangler deploy` is correct. Assume pushes to the connected branch
go live.

## Product spec (v1 — historical)

The structural goals below still hold. Interactive details describe v1 and are
superseded by "Current status" and `SPEC-v2.md`: the v2 country ring does not
rotate or scale; groups split in place and the side panel carries the detail.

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

## UI direction (user decision, 2026-07 — being implemented)

Full-screen slide interface, replacing the card deck:

- **Each graph fills the screen** (one whole screen per graph), with its
  text block (title, description, legend, source) in a panel on the right.
  Background: modern dark fade. "climateboard" brand at the top.
- **Navigation:** swiping up/down moves between tabs; left/right moves
  between graphs within a tab — the entire screen transitions. A grey dot
  **"minimap" rail on the left** shows every graph of every tab and current
  position; dots are clickable.
- **Hover on a graph part** → glow highlight on that segment + small info
  box. For the country charts the box includes the emissions-vs-population
  ratio and per-country context (per-capita, cumulative share, GDP share).
  Longer term: curated, sourced per-country "why" notes.
- **Donut interactions (v2):** clicking "Rest of world" or the EU subdivides
  that group's existing arc in place and lists its members; the center keeps
  the group's true share of the world. Clicking a country dims the rest and
  opens the side panel; the SVG never scales or rotates.
- **Temperature tab (v2):** a temperature line chart above a horizontal
  warming-driver waterfall that includes cooling and a net marker. Driver
  segments and side-panel rows are clickable; there is no 9-decimal counter
  on the chart.
- **Live counters:** the emulated counters live on the Stats slide as a 2×2
  grid plus a full-width ocean card (human-induced warming, fossil CO2 emitted,
  plastic production, freshwater withdrawn, ocean surface pH). Each shows its
  anchor, rate and source; no corner odometer on the country slide. The
  atmospheric CO2 anchor lives inside the fossil-CO2 popup, not as its own
  card. Temperature and pH change too slowly to see every second; their notes
  carry the rate and the extra precision.
- **Disclaimer page:** separate page with accuracy caveats and the full
  source list. Citations stay visible on each graph.

Engineering consequence: **chart components stay layout-agnostic** — plain
data in, SVG out, no assumptions about the shell. The shell (slide pager,
minimap) owns layout; charts and `data/*.json` survive redesigns untouched.
Theme: dark first; colors are CSS custom properties so a light theme can
be added later.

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
