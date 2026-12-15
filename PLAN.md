# PLAN — Climateboard

Living roadmap. For architecture rules and data sourcing, see AGENTS.md;
for dataset documentation, see data/README.md. The v2 redesign rationale and
full specification live in SPEC-v2.md.

## Done

### v1 (archived in git history)

- Full-screen slide shell with nested scroll-snap, dots-minimap, arrows.
- Country donut with EU bundling, Rest-of-world zoom, per-country panels.
- Sector, source/gas, warming, stats, and cumulative slides.
- Data pipeline (`scripts/fetch-data.mjs`) from OWID, NOAA, HadCRUT5.

### v2 — clean-sheet chart layer (current worktree)

- **Kept the full-screen deck**, but removed the whole-SVG zoom and glow
  filters that caused the group-click freeze.
- **New Countries slide**
  - Thicker nested ring: outer emissions, inner population; country names in
    the outer band where the arc has room.
  - Produced ↔ Consumed lens toggle; the default lens is **Consumed**.
  - EU and Rest of world open a **focused member ring** (all 27 EU arcs), with
    breadcrumb, the group's world share kept in the panel, group stat tiles, and
    a searchable all-EU member list. Country zoom is size-dependent: large
    countries get a smaller zoom, small/EU members get a stronger one.
  - Selecting a country rotates both rings to face right and shifts/zooms the
    ring; the left shift grows with zoom so the selected arc stays visible.
  - Rows use a ratio bar (emissions share ÷ population share) instead of a
    population column, sorted by emissions share.
  - **All-countries table** (213 rows): searchable, sortable, with share,
    absolute, population share, per-person, ratio and cumulative where
    available. Rows select a country; the EU is un-bundled; Rest of world is
    not shown as a country.
  - Escape/back returns one level; external selections get a badge.
- **New minimap** — slim rail, active pill, labels only on hover.
- **Sectors slide** — interactive ring with a right-hand detail panel:
  includes/excludes, daily-life notes, why it matters, source, plus country
  bar lists (largest contributors, most concentrated relative to the global
  sector share, and least concentrated). Both concentration lists share the
  most-concentrated scale. Context lives in `data/sector-context.json`. Company
  data is explicitly marked as a data gap.
- **Climate slide** — one combined science slide: temperature line on the
  left; CO2-by-source and greenhouse-gas bars (gases only; drivers are in the
  temperature detail) along the bottom; cumulative ring on the right. Clicking
  a panel expands it with the related info on the right. The compact cumulative
  panel includes a vertically stacked country bar chart below the ring; the
  expanded view is a nested interactive ring (outer cumulative share, inner
  population share) with a country list/detail panel. Selecting a country
  rotates the two rings independently so both selected arcs face right; the
  EU and Rest info boxes carry the four headline metrics.
- **Stats** — "What should I care about?" 2×2 dashboard, 2-decimal warming,
  clickable cards with sourced context, and a global per-capita comparison.
  Clicking a card moves the live card into a two-column overlay with its
  context on the right; closing restores it.
- **Performance** — country selection ~17–40 ms handler, no frame >50 ms under
  4× CPU throttle (v1 measured 300–433 ms frames / 3–14 fps).
- **Keyboard** — ring segments focusable, Enter/Space selects, Escape backs
  out; overlays block deck keys; panel scrolling is not hijacked.

## Current request — 2026-12-05

Work through these in order; tick each one only after screenshot/behaviour
verification.

### Country slide — follow-up

- [x] Hover tooltip must disappear as soon as the pointer leaves a country
      segment (not only when leaving the whole SVG). It follows the pointer
      bottom-right so it does not cover the inspected segment.
- [x] Zoom in further on country selection; allowed to push part of the ring
      off-screen. Zoom is now size-dependent: US ~1.31×, EU ~1.6× (members up
      to 1.9×), with a focused member ring for groups. Reset to the world view
      when leaving the Country slide — verified by navigating to Sectors and
      back.
- [x] Make the detail panel and its text/stats even larger (up to 600 px).
- [x] Replace the vertical sector/fuel stacked bar with horizontal bars, one
      per sector or fuel, like the science CO₂-source/gas panels; kept the
      sector ↔ fuel tabs.

### Sectors slide

- [x] Add a right-hand info panel like the Country slide. Clicking a sector
      selects it and shows: what it includes, what it does not include, why it
      matters, what part of daily life it touches, and its source.
- [x] Clarify the "electricity is the largest sector, so is that my worst
      daily action?" confusion: global sector totals include industry and
      power for everything; a household's electricity is only one part.
