export const PAYMENT_RECORD_KEY = "maiyu-last-payment";

export type CardInput = {
  cardNumber: string;
  expiry: string;
  cvc: string;
  cardName: string;
};

export type PaymentRecord = {
  status: "success" | "declined";
  total: number;
  last4: string;
  brand: string;
  message: string;
  createdAt: string;
  orderId?: string;
  email?: string;
};

export const TEST_CARDS = [
  { number: "4242 4242 4242 4242", outcome: "Succeeds" },
  { number: "4000 0000 0000 0002", outcome: "Declined" },
  { number: "4000 0000 0000 9995", outcome: "Insufficient funds" },
];

export function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function luhnValid(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export function cardBrand(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) return "Visa";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "American Express";
  if (/^6/.test(digits)) return "Discover";
  return "Card";
}

export function validateCard(values: CardInput) {
  const errors: Record<string, string> = {};
  const digits = values.cardNumber.replace(/\D/g, "");

  if (!values.cardName.trim()) errors.cardName = "Enter the name shown on the card";
  if (!digits) errors.cardNumber = "Enter your card number";
  else if (!luhnValid(digits)) errors.cardNumber = "This card number is not valid";

  const expiryMatch = values.expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!values.expiry) {
    errors.expiry = "Enter the expiry date";
  } else if (!expiryMatch) {
    errors.expiry = "Use MM/YY format";
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    const now = new Date();
    const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);
    if (month < 1 || month > 12) errors.expiry = "Enter a month between 01 and 12";
    else if (expired) errors.expiry = "This card has expired";
  }

  if (!/^\d{3,4}$/.test(values.cvc)) errors.cvc = "Enter the 3 or 4 digit security code";

  return errors;
}

export async function processTestPayment(values: CardInput, total: number): Promise<PaymentRecord> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const digits = values.cardNumber.replace(/\D/g, "");
  const base = {
    total,
    last4: digits.slice(-4),
    brand: cardBrand(digits),
    createdAt: new Date().toISOString(),
  };

  if (digits === "4000000000000002") {
    return { ...base, status: "declined", message: "Your card was declined. Try a different card or contact your bank." };
  }
  if (digits === "4000000000009995") {
    return { ...base, status: "declined", message: "Insufficient funds. Try a different card." };
  }
  return { ...base, status: "success", message: "Payment received" };
}

let cachedPayment: PaymentRecord | null | undefined;

export function getPaymentSnapshot() {
  if (cachedPayment === undefined) {
    try {
      const raw = window.sessionStorage.getItem(PAYMENT_RECORD_KEY);
      cachedPayment = raw ? (JSON.parse(raw) as PaymentRecord) : null;
    } catch {
      cachedPayment = null;
    }
  }
  return cachedPayment;
}

export function getPaymentServerSnapshot(): PaymentRecord | null {
  return null;
}

export function savePaymentRecord(record: PaymentRecord) {
  cachedPayment = record;
  try {
    window.sessionStorage.setItem(PAYMENT_RECORD_KEY, JSON.stringify(record));
  } catch {
    // Session storage may be unavailable; the result page still reads the in-memory record.
  }
}
