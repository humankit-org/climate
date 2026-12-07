/**
 * Stable colour maps. Never colour by array index; an entity keeps its colour
 * across slides, modes, and reorderings.
 */

export const COUNTRY_COLORS: Record<string, string> = {
  China: "#ef6a5b",
  "United States": "#6cb6ff",
  India: "#eac54f",
  "European Union": "#4cc2ff",
  Russia: "#b083f0",
  Japan: "#76e3ea",
  Indonesia: "#ff9d5c",
  Iran: "#f778ba",
  "Saudi Arabia": "#d2a8ff",
  Brazil: "#39c5cf",
  "South Korea": "#8ddb8c",
  Canada: "#ffdba7",
  Turkey: "#f0883e",
  Mexico: "#7ee787",
  "South Africa": "#ffa198",
  Australia: "#79c0ff",
  Vietnam: "#56d4bc",
  "United Kingdom": "#d2a8ff",
  Germany: "#57ab5a",
  Italy: "#76e3ea",
  Poland: "#f778ba",
  France: "#6cb6ff",
  Spain: "#eac54f",
  Netherlands: "#ff9d5c",
  Belgium: "#b083f0",
  Czechia: "#39c5cf",
  Romania: "#8ddb8c",
  Austria: "#ffdba7",
  Greece: "#f0883e",
  Hungary: "#7ee787",
  Sweden: "#ffa198",
  Portugal: "#79c0ff",
  Ireland: "#56d4bc",
  Bulgaria: "#d2a8ff",
  Finland: "#57ab5a",
  Slovakia: "#76e3ea",
  Denmark: "#f778ba",
  Croatia: "#6cb6ff",
  Slovenia: "#eac54f",
  Lithuania: "#ff9d5c",
  Estonia: "#b083f0",
  Cyprus: "#39c5cf",
  Luxembourg: "#8ddb8c",
  Latvia: "#ffdba7",
  Malta: "#f0883e",
  "Rest of world": "#59667a",
  "Rest of EU": "#4a5468",
  "Other countries": "#4a5468",
  Other: "#4a5468",
};

export const SECTOR_COLORS: Record<string, string> = {
  "Electricity and heat": "#6cb6ff",
  Transport: "#ef6a5b",
  Agriculture: "#eac54f",
  "Manufacturing and construction": "#57ab5a",
  "Fugitive emissions": "#b083f0",
  Buildings: "#ff9d5c",
  Industry: "#76e3ea",
  Waste: "#f778ba",
  "Aviation and shipping": "#d2a8ff",
  "Other fuel combustion": "#39c5cf",
  "Land-use change and forestry": "#8ddb8c",
};

export const FUEL_COLORS: Record<string, string> = {
  Coal: "#9aa7b4",
  Oil: "#e3b341",
  Gas: "#6cb6ff",
  Cement: "#c9d1d9",
  Flaring: "#ff9d5c",
  "Other industry": "#b083f0",
  "Land-use change": "#57ab5a",
};

export const GAS_COLORS: Record<string, string> = {
  "Carbon dioxide — fossil fuels & industry": "#ef6a5b",
  "Carbon dioxide — land-use change": "#57ab5a",
  Methane: "#ff9d5c",
  "Nitrous oxide": "#eac54f",
  "Fluorinated gases (residual estimate)": "#d2a8ff",
};

export const WARMING_COLORS: Record<string, string> = {
  co2: "#ef6a5b",
  ch4: "#ff9d5c",
  n2o: "#eac54f",
  fgases: "#d2a8ff",
  "other-warming": "#b083f0",
  "aerosol-cooling": "#58a6ff",
  "land-use": "#56d4bc",
};

export const USE_COLORS: Record<string, string> = {
  "Electricity & heat": "#6cb6ff",
  Power: "#6cb6ff",
  Industry: "#57ab5a",
  Steel: "#c9d1d9",
  "Road transport": "#ef6a5b",
  Petrochemicals: "#b083f0",
  Aviation: "#d2a8ff",
  Shipping: "#39c5cf",
  Other: "#59667a",
  Buildings: "#ff9d5c",
  Cropland: "#eac54f",
  Livestock: "#ef6a5b",
  "Urban & infrastructure": "#9aa7b4",
  "Fossil fuel extraction": "#b083f0",
  "Landfills & wastewater": "#f778ba",
  Rice: "#57ab5a",
  Agriculture: "#eac54f",
  "Fossil combustion": "#59667a",
  "Chemical industry": "#76e3ea",
  Waste: "#f778ba",
  "Biomass burning": "#8ddb8c",
  "Air conditioning": "#6cb6ff",
  Refrigeration: "#39c5cf",
  Foams: "#b083f0",
  Aerosols: "#f778ba",
  "Fire protection": "#ff9d5c",
  Coal: "#9aa7b4",
  Oil: "#e3b341",
  Gas: "#6cb6ff",
  Cement: "#c9d1d9",
  Flaring: "#ff9d5c",
  "Other industry": "#b083f0",
  "Land-use change": "#57ab5a",
};

const FALLBACK = [
  "#6cb6ff",
  "#ef6a5b",
  "#eac54f",
  "#57ab5a",
  "#b083f0",
  "#ff9d5c",
  "#76e3ea",
  "#f778ba",
  "#d2a8ff",
  "#39c5cf",
  "#8ddb8c",
];

const hash = (value: string) => {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
};

export function colorFor(label: string): string {
  return COUNTRY_COLORS[label] ?? FALLBACK[hash(label) % FALLBACK.length];
}

export function sectorColor(label: string): string {
  return SECTOR_COLORS[label] ?? FALLBACK[hash(label) % FALLBACK.length];
}

export function fuelColor(label: string): string {
  return FUEL_COLORS[label] ?? FALLBACK[hash(label) % FALLBACK.length];
}

export function gasColor(label: string): string {
  return GAS_COLORS[label] ?? FALLBACK[hash(label) % FALLBACK.length];
}

export function useColor(label: string): string {
  return USE_COLORS[label] ?? FALLBACK[hash(label) % FALLBACK.length];
}