- [x] Add sector-specific explanations (transport includes freight + personal
      driving; agriculture includes livestock, fertilizer and land use; etc.)
      in `data/sector-context.json`.
- [x] Rotate the selected sector to the right and apply a constant zoom.
- [x] Add two country lists to the sector detail, with bars:
      largest contributors to the sector, and highest sector share relative
      to population. China is shown as ~40% of electricity & heat, matching the
      expected example.
- [x] Investigated company data: Carbon Majors tracks fossil fuel/cement
      producers, not sector-by-sector companies; Climate TRACE is the more
      promising asset/owner-level source but needs a large download and
      mapping. Kept the explicit data-gap note; company data remains a data
      task, not shipped.

### Science slide

- [x] Remove the warming-driver bars from the greenhouse-gas panel. Drivers
      now live in the temperature detail only.
- [x] Cumulative CO₂ expanded view: nested ring with outer cumulative share
      and inner population share; hover, rotate selected country to the right,
      click again to return, and an EU group with all 27 member subdivisions.
      The year/total text was moved out of the ring centre.
- [x] Make the temperature panel taller and the two bottom bar panels shorter
      (grid rows 1.35 / 0.65; compact temperature aspect 900×500). Verified at
      1600 px.

### Stats slide

- [x] Clicking a stat pops up that actual stat card (live value) together with
      the info panel to its right, over the blurred background. Closing
      restores the card to the grid.

### Follow-up pass — 2026-12-05

- [x] Country default lens is **Consumed**; the stat panel, ring, labels and
      SSR markup all agree. The all-countries table's share and ratio columns
      follow the lens too; its absolute, per-person and cumulative columns stay
      territorial/current and say so.
- [x] Opening the EU and clicking any member (including members outside the
      top-nine ring split) keeps the EU focus ring and selects that member.
      Verified for all 27.
- [x] Selected EU member rotates both rings to 3 o'clock; group positions are
      normalised before computing the target angle, so the member is not drawn
      at the wrong angle.
- [x] Ring shift grows with zoom: the selected arc is parked before the panel
      and a zoom-proportional extra left shift increases the gap, so a small
      country no longer nearly touches the panel.
- [x] EU/Rest group panels show four stat tiles (world share, population share,
      × global average, territorial total) above the member list.
- [x] Sector second ranking is now the country's sector share ÷ the global
      sector share, with the country share shown beside it. Added a
      least-concentrated ranking; both concentration lists share the
      most-concentrated scale.
- [x] Cumulative science panel has a compact country bar chart stacked
      vertically below the ring (top shares plus Rest last); it is hidden in
      the expanded view.
- [x] Cumulative expanded ring uses separate outer/inner rotations so a
      selected country's cumulative and population arcs both face right.
      EU and Rest-of-world info boxes now show all-time share, population
      share, ratio and per-person metrics at the top.
- [x] Removed the zoom-in cursor from the science panels.
- [x] Mobile science stacking now lets the cumulative panel grow to fit the
      ring and bars instead of overlapping the panels above/below.

### Group-expand animation — 2026-12-05

- [x] Clicking the EU or Rest of world in the country ring now selects it like
      any other entity and shows a **See 27 members →** / **See countries →**
      button at the top right, instead of opening the member ring immediately.
- [x] Clicking that button expands the group's outer and inner arcs to a full
      circle over 620 ms, then fades/rotates into the existing member ring
      (420 ms). Escape cancels; reduced-motion skips straight to the ring.
- [x] The cumulative CO₂ ring uses the same interaction for the EU and Rest of
      world. Rest now has a components ring built from the 159 countries with
      cumulative data (top 12 + an Other-countries bundle), while keeping the
      group's 29.0% world share, 45.9% population share and 0.6× ratio.
- [x] Verified with screenshots at page, mid-expansion and final states; perf
      check reports ~3 ms sync, 33 ms max frame, no frame over 50 ms.

## Current request — 2026-12-07

Polish pass, done in isolation and screenshot-verified.

### Science popups

- [x] **Global temperature popup** — expanded view is now a full-width chart
      with the range slider inside the same bordered box, plus a warming-driver
      stacked area from 1850–2025 (IGCC 2025, Walsh et al.), a clickable
      legend, and a “without aerosols” counterfactual. Clicking a driver shows
      its definition and source split. The old 2010–2019 waterfall, its
      right-hand info box and the prose panel are gone.
