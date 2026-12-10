import { colorFor } from "./colors";

export interface CountryNode {
  id: string;
  label: string;
  short: string;
  color: string;
  share: number;
  pop: number;
  mt: number;
  perCapita: number;
  cumulative: number | null;
  trade: number | null;
  group?: "EU" | "ROW";
  memberCount?: number;
  members?: CountryNode[];
  allMembers?: CountryNode[];
}

export interface BreakdownItem {
  label: string;
  share: number;
  color: string;
}

export interface CountryDetail {
  sectorMix: { label: string; share: number; color: string }[];
  fuelMix: { label: string; share: number; color: string }[];
  sectorYear?: number;
}

export interface CountryRow {
  id: string;
  label: string;
  iso?: string;
  group?: "EU" | "ROW";
  color: string;
  share: number;
  pop: number;
  mt: number;
  perCapita: number;
  ratio: number;
  cumulative: number | null;
  trade: number | null;
}

export interface CountryData {
  year: number;
  consumptionYear: number;
  worldTotalMt: number;
  items: CountryNode[];
  details: Record<string, CountryDetail>;
  table: CountryRow[];
  sectorColors: Record<string, string>;
  fuelColors: Record<string, string>;
}

const EU27 = new Set([
  "AUT", "BEL", "BGR", "HRV", "CYP", "CZE", "DNK", "EST", "FIN", "FRA",
  "DEU", "GRC", "HUN", "IRL", "ITA", "LVA", "LTU", "LUX", "MLT", "NLD",
  "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE",
]);

const SHORT: Record<string, string> = {
  China: "China",
  "United States": "US",
  India: "India",
  "European Union": "EU",
  Russia: "Russia",
  Japan: "Japan",
  Indonesia: "Indonesia",
  Iran: "Iran",
  "Saudi Arabia": "Saudi Arabia",
  "Rest of world": "Rest of world",
  "Rest of EU": "Rest of EU",
  "Other countries": "Other countries",
};

const slug = (label: string) =>
  label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

type SourceItem = {
  label: string;
  iso?: string | null;
  emissionsMt?: number;
  emissionsShare: number;
  populationShare: number;
  perCapitaT: number;
  cumulativeShare?: number | null;
};

type ConsumptionItem = { label: string; iso: string; share: number };

type BreakdownSource = {
  sectorMix?: { label: string; share: number }[];
  fuelMix?: { label: string; share: number }[];
  sectorYear?: number;
};

