// Campaign attribution for donations (UTM tags → Stripe metadata).
//
// Why this exists: campaign links like
//   /donate?utm_source=email&utm_medium=email&utm_campaign=ye26&utm_content=e1
// tell us which email / post / ad / text / booth brought a gift. The form picks
// these up from the URL and the API route copies them onto the Stripe Checkout
// session, its PaymentIntent (one-time) or Subscription (monthly), so the
// source is visible on the payment and on every monthly renewal.
//
// Security model: the browser is NEVER trusted. The client sends whatever it
// found in the URL; `sanitizeUtm` (run on the server) is the only gate. A value
// that is not a short, plain token is silently dropped, not "cleaned up" —
// attribution is nice-to-have, so losing a bad tag is better than storing
// attacker-controlled text in our payment records.
//
// Client-safe: plain data + pure functions, no server imports, no secrets.
// No Zod: it's only in node_modules as a dev-tool dependency (eslint), not a
// project dependency, and this check is small enough to own outright.

/** The UTM parameters we record. Order = display order in Stripe. */
export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];

/** Only the keys that passed validation are present. */
export type Utm = Partial<Record<UtmKey, string>>;

/** Letters, digits, dot, underscore, hyphen — nothing that can carry markup. */
const UTM_VALUE_RE = /^[A-Za-z0-9._-]+$/;

/** Well under Stripe's 500-char metadata value limit; real tags are short. */
export const UTM_MAX_LENGTH = 100;

/** True when a value is a safe UTM token (string, 1–100 chars, allowed chars). */
export function isValidUtmValue(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= UTM_MAX_LENGTH &&
    UTM_VALUE_RE.test(value)
  );
}

/**
 * SERVER-SIDE GATE. Accepts anything (it comes from a request body) and returns
 * only the known UTM keys whose values pass `isValidUtmValue`. Anything else —
 * unknown keys, non-strings, too long, bad characters — is dropped.
 */
export function sanitizeUtm(input: unknown): Utm {
  const out: Utm = {};
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return out;
  }
  for (const key of UTM_KEYS) {
    // Own properties only, so a crafted prototype can't smuggle values in.
    if (!Object.prototype.hasOwnProperty.call(input, key)) continue;
    const value = (input as Record<string, unknown>)[key];
    if (isValidUtmValue(value)) out[key] = value;
  }
  return out;
}

/**
 * CLIENT HELPER. Pulls the raw UTM values out of a query string
 * (e.g. `window.location.search`). Deliberately does NOT validate: the server
 * re-checks everything with `sanitizeUtm`, so there's one source of truth.
 */
export function readUtmFromSearch(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const raw: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value !== null) raw[key] = value;
  }
  return raw;
}