- [x] **CO₂ by source / greenhouse gases** — the point is now end use, not a
      second inventory. The panels are titled “Fuels · where they are burned”
      and “Gases · where they come from”; clicking a bar opens a 100% use split
      and an “in daily life” line. Data lives in `data/use-context.json`
      (IEA Coal/Oil/WEO, UNEP methane/N₂O/HFC, FAO deforestation, USGS cement).
      The expanded panels are content-height cards, not full-screen empty
      frames. Weak slices are labelled (oil heating inside “other”, gas
      industry/other derived, HFC shares are 2012 consumption).
- [x] **Cumulative + dates** — Rest of world sorts last in the cumulative ring
      and list. All panel years moved into subtitles; no date sits under the
      close button.

### Data + stats

- [x] **Subnational data verdict** in `SUBNATIONAL.md`. Germany (16), Australia
      (8) and the UK (4) are licence-clean and should ship first; the US (51)
      is the flagship but needs a top-12 + Other layout; China (CEADs has no
      formal licence) and India (stale official data) do not ship today.
- [x] **Everyday emissions** — part of the single Stats dashboard. A fixed-height
      linear comparison chart with a zoom slider, internal row scrolling, and
      person-day reference lines only (no years). A Daily/Large toggle switches
      between personal human-day items (plus 1 kWh coal/gas/solar/wind) and the
      industrial/global rows (barrel of oil, tonne of cement, private
      transatlantic flight, power plants, cities, countries). Every row stays
      in the DOM; the viewport shows 15 entries and the list scrolls, so the
      chart height and entry count stay fixed. The maximum animates in log
      space so bars grow/shrink smoothly. Wheel-down at the bottom zooms out
      smoothly. A Fit button appears when the visible bars are much smaller
      than the scale and refits to the largest visible bar. Data in
      `data/everyday.json`; country/sector day items are derived at build time
      from the fetched OWID files.
- [x] **Beyond carbon** — now live counters with rich popups: plastic (use
      chart), freshwater (with sourced everyday comparisons) and ocean
      acidification (H⁺ index). Drivers and consequences stay in their own
      units. Data and sources in `data/beyond-carbon.json`,
      `data/water-facts.json` and the plastic counter file.
- [ ] **Land & biodiversity and nitrogen & phosphorus** — cut from the Stats
      page in the 2026-12-08 polish pass. Revisit as a proper section with
      dedicated space, sourced drivers and non-CO₂ units; do not squeeze them
      into the live-counter grid.
- [x] **One Stats slide** — the three Stats slides are now one scrollable
      dashboard: live counters first, Everyday below. The minimap shows one
      Stats dot; scrolling up at the top returns to Climate. Deck arrows hide
      on single-slide tabs.
- [x] **Readability pass** — larger type across panels, charts and the table;
      brighter secondary text; larger chart labels; shorter filler copy on the
      country, sector and stats intros. Verified at 1600 px and 390 px.
- [x] Updated `/about` caveats and source list for the new data files.

## Previous request — 2026-12-05

Work through these in order; tick each one only after screenshot/behaviour
verification.

### Countries slide

- [x] Remove the produced-vs-consumed bars from the country detail panel.
- [x] Rebuild the ring labels: "Outer ring · % global share of emissions"
      above the outer ring and "Inner ring · % global share of population" in
      the inner circle; remove the duplicated centre/caption copy and the big
      centre total (move the total into the panel header).
- [x] Replace the panel's "Pop." column with a small horizontal ratio bar
      (n× global average per person), keeping the list sorted by emissions
      share.
- [x] On country selection, rotate the outer and inner rings so the selected
      country faces right; shift the chart left; add a modest zoom. Verified:
      no frame >50 ms, no clipping at 1280/1600/1920.
- [x] Make every EU member reachable from the EU group panel (all 27, with a
      search/filter), not just the top 9 + bundle. All-countries table rows
      also select a country.
- [x] Enlarge the detail panel and its typography when a country/group is
      selected.
- [x] Replace the two horizontal sector/fuel bars with one larger switchable
      bar chart (now horizontal rows, one per sector/fuel).
- [x] Add country names inside the outer ring band where the arc has room
      (preferred over flags); make both rings thicker.
- [x] Add sector labels inside the sector ring where there is room.
- [ ] Add top companies per sector when a sector is clicked — **blocked on a
      verified company/sector dataset** (Carbon Majors or similar). The sector
      panel currently says the data is not yet in the dataset.

### Combined science slide

- [x] Merge Sources & gases, Warming, and History/cumulative into one slide:
      temperature on the left; source + greenhouse-gas charts along the bottom;
      cumulative pie on the right.
