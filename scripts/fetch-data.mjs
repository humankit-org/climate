#!/usr/bin/env node
/**
 * fetch-data.mjs — fetch → transform → write committed data files.
 *
 * Downloads public climate datasets, extracts exactly the numbers the site
 * needs, and writes small JSON files to data/. Every output file carries a
 * `sources` block so each number on the site can be cited and re-verified
 * against its origin. Re-run (npm run fetch-data) ~yearly, then commit.
 *
 * No third-party dependencies; Node 20+ built-in fetch/stream only.
 */
import { createWriteStream, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, 'data');
mkdirSync(outDir, { recursive: true });

const FETCHED_AT = new Date().toISOString().slice(0, 10);

/* ---------------------------------------------------------------- helpers */

/** Minimal CSV line splitter (handles quoted fields). */
function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

/** Stream a URL as text lines (async generator). */
async function* linesOf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} → HTTP ${res.status}`);
  const decoder = new TextDecoder();
  let buf = '';
  for await (const chunk of res.body) {
    buf += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      yield buf.slice(0, nl);
      buf = buf.slice(nl + 1);
    }
  }
  if (buf.trim()) yield buf;
}

const num = (s) => (s === '' || s === undefined ? null : Number(s));

async function writeData(file, payload) {
  const p = path.join(outDir, file);
  await writeFile(p, JSON.stringify(payload, null, 2) + '\n');
  console.log(`wrote data/${file}`);
}

/* ------------------------------------- 1. OWID CO2 dataset (most of Tab 1) */

const OWID_CO2_URL = 'https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv';
const owidSource = {
  name: 'Our World in Data — CO2 and Greenhouse Gas Emissions dataset',
  publisher: 'Our World in Data (combining Global Carbon Project, EIA, UN population data)',
  url: 'https://github.com/owid/co2-data',
  rawUrl: OWID_CO2_URL,
  license: 'CC-BY 4.0',
  fetchedAt: FETCHED_AT,
};

const COLS = [
  'country', 'year', 'iso_code', 'population', 'gdp', 'co2', 'co2_per_capita',
  'coal_co2', 'oil_co2', 'gas_co2', 'cement_co2', 'flaring_co2',
  'other_industry_co2', 'land_use_change_co2', 'co2_including_luc',
  'consumption_co2', 'cumulative_co2', 'cumulative_co2_including_luc',
  'methane', 'nitrous_oxide', 'total_ghg',
];

/** Rows kept: latest row per country with fossil CO2, latest row per country
 *  with consumption CO2 (lags a few years), plus the World row. */
async function parseOwidCo2() {
  const latest = new Map(); // iso -> latest row with co2
  const latestConsumption = new Map(); // iso -> latest row with consumption_co2
  const latestGdp = new Map(); // iso -> latest row with co2 AND gdp
  const worldByYear = new Map(); // year -> World row (for year-consistent shares)
  let world = null;
  let header = null;
  for await (const line of linesOf(OWID_CO2_URL)) {
    if (!header) { header = splitCsvLine(line); continue; }
    const fields = splitCsvLine(line);
    const get = (name) => fields[header.indexOf(name)];
    const iso = get('iso_code');
    const row = {};
    for (const c of COLS) row[c] = c === 'country' || c === 'iso_code' ? get(c) : num(get(c));
    if (get('country') === 'World') { world = row; if (row.year >= 2000) worldByYear.set(row.year, row); continue; }
    if (!/^[A-Z]{3}$/.test(iso) || iso.startsWith('OWID')) continue; // skip aggregates
    if (row.co2 != null && (!latest.get(iso) || row.year > latest.get(iso).year)) latest.set(iso, row);
    if (row.consumption_co2 != null && (!latestConsumption.get(iso) || row.year > latestConsumption.get(iso).year)) {
      latestConsumption.set(iso, row);
    }
    if (row.co2 != null && row.gdp != null && (!latestGdp.get(iso) || row.year > latestGdp.get(iso).year)) {
      latestGdp.set(iso, row);
    }
  }
  return { latest, latestConsumption, latestGdp, worldByYear, world };
}

const top9PlusRest = (items, valueFn) => {
  const sorted = [...items].sort((a, b) => valueFn(b) - valueFn(a));
  const top = sorted.slice(0, 9);
  const rest = sorted.slice(9);
  const restVal = rest.reduce((s, x) => s + valueFn(x), 0);
  const restPop = rest.reduce((s, x) => s + (x.population ?? 0), 0);
  return [...top, { country: 'Rest of world', iso_code: null, [valueFn.key]: restVal, population: restPop || null }];
};

/* ------------------------------------------------ 2. OWID sector breakdown */

const OWID_SECTOR_URL = 'https://ourworldindata.org/grapher/ghg-emissions-by-sector.csv';
const sectorSource = {
  name: 'Our World in Data — Greenhouse gas emissions by sector',
  publisher: 'Our World in Data, based on Climate Watch / CAIT (World Resources Institute)',
  url: 'https://ourworldindata.org/grapher/ghg-emissions-by-sector',
  rawUrl: OWID_SECTOR_URL,
  license: 'CC-BY 4.0',
  fetchedAt: FETCHED_AT,
};

async function parseSectors() {
  let header = null;
  let world = null;
  const byCountry = new Map(); // iso -> {year, sectors...} latest
  for await (const line of linesOf(OWID_SECTOR_URL)) {
    if (!header) { header = splitCsvLine(line); continue; }
    const f = splitCsvLine(line);
    const year = Number(f[1] === 'OWID_WRL' ? f[2] : f[2]);
    if (f[0] === 'World') {
      if (!world || year > world.year) {
        world = { year };
        for (let i = 3; i < header.length; i++) world[header[i]] = num(f[i]);
      }
      continue;
    }
    const iso = f[1];
    if (!/^[A-Z]{3}$/.test(iso)) continue;
    const prev = byCountry.get(iso);
    if (!prev || year > prev.year) {
      const row = { year };
      for (let i = 3; i < header.length; i++) row[header[i]] = num(f[i]);
      byCountry.set(iso, row);
    }
  }
  return { world, byCountry };
}

/* -------------------------------------------------- 3. NOAA Mauna Loa CO2 */

const NOAA_URL = 'https://gml.noaa.gov/aftp/products/trends/co2/co2_mm_mlo.txt';
const noaaSource = {
  name: 'Trends in Atmospheric Carbon Dioxide — Mauna Loa monthly means',
  publisher: 'NOAA Global Monitoring Laboratory',
  url: 'https://gml.noaa.gov/ccgg/trends/',
  rawUrl: NOAA_URL,
  license: 'Public domain (US Government)',
  fetchedAt: FETCHED_AT,
};

async function parseNoaa() {
  const points = []; // {decimalDate, ppm}
  for await (const line of linesOf(NOAA_URL)) {
    if (line.startsWith('#') || !line.trim()) continue;
    // Columns: year, month, decimal date, average, deseasonalized, ndays, sdev, unc
    const f = line.trim().split(/\s+/).map(Number);
    const [decDate, avg] = [f[2], f[3]];
    if (avg > 0) points.push({ decDate, ppm: avg });
  }
  const last = points.at(-1);
  // Linear trend over the most recent 120 months → ppm/year.
  const window = points.slice(-120);
  const n = window.length;
  const mx = window.reduce((s, p) => s + p.decDate, 0) / n;
  const my = window.reduce((s, p) => s + p.ppm, 0) / n;
  let sxy = 0, sxx = 0;
  for (const p of window) { sxy += (p.decDate - mx) * (p.ppm - my); sxx += (p.decDate - mx) ** 2; }
  const trend = sxy / sxx;
  // decimalDate 2026.5417 ≈ July 2026; convert to ISO month.
  const year = Math.floor(last.decDate);
  const month = Math.round((last.decDate - year) * 12) + 1;
  return { last, isoMonth: `${year}-${String(month).padStart(2, '0')}`, trend };
}

/* ------------------------------------------------------------------ main */

console.log('Fetching OWID CO2 dataset…');
const { latest, latestConsumption, latestGdp, worldByYear, world } = await parseOwidCo2();
if (!world) throw new Error('World row not found in OWID dataset');
const year = world.year;
const Mt = 1e6; // dataset CO2 values are in million tonnes
console.log(`  latest World year: ${year}`);

const countries = [...latest.values()].filter((r) => r.co2 != null && r.population != null);

// EU-27 member states (ISO codes), bundled as one segment in the by-country chart.
const EU27 = new Set([
  'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN', 'FRA', 'DEU',
  'GRC', 'HUN', 'IRL', 'ITA', 'LVA', 'LTU', 'LUX', 'MLT', 'NLD', 'POL', 'PRT',
  'ROU', 'SVK', 'SVN', 'ESP', 'SWE',
]);

// — by country (territorial fossil CO2) + population ring —
{
  const total = world.co2;
  const euMembers = countries.filter((r) => EU27.has(r.iso_code));
  const nonEu = countries.filter((r) => !EU27.has(r.iso_code));
  const sum = (rows, k) => rows.reduce((s, r) => s + (r[k] ?? 0), 0);
  const eu = {
    country: 'European Union',
    iso_code: 'EUU',
    co2: sum(euMembers, 'co2'),
    population: sum(euMembers, 'population'),
    cumulative_co2_including_luc: sum(euMembers, 'cumulative_co2_including_luc'),
  };
  const rows = [...nonEu, eu].sort((a, b) => b.co2 - a.co2);
  // International aviation & shipping bunkers are part of the GCP world total
  // but are not attributed to any country in this dataset — fold them into
  // "Rest of world" so ring segments sum to the world total.
  const unattributed = total - rows.reduce((s, r) => s + r.co2, 0);
  const top = rows.slice(0, 9);
  const rest = rows.slice(9);
  globalThis.__restRows = rest; // reused for the "Rest of world" breakdown mixes
  const restCo2 = rest.reduce((s, r) => s + r.co2, 0);
  const restPop = rest.reduce((s, r) => s + (r.population ?? 0), 0);
  await writeData('emissions-by-country.json', {
    title: 'CO2 emissions by country',
    metric: 'Territorial fossil CO2 emissions vs share of world population. EU-27 bundled as one segment.',
    unit: 'share of global total',
    referenceYear: year,
    worldTotalMt: Math.round(total),
    worldPopulation: world.population,
    notes: [
      `The GCP world total includes international aviation & shipping (~${Math.round(unattributed)} Mt, ${(unattributed / total * 100).toFixed(1)}%) which is not attributed to any country; it is counted under "Rest of world".`,
      '"European Union" is the sum of the 27 member states.',
    ],
    items: [
      ...top.map((r) => ({
        label: r.country,
        iso: r.iso_code,
        emissionsMt: Math.round(r.co2 * 10) / 10,
        emissionsShare: r.co2 / total,
        populationShare: r.population / world.population,
        perCapitaT: Math.round((r.co2 * 1e6 / r.population) * 100) / 100,
        cumulativeShare: r.cumulative_co2_including_luc != null
          ? r.cumulative_co2_including_luc / world.cumulative_co2_including_luc
          : null,
      })),
      {
        label: 'Rest of world',
        iso: null,
        emissionsMt: Math.round((restCo2 + unattributed) * 10) / 10,
        emissionsShare: (restCo2 + unattributed) / total,
        populationShare: restPop / world.population,
        perCapitaT: Math.round((restCo2 * 1e6 / restPop) * 100) / 100,
        cumulativeShare: null,
      },
    ],
    // Full remainder list powers the "Rest of world" zoom panel (EU members excluded).
    restItems: rest.map((r) => ({
      label: r.country,
      emissionsShare: r.co2 / total,
      populationShare: r.population / world.population,
      perCapitaT: Math.round((r.co2 * 1e6 / r.population) * 100) / 100,
      cumulativeShare: r.cumulative_co2_including_luc != null
        ? r.cumulative_co2_including_luc / world.cumulative_co2_including_luc
        : null,
    })),
    // EU-27 member breakdown powers the EU zoom panel.
    euItems: euMembers
      .sort((a, b) => b.co2 - a.co2)
      .map((r) => ({
        label: r.country,
        emissionsShare: r.co2 / total,
        populationShare: r.population / world.population,
        perCapitaT: Math.round((r.co2 * 1e6 / r.population) * 100) / 100,
        cumulativeShare: r.cumulative_co2_including_luc != null
          ? r.cumulative_co2_including_luc / world.cumulative_co2_including_luc
          : null,
      })),
    sources: [owidSource],
  });
}

// — per-country breakdowns (fuel mix + sector mix) for the country-detail bars —
{
  const FUEL_COLS = [
    ['Coal', 'coal_co2'], ['Oil', 'oil_co2'], ['Gas', 'gas_co2'],
    ['Cement', 'cement_co2'], ['Flaring', 'flaring_co2'],
    ['Other industry', 'other_industry_co2'], ['Land-use change', 'land_use_change_co2'],
  ];
  const fuelMixOf = (rows) => {
    const sums = FUEL_COLS.map(([label, k]) => [label, rows.reduce((s, r) => s + (r[k] ?? 0), 0)]);
    const total = sums.reduce((s, [, v]) => s + v, 0);
    return total > 0
      ? sums.filter(([, v]) => v > 0).map(([label, v]) => ({ label, share: v / total }))
      : null;
  };
  const SEC_COLS = null; // filled after sector parse (below)
  const items = {};
  const euRows = countries.filter((r) => EU27.has(r.iso_code));
  const nonEuRows = countries.filter((r) => !EU27.has(r.iso_code));
  for (const r of countries) {
    const fm = fuelMixOf([r]);
    if (fm) items[r.country] = { fuelMix: fm };
  }
  const euFm = fuelMixOf(euRows);
  if (euFm) items['European Union'] = { fuelMix: euFm };
  const restRows = globalThis.__restRows ?? [];
  const restFm = fuelMixOf(restRows);
  if (restFm) items['Rest of world'] = { fuelMix: restFm };;
  // sector mixes added after parseSectors (see below) — this object is finalized there.
  globalThis.__breakdowns = { items, fuelYear: year };
}

// — by country vs GDP (PPP) — GDP data lags emissions by ~2 years (Maddison),
//   so this file is year-consistent: both shares from the latest GDP year.
{
  const rows = [...latestGdp.values()].sort((a, b) => b.co2 - a.co2);
  const gdpYear = Math.max(...rows.map((r) => r.year));
  const worldG = worldByYear.get(gdpYear);
  if (!worldG?.gdp || !worldG?.co2) throw new Error(`World row missing gdp/co2 for ${gdpYear}`);
  const rowsY = rows.filter((r) => r.year === gdpYear);
  const top = rowsY.slice(0, 9);
  const rest = rowsY.slice(9);
  const restCo2 = rest.reduce((s, r) => s + r.co2, 0);
  const restGdp = rest.reduce((s, r) => s + r.gdp, 0);
  const unattributed = worldG.co2 - rowsY.reduce((s, r) => s + r.co2, 0);
  const mk = (r) => ({
    label: r.country,
    iso: r.iso_code,
    emissionsShare: r.co2 / worldG.co2,
    gdpShare: r.gdp / worldG.gdp,
  });
  await writeData('emissions-vs-gdp.json', {
    title: 'CO2 emissions vs economic output, by country',
    metric: 'Territorial fossil CO2 share vs share of world GDP (PPP, inflation- and living-cost-adjusted, 2011 international-$, Maddison Project)',
    unit: 'share of global total',
    referenceYear: gdpYear,
    worldTotalMt: Math.round(worldG.co2),
    worldGdpInternationalDollars2011: worldG.gdp,
    notes: [
      `GDP data lags emissions data; this chart uses ${gdpYear} for both measures.`,
      `International aviation & shipping (~${Math.round(unattributed)} Mt) is not attributed to any country and is counted under "Rest of world".`,
    ],
    items: [
      ...top.map(mk),
      {
        label: 'Rest of world',
        iso: null,
        emissionsShare: (restCo2 + unattributed) / worldG.co2,
        gdpShare: restGdp / worldG.gdp,
      },
    ],
    restItems: rest.map((r) => ({
      label: r.country,
      emissionsShare: r.co2 / worldG.co2,
      gdpShare: r.gdp / worldG.gdp,
    })),
    sources: [owidSource],
  });
}

// — per capita —
{
  const rows = [...countries]
    .filter((r) => r.population >= 1e6 && r.co2_per_capita != null)
    .sort((a, b) => b.co2_per_capita - a.co2_per_capita)
    .slice(0, 10);
  await writeData('emissions-per-capita.json', {
    title: 'Fossil CO2 emissions per person',
    metric: 'Territorial fossil CO2 per capita, countries with population ≥ 1 million',
    unit: 'tonnes CO2 per person per year',
    referenceYear: year,
    worldAverage: Math.round(world.co2_per_capita * 100) / 100,
    items: rows.map((r) => ({ label: r.country, value: Math.round(r.co2_per_capita * 100) / 100 })),
    sources: [owidSource],
  });
}

// — cumulative historical —
{
  const rows = countries.filter((r) => r.cumulative_co2_including_luc != null);
  const total = world.cumulative_co2_including_luc;
  const top = top9PlusRest(rows, Object.assign((r) => r.cumulative_co2_including_luc, { key: 'cumulative' }));
  await writeData('cumulative-by-country.json', {
    title: 'Cumulative historical CO2 emissions by country',
    metric: 'All-time CO2 including land-use change (1750 → latest year), share of world total',
    unit: 'share of global total',
    referenceYear: year,
    items: top.map((r) => ({
      label: r.country,
      share: (r.cumulative_co2_including_luc ?? r.cumulative) / total,
    })),
    sources: [owidSource],
  });
}

// — consumption-based —
{
  const rows = [...latestConsumption.values()].filter((r) => r.consumption_co2 > 0);
  const total = rows.reduce((s, r) => s + r.consumption_co2, 0);
  const top = top9PlusRest(rows, Object.assign((r) => r.consumption_co2, { key: 'consumption' }));
  await writeData('consumption-by-country.json', {
    title: 'Consumption-based CO2 emissions by country',
    metric: 'Trade-adjusted (consumption) CO2: emissions embedded in goods are counted where they are consumed, not produced',
    unit: 'share of global total',
    referenceYear: Math.max(...rows.map((r) => r.year)),
    items: top.map((r) => ({ label: r.country, share: (r.consumption_co2 ?? r.consumption) / total })),
    // Full per-country list (for building consumption shares of any segment,
    // including an EU-27 aggregate).
    allItems: rows
      .sort((a, b) => b.consumption_co2 - a.consumption_co2)
      .map((r) => ({ label: r.country, iso: r.iso_code, share: r.consumption_co2 / total })),
    sources: [owidSource],
  });
}

// — by fuel / source (global) —
{
  const items = [
    ['Coal', world.coal_co2], ['Oil', world.oil_co2], ['Gas', world.gas_co2],
    ['Cement', world.cement_co2], ['Flaring', world.flaring_co2],
    ['Other industry', world.other_industry_co2],
    ['Land-use change', world.land_use_change_co2],
  ].filter(([, v]) => v != null);
  const total = items.reduce((s, [, v]) => s + v, 0);
  await writeData('emissions-by-fuel.json', {
    title: 'CO2 emissions by source',
    metric: 'Global CO2 by fuel/source, including land-use change',
    unit: 'share of global total',
    referenceYear: year,
    worldTotalMt: Math.round(total),
    items: items.map(([label, v]) => ({ label, emissionsMt: Math.round(v), share: v / total })),
    sources: [owidSource],
  });
}

// — by gas (global) —
{
  const co2Fossil = world.co2; // GCP
  const luc = world.land_use_change_co2; // GCP
  const ch4 = world.methane; // Jones et al., MtCO2e
  const n2o = world.nitrous_oxide; // Jones et al., MtCO2e
  // F-gases are not a column in this dataset. Estimate as the residual of
  // total GHG (Jones et al.) minus fossil CO2, CH4 and N2O. Cross-checked
  // against EDGAR's ~3 GtCO2e F-gas estimate (2023): consistent.
  const fgases = world.total_ghg - co2Fossil - ch4 - n2o;
  const items = [
    { label: 'Carbon dioxide — fossil fuels & industry', valueMtCO2e: co2Fossil, residual: false },
    { label: 'Carbon dioxide — land-use change', valueMtCO2e: luc, residual: false },
    { label: 'Methane', valueMtCO2e: ch4, residual: false },
    { label: 'Nitrous oxide', valueMtCO2e: n2o, residual: false },
    { label: 'Fluorinated gases (residual estimate)', valueMtCO2e: fgases, residual: true },
  ];
  const total = items.reduce((s, x) => s + x.valueMtCO2e, 0);
  await writeData('emissions-by-gas.json', {
    title: 'Greenhouse gas emissions by gas',
    metric: 'Global GHG in CO2-equivalents (100-year warming), all incl. land-use-related emissions. F-gases estimated as the residual of total GHG minus fossil CO2, methane and N2O.',
    unit: 'share of global total',
    referenceYear: year,
    worldTotalMtCO2e: Math.round(total),
    items: items.map((x) => ({ ...x, valueMtCO2e: Math.round(x.valueMtCO2e), share: x.valueMtCO2e / total })),
    sources: [owidSource],
  });
}

// — live counter: CO2 emitted this year (rate from latest annual fossil CO2) —
await writeData('emissions-rate.json', {
  title: 'Global fossil CO2 emission rate',
  metric: 'Latest annual fossil CO2 emissions, used as the rate for the "emitted this year" counter',
  referenceYear: year,
  tonnesPerYear: Math.round(world.co2 * Mt),
  tonnesPerSecond: (world.co2 * Mt) / (365.25 * 24 * 3600),
  sources: [owidSource],
});

// — sectors —
console.log('Fetching OWID sector data…');
const { world: secWorld, byCountry: secByCountry } = await parseSectors();
{
  const entries = Object.entries(secWorld).filter(([k]) => k !== 'year');
  const total = entries.reduce((s, [, v]) => s + v, 0);
  await writeData('emissions-by-sector.json', {
    title: 'Greenhouse gas emissions by sector',
    metric: 'Global GHG by sector (CO2-equivalents)',
    unit: 'share of global total',
    referenceYear: secWorld.year,
    worldTotalMtCO2e: Math.round(total / Mt),
    items: entries
      .map(([label, v]) => ({ label, valueMtCO2e: Math.round(v / Mt), share: v / total }))
      .sort((a, b) => b.share - a.share),
    sources: [sectorSource],
  });
}

// finalize per-country breakdowns with sector mixes
{
  const { items, fuelYear } = globalThis.__breakdowns;
  const isoToName = new Map(countries.map((r) => [r.iso_code, r.country]));
  const sectorKeys = Object.keys(secWorld).filter((k) => k !== 'year');
  const sectorMixOf = (isos) => {
    const rows = isos.map((iso) => secByCountry.get(iso)).filter(Boolean);
    if (!rows.length) return null;
    const sums = sectorKeys.map((k) => [k, rows.reduce((s, r) => s + (r[k] ?? 0), 0)]);
    const total = sums.reduce((s, [, v]) => s + v, 0);
    const years = [...new Set(rows.map((r) => r.year))].sort();
    return total > 0
      ? {
          sectorMix: sums.filter(([, v]) => v > 0).map(([label, v]) => ({ label, share: v / total })),
          sectorYear: years.at(-1),
          totalMtCO2e: Math.round(total / Mt),
        }
      : null;
  };
  for (const [iso, name] of isoToName) {
    const sm = sectorMixOf([iso]);
    if (sm) items[name] = { ...(items[name] ?? {}), ...sm };
  }
  const euSm = sectorMixOf([...EU27]);
  if (euSm) items['European Union'] = { ...(items['European Union'] ?? {}), ...euSm };
  const restIsos = (globalThis.__restRows ?? []).map((r) => r.iso_code);
  const restSm = sectorMixOf(restIsos);
  if (restSm) items['Rest of world'] = { ...(items['Rest of world'] ?? {}), ...restSm };
  delete globalThis.__restRows;
  for (const entry of Object.values(items)) {
    entry.fuelMix?.sort((a, b) => b.share - a.share);
    entry.sectorMix?.sort((a, b) => b.share - a.share);
  }
  await writeData('country-breakdowns.json', {
    title: 'Per-country emission breakdowns',
    metric: 'Fossil CO2 by fuel/source and GHG by sector, per country (EU-27 summed)',
    fuelYear,
    items,
    notes: ['Sector year can vary by country (Climate Watch updates unevenly); sectorYear is included per entry.'],
    sources: [owidSource, sectorSource],
  });
  delete globalThis.__breakdowns;
}

// — NOAA CO2 concentration —
console.log('Fetching NOAA Mauna Loa data…');
const noaa = await parseNoaa();
await writeData('co2-concentration.json', {
  title: 'Atmospheric CO2 concentration',
  metric: 'Mauna Loa monthly mean, with linear trend of the most recent 120 months',
  unit: 'ppm',
  anchor: { date: noaa.isoMonth, ppm: noaa.last.ppm },
  trendPpmPerYear: Math.round(noaa.trend * 1000) / 1000,
  sources: [noaaSource],
});

/* -------------------------------- 4. HadCRUT5 global temperature series */

const HADCRUT_URL = 'https://www.metoffice.gov.uk/hadobs/hadcrut5/data/HadCRUT.5.0.2.0/analysis/diagnostics/HadCRUT.5.0.2.0.analysis.summary_series.global.annual.csv';
const hadcrutSource = {
  name: 'HadCRUT.5.0.2.0 global annual mean surface temperature anomalies (Met Office Hadley Centre / CRU, Morice et al. 2021)',
  publisher: 'Met Office Hadley Centre',
  url: 'https://www.metoffice.gov.uk/hadobs/hadcrut5/',
  rawUrl: HADCRUT_URL,
  license: 'Open Government Licence v3',
  fetchedAt: FETCHED_AT,
};

console.log('Fetching HadCRUT5 temperature series…');
{
  let header = null;
  const rows = [];
  for await (const line of linesOf(HADCRUT_URL)) {
    if (!header) { header = line; continue; }
    const [y, anomaly] = line.split(',');
    const a = Number(anomaly);
    if (Number.isFinite(a)) rows.push({ year: Number(y), raw: a });
  }
  // Re-baseline from the file's native 1961–1990 reference to 1850–1900 by
  // subtracting this series' own 1850–1900 mean (the standard approach used
  // by the Met Office itself for pre-industrial comparisons).
  const base = rows.filter((r) => r.year >= 1850 && r.year <= 1900);
  const baseMean = base.reduce((s, r) => s + r.raw, 0) / base.length;
  await writeData('temperature-series.json', {
    title: 'Global surface temperature anomaly since 1850',
    metric: 'Annual global mean surface temperature anomaly, °C relative to 1850–1900',
    unit: '°C',
    baseline: '1850–1900',
    notes: [
      `Native baseline is 1961–1990; re-baselined to 1850–1900 by subtracting this series' own 1850–1900 mean (${baseMean.toFixed(3)} °C).`,
    ],
    series: rows.map((r) => ({ year: r.year, anomalyC: Math.round((r.raw - baseMean) * 1000) / 1000 })),
    sources: [hadcrutSource],
  });
}

