// Maximum lengths for free-text fields. Used for `maxlength` in the UI and enforced
// again in code before saving, because room metadata is limited to 16 kB in total.
export const LIMITS = {
  heroName: 80,
  risk: 300,
  notes: 2000,
  archetype: 80,
  trait: 80,
  misfortune: 200,
  growthTrait: 80,
  growthMoment: 500,
  action: 300,
  timelineTitle: 120,
  timelineDetail: 500,
  codexTitle: 120,
  codexDetail: 1000,
  npcName: 80,
  npcField: 200,
  npcSecrets: 500,
  fateTitle: 120,
  fateDetail: 500,
  fateCharacters: 200,
  fateScene: 120,
  relationName: 80,
  relationKind: 80,
  complication: 200,
  gmNote: 500,
  activeScene: 120,
  search: 100,
  recapSummary: 1000,
  recapLine: 300,
} as const;

/** Trims and truncates user input to a field's limit. */
export function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

/** Splits a one-entry-per-line field into trimmed, non-empty entries within the limits. */
export function clipLines(value: string, maxItems: number, maxLength: number): string[] {
  return value
    .split(/\r\n?|\n/)
    .map((line) => clip(line, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}
