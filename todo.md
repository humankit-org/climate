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

## Current request — 2026-12-14

Work top to bottom, one item at a time, checking each off after a screenshot or
behaviour check. Keep each fix isolated.

### Country slide

- [x] C1. Stop the top-right slide arrows from overlapping the
       “Dashboard / About & sources” links.

### Temperature

- [x] T1. Move the “1.4 °C human-induced” label so it no longer covers the
       temperature line; place it to the right.
- [x] T2. Hover over a warming driver with the same fixed tooltip style as the
       country ring (name + “+x °C”), instead of the slow native title.
- [x] T3. Remove the text below the warming-drivers graph, both in the default
       state and when a driver is selected.
- [x] T4. Make the temperature popup a little larger so both graphs breathe.

### CO₂ by source and greenhouse gases

- [x] G1. Redesign the expanded popup: full (non-hollow) pie chart on the left,
       daily-life text on the right. Expand the popup as needed for readability.

### All-time CO₂

- [x] A1. Closing the popup resets the donut to “world”.
- [x] A2. Give the popup a fixed, larger size; it must not grow when a country
       is selected.
- [x] A3. When a country is selected, show four much larger stat boxes stacked
       vertically on the right, filling the height.

### Stats slide

- [x] S1. Remove all text below the big counter on every stat card.
- [x] S2. Redesign the stat popup: larger counter on the left, no box; thin
       vertical rule; info text on the right; method + source as small grey
       text at the bottom right.

### Human-induced warming

- [x] H1. Keep only the heatwaves/heavy-rain sentence in its popup.

### Fossil CO₂

- [x] F1. Remove the prose; keep only the three stat boxes on the right.

### Plastic

- [x] P1. Keep only the “About 460 Mt … 9% recycled … 3.4% of emissions …”
       paragraph.
- [x] P2. Remove the three stat boxes below the breakdown chart.

### Freshwater

- [x] W1. Replace the GPT-3 training comparison with a newer frontier model.
- [x] W2. Add daily agricultural water used to feed animals.
- [x] W3. Add daily agricultural water used to feed humans.
- [x] W4. Add daily water for the most water-intensive human food crop.
- [x] W5. Remove the “one dairy cow drinking for a day” stat.
- [x] W6. Keep only the withdrawals-vs-consumption sentence.

### Ocean pH

- [x] PH1. Change the counter to “−0.x ocean pH since 1850”.
- [x] PH2. Remove the second paragraph and the stat box from its popup.

### Everyday emissions

- [x] E1. Add a “Daily scale / Large scale” toggle. Daily keeps human-day
       items and adds 1 kWh coal/wind/etc.; large starts at the transatlantic
       return flight, adds a private transatlantic flight, and takes the barrel
       of oil and tonne of cement.
- [x] E2. Keep a fixed minimum number of visible rows when the scale shrinks;
       the chart must not change height.
- [x] E3. Show 15 visible entries instead of ~10.

## Current request — 2026-12-14 (second batch)

Work top to bottom, one item at a time, checking each off after a screenshot or
behaviour check.

### Temperature

- [x] T2-1. Give both temperature graphs more vertical breathing room.

### CO₂ by source / greenhouse gases

- [x] G2-1. Put the pie legend to the right of the pie.
- [x] G2-2. Sort pie slices and legend biggest to smallest.
- [x] G2-3. Split the expanded detail into a left pie/legend panel, a thin rule,
       and a right “In daily life” panel with sources at the bottom right.
- [x] G2-4. Rewrite the daily-life copy to be human-facing, non-redundant and
       visually weighted by importance.

### Live stats

- [x] S2-1. Make temperature and freshwater visibly live-updating; switch
       freshwater to a litre-based unit.
- [x] S2-2. Redesign the freshwater popup: smaller counter box left, bigger
       info box right, remove the flavour text under the facts.

### Everyday emissions

- [x] E2-1. Restore the bottom-of-list wheel-down zoom with smooth animation on
       both scales; it must work from the scalable chart component.
- [x] E2-2. Add the transatlantic flight to both Daily and Large.
- [x] E2-3. Give Daily and Large different, sensible slider limits.
- [x] E2-4. Align the axis day labels with the vertical dotted reference lines.
- [x] E2-5. Clickable category legend: highlight that category’s bars and grey
       out the rest.