- [x] Add the warming-driver breakdown to the greenhouse-gas panel.
- [x] Remove the permanent right-hand info box on this slide. Clicking a chart
      expands it, centred, with the associated info panel on the right.
- [x] Make the combined layout readable at 1280–1920 px and on mobile; verified
      with screenshots. Mobile stacks the panels and scrolls the slide.

### Live estimates

- [x] Make the stats cards clickable: each expands with a longer sourced note.
- [x] Add a "what matters on an average day" framing and a small set of
      everyday-action facts — only with verified sources. Added the global
      per-capita comparison and sourced context overlays for CO2, warming,
      emitted CO2 and plastic.
- [ ] Add more diverse everyday facts (AI electricity/water, beef vs driving,
      hot showers, data centres/streaming/crypto) once each has a solid source
      and a clear functional unit.
- [ ] Brainstorm / source list for later:
      - AI electricity demand and water use; how large is it relative to
        global emissions? Candidate sources: IEA Electricity reports / data
        centre commentary; Lawrence Berkeley National Lab US data-centre
        reports; UNEP water material. Keep electricity (TWh) and water (L)
        as separate units, then show the CO2e conversion with a grid factor.
      - 1 kg beef vs miles driven / hot showers: use OWID environmental
        impacts of food for the food footprint and DEFRA/EPA conversion
        factors for driving and water heating. State the car, shower volume
        and grid mix; do not ship a meme number.
      - Why atmospheric CO2 is a problem; the greenhouse effect in one
        sourced paragraph (NOAA/NASA/IPCC).
      - Plastic: production vs waste vs recycling; consequences in their own
        units, not forced into CO2 (OWID/Geyer, UNEP).
      - Data-centre / streaming / crypto energy comparisons; IEA and
        academic estimates, with a clear boundary.
      - Personal actions at 10× / 100× scale (flight, car, diet, home);
        IPCC AR6 WGIII, Project Drawdown, national conversion factors.
- [ ] Add an "Actions / Perspective" tab once the sourced action data exists.

### Data / research tasks

- [ ] **Emissions by company** — future addition to the sector lens.
      Company-level dataset for sector panels. Findings (2026-12-05):
      Carbon Majors publishes a 2024 dataset of fossil fuel/cement producers
      (https://carbonmajors.org/Downloads); it is not a sector inventory, so
      companies cannot be mapped cleanly to electricity/transport/agriculture
      without a separate classification. Climate TRACE
      (https://climatetrace.org/) has asset/owner-level emissions and is the
      more promising source for a company-by-sector lens, but needs a large
      data download and a mapping step. Do not ship company names until that
      source and license are settled.
- [ ] Source pack for everyday-action facts (OWID food, DEFRA/ICCT, IEA,
      EPA, UNEP).
- [ ] Proper land-use/biodiversity and nitrogen/phosphorus section (deferred
      from Stats), with sourced drivers, consequences and their own units.
- [ ] Lazy-load full country sector/fuel details so every country in the
      table can open a detail panel without bloating the initial HTML.

## Next

- **Subnational drill-downs** (see `SUBNATIONAL.md`): Germany (16 Länder),
  Australia (8) and the UK (4) first; then the US (51) with a top-12 + Other
  layout. China waits for written CEADs permission. Reuse the existing group
  expansion; use subnational shares × the OWID parent total and label the
  metric clearly.
- **Actions / Perspective** (phase 2): sourced personal-action comparisons and
  system-vs-individual levers. Do not ship unsourced numbers. Reserve the nav
  item until the data is ready.
- **Sector/fuel drill-downs** only with verified sources (transport
  sub-sectors, agriculture, etc.).
- **Company-level accountability** (Carbon Majors) as a separate optional lens.
- **CSV download** for the all-countries table.
- **Historical trend** for selected countries (absolute / per-capita / share).
- **Trade lens** (net carbon imports) and fair-share dumbbell.
- **Light theme** (tokens already centralised).
- **Lazy-load full country detail** so every country row can show sector/fuel
  data without bloating the initial HTML.

## Working agreements

- UI iterations happen via todo.md notes → implement → screenshot-verify
  with Playwright + Chromium (`node scripts/screenshot.mjs`).
- Numbers ship only with a visible source; caveats live on /about and in the
  data file's `notes`.
- Do not reintroduce whole-SVG scale transforms, drop-shadow filters during
  animation, or implicit DOM-class state machines. The chart state must be a
  single typed object and the render must be cheap.
- todo.md is the user's scratch list — clear or archive it after each batch.