export function buildCountryData(
  byCountry: {
    referenceYear: number;
    worldTotalMt: number;
    worldPopulation: number;
    items: SourceItem[];
    euItems: SourceItem[];
    restItems: SourceItem[];
  },
  consumption: { referenceYear: number; allItems: ConsumptionItem[] },
  breakdowns: { items: Record<string, BreakdownSource> },
  sectorColors: Record<string, string>,
  fuelColors: Record<string, string>,
): CountryData {
  const consByLabel = Object.fromEntries(
    consumption.allItems.map((item) => [item.label, item.share]),
  );
  const euConsumption = consumption.allItems
    .filter((item) => EU27.has(item.iso))
    .reduce((sum, item) => sum + item.share, 0);
  const namedConsTotal = byCountry.items
    .map((item) => (item.iso === "EUU" ? euConsumption : consByLabel[item.label]))
    .filter((value): value is number => value != null)
    .reduce((sum, value) => sum + value, 0);
  const restConsumption = 1 - namedConsTotal;

  const member = (item: SourceItem): CountryNode => ({
    id: slug(item.label),
    label: item.label,
    short: SHORT[item.label] ?? item.label,
    color: colorFor(item.label),
    share: item.emissionsShare,
    pop: item.populationShare,
    mt: item.emissionsMt ?? item.emissionsShare * byCountry.worldTotalMt,
    perCapita: item.perCapitaT,
    cumulative: item.cumulativeShare ?? null,
    trade: consByLabel[item.label] ?? null,
  });

  const topWithBundle = (
    source: SourceItem[],
    topN: number,
    bundleLabel: string,
    groupTrade: number,
  ): CountryNode[] => {
    const top = source.slice(0, topN).map((item) => {
      const node = member(item);
      if (node.trade == null) node.trade = node.share;
      return node;
    });
    const remainder = source.slice(topN);
    const share = remainder.reduce((sum, item) => sum + item.emissionsShare, 0);
    const pop = remainder.reduce((sum, item) => sum + item.populationShare, 0);
    const cumulative = remainder.every((item) => item.cumulativeShare != null)
      ? remainder.reduce((sum, item) => sum + (item.cumulativeShare ?? 0), 0)
      : null;
    const tradeSum = top.reduce((sum, item) => sum + (item.trade ?? 0), 0);
    const trade = Math.max(0, groupTrade - tradeSum);
    return [
      ...top,
      {
        id: slug(bundleLabel),
        label: bundleLabel,
        short: SHORT[bundleLabel] ?? bundleLabel,
        color: colorFor(bundleLabel),
        share,
        pop,
        mt: share * byCountry.worldTotalMt,
        perCapita:
          pop > 0 && byCountry.worldPopulation > 0
            ? (share / pop) *
              ((byCountry.worldTotalMt * 1e6) / byCountry.worldPopulation)
            : 0,
        cumulative,
        trade,
      },
    ];
  };

  const euMembers = topWithBundle(
    byCountry.euItems,
    9,
    "Rest of EU",
    euConsumption,
  );

  const PROMOTED_REST = 3;
  const promotedSource = byCountry.restItems.slice(0, PROMOTED_REST);
  const promotedNodes = promotedSource.map((item) => {
    const node = member(item);
    if (node.trade == null) node.trade = node.share;
    return node;
  });
  const promotedShare = promotedSource.reduce(
    (sum, item) => sum + item.emissionsShare,
    0,
  );
  const promotedPop = promotedSource.reduce(
    (sum, item) => sum + item.populationShare,
    0,
  );
  const promotedMt = promotedSource.reduce(
    (sum, item) =>
      sum + (item.emissionsMt ?? item.emissionsShare * byCountry.worldTotalMt),
    0,
  );
  const promotedTrade = promotedNodes.reduce(
    (sum, node) => sum + (node.trade ?? 0),
    0,
  );
  const promotedCumulative = promotedSource.every(
    (item) => item.cumulativeShare != null,
  )
    ? promotedSource.reduce(
        (sum, item) => sum + (item.cumulativeShare ?? 0),
        0,
      )
    : null;
  const restSource = byCountry.restItems.slice(PROMOTED_REST);
  const restMembers = topWithBundle(
    restSource,
    11,
    "Other countries",
    Math.max(0, restConsumption - promotedTrade),
  );

  const restItem = byCountry.items.find(
    (item) => !item.iso && item.label === "Rest of world",
  );
  const baseItems = byCountry.items.filter(
    (item) => !(!item.iso && item.label === "Rest of world"),
  );

  const items: CountryNode[] = baseItems.map((item) => {
    const isEU = item.iso === "EUU";
    return {
      id: item.iso ? (item.iso === "EUU" ? "EU" : item.iso) : "ROW",
      label: item.label,
      short: SHORT[item.label] ?? item.label,
      color: colorFor(item.label),
      share: item.emissionsShare,
      pop: item.populationShare,
      mt: item.emissionsMt ?? 0,
      perCapita: item.perCapitaT,
      cumulative: item.cumulativeShare ?? null,
      trade: isEU ? euConsumption : (consByLabel[item.label] ?? null),
      group: isEU ? "EU" : undefined,
      memberCount: isEU ? byCountry.euItems.length : undefined,
      members: isEU ? euMembers : undefined,
      allMembers: isEU
        ? byCountry.euItems.map((item) => ({
            ...member(item),
            trade: consByLabel[item.label] ?? null,
          }))
        : undefined,
    };
  });

  items.push(...promotedNodes);

  if (restItem) {
    const restShare = restItem.emissionsShare - promotedShare;
    const restPop = restItem.populationShare - promotedPop;
    const restMt =
      (restItem.emissionsMt ?? restItem.emissionsShare * byCountry.worldTotalMt) -
      promotedMt;
    const restTrade = Math.max(0, restConsumption - promotedTrade);
    const restCumulative =
      restItem.cumulativeShare != null && promotedCumulative != null
        ? restItem.cumulativeShare - promotedCumulative
        : null;
    items.push({
      id: "ROW",
      label: restItem.label,
      short: SHORT[restItem.label] ?? restItem.label,
      color: colorFor(restItem.label),
      share: restShare,
      pop: restPop,
      mt: restMt,
      perCapita:
        restPop > 0
          ? (restShare / restPop) *
            ((byCountry.worldTotalMt * 1e6) / byCountry.worldPopulation)
          : 0,
      cumulative: restCumulative,
      trade: restTrade,
      group: "ROW",
      memberCount: restSource.length,
      members: restMembers,
    });
  }

  const detailLabels = new Set<string>();
  for (const item of items) {
    detailLabels.add(item.label);
    for (const child of item.members ?? []) detailLabels.add(child.label);
  }
  // Every EU member must be inspectable from the group panel, not only the
  // top nine that fit in the ring split.
  for (const item of byCountry.euItems) detailLabels.add(item.label);

  const details: Record<string, CountryDetail> = {};
  for (const label of detailLabels) {
    const source = breakdowns.items[label];
    if (!source) continue;
    details[slug(label)] = {
      sectorYear: source.sectorYear,
      sectorMix: (source.sectorMix ?? []).map((item) => ({
        label: item.label,
        share: item.share,
        color: sectorColors[item.label] ?? "#59667a",
      })),
      fuelMix: (source.fuelMix ?? []).map((item) => ({
        label: item.label,
        share: item.share,
        color: fuelColors[item.label] ?? "#59667a",
      })),
    };
  }

  const row = (
    item: SourceItem,
    iso?: string,
    group?: "EU" | "ROW",
  ): CountryRow => ({
    id: slug(item.label),
    label: item.label,
    iso,
    group,
    color: colorFor(item.label),
    share: item.emissionsShare,
    pop: item.populationShare,
    mt: item.emissionsShare * byCountry.worldTotalMt,
    perCapita: item.perCapitaT,
    ratio: item.populationShare > 0 ? item.emissionsShare / item.populationShare : 0,
    cumulative: item.cumulativeShare ?? null,
    trade: consByLabel[item.label] ?? null,
  });

  // The ring bundles the EU; the table un-bundles it so every country is
  // reachable. Shares still sum to the world total.
  const table = [
    ...byCountry.items
      .filter((item) => item.iso !== "EUU" && item.label !== "Rest of world")
      .map((item) => row(item, item.iso ?? undefined)),
    ...byCountry.euItems.map((item) => row(item, undefined, "EU")),
    ...byCountry.restItems.map((item) => row(item, undefined, "ROW")),
  ].sort((a, b) => b.share - a.share);

  return {
    year: byCountry.referenceYear,
    consumptionYear: consumption.referenceYear,
    worldTotalMt: byCountry.worldTotalMt,
    items,
    details,
    table,
    sectorColors,
    fuelColors,
  };
}

export { slug };