## Current request — 2026-12-14 (third batch)

Work top to bottom, one item at a time, checking each off after a screenshot or
behaviour check.

### Science popups

- [x] B3-1. Closing the CO₂-by-source / greenhouse-gases popup must collapse
       the selected fuel/gas detail and remove its highlight.

### Live stats

- [x] B3-2. Add one more decimal to the warming counter so it visibly ticks.
- [x] B3-3. Rework the freshwater popup: return to the standard left-counter /
       vertical-rule layout, box the right side, and split the box into
       “where it comes from” (text + bar chart) and “things that consume water”.

### Everyday emissions

- [x] B3-4. Trigger wheel-down zoom when the lowest *visible* bar is too large
       to fit, not only at the absolute bottom; keep it working after scrolling
       or changing the scale.

## Current request — 2026-12-14 (fourth batch)

Work top to bottom, one item at a time, checking each off after a screenshot or
behaviour check.

### Live stats

- [x] B4-1. Freshwater popup: stack vertically — a boxed live counter on top,
       then one box containing the withdrawals text, source bar chart and
       consuming-activities list, all stacked vertically (no side-by-side
       columns).

### Everyday emissions

- [x] B4-2. Auto-scale the chart to fit the currently visible bars (up and down).
       Explicit slider changes disable auto-scale and show a Fit button that
       fits visible bars and re-enables auto-scale. When the whole chart is not
       visible, disable all internal scrolling so wheel-down scrolls the page.

## Current request — 2026-12-14 (fifth batch)

- [x] B5-1. Wheel changes the scale smoothly instead of scrolling rows; the
       list auto-scrolls one row at a time — down when all visible bars fit, up
       when two or more no longer fit — smoothly and repeatedly.
- [x] B5-2. Native chart scrolling is available only after the wheel-scale
       mode is explicitly disabled; the wheel never scrolls rows in auto mode.
- [x] B5-3. Make the Fit button bigger and more visible, placed in the
       top-right corner of the rows graph area rather than the component corner.

## Current request — 2026-12-14 (sixth batch)

- [x] B6-1. Keep the graph scrolling continuously while the scale is moving with
       the wheel — do not wait until the scale animation/wheel stops.
- [x] B6-2. Replace the queued one-row-at-a-time scroll steps with the old
       direct scale-to-window scrolling, so fast scale changes move the graph
       smoothly through as many rows as needed while keeping one too-large
       lookahead.
- [x] B6-3. Verify smoothness, direction, manual mode/Fit behavior and page
       scroll guard with Playwright after the change.

## Current request — 2026-12-14 (seventh batch — pre-ship)

Work top to bottom, one item at a time, checking each off only after it looks
right and behaves correctly (screenshots where visual).

### Everyday emissions chart

- [x] B7-1. Add more examples to the daily scale chart.
- [x] B7-2. Category clicks cycle: first click dims others + outlines the
       category button; second click filters to only that category + fills the
       outline; third click resets. Clicking another category first clears the
       previous one.
- [x] B7-3. Scrolling up over the bar chart must not scroll the page up, even
       when the chart is at the top.
- [x] B7-4. Remove the flavour/source text below every item (both Daily and
       Large); make the item name larger and link it to the item source on
       `/about#<source>`.
- [x] B7-5. Make the chart wider so the bars are longer.
- [x] B7-6. Move the Fit button inside the graph area, slightly left so it
       stops covering the `x.xx kg` value column.

### General

- [x] B7-7. Sitewide, replace visible source mentions with the text “source”
       linking to the matching source anchor on `/about#<source>`.

## Current request — 2026-12-14 (eighth batch)

- [x] B8-1. Add more Daily examples between the smartphone (66 kg) and the
       transatlantic flight (1,580 kg).
- [x] B8-2. Fix category-filter + scale + reset bug that disables scroll/scale.
- [x] B8-3. Move Daily/Large toggle onto the same level as EU/US/World.
- [x] B8-4. Make reference dotted lines thicker/less dotted and their top labels
       bigger.
- [x] B8-5. Gray out the day count on over-scale bars; make day count and kg
       value significantly larger.
- [x] B8-6. Remove duplicate item names within the same scale (parcel twice).
- [x] B8-7. Make the entire About/sources page scroll from anywhere, including
       side margins.
