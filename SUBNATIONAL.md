# Subnational drill-downs — data verdict

Question: can the country ring subdivide the US into states, China into
provinces, Germany into Länder, and so on, the way it already opens the EU?

Short answer: **yes for some countries, no for China and India today.** The
blocker is licence and metric consistency, not the chart.

## What a drill-down needs

1. A current territorial CO₂ (or GHG) inventory for every first-level unit.
2. A population series for the same units, for the inner ring.
3. A licence that allows redistribution in a public, open-source static site.
4. A metric that can be reconciled with the OWID country total the ring uses,
   or a clear label when it cannot.
5. A layout that works with 4–50 arcs. The existing EU ring handles 27; the US
   needs a top-12 + “Other states” split.

## Dataset scan (verified 2026-12-07)

| Region | Dataset | Metric | Years | Licence | Population | Verdict |
|---|---|---|---|---|---|---|
| **US** | EIA State Energy Data System (SEDS) CO₂ | Energy-related CO₂, territorial, 50 states + DC | 1960–2024 | Public domain | Census state estimates | **Best flagship. Do next.** 51 arcs need top-12 + Other. |
| **Germany** | Länderarbeitskreis Energiebilanzen, CO₂-Bilanzen | Energy-related CO₂, 16 Länder | 1990–2024 | Reuse allowed with source, no modification | Destatis GENESIS (DL-DE-BY 2.0) | **Ship first.** Smallest clean set. |
| **Australia** | DCCEEW State and Territory GHG Inventories | CO₂e, territorial, 8 states/territories | 1989–90 to 2023–24 | CC BY 4.0 | ABS 3101.0 (CC BY 4.0) | **Ship with Germany.** |
| **UK** | DESNZ local-authority/regional GHG statistics | CO₂e, territorial, 4 nations | 2005–2024 | OGL v3 | Already in the CSV | **Easy.** Four arcs only. |
| **Canada** | ECCC National Inventory Report, Part 3 | CO₂e, 13 provinces/territories | 1990–2024 | OGL-Canada | StatCan 17-10-0005-01 | Medium; 13 arcs. |
| **Japan** | Ministry of the Environment prefectural CO₂ | CO₂, 47 prefectures | FY1990, 2005, 2007–2023 | Government Standard Terms (CC BY 4.0 compatible) | Statistics Bureau | Medium; 47 arcs. |
| **China** | CEADs provincial CO₂ inventory | CO₂ from fossil fuels + cement, 30 provinces | 1997–2022 | **No formal licence**; citation and possible co-authorship requested | NBS yearbook, no open licence | **Do not ship.** Ask CEADs for written permission first. |
| **India** | GHG Platform India / Climate TRACE | CO₂e, 36 states/UTs | GHGPI to 2015/2018; CT 2015–2026 | GHGPI custom; CT CC BY 4.0 | Census 2011, stale | **Do not ship.** Old official data or modelled CT. |
| **France / Italy / Spain** | EDGAR NUTS2 v3 | CO₂e, NUTS2 | 1990–2023 | Mixed: CC BY 4.0, but fossil-CO₂ component is IEA-EDGAR CC BY-NC-ND | Eurostat | Avoid: NC-ND blocks derivatives. |
| **Global** | Climate TRACE admin-1 | CO₂e, 3,662 GADM-1 units | 2015–2026 | CC BY 4.0 | WorldPop/GHSL | Not a drop-in: 2023 global 38.1 Gt incl. LULUCF vs OWID ~37–38; Canada can be negative with forestry. |

## Metric trap

The current ring is **OWID fossil + land-use CO₂**. EIA and the German LAK are
**energy-related CO₂ only**; Australia, Canada, the UK and Japan are **CO₂e**.
State/province shares are similar but not identical, because agriculture and
waste matter more in CO₂e.

Do not mix a CO₂e state ring with an OWID CO₂ country total. Two safe options:

- **Share-of-parent:** use the subnational data only for the *shares*, then
  multiply by the parent country's OWID total. Label the ring “state shares of
  US energy CO₂”. This keeps the world ring internally consistent.
- **Recompute the parent:** set the country total to the sum of its units and
  label the metric. This changes the world ring, so only do it if the inventory
  covers the same gases and years.

Option 1 is the pragmatic path for the US and Germany.

## Recommended sequence

1. **Germany (16 Länder)** — smallest licence-clean set; reuses the EU member
   ring almost unchanged. Add a “See 16 states →” button on the Germany panel.
2. **Australia (8) + UK (4)** — same interaction, very few arcs. The UK CSV
   already carries population, so no second fetch.
3. **US (51)** — the flagship, but needs a top-12 + “Other states” layout. EIA
   SEDS is public domain and easy to fetch; Census supplies population. Use
   state shares × OWID US total, with a visible “energy CO₂ shares” note.
4. **Canada (13) / Japan (47)** — only after the >20-arc layout exists.
5. **China** — not until CEADs grants written redistribution permission and a
   compatible population source is found. Do not quietly scrape NBS tables.

## Implementation sketch (when scheduled)

- New curated/fetched files: `data/subnational-de.json`, `-au.json`, `-uk.json`,
  `-us.json`. Each carries `sources`, `referenceYear`, `parentTotalMt`, and
  `items: [{ label, iso?, emissionsMt, share, population, populationShare }]`.
- `scripts/fetch-data.mjs`: add one fetcher per source; parse CSV/XLSX to the
  same shape; commit the small JSON, not the raw download.
- `buildCountryData`: allow a country to carry `members` (like the EU). The
  member ring already normalises shares and rotates correctly; the group button
  text becomes “See 16 states →” / “See 50 states →”.
- UI: group panel keeps the country's world share and population share; the
  member ring shows the state/province arcs. For >20 units, add an “Other
  states” bundle built from the remainder, as the Rest group already does.
- Footnote: “State shares are energy-related CO₂, applied to the national OWID
  total. They are not a separate national inventory.”

## Sources

- EIA SEDS: <https://www.eia.gov/state/seds/>
- German LAK: <https://www.lak-energiebilanzen.de/co2-bilanzen/>
- Australia DCCEEW: <https://www.dcceew.gov.au/climate-change/publications/national-greenhouse-accounts/state-and-territory-greenhouse-gas-inventories-2024-emissions>
- UK DESNZ: <https://www.gov.uk/government/statistics/uk-local-authority-and-regional-greenhouse-gas-emissions-statistics-2005-to-2024>
- Canada ECCC: <https://www.canada.ca/en/environment-climate-change/services/climate-change/greenhouse-gas-emissions/inventory.html>
- Japan MoE: <https://policies.env.go.jp/policy/roadmap/local_keikaku/kuiki/suikei.html>
- CEADs: <https://www.ceads.net/data/carbon-inventory/provincial-level/>
- Climate TRACE: <https://climatetrace.org/data>
- EDGAR NUTS2: <https://edgar.jrc.ec.europa.eu/dataset_ghg2024_nuts2>
