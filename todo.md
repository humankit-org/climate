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
   5a. [x] New Stats slide “Everyday emissions”: log-scale action dots, US /
           EU / world daily budget toggle, days/hours per action, and a scale
           check (Falcon 9, artillery shell, one day of war). Sourced in
           `data/everyday.json`. Verified desktop + mobile.
   5b. [x] New Stats slide “Beyond carbon”: plastic, freshwater, land &
           biodiversity, nitrogen & phosphorus, plus an ocean-acidification
           consequence strip. Drivers + consequences in their own units.
           Sourced in `data/beyond-carbon.json`. Verified desktop + mobile.

## Notes

- Tone: factual, no blame. Every number visible with source and year.
- Show, don't tell. If a sentence restates a bar, delete it.
