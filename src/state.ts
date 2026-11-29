// Shared game-state types and their normalisers.
// Hero and room state arrive from Owlbear metadata, which any client in the room can
// write. Every field is coerced to its expected type here, so rendering never receives
// markup-bearing or non-string values. Keep this module free of DOM and SDK imports so
// it can be tested in Node.
import {
  asArray,
  asBool,
  asDate,
  asImage,
  asInt,
  asList,
  asOneOf,
  asRecord,
  asStringMap,
  asText,
  isSafeId,
  ZERO_DATE,
} from "./sanitize.ts";

export type Trait = { id: string; label: string; slot: number };
export type HexNote = { id: string; label: string };
export type GrowthEntry = { id: string; moment: string; trait: string; session: string; createdAt: string };
export type Hero = {
  image: string;
  name: string;
  risk: string;
  notes1: string;
  notes2: string;
  archetype: string;
  traits: Trait[];
  misfortunes: HexNote[];
  adrenaline: boolean;
  confusion: boolean;
  growth: GrowthEntry[];
  updatedAt: string;
};
export type Token = "positive" | "negative";
export type Test = {
  /** Identifies this test so a private draw can't be carried over to a different one. */
  testId: string;
  /** Set once the draw has been revealed; the test can then be replaced by anyone. */
  revealed: boolean;
  playerId: string;
  playerName: string;
  action: string;
  positive: number;
  negative: number;
  drawCount: number;
  difficulty: number;
  danger: number;
  crucial: boolean;
  locked: boolean;
};
export type Draw = Test & { id: string; tokens: Token[]; revealedAt: string };
export type Complication = { id: string; text: string; spent: boolean; createdAt: string };
export type HeroStatus = { outOfScene: boolean; gmNote: string };
export const TIMELINE_TYPES = ["test", "draw", "complication", "scene", "note"] as const;
export type TimelineEvent = {
  id: string;
  type: (typeof TIMELINE_TYPES)[number];
  title: string;
  detail: string;
  actor: string;
  createdAt: string;
  shared: boolean;
};
export const CODEX_CATEGORIES = ["character", "location", "faction", "item", "note"] as const;
export type CodexCategory = (typeof CODEX_CATEGORIES)[number];
export type CodexEntry = { id: string; category: CodexCategory; title: string; detail: string; gmOnly: boolean; updatedAt: string };
export type NPC = {
  id: string;
  name: string;
  portrait: string;
  traits: string;
  motivation: string;
  secrets: string;
  status: string;
  gmOnly: boolean;
  updatedAt: string;
};
export const FATE_STATUSES = ["open", "progress", "resolved"] as const;
export type FateThread = {
  id: string;
  title: string;
  detail: string;
  status: (typeof FATE_STATUSES)[number];
  characters: string[];
  scene: string;
  updatedAt: string;
};
export type Relationship = { id: string; from: string; to: string; kind: string; strength: number; gmOnly: boolean; updatedAt: string };
export type SessionRecap = { id: string; summary: string; keyEvents: string[]; questions: string[]; createdAt: string };
export type RoomState = {
  active?: Test;
  history: Draw[];
  complicationPool: number;
  complications: Complication[];
  heroStatuses: Record<string, HeroStatus>;
  misfortuneTokens: Record<string, number[]>;
  timeline: TimelineEvent[];
  codex: CodexEntry[];
  npcs: NPC[];
  fateThreads: FateThread[];
  relationships: Relationship[];
  recaps: SessionRecap[];
  sessionNumber: number;
  activeScene: string;
};

/** Number of hive slots; must match the `slots` layout in main.ts. */
export const HIVE_SLOT_COUNT = 18;

export const blankHero = (): Hero => ({
  image: "",
  name: "",
  risk: "",
  notes1: "",
  notes2: "",
  archetype: "",
  traits: [],
  misfortunes: Array.from({ length: 4 }, () => ({ id: crypto.randomUUID(), label: "" })),
  adrenaline: false,
  confusion: false,
  growth: [],
  updatedAt: ZERO_DATE,
});

export function normaliseHero(value: unknown): Hero {
  const x = asRecord(value) ?? {};
  const blank = blankHero();
  const usedSlots = new Set<number>();
  const traits: Trait[] = [];
  asArray(x.traits).forEach((entry, index) => {
    const z = asRecord(entry);
    if (!z || !isSafeId(z.id)) return;
    const slot = asInt(z.slot, 0, HIVE_SLOT_COUNT - 1, index);
    if (slot >= HIVE_SLOT_COUNT || usedSlots.has(slot)) return;
    usedSlots.add(slot);
    traits.push({ id: z.id, label: asText(z.label, 200), slot });
  });
  const misfortunes = [...asArray(x.misfortunes), ...blank.misfortunes].slice(0, 4).map((entry, index) => {
    const z = asRecord(entry);
    return { id: z && isSafeId(z.id) ? z.id : blank.misfortunes[index].id, label: asText(z?.label) };
  });
  const growth = asList<GrowthEntry>(
    x.growth,
    (z) =>
      isSafeId(z.id)
        ? { id: z.id, moment: asText(z.moment), trait: asText(z.trait, 200), session: asText(z.session, 200), createdAt: asDate(z.createdAt) }
        : null,
    50,
  );
  return {
    image: asImage(x.image),
    name: asText(x.name, 200),
    risk: asText(x.risk),
    notes1: asText(x.notes1),
    notes2: asText(x.notes2),
    archetype: asText(x.archetype, 200),
    traits,
    misfortunes,
    adrenaline: asBool(x.adrenaline),
    confusion: asBool(x.confusion),
    growth,
    updatedAt: asDate(x.updatedAt),
  };
}

