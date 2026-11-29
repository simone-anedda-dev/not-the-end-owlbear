import assert from "node:assert/strict";

import { DEFAULT_CAMPAIGN, normaliseCampaign } from "../src/campaign.ts";
import { firstFreeSlot, hiveLinks, moveTrait, SLOTS } from "../src/hive.ts";
import { clip, clipLines, LIMITS } from "../src/limits.ts";
import { fitRoomState, metadataBytes, ROOM_METADATA_LIMIT } from "../src/roomStore.ts";
import { HIVE_SLOT_COUNT, normaliseRoom } from "../src/state.ts";
import { readLocal, readLocalJson, writeLocal } from "../src/storage.ts";
import {
  bagFor,
  canClearTest,
  canDraw,
  canShareTest,
  drawTokens,
  parseNarratorSettings,
  parseTestInput,
} from "../src/testRules.ts";

// ---- limits ----------------------------------------------------------------
assert.equal(clip("  hello  ", 3), "hel");
assert.ok(Object.values(LIMITS).every((n) => Number.isInteger(n) && n > 0));
assert.deepEqual(clipLines(" a \r\n\r\n b  \nc\rdddd", 3, 3), ["a", "b", "c"]);
assert.deepEqual(clipLines("abcdef", 5, 4), ["abcd"]);
assert.deepEqual(clipLines("  \n  ", 5, 10), []);

// ---- roomStore ---------------------------------------------------------------
const KEY = "room";
const note = (i: number, size = 400) => ({
  id: `e${i}`, type: "note" as const, title: `t${i}`, detail: "x".repeat(size), actor: "a", createdAt: "2026-11-01T10:00:00.000Z", shared: true,
});
const small = normaliseRoom({ timeline: [note(1, 10)] });
const fitted = fitRoomState(small, { other: "y" }, KEY, new Set());
assert.ok(fitted);
assert.equal(fitted.trimmed, 0);
assert.equal(fitted.bytes, metadataBytes({ other: "y", [KEY]: small }));

// Oversized timeline: oldest entries are dropped until it fits.
const big = normaliseRoom({ timeline: Array.from({ length: 60 }, (_, i) => note(i)) });
assert.ok(metadataBytes({ [KEY]: big }) > ROOM_METADATA_LIMIT);
const trimmed = fitRoomState(big, {}, KEY, new Set());
assert.ok(trimmed);
assert.ok(trimmed.trimmed > 0);
assert.ok(trimmed.bytes <= ROOM_METADATA_LIMIT);
assert.equal(trimmed.state.timeline.at(-1)!.id, "e59", "newest entries are kept");
assert.equal(big.timeline.length, 60, "input is not mutated");

// Narrator-authored content that can't fit is refused, never trimmed.
const codex = Array.from({ length: 40 }, (_, i) => ({ id: `c${i}`, category: "note", title: "t", detail: "x".repeat(900), gmOnly: false }));
const full = normaliseRoom({ codex, timeline: [note(1, 10)] });
assert.equal(fitRoomState(full, {}, KEY, new Set()), null);

// Other extensions' metadata counts towards the limit.
assert.equal(fitRoomState(small, { other: "z".repeat(ROOM_METADATA_LIMIT) }, KEY, new Set()), null);

// Statuses of absent players are pruned only under pressure.
const statuses = normaliseRoom({
  heroStatuses: { here: { outOfScene: false, gmNote: "a" }, gone: { outOfScene: true, gmNote: "x".repeat(300) } },
  misfortuneTokens: { here: [1, 0, 0, 0], gone: [2, 0, 0, 0] },
});
assert.deepEqual(Object.keys(fitRoomState(statuses, {}, KEY, new Set(["here"]))!.state.heroStatuses), ["here", "gone"]);
const tight = metadataBytes({ [KEY]: statuses }) - 100;
const pruned = fitRoomState(statuses, {}, KEY, new Set(["here"]), tight);
assert.ok(pruned);
assert.deepEqual(Object.keys(pruned.state.heroStatuses), ["here"]);
assert.deepEqual(Object.keys(pruned.state.misfortuneTokens), ["here"]);

// ---- testRules -------------------------------------------------------------
const input = (action: string, positive: string, negative: string, drawCount: string) => parseTestInput({ action, positive, negative, drawCount });
assert.deepEqual(input(" climb ", "3", "1", "2"), { action: "climb", positive: 3, negative: 1, drawCount: 2 });
assert.equal(input("", "3", "1", "1"), null, "action required");
assert.equal(input("a", "-1", "1", "1"), null, "negative counts rejected");
assert.equal(input("a", "2.5", "1", "1"), null, "decimals rejected");
assert.equal(input("a", "19", "1", "1"), null, "positive capped at 18");
assert.equal(input("a", "1", "9", "1"), null, "negative capped at 8");
assert.equal(input("a", "0", "0", "1"), null, "empty bag rejected");
assert.equal(input("a", "1", "1", "3"), null, "cannot draw more than the bag holds");
assert.equal(input("a", "5", "5", "5"), null, "at most 4 draws");
assert.equal(input("a", "", "1", "1"), null, "blank number rejected");
assert.equal(input("x".repeat(400), "1", "0", "1")!.action.length, LIMITS.action);

