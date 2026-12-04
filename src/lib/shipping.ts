export type ShippingZoneId = "asia" | "oceania" | "northAmerica" | "europe" | "middleEast" | "other";

type ShippingZone = {
  name: string;
  fee: number;
  additional: number;
  transitMin: number;
  transitMax: number;
};

export const shippingZones: Record<ShippingZoneId, ShippingZone> = {
  asia: { name: "Asia", fee: 22, additional: 8, transitMin: 7, transitMax: 12 },
  oceania: { name: "Oceania", fee: 28, additional: 10, transitMin: 8, transitMax: 14 },
  northAmerica: { name: "North America", fee: 32, additional: 12, transitMin: 10, transitMax: 16 },
  europe: { name: "Europe", fee: 36, additional: 14, transitMin: 12, transitMax: 18 },
  middleEast: { name: "Middle East", fee: 34, additional: 12, transitMin: 9, transitMax: 15 },
  other: { name: "Rest of world", fee: 48, additional: 18, transitMin: 15, transitMax: 22 },
};

const countryZones: Record<string, ShippingZoneId> = {
  US: "northAmerica",
  CA: "northAmerica",
  GB: "europe",
  IE: "europe",
  DE: "europe",
  FR: "europe",
  NL: "europe",
  BE: "europe",
  AT: "europe",
  CH: "europe",
  ES: "europe",
  IT: "europe",
  PT: "europe",
  SE: "europe",
  NO: "europe",
  DK: "europe",
  PL: "europe",
  AU: "oceania",
  NZ: "oceania",
  JP: "asia",
  KR: "asia",
  SG: "asia",
  HK: "asia",
  TW: "asia",
  AE: "middleEast",
};

export const DESIGN_MIN_DAYS = 2;
export const DESIGN_MAX_DAYS = 3;

export function shippingFor(country: string, artworkCount: number) {
  const zoneId = countryZones[country] ?? "other";
  const zone = shippingZones[zoneId];
  const extraArtworks = Math.max(0, artworkCount - 1);
  return {
    zoneId,
    zoneName: zone.name,
    fee: zone.fee + extraArtworks * zone.additional,
    transitMin: zone.transitMin,
    transitMax: zone.transitMax,
  };
}

export function deliveryEstimate(country: string, artworkCount: number, productionMin: number, productionMax: number) {
  const shipping = shippingFor(country, artworkCount);
  const totalMin = DESIGN_MIN_DAYS + productionMin + shipping.transitMin;
  const totalMax = DESIGN_MAX_DAYS + productionMax + shipping.transitMax;
  return {
    ...shipping,
    totalMin,
    totalMax,
    weeksMin: Math.ceil(totalMin / 7),
    weeksMax: Math.ceil(totalMax / 7),
  };
}
