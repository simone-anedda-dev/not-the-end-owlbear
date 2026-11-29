import assert from "node:assert/strict";

import * as st from "../src/state.ts";
const XSS = '"><img src=x onerror=alert(1)>';
const ID = "3f1c2a9e-1b2c-4d5e-8f90-123456789abc";
const ID2 = "4f1c2a9e-1b2c-4d5e-8f90-123456789abc";

// Every string value in the output must be a string, every number finite.
function assertClean(value: unknown, path = "$"): void {
  if (Array.isArray(value)) return value.forEach((v, i) => assertClean(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).forEach(([k, v]) => assertClean(v, `${path}.${k}`));
  if (typeof value === "number") assert.ok(Number.isFinite(value), `${path} not finite`);
  else assert.ok(["string", "boolean", "undefined"].includes(typeof value), `${path} has type ${typeof value}`);
}

// --- Hero ---------------------------------------------------------------
const hero = st.normaliseHero({
  image: `data:image/png;base64,AAAA${XSS}`,
  name: { evil: true },
  risk: 42,
  archetype: ["x"],
  traits: [
    { id: ID, label: "Brave", slot: 3 },
    { id: XSS, label: "bad id", slot: 4 },
    { id: ID2, label: "dup slot", slot: 3 },
    { id: "t3", label: { x: 1 }, slot: "99" },
    "junk",
    null,
  ],
  misfortunes: [{ id: XSS, label: 7 }, "junk"],
  adrenaline: "yes",
  growth: [{ id: ID, moment: "m", createdAt: "not a date" }, { id: XSS }],
  updatedAt: 0,
  extra: "<script>",
});
assertClean(hero);
assert.equal(hero.image, "");
assert.equal(hero.name, "");
assert.equal(hero.risk, "");
assert.equal(hero.archetype, "");
assert.deepEqual(hero.traits.map((t: { id: string; slot: number }) => [t.id, t.slot]), [[ID, 3], ["t3", 17]]);
assert.equal(hero.traits[1].label, "");
assert.equal(hero.misfortunes.length, 4);
assert.ok(hero.misfortunes.every((m: { id: string }) => /^[A-Za-z0-9_-]+$/.test(m.id)));
assert.equal(hero.misfortunes[0].label, "");
assert.equal(hero.adrenaline, false);
assert.equal(hero.growth.length, 1);
assert.equal(hero.growth[0].createdAt, new Date(0).toISOString());
assert.equal(hero.updatedAt, new Date(0).toISOString());
assert.ok(!("extra" in hero));

// Good hero data round-trips unchanged.
const goodHero = {
  image: "data:image/jpeg;base64,/9j/4AAQ",
  name: "Ada",
  risk: "family",
  notes1: "n1",
  notes2: "n2",
  archetype: "Scout",
  traits: [{ id: ID, label: "Quick", slot: 0 }],
  misfortunes: [0, 1, 2, 3].map((i) => ({ id: `m${i}`, label: i ? "" : "Wounded" })),
  adrenaline: true,
  confusion: false,
  growth: [{ id: ID, moment: "Saved the town", trait: "Quick", session: "Session 1", createdAt: "2026-11-01T10:00:00.000Z" }],
  updatedAt: "2026-11-02T10:00:00.000Z",
};
assert.deepEqual(st.normaliseHero(goodHero), goodHero);
assert.deepEqual(st.normaliseHero(JSON.parse(JSON.stringify(st.normaliseHero(goodHero)))), goodHero);

// Non-object input gives a blank hero.
for (const v of [undefined, null, "str", 5, []]) assertClean(st.normaliseHero(v));

// --- Room ---------------------------------------------------------------
const room = st.normaliseRoom({
  active: { playerName: XSS, action: XSS, positive: XSS, negative: -4, drawCount: 9, difficulty: "1e9", danger: {}, crucial: "true" },
  history: [
    { id: ID, playerName: "p", action: "a", positive: 2, negative: 1, drawCount: 2, tokens: ["positive", XSS, "negative", 5], revealedAt: "bad" },
    { id: XSS, positive: 1, negative: 0 },
  ],
  complicationPool: XSS,
  complications: [{ id: ID, text: { x: 1 }, spent: 1 }],
  heroStatuses: JSON.parse(`{"__proto__":{"polluted":true},"${ID}":{"outOfScene":"yes","gmNote":${JSON.stringify(XSS)}},"p2":"junk"}`),
  misfortuneTokens: { [ID]: [XSS, -3, 2.9, 1e9, 7], p2: "junk" },
  timeline: [{ id: ID, type: `note${XSS}`, title: 3, shared: "no", createdAt: "x" }, { id: XSS, type: "note" }],
  codex: [{ id: ID, category: XSS, title: "t", gmOnly: "yes" }, { id: ID2, title: 5 }],
  npcs: [{ id: ID, name: XSS, portrait: "javascript:alert(1)", gmOnly: "no" }],
  fateThreads: [{ id: ID, title: "t", status: XSS, characters: ["a", 5, { x: 1 }, ""] }],
  relationships: [{ id: ID, from: "a", to: "b", strength: XSS }, { id: ID2, strength: 99 }],
  recaps: [{ id: ID, summary: "s", keyEvents: "notarray", questions: [1, "q"] }],
  sessionNumber: XSS,
  activeScene: ["x"],
});
assertClean(room);
assert.equal(room.active, undefined, "positive is junk and negative clamps to 0, so the bag is empty");
assert.equal(room.history.length, 1);
assert.deepEqual(room.history[0].tokens, ["positive", "negative"]);
assert.equal(room.history[0].revealedAt, new Date(0).toISOString());
assert.equal(room.complicationPool, 0);
assert.equal(room.complications[0].text, "");
assert.equal(room.complications[0].spent, false);
assert.deepEqual(Object.keys(room.heroStatuses), [ID, "p2"]);
assert.equal(room.heroStatuses[ID].outOfScene, false);
assert.equal(room.heroStatuses[ID].gmNote, XSS, "free text is kept; it is escaped at render time");
assert.deepEqual(room.heroStatuses.p2, { outOfScene: false, gmNote: "" });
assert.equal(({} as Record<string, unknown>).polluted, undefined);
assert.deepEqual(room.misfortuneTokens[ID], [0, 0, 2, 99]);
assert.deepEqual(room.misfortuneTokens.p2, [0, 0, 0, 0]);
assert.equal(room.timeline.length, 1);
assert.equal(room.timeline[0].type, "note");
assert.equal(room.timeline[0].title, "");
assert.equal(room.timeline[0].shared, true);
assert.equal(room.codex.length, 1, "codex entry without a string title is dropped");
assert.equal(room.codex[0].category, "note");
assert.equal(room.codex[0].gmOnly, false);
assert.equal(room.npcs[0].portrait, "");
assert.equal(room.npcs[0].gmOnly, true);
assert.equal(room.fateThreads[0].status, "open");
assert.deepEqual(room.fateThreads[0].characters, ["a"]);
assert.deepEqual(room.relationships.map((r: { strength: number }) => r.strength), [0, 3]);
assert.deepEqual(room.recaps[0].keyEvents, []);
assert.deepEqual(room.recaps[0].questions, ["", "q"]);
assert.equal(room.sessionNumber, 1);
assert.equal(room.activeScene, "");

// A valid test survives, with draw count bounded by the bag size.
const t = st.normaliseRoom({ active: { playerId: "p", playerName: "Ada", action: "climb", positive: 1, negative: 0, drawCount: 4, difficulty: 0, danger: 2, crucial: true, locked: false } }).active;
assert.deepEqual(t, { testId: "legacy", revealed: false, playerId: "p", playerName: "Ada", action: "climb", positive: 1, negative: 0, drawCount: 1, difficulty: 0, danger: 2, crucial: true, locked: false });
// testId and revealed survive normalisation.
assert.deepEqual(
  [st.normaliseTest({ testId: "abc-1", revealed: true, positive: 1 })!.testId, st.normaliseTest({ testId: "abc-1", revealed: true, positive: 1 })!.revealed],
  ["abc-1", true],
);
assert.equal(st.normaliseTest({ testId: "bad id", positive: 1 })!.testId, "legacy");
// Test with no difficulty (older data) defaults difficulty to negative, as main.ts did.
assert.equal(st.normaliseTest({ positive: 3, negative: 2, drawCount: 1 })!.difficulty, 2);

// Valid room data round-trips unchanged (existing rooms keep their state).
const goodRoom = {
  active: t,
  history: [{ ...t, id: ID, tokens: ["positive"], revealedAt: "2026-11-01T10:00:00.000Z" }],
  complicationPool: 2,
  complications: [{ id: ID, text: "rain", spent: true, createdAt: "2026-11-01T10:00:00.000Z" }],
  heroStatuses: { [ID]: { outOfScene: true, gmNote: "hurt" } },
  misfortuneTokens: { [ID]: [1, 0, 2, 0] },
  timeline: [{ id: ID, type: "draw", title: "Draw", detail: "P 1", actor: "Ada", createdAt: "2026-11-01T10:00:00.000Z", shared: false }],
  codex: [{ id: ID, category: "faction", title: "Guild", detail: "d", gmOnly: true, updatedAt: "2026-11-01T10:00:00.000Z" }],
  npcs: [{ id: ID, name: "Bo", portrait: "", traits: "t", motivation: "m", secrets: "s", status: "alive", gmOnly: true, updatedAt: "2026-11-01T10:00:00.000Z" }],
  fateThreads: [{ id: ID, title: "Curse", detail: "d", status: "progress", characters: ["Ada"], scene: "Crypt", updatedAt: "2026-11-01T10:00:00.000Z" }],
  relationships: [{ id: ID, from: "Ada", to: "Bo", kind: "debt", strength: -2, gmOnly: false, updatedAt: "2026-11-01T10:00:00.000Z" }],
  recaps: [{ id: ID, summary: "S1", keyEvents: ["e"], questions: ["q"], createdAt: "2026-11-01T10:00:00.000Z" }],
  sessionNumber: 3,
  activeScene: "Crypt",
};
assert.deepEqual(st.normaliseRoom(goodRoom), goodRoom);
assert.deepEqual(st.normaliseRoom(JSON.parse(JSON.stringify(goodRoom))), goodRoom);

// Limits on list length still apply (keep the most recent).
const many = Array.from({ length: 120 }, (_, i) => ({ id: `e${i}`, type: "note", title: `${i}` }));
const capped = st.normaliseRoom({ timeline: many }).timeline;
assert.equal(capped.length, 100);
assert.equal(capped[0].id, "e20");

for (const v of [undefined, null, "str", 5, []]) assertClean(st.normaliseRoom(v));
