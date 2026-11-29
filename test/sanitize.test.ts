import assert from "node:assert/strict";

import * as s from "../src/sanitize.ts";

// Portraits: only base64 png/jpeg/webp data URLs survive.
const good = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
assert.equal(s.asImage(good), good);
assert.equal(s.asImage("data:image/webp;base64,UklGRg"), "data:image/webp;base64,UklGRg");
for (const bad of [
  'x" onerror="alert(1)',
  "javascript:alert(1)",
  'data:image/jpeg;base64,AAAA" onerror="alert(1)',
  "data:image/svg+xml;base64,PHN2Zz4=",
  "data:text/html;base64,PHNjcmlwdD4=",
  "https://evil.example/x.png",
  "data:image/png;base64,AAAA\nBBBB",
  "data:image/png;base64," + "A".repeat(200_001),
  42, null, {}, ["data:image/png;base64,AAAA"],
]) assert.equal(s.asImage(bad), "", `should reject ${String(bad).slice(0, 40)}`);

// Ids end up in attributes: only plain id characters.
assert.ok(s.isSafeId("3f1c2a9e-1b2c-4d5e-8f90-123456789abc"));
for (const bad of ['a" onclick="x', "a b", "", "x".repeat(65), 5, null, "<b>"])
  assert.ok(!s.isSafeId(bad), `id should be rejected: ${String(bad)}`);

// Numbers: coerced, clamped, truncated; markup becomes fallback.
assert.equal(s.asInt("<img src=x onerror=alert(1)>", 0, 18, 3), 3);
assert.equal(s.asInt(-5, 0, 18, 3), 0);
assert.equal(s.asInt(1e9, 0, 18, 3), 18);
assert.equal(s.asInt(2.7, 0, 18, 3), 2);
assert.equal(s.asInt(NaN, 0, 18, 3), 3);
assert.equal(s.asInt(Infinity, 0, 18, 3), 3);
assert.equal(s.asInt({}, 0, 18, 3), 3);
assert.equal(s.asInt([7], 0, 18, 3), 3);
assert.equal(s.asInt("4", 0, 18, 3), 4);

// Text: non-strings become "", length capped.
assert.equal(s.asText({ toString: () => "<x>" }), "");
assert.equal(s.asText(123), "");
assert.equal(s.asText("abc", 2), "ab");

// Enums and booleans.
assert.equal(s.asOneOf('note"><script>', ["note", "test"], "note"), "note");
assert.equal(s.asOneOf("test", ["note", "test"], "note"), "test");
assert.equal(s.asBool("true"), false);
assert.equal(s.asBool(undefined, true), true);

// Dates never produce Invalid Date (which makes Intl.DateTimeFormat throw).
assert.equal(s.asDate("not a date"), s.ZERO_DATE);
assert.equal(s.asDate(12345), s.ZERO_DATE);
new Intl.DateTimeFormat("en-GB").format(new Date(s.asDate("garbage")));
assert.equal(s.asDate("2026-11-29T10:00:00.000Z"), "2026-11-29T10:00:00.000Z");

// Maps drop prototype keys; lists drop rejected and non-object entries.
const map = s.asStringMap(JSON.parse('{"__proto__":{"polluted":1},"p1":{"a":1},"constructor":2}'), (v: unknown) => v);
assert.deepEqual(Object.keys(map), ["p1"]);
assert.equal(({} as Record<string, unknown>).polluted, undefined);
assert.deepEqual(s.asStringMap("nope", (v: unknown) => v), {});
const list = s.asList([{ id: "a" }, null, "str", 5, { id: 'b"' }, { id: "c" }], (z: Record<string, unknown>) => (s.isSafeId(z.id) ? z.id : null), 10);
assert.deepEqual(list, ["a", "c"]);
assert.deepEqual(s.asList([{ id: "a" }, { id: "b" }, { id: "c" }], (z: Record<string, unknown>) => z.id, 2), ["b", "c"]);
assert.deepEqual(s.asList({ length: 2 }, () => 1, 5), []);
