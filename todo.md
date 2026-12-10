# TODO — polish pass

Active list. Work top to bottom, one item at a time, verify each with a
screenshot before moving on. Archive this file when the batch is done.

1. [x] **Temperature popup** — expanded view now leads with four numbers
       (today, rate, distance to 1.5 °C, aerosol cooling), a full-width line
       chart, a readable driver waterfall with end-use notes, a “without
       aerosols” marker, and click-to-see uncertainty/sources. Prose wall
       removed. Verified at 1600 px and 390 px.
2. [x] **Source + greenhouse-gas popups** — kept and repurposed: “Fuels ·
       where they are burned” and “Gases · where they come from”. Click a bar
       to expand a 100% end-use bar and a daily-life line. Sourced in
       `data/use-context.json` (IEA, UNEP, FAO, USGS). Content-height cards
       instead of full-screen empty panels. Verified.
3. [x] **Science-slide fixes** — Rest of world is now last in the cumulative
       ring and list; every panel year moved into a subtitle, so nothing sits
       under the close button. Verified.
4. [x] **Subnational data** — verdict and implementation plan written to
       `SUBNATIONAL.md`. Germany/Australia/UK are licence-clean; the US is the
       best flagship but needs a top-12 + Other layout; China (CEADs) and India
       are not shippable on licence/data grounds today. No data shipped.
5. [x] **Live estimates — everyday emissions**
   5a. [x] Everyday emissions: a fixed-height linear chart with a zoom slider,
           internal row scrolling, person-day reference lines (no years), and
           fifty-plus comparisons from a train passenger-km through Falcon 9,
           artillery shells and the war day to a day of US emissions. Every row
           exists in the DOM; a rolling window shows all fitting rows plus one
           too-large lookahead. The maximum animates in log space so bars
           grow/shrink smoothly; when the lookahead fits, the next row is
           revealed and the list eases to the new bottom. Wheel-down at the
           bottom zooms out. A Fit button appears when the visible bars are much
           smaller than the scale and refits to the largest visible bar. The
           former
           Nationwide (US) view was cut.
   5b. [x] Beyond carbon: plastic, freshwater, land & biodiversity, nitrogen &
           phosphorus, plus an ocean-acidification strip. Drivers + consequences
           in their own units. Sourced in `data/beyond-carbon.json`.
6. [x] **One Stats slide** — merge the three Stats slides into one scrollable
       dashboard: big live counters + per-capita facts, then Everyday, then
       Beyond carbon. One Stats minimap dot; scroll up at the top returns to
       Climate. Verified desktop + mobile.
7. [x] **Site-wide readability** — larger critical type, brighter secondary
       text, larger chart labels, and shorter filler copy on country, sector
       and stats intros. Verified at 1600 px and 390 px.

## Current request — 2026-12-08

Work top to bottom, one item at a time, checking each off after a screenshot or
behaviour check.

### Countries slide

- [x] C1. Make the inner ring lighter.
- [x] C2. Make “inner ring” and “outer ring” text bigger and lighter. Put “outer
       ring” on top and the “% global consumption-based …” line below it (no
       centre dot), using slightly different type styles like the inner-ring
       text.
- [x] C3. Make the info-box bars thicker and a little longer; make the `1.7×`,
       `3.6×` labels lighter and more readable.
- [x] C4. Make the bar-chart list longer: add a few entries and give each country
       more vertical space.
- [x] C5. Make the info box wider to fit longer bars.
- [x] C6. Remove “World · Consumption-based CO₂” from the top of the info box.
- [x] C7. Remove the current bottom text in the info box; replace it with one
       sentence explaining consumption-based vs production-based emissions.
- [x] C8. Rename “Who emits?” to “Global Emissions by Country”.

### Emissions sectors

- [x] S1. Rename to “Global Emissions by sector”.
- [x] S2. Remove the text directly above and below the title.
- [x] S3. Remove the “Top companies: not in this dataset” disclaimer; add
       “emissions by company” to AGENTS.md / PLAN.md as a future addition.