/* ------------- 4b. PAGES2k pre-instrumental temperature reconstruction */

const PAGES2K_URL = 'https://www.ncei.noaa.gov/pub/data/paleo/pages2k/neukom2019temp/recons/Full_ensemble_median_and_95pct_range.txt';
const pages2kSource = {
  name: 'PAGES2k global Common Era mean surface temperature reconstructions (Neukom et al. 2019), full-ensemble median',
  publisher: 'PAGES2k Consortium / NOAA NCEI Paleoclimatology',
  url: 'https://pastglobalchanges.org/science/wg/2k-network/Phase_2_Databases/Global_Temp/GSTM_V1.0.0_2019',
  rawUrl: PAGES2K_URL,
  license: 'CC-BY 4.0',
  doi: '10.1038/s41586-019-1401-2',
  fetchedAt: FETCHED_AT,
};

console.log('Fetching PAGES2k temperature reconstruction…');
{
  const rows = [];
  for await (const line of linesOf(PAGES2K_URL)) {
    if (line.startsWith('#') || !line.trim()) continue;
    // Columns: Year CE, instrumental target, ensemble median, 2.5th, 97.5th, ...
    const f = line.split('\t');
    const year = Number(f[0]);
    const value = Number(f[2]);
    if (Number.isFinite(year) && Number.isFinite(value)) rows.push({ year, value });
  }
  // Match the HadCRUT5 baseline: subtract the reconstruction's own 1850–1900
  // mean so the proxy and instrumental segments share one reference period.
  const base = rows.filter((r) => r.year >= 1850 && r.year <= 1900);
  const baseMean = base.reduce((s, r) => s + r.value, 0) / base.length;
  await writeData('temperature-reconstruction.json', {
    title: 'Global mean temperature reconstruction, 1000–1849',
    metric: 'Annual global mean surface temperature anomaly, °C relative to 1850–1900, from the PAGES2k 2019 multi-method median reconstruction',
    unit: '°C',
    baseline: '1850–1900',
    notes: [
      `Native baseline is 1961–1990; re-baselined to 1850–1900 by subtracting the reconstruction median mean over 1850–1900 (${baseMean.toFixed(3)} °C).`,
      'Proxy reconstruction ends in 2000; only 1000–1849 is used, before the instrumental HadCRUT5 series begins. Reconstruction uncertainty is larger than the instrumental record.',
    ],
    series: rows
      .filter((r) => r.year >= 1000 && r.year <= 1849)
      .map((r) => ({ year: r.year, anomalyC: Math.round((r.value - baseMean) * 1000) / 1000 })),
    sources: [pages2kSource],
  });
}

