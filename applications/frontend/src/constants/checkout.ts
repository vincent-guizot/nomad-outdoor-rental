import type { Address } from "@/types/checkout";

export const CHECKOUT_COUNTRIES = [
  "Indonesia",
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "Australia",
  "New Zealand",
  "Singapore",
  "Japan",
] as const;

export const CARD_TEST_HINT = "Test card: 4242 4242 4242 4242 · any future date · any 3 digits. We only store the last 4 digits.";

export type FormErrors = Record<string, string>;

export interface CardDraft {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

export function validateAddress(a: Address, prefix: string): FormErrors {
  const e: FormErrors = {};
  if (a.name.trim().length < 2) e[`${prefix}.name`] = "Enter the recipient's name";
  if (!/^[+\d][\d\s-]{6,}$/.test(a.phone.trim())) e[`${prefix}.phone`] = "Enter a valid phone number";
  if (a.address.trim().length < 5) e[`${prefix}.address`] = "Enter a street address";
  if (!a.city.trim()) e[`${prefix}.city`] = "Enter a city";
  if (!/^[A-Za-z0-9 -]{3,10}$/.test(a.postalCode.trim())) e[`${prefix}.postalCode`] = "Enter a valid postal code";
  return e;
}

function luhnCheck(num: string) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl && (d *= 2) > 9) d -= 9;
    sum += d;
    dbl = !dbl;
  }
  return num.length >= 13 && sum % 10 === 0;
}

export function validateCard(c: CardDraft): FormErrors {
  const e: FormErrors = {};
  const digits = c.number.replace(/\D/g, "");
  if (!luhnCheck(digits)) e["card.number"] = "Enter a valid card number";
  if (c.name.trim().length < 2) e["card.name"] = "Enter the name on the card";
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(c.expiry);
  if (!m || +m[1] < 1 || +m[1] > 12) e["card.expiry"] = "Use MM / YY";
  else if (new Date(2000 + +m[2], +m[1], 1) <= new Date()) e["card.expiry"] = "This card has expired";
  if (!/^\d{3,4}$/.test(c.cvv)) e["card.cvv"] = "3 or 4 digits";
  return e;
}

export const formatCardNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();

export const formatCardExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};