- [x] S4. Make the sector bar charts thicker and the info box a bit wider.
- [x] S5. Make the entire sector ring thicker.

### Science slide

- [x] Sci1. Remove the text above and below the titles “WARMING”, “HISTORY”,
        “FUELS · WHERE THEY ARE BURNED”, the “Annual anomaly …” line and the
        “1750–2024” line.
- [x] Sci2. Centre the X close button in the popup.

### Temperature

- [x] T1. Remove “single year 2025”.
- [x] T2. Remove the top-right info with degrees added today / per decade.
- [x] T3. In the popup chart, fix “1.4 °C human induced” overlapping the 1.5 °C
       Paris-limit label.
- [x] T4. On the warming-driver bars, add a small info box on the right
       explaining why net +1.04 °C differs from today’s 1.4 °C. Clicking a driver
       updates that box; clicking it twice returns to the default explanation.
- [x] T5. Remove “2010–2019 vs 1850–1900”.
- [x] T6. Only inside the temperature popup, add a chart slider at the bottom
       that changes the range from 1000–2026 (instead of being fixed to
       1850–2026).

### CO₂ by source and greenhouse gases

- [x] G1. Make the bars thicker in both the regular and popup views; make the
       popup a little larger.
- [x] G2. When clicking a bar, make the end-use subchart larger and more
       readable (bigger popup, thicker bars, larger legend/type).
- [x] G3. Remove the “Share of … demand” text.

### Cumulative CO₂

- [x] Cum1. Rename to “All-time CO₂”.
- [x] Cum2. Remove the large empty space at the top of the popup.
- [x] Cum3. Make the right info box wider, like the country ring, for clarity.
- [x] Cum4. Make the four stats after clicking a country significantly larger
        and use more of the available space.
- [x] Cum5. Stop the hover info from going off-screen when a selected country
        zooms the graph.
- [x] Cum6. Remove the “x% of all-time CO₂ …” text after selecting a country.
- [x] Cum7. Remove “Outer ring: all-time CO₂. Inner ring: …”.
- [x] Cum8. Remove “cumulative emissions are a proxy for …”.
- [x] Cum9. Add a back button directly below the country name/title after
        selecting a country.
- [x] Cum10. Shift the ring significantly further left when a country is
         selected, especially small ones, like the Countries ring.

### Stats slide

- [x] St1. Remove all text at the top and the “Scroll for …” hint.
- [x] St2. Remove the atmospheric-CO₂ stat; show it inside the “Fossil CO₂
        emitted so far” popup instead.
- [x] St3. Remove the “More” button inside stat popups (it does nothing).
- [x] St4. Make the temperature stat a live estimate that ticks upward.
- [x] St5. Fix the “Fossil CO₂” popup counter wrapping; it must not wrap.
- [x] St6. Remove all text below the live counters.
- [x] St7. Expand “t” to “tons”.
- [x] St8. Remove popup titles such as “What one year of emissions means” and
        “What 1.4 °C means”, plus the small text above them.
- [x] St9. Remove the text above/below “Everyday emissions”, the “An equal share
        of …” line, and the chart’s “Item / scroll list” header text.
- [x] St10. Remove “Action values are kg CO₂e; everyday budgets are …”.
- [x] St11. Make the plastic chart appear in a popup when clicking the plastic
         live counter.
- [x] St12. Add a freshwater live counter (“freshwater used in 2026 so far”)
         and a richer popup: AI training, animal drinking, plant watering, the
         largest food/water consumer, human drinking, with sources.
- [x] St13. Add an ocean-acidification live counter (+0.x pH / +x H⁺ since 1750)
         and a popup like the other live counters.
- [x] St14. Cut land & biodiversity and nitrogen & phosphorus from the page;
         add them to PLAN.md as future additions to do properly later.

## Notes

- Tone: factual, no blame. Every number visible with source and year.
- Show, don't tell. If a sentence restates a bar, delete it.
