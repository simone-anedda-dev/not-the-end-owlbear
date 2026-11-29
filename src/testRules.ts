// Rules for sharing, changing and drawing from the shared test.
import { LIMITS } from "./limits.ts";
import type { Test, Token } from "./state.ts";

export const MAX_POSITIVE = 18;
export const MAX_NEGATIVE = 8;
export const MAX_DRAW = 4;

export type TestInput = { action: string; positive: number; negative: number; drawCount: number };

const isIntIn = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

/** Validates the values typed into the test form. Numbers arrive as raw input strings. */
export function parseTestInput(raw: { action: string; positive: string; negative: string; drawCount: string }): TestInput | null {
  const action = raw.action.trim().slice(0, LIMITS.action);
  const positive = Number(raw.positive.trim() === "" ? NaN : raw.positive);
  const negative = Number(raw.negative.trim() === "" ? NaN : raw.negative);
  const drawCount = Number(raw.drawCount.trim() === "" ? NaN : raw.drawCount);
  if (!action) return null;
  if (!isIntIn(positive, 0, MAX_POSITIVE) || !isIntIn(negative, 0, MAX_NEGATIVE)) return null;
  if (positive + negative < 1) return null;
  if (!isIntIn(drawCount, 1, Math.min(MAX_DRAW, positive + negative))) return null;
  return { action, positive, negative, drawCount };
}

/** Validates the narrator's difficulty and danger fields. */
export function parseNarratorSettings(raw: { difficulty: string; danger: string }): { difficulty: number; danger: number } | null {
  const difficulty = Number(raw.difficulty.trim() === "" ? NaN : raw.difficulty);
  const danger = Number(raw.danger.trim() === "" ? NaN : raw.danger);
  if (!isIntIn(difficulty, 0, MAX_NEGATIVE) || !isIntIn(danger, 1, 4)) return null;
  return { difficulty, danger };
}

/**
 * Whether this client may replace the shared test with a new one. Anyone may start a
 * test when none is active or the active one has been revealed; otherwise only its
 * owner (while unlocked) or the narrator may replace it.
 */
export function canShareTest(active: Test | undefined, selfId: string, isNarrator: boolean): boolean {
  if (!active || active.revealed || isNarrator) return true;
  return active.playerId === selfId && !active.locked;
}

/** Whether this client may clear the shared test. */
export function canClearTest(active: Test | undefined, selfId: string, isNarrator: boolean): boolean {
  if (!active) return false;
  if (isNarrator || active.revealed) return true;
  return active.playerId === selfId && !active.locked;
}

/** Only the test's owner or the narrator draws, and only once per test. */
export function canDraw(active: Test | undefined, selfId: string, isNarrator: boolean): boolean {
  if (!active || active.revealed) return false;
  return active.playerId === selfId || isNarrator;
}

export function bagFor(test: Pick<Test, "positive" | "negative">): Token[] {
  return [...Array<Token>(test.positive).fill("positive"), ...Array<Token>(test.negative).fill("negative")];
}

/** Draws without replacement using the supplied random-index function (crypto in the app). */
export function drawTokens(test: Pick<Test, "positive" | "negative" | "drawCount">, randomIndex: (exclusiveMax: number) => number): Token[] {
  const bag = bagFor(test);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag.slice(0, Math.min(test.drawCount, bag.length));
}
