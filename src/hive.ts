// Hive layout and trait moves. Shared by drag-and-drop and tap-to-move.
import { isAllowedOption, type CampaignConfig } from "./campaign.ts";
import type { Trait } from "./state.ts";

export type SlotKind = "ability" | "quality";

/**
 * The hive from the rulebook's hero sheet (Not the End, "Gli eroi", p. 35): flat-topped
 * hexagons in columns of 3-4-5-4-3. The archetype sits in the centre (not listed here),
 * the 6 hexagons around it are qualities, and the 12 in the outer ring are abilities.
 * `col` runs -2..2 left to right; `row` is in hexagon heights from the centre, with
 * odd columns offset by half a hexagon. Slot indexes are stored in hero data, so never
 * reorder this list.
 */
export const SLOTS: ReadonlyArray<{ col: number; row: number; kind: SlotKind }> = [
  { col: 0, row: -2, kind: "ability" },
  { col: -1, row: -1.5, kind: "ability" },
  { col: 1, row: -1.5, kind: "ability" },
  { col: -2, row: -1, kind: "ability" },
  { col: 2, row: -1, kind: "ability" },
  { col: -1, row: -0.5, kind: "quality" },
  { col: 0, row: -1, kind: "quality" },
  { col: 1, row: -0.5, kind: "quality" },
  { col: -1, row: 0.5, kind: "quality" },
  { col: 1, row: 0.5, kind: "quality" },
  { col: 0, row: 1, kind: "quality" },
  { col: -2, row: 0, kind: "ability" },
  { col: 2, row: 0, kind: "ability" },
  { col: -2, row: 1, kind: "ability" },
  { col: 2, row: 1, kind: "ability" },
  { col: -1, row: 1.5, kind: "ability" },
  { col: 1, row: 1.5, kind: "ability" },
  { col: 0, row: 2, kind: "ability" },
];

/** Pairs of touching hexagons, as [col, row] centres including the archetype at [0, 0]. */
export function hiveLinks(): Array<[[number, number], [number, number]]> {
  const cells: Array<[number, number]> = [[0, 0], ...SLOTS.map((slot): [number, number] => [slot.col, slot.row])];
  const links: Array<[[number, number], [number, number]]> = [];
  cells.forEach((a, i) =>
    cells.slice(i + 1).forEach((b) => {
      const dc = Math.abs(a[0] - b[0]);
      const dr = Math.abs(a[1] - b[1]);
      if ((dc === 0 && dr === 1) || (dc === 1 && dr === 0.5)) links.push([a, b]);
    }),
  );
  return links;
}

export type MoveResult = { ok: true; traits: Trait[] } | { ok: false; reason: "missing" | "same" | "not-allowed" };

/**
 * Moves a trait to another slot, swapping with whatever is there. Under restricted
 * creation rules both traits must remain allowed in their new slot's category.
 */
export function moveTrait(traits: readonly Trait[], traitId: string, targetSlot: number, rules: CampaignConfig["creationRules"]): MoveResult {
  const moving = traits.find((trait) => trait.id === traitId);
  if (!moving || !SLOTS[targetSlot]) return { ok: false, reason: "missing" };
  if (moving.slot === targetSlot) return { ok: false, reason: "same" };
  const occupant = traits.find((trait) => trait.slot === targetSlot);
  const fromSlot = moving.slot;
  if (!isAllowedOption(rules[SLOTS[targetSlot].kind], moving.label)) return { ok: false, reason: "not-allowed" };
  if (occupant && !isAllowedOption(rules[SLOTS[fromSlot].kind], occupant.label)) return { ok: false, reason: "not-allowed" };
  return {
    ok: true,
    traits: traits.map((trait) =>
      trait.id === moving.id ? { ...trait, slot: targetSlot } : occupant && trait.id === occupant.id ? { ...trait, slot: fromSlot } : trait,
    ),
  };
}

export function firstFreeSlot(traits: readonly Trait[], kind: SlotKind): number {
  return SLOTS.findIndex((slot, index) => slot.kind === kind && !traits.some((trait) => trait.slot === index));
}
