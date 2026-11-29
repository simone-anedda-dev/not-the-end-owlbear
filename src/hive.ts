// Hive layout and trait moves. Shared by drag-and-drop and tap-to-move.
import { isAllowedOption, type CampaignConfig } from "./campaign.ts";
import type { Trait } from "./state.ts";

export type SlotKind = "ability" | "quality" | "trait";

export const SLOTS: ReadonlyArray<{ x: number; y: number; kind: SlotKind }> = [
  { x: 50, y: 4, kind: "ability" },
  { x: 31, y: 15, kind: "ability" },
  { x: 69, y: 15, kind: "ability" },
  { x: 15, y: 31, kind: "ability" },
  { x: 85, y: 31, kind: "ability" },
  { x: 31, y: 36, kind: "quality" },
  { x: 50, y: 26, kind: "quality" },
  { x: 69, y: 36, kind: "quality" },
  { x: 31, y: 57, kind: "quality" },
  { x: 69, y: 57, kind: "quality" },
  { x: 50, y: 68, kind: "quality" },
  { x: 15, y: 52, kind: "trait" },
  { x: 85, y: 52, kind: "trait" },
  { x: 15, y: 73, kind: "trait" },
  { x: 85, y: 73, kind: "trait" },
  { x: 31, y: 80, kind: "trait" },
  { x: 69, y: 80, kind: "trait" },
  { x: 50, y: 91, kind: "trait" },
];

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
