export type ShippingDetails = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  postalCode: string;
};

export const SHIPPING_STORAGE_KEY = "maiyu-shipping-v1";

export const EMPTY_SHIPPING: ShippingDetails = {
  fullName: "",
  email: "",
  phone: "",
  country: "",
  address1: "",
  address2: "",
  city: "",
  region: "",
  postalCode: "",
};

export const countries = [
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "GB", name: "United Kingdom" },
  { code: "AU", name: "Australia" },
  { code: "NZ", name: "New Zealand" },
  { code: "IE", name: "Ireland" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "PT", name: "Portugal" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "DK", name: "Denmark" },
  { code: "PL", name: "Poland" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "SG", name: "Singapore" },
  { code: "HK", name: "Hong Kong SAR" },
  { code: "TW", name: "Taiwan" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "ZZ", name: "Other country" },
];

const postalRules: Record<string, { pattern: RegExp; message: string }> = {
  US: { pattern: /^\d{5}(-\d{4})?$/, message: "Enter a 5-digit ZIP code, e.g. 10001" },
  CA: { pattern: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, message: "Enter a postal code like K1A 0B1" },
  GB: { pattern: /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/, message: "Enter a valid UK postcode" },
  AU: { pattern: /^\d{4}$/, message: "Enter a 4-digit postcode" },
  NZ: { pattern: /^\d{4}$/, message: "Enter a 4-digit postcode" },
  JP: { pattern: /^\d{3}-?\d{4}$/, message: "Enter a postcode like 100-0001" },
  SG: { pattern: /^\d{6}$/, message: "Enter a 6-digit postal code" },
  KR: { pattern: /^\d{5}$/, message: "Enter a 5-digit postal code" },
};

const regionRequired = ["US", "CA", "AU"];

export function regionLabel(country: string) {
  if (country === "US") return "State";
  if (country === "CA") return "Province";
  if (country === "AU") return "State or territory";
  return "State, province or region";
}

export function validateShipping(values: ShippingDetails) {
  const errors: Record<string, string> = {};

  if (!values.fullName.trim()) errors.fullName = "Enter your full name";
  if (!values.email.trim()) errors.email = "Enter your email address";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Enter a valid email address, e.g. name@example.com";
  if (values.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a phone number with at least 7 digits";
  if (!values.country) errors.country = "Select your delivery country";
  if (!values.address1.trim()) errors.address1 = "Enter your street address";
  if (!values.city.trim()) errors.city = "Enter your city";
  if (regionRequired.includes(values.country) && !values.region.trim()) errors.region = `Enter your ${regionLabel(values.country).toLowerCase()}`;

  const postal = values.postalCode.trim();
  if (!postal) {
    errors.postalCode = "Enter your postal code";
  } else {
    const rule = postalRules[values.country];
    if (rule && !rule.pattern.test(postal)) errors.postalCode = rule.message;
    else if (!rule && postal.length < 3) errors.postalCode = "Enter a valid postal code";
  }

  return errors;
}

let cachedDraft: ShippingDetails | null | undefined;

function readDraft(): ShippingDetails | null {
  try {
    const raw = window.localStorage.getItem(SHIPPING_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return { ...EMPTY_SHIPPING, ...(parsed as Partial<ShippingDetails>) };
  } catch {
    return null;
  }
}

export function getShippingSnapshot() {
  if (cachedDraft === undefined) cachedDraft = readDraft();
  return cachedDraft;
}

export function getShippingServerSnapshot(): ShippingDetails | null {
  return null;
}

export function saveShippingDraft(values: ShippingDetails) {
  cachedDraft = values;
  try {
    window.localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Storage can be unavailable; checkout still continues in memory.
  }
}