/* ------------------------------------ 5. Global plastic production (OWID) */

const PLASTIC_URL = 'https://ourworldindata.org/grapher/global-plastics-production.csv';
const plasticSource = {
  name: 'Global annual plastics production (Our World in Data, based on Geyer et al.)',
  publisher: 'Our World in Data',
  url: 'https://ourworldindata.org/grapher/global-plastics-production',
  rawUrl: PLASTIC_URL,
  license: 'CC-BY 4.0',
  fetchedAt: FETCHED_AT,
};

console.log('Fetching OWID plastics data…');
{
  let header = null;
  let latestRow = null;
  for await (const line of linesOf(PLASTIC_URL)) {
    if (!header) { header = line; continue; }
    const [entity, , y, tonnes] = line.split(',');
    if (entity === 'World' && Number(tonnes) > 0) {
      if (!latestRow || Number(y) > latestRow.year) latestRow = { year: Number(y), tonnes: Number(tonnes) };
    }
  }
  await writeData('plastic-production.json', {
    title: 'Global plastics production',
    metric: 'Annual world plastics production; used as the rate for the "plastic produced this year" counter',
    unit: 'tonnes per year',
    referenceYear: latestRow.year,
    tonnesPerYear: latestRow.tonnes,
    tonnesPerSecond: latestRow.tonnes / (365.25 * 24 * 3600),
    sources: [plasticSource],
  });
}

console.log('Done. Review the files in data/ before committing.');
