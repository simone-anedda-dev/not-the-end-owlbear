// Validation helpers for data read from Owlbear metadata or localStorage.
// Every value shared through metadata is untrusted: another client can write
// anything there, so it must be coerced to the expected shape before rendering.

export const ZERO_DATE = new Date(0).toISOString();

/** Generous cap so tampered data cannot bloat the UI; not a gameplay limit. */
export const MAX_TEXT = 5000;

/** Encoded portrait limit. The app produces ~20–60 kB JPEG data URLs. */
export const MAX_IMAGE_CHARS = 200_000;

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const IMAGE_PATTERN = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function asText(value: unknown, max = MAX_TEXT): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function asBool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function asInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : fallback;
}

export function asOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** An ISO date string that `new Date()` can parse, so Intl formatting never throws. */
export function asDate(value: unknown): string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : ZERO_DATE;
}

/** Ids end up inside HTML attributes and selectors, so only plain id characters are accepted. */
export function isSafeId(value: unknown): value is string {
  return typeof value === "string" && ID_PATTERN.test(value);
}

/** Only base64 PNG/JPEG/WebP data URLs are allowed as portraits; anything else becomes "". */
export function asImage(value: unknown): string {
  return typeof value === "string" && value.length <= MAX_IMAGE_CHARS && IMAGE_PATTERN.test(value)
    ? value
    : "";
}

/** A string-keyed map with prototype-sensitive keys removed. */
export function asStringMap<T>(value: unknown, mapValue: (entry: unknown) => T): Record<string, T> {
  const source = asRecord(value);
  const result: Record<string, T> = {};
  if (!source) return result;
  for (const [key, entry] of Object.entries(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    result[key] = mapValue(entry);
  }
  return result;
}

/** Maps each element through `parse`, dropping elements it rejects (returns null). */
export function asList<T>(value: unknown, parse: (entry: Record<string, unknown>) => T | null, limit: number): T[] {
  const result: T[] = [];
  for (const entry of asArray(value)) {
    const record = asRecord(entry);
    const parsed = record ? parse(record) : null;
    if (parsed !== null) result.push(parsed);
  }
  return result.slice(-limit);
}