assert.deepEqual(parseNarratorSettings({ difficulty: "2", danger: "3" }), { difficulty: 2, danger: 3 });
assert.equal(parseNarratorSettings({ difficulty: "9", danger: "3" }), null);
assert.equal(parseNarratorSettings({ difficulty: "1", danger: "0" }), null);
assert.equal(parseNarratorSettings({ difficulty: "1.5", danger: "2" }), null);

const base = { testId: "t1", revealed: false, playerId: "me", playerName: "Me", action: "a", positive: 2, negative: 1, drawCount: 2, difficulty: 1, danger: 1, crucial: false, locked: false };
assert.ok(canShareTest(undefined, "me", false));
assert.ok(canShareTest(base, "me", false), "owner may update");
assert.ok(!canShareTest(base, "other", false), "other players may not replace an unrevealed test");
assert.ok(canShareTest({ ...base, revealed: true }, "other", false), "anyone may start a new test after a reveal");
assert.ok(!canShareTest({ ...base, locked: true }, "me", false), "locked test can't be changed by its owner");
assert.ok(canShareTest({ ...base, locked: true }, "other", true), "narrator may always replace");
assert.ok(!canClearTest(undefined, "me", true));
assert.ok(canClearTest(base, "me", false));
assert.ok(!canClearTest(base, "other", false));
assert.ok(!canClearTest({ ...base, locked: true }, "me", false));
assert.ok(canClearTest({ ...base, locked: true }, "other", true));
assert.ok(canDraw(base, "me", false));
assert.ok(canDraw({ ...base, locked: true }, "me", false), "lock does not stop the owner drawing");
assert.ok(!canDraw(base, "other", false));
assert.ok(canDraw(base, "other", true));
assert.ok(!canDraw({ ...base, revealed: true }, "me", false), "one draw per test");

assert.deepEqual(bagFor({ positive: 2, negative: 1 }), ["positive", "positive", "negative"]);
const drawn = drawTokens({ positive: 2, negative: 1, drawCount: 2 }, () => 0);
assert.equal(drawn.length, 2);
for (let run = 0; run < 200; run++) {
  const d = drawTokens({ positive: 3, negative: 2, drawCount: 4 }, (max) => Math.floor(Math.random() * max));
  assert.equal(d.length, 4);
  assert.ok(d.filter((x) => x === "negative").length <= 2, "draws are without replacement");
}

// ---- hive ------------------------------------------------------------------
assert.equal(SLOTS.length, HIVE_SLOT_COUNT, "state.ts slot count matches the layout");
assert.equal(SLOTS.filter((slot) => slot.kind === "quality").length, 6, "rulebook: 6 qualities around the archetype");
assert.equal(SLOTS.filter((slot) => slot.kind === "ability").length, 12, "rulebook: 12 abilities in the outer ring");
assert.ok(
  SLOTS.every((slot) => (slot.kind === "quality") === Math.max(Math.abs(slot.col), Math.abs(slot.row) + Math.abs(slot.col) / 2) <= 1),
  "qualities are exactly the ring touching the archetype",
);
assert.equal(new Set(SLOTS.map((slot) => `${slot.col},${slot.row}`)).size, SLOTS.length, "no two slots overlap");
assert.equal(hiveLinks().length, 42, "a radius-2 hex grid has 42 touching pairs");
const open = DEFAULT_CAMPAIGN.creationRules;
const traits = [
  { id: "a", label: "Quick", slot: 0 },
  { id: "b", label: "Brave", slot: 5 },
];
const moved = moveTrait(traits, "a", 1, open);
assert.ok(moved.ok);
assert.deepEqual(moved.traits.map((x) => x.slot), [1, 5]);
const swapped = moveTrait(traits, "a", 5, open);
assert.ok(swapped.ok);
assert.deepEqual(swapped.traits.map((x) => x.slot), [5, 0]);
assert.deepEqual(traits.map((x) => x.slot), [0, 5], "input not mutated");
assert.deepEqual(moveTrait(traits, "a", 0, open), { ok: false, reason: "same" });
assert.deepEqual(moveTrait(traits, "zz", 1, open), { ok: false, reason: "missing" });
assert.deepEqual(moveTrait(traits, "a", 99, open), { ok: false, reason: "missing" });
const restricted = normaliseCampaign({ creationRules: { quality: { mode: "restricted", options: ["Brave"] } } }).creationRules;
assert.deepEqual(moveTrait(traits, "a", 6, restricted), { ok: false, reason: "not-allowed" }, "Quick is not an allowed quality");
assert.deepEqual(
  moveTrait(traits, "b", 0, restricted),
  { ok: false, reason: "not-allowed" },
  "swap refused: Quick would land in the restricted quality slot",
);
assert.ok(moveTrait(traits, "b", 6, restricted).ok, "Brave may move between quality slots");
assert.equal(firstFreeSlot(traits, "ability"), 1);
assert.equal(firstFreeSlot(traits, "quality"), 6);

// ---- storage (no localStorage in Node: must not throw) ---------------------
assert.equal(readLocal("x"), null);
assert.equal(readLocalJson("x"), undefined);
assert.equal(writeLocal("x", "1"), false);