/** Returns undefined for anything that is not a usable test (including an empty bag). */
export function normaliseTest(value: unknown): Test | undefined {
  const z = asRecord(value);
  if (!z) return undefined;
  const positive = asInt(z.positive, 0, 18, 0);
  const negative = asInt(z.negative, 0, 8, 0);
  if (positive + negative < 1) return undefined;
  return {
    testId: isSafeId(z.testId) ? z.testId : "legacy",
    revealed: asBool(z.revealed),
    playerId: asText(z.playerId, 200),
    playerName: asText(z.playerName, 200),
    action: asText(z.action),
    positive,
    negative,
    drawCount: asInt(z.drawCount, 1, Math.min(4, positive + negative), 1),
    difficulty: asInt(z.difficulty, 0, 8, negative),
    danger: asInt(z.danger, 1, 4, 1),
    crucial: asBool(z.crucial),
    locked: asBool(z.locked),
  };
}

const asTokens = (value: unknown): Token[] =>
  asArray(value)
    .filter((token): token is Token => token === "positive" || token === "negative")
    .slice(0, 5);

export function normaliseRoom(value: unknown): RoomState {
  const x = asRecord(value) ?? {};
  return {
    active: normaliseTest(x.active),
    history: asList<Draw>(
      x.history,
      (z) => {
        const test = normaliseTest(z);
        return test && isSafeId(z.id) ? { ...test, id: z.id, tokens: asTokens(z.tokens), revealedAt: asDate(z.revealedAt) } : null;
      },
      20,
    ),
    complicationPool: asInt(x.complicationPool, 0, 999, 0),
    complications: asList<Complication>(
      x.complications,
      (z) => (isSafeId(z.id) ? { id: z.id, text: asText(z.text), spent: asBool(z.spent), createdAt: asDate(z.createdAt) } : null),
      30,
    ),
    heroStatuses: asStringMap(x.heroStatuses, (entry) => {
      const z = asRecord(entry);
      return { outOfScene: asBool(z?.outOfScene), gmNote: asText(z?.gmNote) };
    }),
    misfortuneTokens: asStringMap(x.misfortuneTokens, (entry) => {
      const counts = asArray(entry);
      return [0, 1, 2, 3].map((i) => asInt(counts[i], 0, 99, 0));
    }),
    timeline: asList<TimelineEvent>(
      x.timeline,
      (z) =>
        isSafeId(z.id)
          ? {
              id: z.id,
              type: asOneOf(z.type, TIMELINE_TYPES, "note"),
              title: asText(z.title, 500),
              detail: asText(z.detail),
              actor: asText(z.actor, 200),
              createdAt: asDate(z.createdAt),
              shared: asBool(z.shared, true),
            }
          : null,
      100,
    ),
    codex: asList<CodexEntry>(
      x.codex,
      (z) =>
        isSafeId(z.id) && typeof z.title === "string"
          ? {
              id: z.id,
              category: asOneOf(z.category, CODEX_CATEGORIES, "note"),
              title: asText(z.title, 500),
              detail: asText(z.detail),
              gmOnly: asBool(z.gmOnly),
              updatedAt: asDate(z.updatedAt),
            }
          : null,
      50,
    ),
    npcs: asList<NPC>(
      x.npcs,
      (z) =>
        isSafeId(z.id)
          ? {
              id: z.id,
              name: asText(z.name, 200),
              portrait: asImage(z.portrait),
              traits: asText(z.traits),
              motivation: asText(z.motivation),
              secrets: asText(z.secrets),
              status: asText(z.status, 200),
              gmOnly: asBool(z.gmOnly, true),
              updatedAt: asDate(z.updatedAt),
            }
          : null,
      50,
    ),
    fateThreads: asList<FateThread>(
      x.fateThreads,
      (z) =>
        isSafeId(z.id)
          ? {
              id: z.id,
              title: asText(z.title, 500),
              detail: asText(z.detail),
              status: asOneOf(z.status, FATE_STATUSES, "open"),
              characters: asArray(z.characters).map((c) => asText(c, 200)).filter(Boolean).slice(0, 20),
              scene: asText(z.scene, 500),
              updatedAt: asDate(z.updatedAt),
            }
          : null,
      50,
    ),
    relationships: asList<Relationship>(
      x.relationships,
      (z) =>
        isSafeId(z.id)
          ? {
              id: z.id,
              from: asText(z.from, 200),
              to: asText(z.to, 200),
              kind: asText(z.kind, 200),
              strength: asInt(z.strength, -3, 3, 0),
              gmOnly: asBool(z.gmOnly),
              updatedAt: asDate(z.updatedAt),
            }
          : null,
      100,
    ),
    recaps: asList<SessionRecap>(
      x.recaps,
      (z) =>
        isSafeId(z.id)
          ? {
              id: z.id,
              summary: asText(z.summary),
              keyEvents: asArray(z.keyEvents).map((e) => asText(e)).slice(0, 20),
              questions: asArray(z.questions).map((e) => asText(e)).slice(0, 50),
              createdAt: asDate(z.createdAt),
            }
          : null,
      20,
    ),
    sessionNumber: asInt(x.sessionNumber, 1, 9999, 1),
    activeScene: asText(x.activeScene, 500),
  };
}
