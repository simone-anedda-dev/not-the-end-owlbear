import OBR, { type Player } from "@owlbear-rodeo/sdk";
import {
  CHARACTER_CATEGORIES,
  DEFAULT_CAMPAIGN,
  isAllowedOption,
  isThemeId,
  mergeCharacterOptions,
  normaliseCampaign,
  THEME_IDS,
  type CampaignConfig,
  type CharacterCategory,
  type CharacterRule,
} from "./campaign";
import { rulesView } from "./content";
import { helpView } from "./help";
import { firstFreeSlot, hiveLinks, moveTrait, SLOTS, type SlotKind } from "./hive";
import { campaignText, fill, messages, ui, type Language } from "./i18n";
import { clip, clipLines, LIMITS } from "./limits";
import { fitRoomState, metadataBytes, ROOM_METADATA_LIMIT } from "./roomStore";
import { ZERO_DATE } from "./sanitize";
import {
  CODEX_CATEGORIES,
  FATE_STATUSES,
  TIMELINE_TYPES,
  blankHero,
  normaliseHero,
  normaliseRoom,
  type CodexCategory,
  type Draw,
  type FateThread,
  type Hero,
  type RoomState,
  type TimelineEvent,
  type Token,
} from "./state";
import { readLocal, readLocalJson, removeLocal, writeLocal } from "./storage";
import {
  FORMATS,
  GENRES,
  PILLARS,
  SCALES,
  STORY_LIMITS,
  STORY_TEXT_FIELDS,
  blankStory,
  compactStoryArchive,
  newerStory,
  normaliseStoryArchive,
  STORY_NAME_LIMIT,
  briefText,
  formatAverage,
  hasAnswers,
  levelLabel,
  normaliseStory,
  storyAdvice,
  storyText,
  summariseStories,
  type StoryAnswers,
  type StoryArchive,
  type StoryTextField,
} from "./story";
import { canClearTest, canDraw, canShareTest, drawTokens, parseNarratorSettings, parseTestInput } from "./testRules";
import {
  captureUi,
  clearDrafts,
  confirmByRepeat,
  forgetDraft,
  forgetDraftsWithPrefix,
  installDraftTracking,
  labelFromPlaceholders,
  notify,
  restoreUi,
} from "./ui";
import "./style.css";
import "./themes.css";

// ---- Keys and constants -------------------------------------------------------

// Metadata keys. The com.example namespace is a placeholder (audit item M6); renaming
// it needs a migration verified in a real Owlbear room, so it is unchanged for now.
const ROOM_KEY = "com.example.not-the-end/state";
const CAMPAIGN_KEY = "com.example.not-the-end/campaign";
const HERO_KEY = "com.example.not-the-end/hero-v2";
const STORY_KEY = "com.example.not-the-end/story-v1";
/** Room-level copy of every player's story answers, kept after they leave. */
const STORY_ARCHIVE_KEY = "com.example.not-the-end/stories-v1";
// Browser-only keys.
const LOCAL_HERO = "nte-mvp-hero-v2";
const LOCAL_STORY = "nte-story-v1";
/** Player id this browser last archived answers under, so a stale entry can be replaced. */
const LOCAL_STORY_ARCHIVE_ID = "nte-story-archive-id";
const LOCAL_CAMPAIGN = "nte-mvp-campaign-v1";
const LANG_KEY = "nte-mvp-language";
const VIEW_KEY = "nte-mvp-view";
const PRIVATE_DRAW_KEY = "nte-private-draw";
const MANIFEST_URL = "https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json";
/** Portraits are re-encoded until the data URL is at most this long. */
const IMAGE_TARGET_CHARS = 60_000;
const HERO_FILE_FORMAT = "not-the-end-hero";
const NARRATOR_TABS = ["gm", "npcs", "fates"];

// ---- State --------------------------------------------------------------------

type ViewMode = "narrator" | "player";
let language: Language = readLocal(LANG_KEY) === "it" ? "it" : "en";
let viewMode: ViewMode = readLocal(VIEW_KEY) === "player" ? "player" : "narrator";
let hero: Hero = normaliseHero(readLocalJson(LOCAL_HERO));
/** This player's answers to the story questionnaire. */
let story: StoryAnswers = normaliseStory(readLocalJson(LOCAL_STORY));
/** Story answers kept in room metadata, by player id. */
let storyArchive: StoryArchive = {};
/** The room-full warning for story answers is shown once per session. */
let archiveFullWarned = false;
/** Shows the brief as selectable text when the clipboard is unavailable. */
let briefFallback = false;
let room: RoomState = normaliseRoom(undefined);
/** Total room-metadata size as last seen from Owlbear (all keys, all extensions). */
let roomBytes = 0;
let campaign: CampaignConfig = DEFAULT_CAMPAIGN;
let self = { id: "local", name: "Player", role: "PLAYER" as "PLAYER" | "GM" };
let party: Player[] = [];
/** True once room state has been loaded, so stale private draws can be discarded safely. */
let loaded = false;
let selectedPlayerId = "local";
let tab = "hero";
let expanded = false;
let traitCategory: SlotKind = "ability";
let timelineFilter = "all";
let dragged: string | null = null;
/** Trait selected for tap-to-move. */
let movingTrait: string | null = null;
/** Trait whose label is being edited in place. */
let editingTrait: string | null = null;
let pendingHeroImport: Hero | null = null;
let privateDraw: Draw | null = readPrivateDraw();

/** Lists whose entries can be edited in place. Growth lives on the hero; the rest are room state. */
const EDIT_KINDS = ["recap", "codex", "npc", "fate", "relation", "timeline", "complication", "growth"] as const;
type EditKind = (typeof EDIT_KINDS)[number];
/** The one entry currently shown as an edit form. */
let editingItem: { kind: EditKind; id: string } | null = null;
const isEditing = (kind: EditKind, id: string) => editingItem?.kind === kind && editingItem.id === id;
/** Edit-form fields all have ids starting with this, so their drafts can be dropped together. */
const EDIT_DRAFT_PREFIX = "#edit-";

// ---- Small helpers ------------------------------------------------------------

const t = () => ui[language];
const m = () => messages[language];
const campaignCopy = () => campaignText[language];
const L = (en: string, it: string) => (language === "it" ? it : en);
const esc = (s: string) => s.replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]!);
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const randomIndex = (exclusiveMax: number) => crypto.getRandomValues(new Uint32Array(1))[0] % exclusiveMax;
const formatDate = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(language === "it" ? "it-IT" : "en-GB", options).format(new Date(iso));
const storyCopy = () => storyText[language];
const categoryLabel = (category: string) => campaignCopy()[category as CharacterCategory];
const canNarrate = () => self.role === "GM";
/** The GM can switch to the player view; permissions still follow the real Owlbear role. */
const narratorView = () => canNarrate() && viewMode === "narrator";
const value = (selector: string) => document.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(selector)?.value ?? "";
const checked = (selector: string) => document.querySelector<HTMLInputElement>(selector)?.checked ?? false;
const closeLabel = () => m().close;
const toastError = (message: string) => notify(message, "error", closeLabel());

function canonicalOption(rule: CharacterRule, input: string): string {
  if (rule.mode !== "restricted") return input;
  return rule.options.find((option) => option.toLocaleLowerCase() === input.toLocaleLowerCase()) ?? input;
}

function event(type: TimelineEvent["type"], title: string, detail: string, actor = self.name, shared = true): TimelineEvent {
  return { id: uid(), type, title: clip(title, LIMITS.timelineTitle), detail: clip(detail, LIMITS.timelineDetail), actor, createdAt: now(), shared };
}

function heroOf(playerId: string): Hero {
  if (playerId === self.id || playerId === "local") return hero;
  const player = party.find((p) => p.id === playerId);
  return player ? normaliseHero(player.metadata[HERO_KEY]) : blankHero();
}

function storyOf(playerId: string): StoryAnswers {
  if (playerId === self.id || playerId === "local") return story;
  const archived = storyArchive[playerId]?.story ?? blankStory();
  const player = party.find((p) => p.id === playerId);
  return player ? newerStory(normaliseStory(player.metadata[STORY_KEY]), archived) : archived;
}

function displayHero(): Hero {
  if (selectedPlayerId !== self.id && selectedPlayerId !== "local" && !party.some((p) => p.id === selectedPlayerId)) selectedPlayerId = self.id;
  return heroOf(selectedPlayerId);
}

function playerName(id: string, index: number): string {
  if (id === self.id || id === "local") return t().mine;
  const player = party.find((p) => p.id === id);
  return heroOf(id).name || player?.name || `${t().hero} ${index + 1}`;
}

// ---- In-place editing ---------------------------------------------------------

type EditField =
  | { key: string; label: string; type: "text" | "textarea"; value: string; max: number }
  | { key: string; label: string; type: "select"; value: string; options: ReadonlyArray<readonly [string, string]> }
  | { key: string; label: string; type: "checkbox"; value: boolean }
  | { key: string; label: string; type: "range"; value: number; min: number; max: number };

/** An edit form for one entry. Field ids are `edit-<key>`; only one form is open at a time. */
function editorForm(kind: EditKind, id: string, fields: EditField[]): string {
  const body = fields
    .map((f) => {
      const fid = `edit-${f.key}`;
      switch (f.type) {
        case "text":
          return `<label class="edit-field"><span>${f.label}</span><input id="${fid}" maxlength="${f.max}" value="${esc(f.value)}"></label>`;
        case "textarea":
          return `<label class="edit-field"><span>${f.label}</span><textarea id="${fid}" maxlength="${f.max}">${esc(f.value)}</textarea></label>`;
        case "select":
          return `<label class="edit-field"><span>${f.label}</span><select id="${fid}">${f.options.map(([v, label]) => `<option value="${esc(v)}" ${v === f.value ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></label>`;
        case "checkbox":
          return `<label class="edit-check"><input id="${fid}" type="checkbox" ${f.value ? "checked" : ""}> ${f.label}</label>`;
        case "range":
          return `<label class="edit-field"><span>${f.label}</span><input id="${fid}" type="range" min="${f.min}" max="${f.max}" value="${f.value}"></label>`;
      }
    })
    .join("");
  const c = t();
  return `<div class="item-editor" data-draft-scope="edit" data-edit-form="${kind}:${id}">${body}<div class="row edit-actions"><button type="button" class="btn primary" data-save-edit="${kind}:${id}">${c.save}</button><button type="button" class="btn" data-cancel-edit>${c.cancel}</button></div></div>`;
}

/** Edit and delete buttons for one entry. `deleteAttr` is the existing data attribute its delete handler listens on. */
function entryActions(kind: EditKind, id: string, name: string, deleteAttr: string): string {
  const label = esc(name);
  return `<div class="entry-actions"><button type="button" class="entry-action" data-edit-item="${kind}:${id}" title="${m().edit}" aria-label="${m().edit}: ${label}">✎</button><button type="button" class="entry-action" ${deleteAttr}="${id}" title="${m().delete}" aria-label="${m().delete}: ${label}">×</button></div>`;
}

const linesValue = (lines: string[]) => lines.join("\n");

// ---- Persistence --------------------------------------------------------------

function readPrivateDraw(): Draw | null {
  // Reuse the history normaliser to validate the stored draw.
  return normaliseRoom({ history: [readLocalJson(PRIVATE_DRAW_KEY)] }).history[0] ?? null;
}

function setPrivateDraw(next: Draw | null): void {
  privateDraw = next;
  if (next) writeLocal(PRIVATE_DRAW_KEY, JSON.stringify(next));
  else removeLocal(PRIVATE_DRAW_KEY);
}

let heroWrite: Promise<void> = Promise.resolve();

/** Saves the hero locally and shares it through player metadata. */
async function saveHero(): Promise<void> {
  hero.updatedAt = now();
  writeLocal(LOCAL_HERO, JSON.stringify(hero));
  render();
  if (!OBR.isAvailable) return;
  const snapshot = structuredClone(hero);
  heroWrite = heroWrite.then(async () => {
    try {
      await OBR.player.setMetadata({ [HERO_KEY]: snapshot });
    } catch (error) {
      console.error("Unable to share hero", error);
      toastError(m().heroSaveFailed);
    }
  });
  await heroWrite;
}

let storyWrite: Promise<void> = Promise.resolve();

/**
 * Saves the questionnaire locally and shares it through player metadata (live updates)
 * and the room's story archive (kept after the player leaves).
 */
async function saveStory(touch = true): Promise<void> {
  if (touch) story.updatedAt = now();
  writeLocal(LOCAL_STORY, JSON.stringify(story));
  render();
  if (!OBR.isAvailable) return;
  const snapshot = structuredClone(story);
  storyWrite = storyWrite.then(async () => {
    try {
      await OBR.player.setMetadata({ [STORY_KEY]: snapshot });
    } catch (error) {
      console.error("Unable to share story answers", error);
      toastError(storyCopy().saveFailed);
    }
  });
  await Promise.all([storyWrite, archiveOwnStory(snapshot)]);
}

/** Writes this player's answers to the room archive, or removes them once cleared. */
async function archiveOwnStory(snapshot: StoryAnswers): Promise<void> {
  if (!loaded) return;
  const previousId = readLocal(LOCAL_STORY_ARCHIVE_ID);
  const name = clip(hero.name || self.name, STORY_NAME_LIMIT);
  const result = await updateStoryArchive((archive) => {
    if (previousId && previousId !== self.id) delete archive[previousId];
    if (hasAnswers(snapshot)) archive[self.id] = { name, story: snapshot };
    else delete archive[self.id];
  });
  if (result === "saved" || result === "unchanged") writeLocal(LOCAL_STORY_ARCHIVE_ID, self.id);
  if (result === "full" && !archiveFullWarned) {
    archiveFullWarned = true;
    toastError(storyCopy().archiveFull);
  }
}

type ArchiveResult = "saved" | "unchanged" | "full" | "failed";

/** Applies a change to the latest story archive in room metadata, queued with other room writes. */
function updateStoryArchive(change: (archive: StoryArchive) => void): Promise<ArchiveResult> {
  const run = async (): Promise<ArchiveResult> => {
    try {
      const metadata = await OBR.room.getMetadata();
      const current = normaliseStoryArchive(metadata[STORY_ARCHIVE_KEY]);
      const draft = structuredClone(current);
      change(draft);
      const before = JSON.stringify(compactStoryArchive(current));
      const next = compactStoryArchive(draft);
      const after = JSON.stringify(next);
      if (after === before) return "unchanged";
      const bytes = metadataBytes({ ...metadata, [STORY_ARCHIVE_KEY]: next });
      // Shrinking writes (clearing, removing) are always allowed, even in a full room.
      if (after.length > before.length && bytes > ROOM_METADATA_LIMIT) return "full";
      await OBR.room.setMetadata({ [STORY_ARCHIVE_KEY]: next });
      storyArchive = normaliseStoryArchive(next);
      roomBytes = bytes;
      render();
      return "saved";
    } catch (error) {
      console.error("Unable to save story answers to the room", error);
      return "failed";
    }
  };
  const result = roomWrite.then(run, run);
  roomWrite = result;
  return result;
}

let roomWrite: Promise<unknown> = Promise.resolve();

function currentRoomBytes(): number {
  return OBR.isAvailable ? roomBytes : metadataBytes({ [ROOM_KEY]: room, [CAMPAIGN_KEY]: campaign });
}

/**
 * Applies a change to the latest room state. The change runs against a fresh copy read
 * from Owlbear just before writing, so edits made by other people since this client
 * last rendered are kept. Writes from this client are queued so they never overlap.
 * Local state changes only after a successful write. Return false from `change` to
 * cancel.
 */
function updateRoom(change: (draft: RoomState) => void | false): Promise<boolean> {
  const run = async (): Promise<boolean> => {
    try {
      const metadata: Record<string, unknown> = OBR.isAvailable
        ? await OBR.room.getMetadata()
        : { [ROOM_KEY]: room, [CAMPAIGN_KEY]: campaign };
      const draft = structuredClone(normaliseRoom(metadata[ROOM_KEY]));
      if (change(draft) === false) return false;
      const present = new Set([self.id, ...party.map((p) => p.id)]);
      const fitted = fitRoomState(normaliseRoom(draft), metadata, ROOM_KEY, present);
      if (!fitted) {
        toastError(m().roomFull);
        return false;
      }
      if (OBR.isAvailable) await OBR.room.setMetadata({ [ROOM_KEY]: fitted.state });
      room = fitted.state;
      roomBytes = fitted.bytes;
      if (fitted.trimmed) notify(fill(m().trimmed, { count: fitted.trimmed }), "info", closeLabel());
      render();
      return true;
    } catch (error) {
      console.error("Unable to save room state", error);
      toastError(m().saveFailed);
      return false;
    }
  };
  const result = roomWrite.then(run, run);
  roomWrite = result;
  return result;
}

async function saveCampaign(next: CampaignConfig): Promise<void> {
  if (OBR.isAvailable && !canNarrate()) return;
  const normalized = normaliseCampaign(next);
  const run = async () => {
    try {
      if (OBR.isAvailable) {
        const metadata = await OBR.room.getMetadata();
        const bytes = metadataBytes({ ...metadata, [CAMPAIGN_KEY]: normalized });
        if (bytes > ROOM_METADATA_LIMIT) {
          toastError(campaignCopy().roomLimit);
          return;
        }
        await OBR.room.setMetadata({ [CAMPAIGN_KEY]: normalized });
        roomBytes = bytes;
      } else {
        writeLocal(LOCAL_CAMPAIGN, JSON.stringify(normalized));
      }
      campaign = normalized;
      render();
    } catch (error) {
      console.error("Unable to save campaign settings", error);
      toastError(m().saveFailed);
    }
  };
  roomWrite = roomWrite.then(run, run);
  await roomWrite;
}

function applyRoomMetadata(metadata: Record<string, unknown>): void {
  room = normaliseRoom(metadata[ROOM_KEY]);
  campaign = normaliseCampaign(metadata[CAMPAIGN_KEY]);
  storyArchive = normaliseStoryArchive(metadata[STORY_ARCHIVE_KEY]);
  roomBytes = metadataBytes(metadata);
}

// ---- Rendering ----------------------------------------------------------------

function setViewMode(next: ViewMode): void {
  viewMode = next;
  writeLocal(VIEW_KEY, next);
  render();
}

function viewSwitch(): string {
  if (!canNarrate()) return "";
  const c = t();
  const button = (mode: ViewMode, label: string) =>
    `<button type="button" data-view="${mode}" class="${viewMode === mode ? "active" : ""}" aria-pressed="${viewMode === mode}">${label}</button>`;
  return `<div class="view-bar"><span id="view-label">${c.view}</span><div class="view-switch" role="group" aria-labelledby="view-label">${button("narrator", c.narratorView)}${button("player", c.playerView)}</div></div>`;
}

function themeControl(): string {
  const c = campaignCopy();
  const labels = { classic: c.classic, fantasy: c.fantasy, "sci-fi": c.scifi, horror: c.horror, noir: c.noir };
  const options = THEME_IDS.map((id) => `<option value="${id}" ${campaign.theme === id ? "selected" : ""}>${labels[id]}</option>`).join("");
  return narratorView() || !OBR.isAvailable
    ? `<label class="theme-control"><span>${c.theme}</span><select id="theme-select">${options}</select></label>`
    : `<span class="theme-current">${c.theme}: ${labels[campaign.theme]}</span>`;
}

const TAB_LABELS = ["hero", "test", "history", "rules", "timeline", "codex", "gm", "npcs", "fates", "relations", "recap", "story", "help"] as const;
type TabKey = (typeof TAB_LABELS)[number];

function currentView(): string {
  switch (tab) {
    case "hero":
      return sheetView();
    case "test":
      return testView();
    case "history":
      return historyView();
    case "rules":
      return rulesView(language);
    case "timeline":
      return timelineView();
    case "codex":
      return codexView();
    case "relations":
      return relationsView();
    case "recap":
      return recapView();
    case "story":
      return storyView();
    case "npcs":
      return npcView();
    case "fates":
      return fateView();
    case "help":
      return helpView(language);
    default:
      return gmView();
  }
}

function render(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;
  const snapshot = captureUi(app);
  const c = t();
  document.documentElement.lang = language;
  document.documentElement.dataset.theme = campaign.theme;
  if (!narratorView() && NARRATOR_TABS.includes(tab)) tab = "hero";
  if (loaded && privateDraw && (!room.active || room.active.revealed || room.active.testId !== privateDraw.testId)) setPrivateDraw(null);
  const tabs = ["hero", "test", "history", "rules", "timeline", "codex", "relations", "recap", "story", ...(narratorView() ? NARRATOR_TABS : []), "help"];
  const langButton = (code: Language, label: string) =>
    `<button type="button" data-lang="${code}" class="${language === code ? "active" : ""}" aria-pressed="${language === code}">${label}</button>`;
  app.innerHTML = `<main class="app ${expanded ? "expanded-mode" : "compact-mode"}">
<header class="header"><h1>Not the End</h1><span class="status">${OBR.isAvailable ? c.connected : c.preview}</span>
<div class="header-actions">${themeControl()}<button type="button" id="expand-window" class="expand-button" aria-pressed="${expanded}">${expanded ? c.shrink : c.expand}</button>
<div class="language-switch" role="group" aria-label="Language / Lingua">${langButton("it", "ITA")}${langButton("en", "ENG")}</div></div></header>
${viewSwitch()}
<nav class="tabs codex-tabs" role="tablist" aria-label="${m().sections}">${tabs
    .map(
      (k) =>
        `<button type="button" role="tab" id="tab-${k}" aria-selected="${tab === k}" aria-controls="tab-panel" tabindex="${tab === k ? 0 : -1}" data-tab="${k}" class="${tab === k ? "active" : ""}">${c[k as TabKey]}</button>`,
    )
    .join("")}</nav>
<div id="tab-panel" role="tabpanel" aria-labelledby="tab-${tab}">${currentView()}</div>
<footer class="footer">${c.footer}</footer></main>`;
  labelFromPlaceholders(app);
  restoreUi(app, snapshot);
  bind();
  applyCodexFilter();
}

function renderLoadError(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;
  app.innerHTML = `<main class="app compact-mode"><header class="header"><h1>Not the End</h1></header><section class="card"><p>${m().loadError}</p><button type="button" id="reload-app" class="btn primary">${m().reload}</button></section></main>`;
  document.querySelector("#reload-app")?.addEventListener("click", () => location.reload());
}

// ---- Hero sheet ---------------------------------------------------------------

function traitAdder(): string {
  const c = t();
  const rules = campaign.creationRules;
  const hasFree = (kind: SlotKind) => firstFreeSlot(hero.traits, kind) >= 0;
  if (!hasFree(traitCategory)) {
    const firstFree = SLOTS.findIndex((_, index) => !hero.traits.some((trait) => trait.slot === index));
    traitCategory = firstFree < 0 ? "ability" : SLOTS[firstFree].kind;
  }
  const category = traitCategory;
  const rule = rules[category];
  const free = hasFree(category);
  const categorySelect = (["quality", "ability"] as const)
    .map((kind) => `<option value="${kind}" ${category === kind ? "selected" : ""} ${hasFree(kind) ? "" : "disabled"}>${categoryLabel(kind)}</option>`)
    .join("");
  let field: string;
  if (rule.mode === "restricted") {
    field = rule.options.length
      ? `<select id="new-trait" aria-label="${categoryLabel(category)}"><option value="">${campaignCopy().selectOption}</option>${rule.options.map((option) => `<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>`
      : `<select id="new-trait" disabled aria-label="${categoryLabel(category)}"><option>${campaignCopy().noOptions}</option></select>`;
  } else {
    const suggestions = rule.mode === "suggestions" && rule.options.length ? ` list="trait-options-${category}"` : "";
    field = `<input id="new-trait" maxlength="${LIMITS.trait}" placeholder="${campaignCopy().entryPlaceholder}"${suggestions}>${suggestions ? `<datalist id="trait-options-${category}">${rule.options.map((option) => `<option value="${esc(option)}"></option>`).join("")}</datalist>` : ""}`;
  }
  const hint = rule.mode === "restricted" ? campaignCopy().restricted : rule.mode === "suggestions" ? campaignCopy().suggestions : campaignCopy().open;
  return `<div class="trait-adder" data-draft-scope="trait"><select id="trait-kind" aria-label="${campaignCopy().optionType}">${categorySelect}</select>${field}<button type="button" id="add-trait" class="btn primary" ${!free || (rule.mode === "restricted" && !rule.options.length) ? "disabled" : ""}>${c.add}</button><small class="option-hint">${hint}</small></div>`;
}

function invalidCharacterOptions(h: Hero): number {
  const archetypeRule = campaign.creationRules.archetype;
  const archetypeInvalid = archetypeRule.mode === "restricted" && !isAllowedOption(archetypeRule, h.archetype) ? 1 : 0;
  return (
    archetypeInvalid +
    h.traits.filter((trait) => {
      const kind = SLOTS[trait.slot]?.kind;
      return kind ? campaign.creationRules[kind].mode === "restricted" && !isAllowedOption(campaign.creationRules[kind], trait.label) : false;
    }).length
  );
}

function archetypeControl(h: Hero, editable: boolean): string {
  const c = t();
  const rule = campaign.creationRules.archetype;
  const invalid = rule.mode === "restricted" && !isAllowedOption(rule, h.archetype);
  if (editable && rule.mode === "restricted") {
    const legacy = h.archetype && invalid ? `<option value="${esc(h.archetype)}" selected>${esc(h.archetype)} — ${campaignCopy().legacyOptions}</option>` : "";
    const options = rule.options
      .map((option) => `<option value="${esc(option)}" ${h.archetype.toLocaleLowerCase() === option.toLocaleLowerCase() ? "selected" : ""}>${esc(option)}</option>`)
      .join("");
    return `<select id="archetype" class="character-rule-select" aria-label="${c.archetype}" ${!rule.options.length ? "disabled" : ""}><option value="">${campaignCopy().selectOption}</option>${legacy}${options}</select>`;
  }
  const suggestions = editable && rule.mode === "suggestions" && rule.options.length ? ` list="archetype-options"` : "";
  const datalist = suggestions ? `<datalist id="archetype-options">${rule.options.map((option) => `<option value="${esc(option)}"></option>`).join("")}</datalist>` : "";
  return `<textarea id="archetype" maxlength="${LIMITS.archetype}" placeholder="${c.archetype}"${suggestions} ${editable ? "" : "disabled"}>${esc(h.archetype)}</textarea>${datalist}`;
}

function traitEditor(traitId: string, label: string, rule: CharacterRule): string {
  if (rule.mode === "restricted") {
    const options = rule.options.map((option) => `<option value="${esc(option)}" ${option.toLocaleLowerCase() === label.toLocaleLowerCase() ? "selected" : ""}>${esc(option)}</option>`).join("");
    return `<select class="hex-editor" data-trait-edit="${traitId}" aria-label="${m().editTraitLabel}"><option value="">${m().removeTrait}</option>${options}</select>`;
  }
  return `<input class="hex-editor" data-trait-edit="${traitId}" maxlength="${LIMITS.trait}" value="${esc(label)}" aria-label="${m().editTraitLabel}">`;
}

// Hive geometry in board pixels; must match .hive-board / .hive-cell in style.css.
const HIVE = { width: 520, height: 560, pitchX: 97, pitchY: 111, hexW: 116, hexH: 101 };
const hexCentre = (col: number, row: number): [number, number] => [HIVE.width / 2 + col * HIVE.pitchX, HIVE.height / 2 + row * HIVE.pitchY];

/** Hexagon outlines and the short links between touching hexagons, as on the printed sheet. */
function hiveLines(): string {
  const w = HIVE.hexW / 2 - 1;
  const hh = HIVE.hexH / 2 - 1;
  const outline = (col: number, row: number, kind: string) => {
    const [x, y] = hexCentre(col, row);
    const points = [[x - w, y], [x - w / 2, y - hh], [x + w / 2, y - hh], [x + w, y], [x + w / 2, y + hh], [x - w / 2, y + hh]];
    return `<polygon class="hex-line ${kind}" points="${points.map((p) => p.join(",")).join(" ")}"/>`;
  };
  const apothem = HIVE.hexH / 2;
  const links = hiveLinks()
    .map(([a, b]) => {
      const [ax, ay] = hexCentre(...a);
      const [bx, by] = hexCentre(...b);
      const d = Math.hypot(bx - ax, by - ay);
      const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
      const r = (n: number) => n.toFixed(1);
      return `<line class="hex-link" x1="${r(ax + ux * apothem)}" y1="${r(ay + uy * apothem)}" x2="${r(bx - ux * apothem)}" y2="${r(by - uy * apothem)}"/>`;
    })
    .join("");
  return `<svg class="hive-lines" viewBox="0 0 ${HIVE.width} ${HIVE.height}" aria-hidden="true" focusable="false">${links}${outline(0, 0, "archetype")}${SLOTS.map((slot) => outline(slot.col, slot.row, slot.kind)).join("")}</svg>`;
}

function hive(h: Hero, editable: boolean): string {
  const c = t();
  const archetypeRule = campaign.creationRules.archetype;
  const archetypeInvalid = archetypeRule.mode === "restricted" && !isAllowedOption(archetypeRule, h.archetype);
  const moving = editable ? h.traits.find((trait) => trait.id === movingTrait) : undefined;
  const cells = SLOTS.map((slot, index) => {
    const trait = h.traits.find((z) => z.slot === index);
    const rule = campaign.creationRules[slot.kind];
    const invalid = !!trait && rule.mode === "restricted" && !isAllowedOption(rule, trait.label);
    const editing = editable && !!trait && editingTrait === trait.id;
    const isMoving = !!moving && trait?.id === moving.id;
    const isTarget = !!moving && !isMoving;
    const kindLabel = `<small class="hex-kind">${c[slot.kind]}</small>`;
    const content = !trait
      ? kindLabel
      : editing
        ? traitEditor(trait.id, trait.label, rule)
        : `${kindLabel}<span>${esc(trait.label)}</span>${editable ? `<button type="button" class="hex-edit" data-edit="${trait.id}" title="${c.edit}" aria-label="${c.edit}: ${esc(trait.label)}">✎</button>` : ""}`;
    const interactive = editable && !editing && (!!trait || !!moving);
    const cellLabel = moving
      ? isMoving
        ? m().moveCancel
        : `${L("Move here", "Sposta qui")}: ${c[slot.kind]}${trait ? ` (${trait.label})` : ""}`
      : trait
        ? `${L("Move", "Sposta")}: ${trait.label}`
        : "";
    const classes = ["hive-cell", slot.kind, trait ? "filled" : "", invalid ? "option-invalid" : "", isMoving ? "moving" : "", isTarget ? "drop-target" : ""].filter(Boolean).join(" ");
    const dragAttrs = trait && editable && !editing ? ` draggable="true" data-trait="${trait.id}"` : "";
    const roleAttrs = interactive ? ` role="button" tabindex="0" aria-label="${esc(cellLabel)}"` : "";
    return `<div class="${classes}" style="--col:${slot.col};--row:${slot.row}" data-slot="${index}"${dragAttrs}${roleAttrs}>${content}</div>`;
  }).join("");
  return `<div class="hive-cell archetype ${archetypeInvalid ? "option-invalid" : ""}" style="--col:0;--row:0"><small class="hex-kind">${c.archetype}</small>${archetypeControl(h, editable)}</div>${cells}${hiveLines()}`;
}

function heroBackupControls(): string {
  const importPanel = pendingHeroImport
    ? `<div class="hero-import-confirm"><button type="button" id="confirm-hero-import" class="btn danger">${L("Replace my hero with", "Sostituisci il mio eroe con")} “${esc(pendingHeroImport.name || t().hero)}”</button><button type="button" id="cancel-hero-import" class="btn">${t().cancel}</button></div>`
    : "";
  return `<div class="hero-backup"><p class="muted">${m().heroBackupHelp}</p><div class="row"><button type="button" id="export-hero" class="btn">${m().exportHero}</button><label class="btn file-button">${m().importHero}<input id="import-hero" type="file" accept="application/json,.json"></label><button type="button" id="reset-hero" class="btn danger">${m().resetHero}</button></div>${importPanel}</div>`;
}

function sheetView(): string {
  const c = t();
  const h = displayHero();
  const editable = selectedPlayerId === self.id || selectedPlayerId === "local";
  const disabled = editable ? "" : "disabled";
  const ids = [self.id, ...party.filter((p) => p.id !== self.id).map((p) => p.id)];
  const growth =
    h.growth
      .slice()
      .reverse()
      .map((x) =>
        editable && isEditing("growth", x.id)
          ? editorForm("growth", x.id, [
              { key: "trait", label: L("Trait changed", "Tratto evoluto"), type: "text", value: x.trait, max: LIMITS.growthTrait },
              { key: "moment", label: L("Significant moment", "Momento significativo"), type: "textarea", value: x.moment, max: LIMITS.growthMoment },
            ])
          : `<article class="growth-entry">${editable ? entryActions("growth", x.id, x.trait || x.moment, "data-delete-growth") : ""}<strong>${esc(x.trait || c.growth)}</strong><p>${esc(x.moment)}</p><small>${esc(x.session)} · ${formatDate(x.createdAt, { dateStyle: "short" })}</small></article>`,
      )
      .join("") || `<div class="empty">${L("No growth moments", "Nessun momento di crescita")}</div>`;
  const pills = ids
    .map((id, i) => `<button type="button" data-player="${esc(id)}" class="player-pill ${selectedPlayerId === id ? "active" : ""}" aria-pressed="${selectedPlayerId === id}">${esc(playerName(id, i))}</button>`)
    .join("");
  const portrait = h.image ? `<img src="${esc(h.image)}" alt="${esc(h.name || c.hero)}">` : `<span>${c.image}</span>`;
  const portraitControls = editable
    ? `<label class="portrait-button">${c.chooseImage}<input id="character-image" type="file" accept="image/png,image/jpeg,image/webp"></label>${h.image ? `<button type="button" id="remove-image" class="portrait-remove">${c.removeImage}</button>` : ""}`
    : "";
  const movingLabel = editable && movingTrait ? hero.traits.find((trait) => trait.id === movingTrait)?.label : undefined;
  const instruction = !editable
    ? c.shared
    : movingLabel !== undefined
      ? `${esc(fill(m().moveHint, { label: movingLabel }))} <button type="button" id="cancel-move" class="link-button">${m().moveCancel}</button>`
      : c.drag;
  const misfortunes = h.misfortunes
    .map((x, i) => `<textarea data-misfortune="${i}" maxlength="${LIMITS.misfortune}" placeholder="${c.misfortunes}" ${disabled}>${esc(x.label)}</textarea>`)
    .join("");
  const growthComposer = editable
    ? `<div data-draft-scope="growth"><input id="growth-trait" maxlength="${LIMITS.growthTrait}" placeholder="${L("Trait changed", "Tratto evoluto")}"><textarea id="growth-moment" maxlength="${LIMITS.growthMoment}" placeholder="${L("Significant moment", "Momento significativo")}"></textarea><button type="button" id="add-growth" class="btn primary full">${L("Record growth", "Registra crescita")}</button></div>`
    : "";
  return `<section class="card sheet-card">
<div class="sheet-switch"><label>${c.sheets}</label><div class="player-pills">${pills}</div></div>
<div class="character-sheet ${editable ? "editable" : "readonly"}">
<aside class="sheet-left"><div class="portrait-panel"><div class="portrait-frame">${portrait}</div>${portraitControls}</div>
<input class="sheet-name" id="name" maxlength="${LIMITS.heroName}" value="${esc(h.name)}" placeholder="${c.name}" ${disabled}>
<div class="sheet-field"><h3><label for="risk">${c.risk}</label></h3><textarea class="sheet-risk" id="risk" maxlength="${LIMITS.risk}" placeholder="${c.risk}" ${disabled}>${esc(h.risk)}</textarea></div>
<div class="sheet-field"><h3><label for="notes1">${m().resources}</label></h3><textarea class="sheet-notes large" id="notes1" maxlength="${LIMITS.notes}" placeholder="${m().resourcesHint}" ${disabled}>${esc(h.notes1)}</textarea></div>
<div class="sheet-field"><h3><label for="notes2">${m().lessons}</label></h3><textarea class="sheet-notes" id="notes2" maxlength="${LIMITS.notes}" placeholder="${m().lessonsHint}" ${disabled}>${esc(h.notes2)}</textarea></div>
${editable ? heroBackupControls() : ""}</aside>
<section class="sheet-centre"><div class="hive-board">${hive(h, editable)}</div><p class="hive-instruction">${instruction}</p>${editable && invalidCharacterOptions(h) ? `<p class="creation-warning" role="status">${campaignCopy().legacyOptions}</p>` : ""}${editable ? traitAdder() : ""}<div class="sheet-token-key"><span class="token negative"><i></i></span><span class="token positive"><i></i></span></div></section>
<aside class="sheet-right"><h3>${c.misfortunes}</h3><div class="misfortune-stack">${misfortunes}</div>
<h3>${c.states}</h3><label class="state-card"><input type="checkbox" id="adrenaline" ${h.adrenaline ? "checked" : ""} ${disabled}><strong>${c.adrenaline}</strong></label><label class="state-card"><input type="checkbox" id="confusion" ${h.confusion ? "checked" : ""} ${disabled}><strong>${c.confusion}</strong></label>
<section class="growth-journal"><h3>${c.growth}</h3>${growthComposer}<div class="growth-list">${growth}</div></section></aside></div></section>`;
}

// ---- Tests, history, timeline -------------------------------------------------

function token(kind: Token): string {
  return `<span class="token ${kind}"><i></i></span>`;
}

function testView(): string {
  const c = t();
  const a = room.active;
  const mayShare = canShareTest(a, self.id, canNarrate());
  const mayClear = canClearTest(a, self.id, canNarrate());
  const mayDraw = canDraw(a, self.id, canNarrate());
  const own = !!a && a.playerId === self.id && !a.revealed;
  const blocked = !mayShare && a ? (a.locked && a.playerId === self.id ? m().testLocked : fill(m().testBusy, { name: a.playerName || c.hero })) : "";
  const formDisabled = mayShare ? "" : "disabled";
  const form = `<section class="card test-form" data-draft-scope="test"><h2>${c.start}</h2>${blocked ? `<p class="notice">${esc(blocked)}</p>` : ""}
<div class="field"><label for="action">${c.attempt}</label><textarea id="action" maxlength="${LIMITS.action}" ${formDisabled}>${esc(own ? a!.action : "")}</textarea></div>
<div class="test-grid"><div class="field"><label for="positive">${c.positive}</label><input id="positive" type="number" inputmode="numeric" step="1" min="0" max="18" value="${own ? a!.positive : 3}" ${formDisabled}></div>
<div class="field"><label for="negative">${c.negative}</label><input id="negative" type="number" inputmode="numeric" step="1" min="0" max="8" value="${own ? a!.negative : 1}" ${formDisabled}></div>
<div class="field"><label for="draw-count">${c.drawCount}</label><input id="draw-count" type="number" inputmode="numeric" step="1" min="1" max="4" value="${own ? a!.drawCount : 1}" ${formDisabled}></div></div>
<div class="row"><button type="button" id="publish" class="btn" ${formDisabled}>${own ? c.update : c.share}</button><button type="button" id="clear" class="btn danger" ${mayClear ? "" : "disabled"}>${c.clear}</button></div></section>`;
  if (!a) return `${form}<div class="empty">${c.begin}</div>`;
  const badges = [
    `<span>${m().danger}: ${a.danger}</span>`,
    `<span>${m().difficulty}: ${a.difficulty}</span>`,
    a.crucial ? `<span class="badge-strong">${m().crucial}</span>` : "",
    a.locked ? `<span>${m().locked}</span>` : "",
    a.revealed ? `<span>${m().revealed}</span>` : "",
  ].join("");
  const mine = privateDraw && privateDraw.testId === a.testId ? privateDraw : null;
  let drawArea: string;
  if (mine) {
    drawArea = `<div class="notice">${c.private}</div><div class="drawn-row">${mine.tokens.map(token).join("")}</div><button type="button" id="reveal" class="btn primary full">${c.reveal}</button>`;
  } else if (mayDraw) {
    drawArea = `<button type="button" id="draw" class="btn primary full">${c.draw}</button>`;
  } else if (a.revealed) {
    drawArea = `<p class="muted centered">${m().alreadyDrawn}</p>`;
  } else {
    drawArea = `<p class="muted centered">${esc(fill(m().drawOwnerOnly, { name: a.playerName || c.hero }))}</p>`;
  }
  const bag = `${Array.from({ length: a.positive }, () => token("positive")).join("")}${Array.from({ length: a.negative }, () => token("negative")).join("")}`;
  return `${form}<section class="card"><h2>${c.sharedTest}</h2><p><strong>${esc(a.playerName)}</strong>: ${esc(a.action)}</p><div class="test-badges">${badges}</div><div class="bag-layout"><div class="bag">${bag}</div></div><p class="muted centered">${c.bag}: P ${a.positive} / N ${a.negative} · ${L("Draw", "Estrai")} ${a.drawCount}</p>${drawArea}</section>`;
}

function historyView(): string {
  const c = t();
  const entries = room.history
    .slice()
    .reverse()
    .map((d) => `<article class="entry"><strong>${esc(d.playerName)}</strong> ${c.drew}<div class="drawn-row compact">${d.tokens.map(token).join("")}</div><span class="muted">${esc(d.action)} · ${formatDate(d.revealedAt, { dateStyle: "short", timeStyle: "short" })}</span></article>`)
    .join("");
  const clearButton = narratorView() && room.history.length ? `<button type="button" id="clear-history" class="btn danger">${m().clearHistory}</button>` : "";
  return `<section class="card"><div class="roadmap-heading"><h2>${c.results}</h2>${clearButton}</div>${entries || `<div class="empty">${c.none}</div>`}</section>`;
}

function timelineView(): string {
  const isGM = narratorView();
  const visible = room.timeline.filter((x) => x.shared || isGM).slice().reverse();
  const filterLabels: Record<string, string> = {
    all: m().filterAll,
    test: m().filterTest,
    draw: m().filterDraw,
    complication: m().filterComplication,
    scene: m().filterScene,
    note: m().filterNote,
  };
  const filters = ["all", ...TIMELINE_TYPES]
    .map((f) => `<button type="button" data-timeline-filter="${f}" class="${timelineFilter === f ? "active" : ""}" aria-pressed="${timelineFilter === f}">${filterLabels[f]}</button>`)
    .join("");
  const composer = isGM
    ? `<div class="timeline-compose" data-draft-scope="timeline"><input id="timeline-title" maxlength="${LIMITS.timelineTitle}" placeholder="${L("Event title", "Titolo evento")}"><textarea id="timeline-detail" maxlength="${LIMITS.timelineDetail}" placeholder="${L("Note details", "Dettagli della nota")}"></textarea><label><input id="timeline-shared" type="checkbox" checked> ${L("Visible to players", "Visibile ai giocatori")}</label><button type="button" id="add-timeline-note" class="btn primary">${L("Add note", "Aggiungi nota")}</button></div>`
    : "";
  const events = visible
    .map((x) => {
      const hidden = timelineFilter !== "all" && x.type !== timelineFilter ? " hidden" : "";
      const content =
        isGM && isEditing("timeline", x.id)
          ? editorForm("timeline", x.id, [
              { key: "title", label: L("Event title", "Titolo evento"), type: "text", value: x.title, max: LIMITS.timelineTitle },
              { key: "detail", label: L("Note details", "Dettagli della nota"), type: "textarea", value: x.detail, max: LIMITS.timelineDetail },
              { key: "shared", label: L("Visible to players", "Visibile ai giocatori"), type: "checkbox", value: x.shared },
            ])
          : `<div class="timeline-meta"><span>${esc(x.actor)}</span><time>${formatDate(x.createdAt, { hour: "2-digit", minute: "2-digit" })}</time>${!x.shared ? `<b>${L("Hidden", "Nascosto")}</b>` : ""}</div><h3>${esc(x.title)}</h3>${x.detail ? `<p>${esc(x.detail)}</p>` : ""}${isGM ? entryActions("timeline", x.id, x.title, "data-delete-event") : ""}`;
      return `<article class="timeline-event type-${x.type}" data-event-type="${x.type}"${hidden}><div class="timeline-dot"></div><div class="timeline-content">${content}</div></article>`;
    })
    .join("");
  return `<section class="card timeline-card"><div class="timeline-heading"><h2>${L("Session timeline", "Cronologia sessione")}</h2>${isGM ? `<button type="button" id="clear-timeline" class="btn danger">${L("Clear", "Svuota")}</button>` : ""}</div>${composer}<div class="timeline-filters" role="group" aria-label="${L("Filter events", "Filtra eventi")}">${filters}</div><div class="timeline-list">${events || `<div class="empty">${L("No events recorded", "Nessun evento registrato")}</div>`}</div></section>`;
}

// ---- Codex, NPCs, fate threads, relationships, recaps --------------------------

function codexLabels() {
  return language === "it"
    ? { character: "Personaggi", location: "Luoghi", faction: "Fazioni", item: "Oggetti importanti", note: "Note di sessione", all: "Tutti", private: "Nascosto ai giocatori" }
    : { character: "Characters", location: "Locations", faction: "Factions", item: "Important items", note: "Session notes", all: "All", private: "Hidden from players" };
}

function codexView(): string {
  const isGM = narratorView();
  const labels = codexLabels();
  const visible = room.codex.filter((x) => isGM || !x.gmOnly).slice().reverse();
  const categoryOptions = CODEX_CATEGORIES.map((v) => `<option value="${v}">${labels[v]}</option>`).join("");
  const composer = isGM
    ? `<div class="codex-compose" data-draft-scope="codex"><input id="codex-title" maxlength="${LIMITS.codexTitle}" placeholder="${L("Title", "Titolo")}"><select id="codex-category" aria-label="${m().codexCategory}">${categoryOptions}</select><textarea id="codex-detail" maxlength="${LIMITS.codexDetail}" placeholder="${L("Details", "Dettagli")}"></textarea><label><input id="codex-gm-only" type="checkbox"> ${labels.private}</label><button type="button" id="add-codex-entry" class="btn primary">${L("Add entry", "Aggiungi voce")}</button></div>`
    : "";
  const entries = visible
    .map((x) => {
      const filterAttrs = `data-codex-category="${x.category}" data-codex-text="${esc(`${x.title} ${x.detail}`.toLowerCase())}"`;
      if (isGM && isEditing("codex", x.id)) {
        return `<article class="codex-entry" ${filterAttrs}>${editorForm("codex", x.id, [
          { key: "title", label: L("Title", "Titolo"), type: "text", value: x.title, max: LIMITS.codexTitle },
          { key: "category", label: m().codexCategory, type: "select", value: x.category, options: CODEX_CATEGORIES.map((v) => [v, labels[v]] as const) },
          { key: "detail", label: L("Details", "Dettagli"), type: "textarea", value: x.detail, max: LIMITS.codexDetail },
          { key: "gmOnly", label: labels.private, type: "checkbox", value: x.gmOnly },
        ])}</article>`;
      }
      return `<article class="codex-entry" ${filterAttrs}><div class="codex-entry-head"><span class="codex-category">${labels[x.category]}</span>${x.gmOnly ? `<b class="codex-private">${labels.private}</b>` : ""}${isGM ? entryActions("codex", x.id, x.title, "data-delete-codex") : ""}</div><h3>${esc(x.title)}</h3>${x.detail ? `<p>${esc(x.detail)}</p>` : ""}</article>`;
    })
    .join("");
  return `<section class="card codex-card"><div class="codex-heading"><h2>${L("Campaign Codex", "Codex della campagna")}</h2></div><div class="codex-toolbar" data-draft-scope="codex-filter"><input id="codex-search" type="search" maxlength="${LIMITS.search}" placeholder="${L("Search the codex", "Cerca nel codex")}"><select id="codex-filter" aria-label="${m().codexCategory}"><option value="all">${labels.all}</option>${categoryOptions}</select></div>${composer}<div id="codex-results" class="codex-results">${entries || `<div class="empty">${L("No codex entries", "Nessuna voce nel codex")}</div>`}</div></section>`;
}

function applyCodexFilter(): void {
  const query = value("#codex-search").trim().toLowerCase();
  const category = value("#codex-filter") || "all";
  document.querySelectorAll<HTMLElement>("[data-codex-text]").forEach((entry) => {
    const categoryMatches = category === "all" || entry.dataset.codexCategory === category;
    const queryMatches = !query || entry.dataset.codexText?.includes(query);
    entry.hidden = !categoryMatches || !queryMatches;
  });
}

const narratorOnly = () => `<div class="empty">${L("Narrator only", "Solo per il narratore")}</div>`;

function npcView(): string {
  if (!narratorView()) return narratorOnly();
  const entries = room.npcs
    .slice()
    .reverse()
    .map((x) =>
      isEditing("npc", x.id)
        ? editorForm("npc", x.id, [
            { key: "name", label: L("Name", "Nome"), type: "text", value: x.name, max: LIMITS.npcName },
            { key: "traits", label: L("Traits", "Tratti"), type: "text", value: x.traits, max: LIMITS.npcField },
            { key: "motivation", label: L("Motivation", "Motivazione"), type: "text", value: x.motivation, max: LIMITS.npcField },
            { key: "secrets", label: L("Secrets (Narrator)", "Segreti (GM)"), type: "textarea", value: x.secrets, max: LIMITS.npcSecrets },
            { key: "status", label: L("Status", "Stato"), type: "text", value: x.status, max: LIMITS.npcField },
          ])
        : `<article class="npc-card-entry">${entryActions("npc", x.id, x.name, "data-delete-npc")}<div class="npc-head"><strong>${esc(x.name)}</strong><b>${esc(x.status || "—")}</b></div><p><b>${L("Traits", "Tratti")}:</b> ${esc(x.traits || "—")}</p><p><b>${L("Motivation", "Motivazione")}:</b> ${esc(x.motivation || "—")}</p><p><b>${L("Secrets", "Segreti")}:</b> ${esc(x.secrets || "—")}</p></article>`,
    )
    .join("");
  return `<section class="card npc-card"><div class="roadmap-heading"><h2>${L("NPC Manager", "Gestione PNG")}</h2></div><p class="notice privacy-notice">${t().hiddenNotice}</p>
<div class="npc-compose" data-draft-scope="npc"><input id="npc-name" maxlength="${LIMITS.npcName}" placeholder="${L("Name", "Nome")}"><input id="npc-traits" maxlength="${LIMITS.npcField}" placeholder="${L("Traits", "Tratti")}"><input id="npc-motivation" maxlength="${LIMITS.npcField}" placeholder="${L("Motivation", "Motivazione")}"><textarea id="npc-secrets" maxlength="${LIMITS.npcSecrets}" placeholder="${L("Secrets (Narrator)", "Segreti (GM)")}"></textarea><input id="npc-status" maxlength="${LIMITS.npcField}" placeholder="${L("Status", "Stato")}"><button type="button" id="add-npc" class="btn primary">${L("Add NPC", "Aggiungi PNG")}</button></div>
<div class="npc-grid">${entries || `<div class="empty">${L("No NPCs recorded", "Nessun PNG registrato")}</div>`}</div></section>`;
}

const fateStatusLabels = () => ({ open: L("Open", "Aperto"), progress: L("In progress", "In corso"), resolved: L("Resolved", "Risolto") });

function fateStatusOptions(selected: FateThread["status"]): string {
  const labels = fateStatusLabels();
  return FATE_STATUSES.map((status) => `<option value="${status}" ${status === selected ? "selected" : ""}>${labels[status]}</option>`).join("");
}

function fateView(): string {
  if (!narratorView()) return narratorOnly();
  const entries = room.fateThreads
    .slice()
    .reverse()
    .map((x) =>
      isEditing("fate", x.id)
        ? editorForm("fate", x.id, [
            { key: "title", label: L("Thread title", "Titolo"), type: "text", value: x.title, max: LIMITS.fateTitle },
            { key: "detail", label: L("Details", "Dettagli"), type: "textarea", value: x.detail, max: LIMITS.fateDetail },
            { key: "status", label: m().fateStatus, type: "select", value: x.status, options: FATE_STATUSES.map((s) => [s, fateStatusLabels()[s]] as const) },
            { key: "characters", label: L("Linked characters (comma-separated)", "Personaggi collegati (separati da virgole)"), type: "text", value: x.characters.join(", "), max: LIMITS.fateCharacters },
            { key: "scene", label: L("Linked scene", "Scena collegata"), type: "text", value: x.scene, max: LIMITS.fateScene },
          ])
        : `<article class="fate-entry status-${x.status}">${entryActions("fate", x.id, x.title, "data-delete-fate")}<div class="fate-head"><strong>${esc(x.title)}</strong><select data-fate-status="${x.id}" aria-label="${m().fateStatus}: ${esc(x.title)}">${fateStatusOptions(x.status)}</select></div><p>${esc(x.detail)}</p><small>${esc(x.characters.join(", ")) || "—"} · ${esc(x.scene || "—")}</small></article>`,
    )
    .join("");
  return `<section class="card fate-card"><div class="roadmap-heading"><h2>${L("Fate Thread Tracker", "Fili del destino")}</h2></div>
<div class="fate-compose" data-draft-scope="fate"><input id="fate-title" maxlength="${LIMITS.fateTitle}" placeholder="${L("Thread title", "Titolo")}"><textarea id="fate-detail" maxlength="${LIMITS.fateDetail}" placeholder="${L("Details", "Dettagli")}"></textarea><select id="fate-status" aria-label="${m().fateStatus}">${fateStatusOptions("open")}</select><input id="fate-characters" maxlength="${LIMITS.fateCharacters}" placeholder="${L("Linked characters", "Personaggi collegati")}"><input id="fate-scene" maxlength="${LIMITS.fateScene}" placeholder="${L("Linked scene", "Scena collegata")}"><button type="button" id="add-fate" class="btn primary">${L("Add thread", "Aggiungi filo")}</button></div>
<div class="fate-list">${entries || `<div class="empty">${L("No fate threads", "Nessun filo del destino")}</div>`}</div></section>`;
}

function relationsView(): string {
  const isGM = narratorView();
  const visible = room.relationships.filter((x) => isGM || !x.gmOnly).slice().reverse();
  const composer = isGM
    ? `<div class="relation-compose" data-draft-scope="relation"><input id="relation-from" maxlength="${LIMITS.relationName}" placeholder="${L("Character or NPC", "Personaggio o PNG")}"><input id="relation-to" maxlength="${LIMITS.relationName}" placeholder="${L("Related to", "Destinatario")}"><input id="relation-kind" maxlength="${LIMITS.relationKind}" placeholder="${L("Trust, rivalry, duty...", "Legame (fiducia, rivalità, debito...)")}"><input id="relation-strength" type="range" min="-3" max="3" value="0" aria-label="${m().relationStrength}"><label><input id="relation-gm-only" type="checkbox"> ${L("Hidden from players", "Nascosto ai giocatori")}</label><button type="button" id="add-relation" class="btn primary">${L("Add relation", "Aggiungi relazione")}</button></div>`
    : "";
  const entries = visible
    .map((x) =>
      isGM && isEditing("relation", x.id)
        ? editorForm("relation", x.id, [
            { key: "from", label: L("Character or NPC", "Personaggio o PNG"), type: "text", value: x.from, max: LIMITS.relationName },
            { key: "to", label: L("Related to", "Destinatario"), type: "text", value: x.to, max: LIMITS.relationName },
            { key: "kind", label: L("Trust, rivalry, duty...", "Legame (fiducia, rivalità, debito...)"), type: "text", value: x.kind, max: LIMITS.relationKind },
            { key: "strength", label: `${m().relationStrength} (−3 … +3)`, type: "range", value: x.strength, min: -3, max: 3 },
            { key: "gmOnly", label: L("Hidden from players", "Nascosto ai giocatori"), type: "checkbox", value: x.gmOnly },
          ])
        : `<article class="relationship-node${isGM ? " has-actions" : ""}"><div><strong>${esc(x.from)}</strong><span>${esc(x.kind || "—")}</span><strong>${esc(x.to)}</strong></div><b>${x.strength > 0 ? "+" : ""}${x.strength}</b>${x.gmOnly ? `<b class="codex-private">${L("Hidden", "Nascosto")}</b>` : ""}${isGM ? entryActions("relation", x.id, `${x.from} – ${x.to}`, "data-delete-relation") : ""}</article>`,
    )
    .join("");
  return `<section class="card relations-card"><div class="roadmap-heading"><h2>${L("Relationship Web", "Rete delle relazioni")}</h2></div>${composer}<div class="relationship-web">${entries || `<div class="empty">${L("No relationships recorded", "Nessuna relazione registrata")}</div>`}</div></section>`;
}

function recapView(): string {
  const isGM = narratorView();
  const keyEventsLabel = L("Key events", "Eventi chiave");
  const questionsLabel = L("Outstanding questions", "Domande aperte");
  const entries = room.recaps
    .slice()
    .reverse()
    .map((x) => {
      const time = `<time>${formatDate(x.createdAt, { dateStyle: "medium", timeStyle: "short" })}</time>`;
      if (isGM && isEditing("recap", x.id)) {
        return `<article class="recap-entry">${time}${editorForm("recap", x.id, [
          { key: "summary", label: L("Summary", "Riassunto"), type: "textarea", value: x.summary, max: LIMITS.recapSummary },
          { key: "keyEvents", label: `${keyEventsLabel} (${m().oneLine})`, type: "textarea", value: linesValue(x.keyEvents), max: 20 * (LIMITS.recapLine + 1) },
          { key: "questions", label: `${questionsLabel} (${m().oneLine})`, type: "textarea", value: linesValue(x.questions), max: 50 * (LIMITS.recapLine + 1) },
        ])}</article>`;
      }
      const list = (items: string[]) => (items.length ? `<ul>${items.map((v) => `<li>${esc(v)}</li>`).join("")}</ul>` : `<p class="muted">—</p>`);
      return `<article class="recap-entry">${isGM ? entryActions("recap", x.id, x.summary || formatDate(x.createdAt, { dateStyle: "medium" }), "data-delete-recap") : ""}${time}<p>${esc(x.summary)}</p><h3>${keyEventsLabel}</h3>${list(x.keyEvents)}<h3>${questionsLabel}</h3>${list(x.questions)}</article>`;
    })
    .join("");
  const actions = isGM
    ? `<div class="row">${room.recaps.length ? `<button type="button" id="clear-recaps" class="btn danger">${m().clearRecaps}</button>` : ""}<button type="button" id="generate-recap" class="btn primary">${L("Generate recap", "Genera riassunto")}</button></div>`
    : "";
  return `<section class="card recap-card"><div class="roadmap-heading"><h2>${L("Session Recaps", "Riassunti sessione")}</h2>${actions}</div><div class="recap-list">${entries || `<div class="empty">${L("No recaps generated", "Nessun riassunto generato")}</div>`}</div></section>`;
}

// ---- Story questionnaire and narrator brief ------------------------------------

function storyView(): string {
  return narratorView() ? storyBriefView() : storyFormView();
}

function storyFormView(): string {
  const c = storyCopy();
  const s = story;
  const select = (attr: string, label: string, current: number, levels: readonly string[], none: string) =>
    `<label class="story-field"><span>${label}</span><select ${attr}><option value="0">${none}</option>${levels.map((level, i) => `<option value="${i + 1}" ${current === i + 1 ? "selected" : ""}>${i + 1} · ${esc(level)}</option>`).join("")}</select></label>`;
  const genres = GENRES.map(
    (g) => `<label class="story-chip"><input type="checkbox" data-story-genre="${g}" ${s.genres.includes(g) ? "checked" : ""}> ${c.genres[g]}</label>`,
  ).join("");
  const scales = SCALES.map((k) => select(`data-story-scale="${k}"`, c.scales[k].label, s.scales[k], c.scales[k].levels, c.noPreference)).join("");
  const pillars = PILLARS.map((k) =>
    select(`data-story-pillar="${k}"`, `${c.pillars[k].label} <small>${c.pillars[k].hint}</small>`, s.pillars[k], c.pillarLevels, c.notAnsweredOption),
  ).join("");
  const format = `<label class="story-field"><span>${c.sections.format}</span><select id="story-format"><option value="">${c.noPreference}</option>${FORMATS.map((f) => `<option value="${f}" ${s.format === f ? "selected" : ""}>${c.formats[f]}</option>`).join("")}</select></label>`;
  const text = (field: StoryTextField) =>
    `<label class="story-field"><span>${c.fields[field].label}</span><textarea data-story-text="${field}" maxlength="${STORY_LIMITS[field]}" placeholder="${esc(c.fields[field].placeholder)}">${esc(s[field])}</textarea></label>`;
  const answered = hasAnswers(s);
  const status = answered ? esc(fill(OBR.isAvailable ? c.updated : c.savedLocal, { time: formatDate(s.updatedAt, { dateStyle: "medium", timeStyle: "short" }) })) : c.notAnswered;
  const section = (legend: string, body: string, hint = "") =>
    `<fieldset class="story-section"><legend>${legend}</legend>${hint ? `<p class="muted">${hint}</p>` : ""}${body}</fieldset>`;
  return `<section class="card story-card"><div class="roadmap-heading"><h2>${c.title}</h2>${answered ? `<button type="button" id="clear-story" class="btn danger">${c.clear}</button>` : ""}</div>
<p class="story-intro">${c.intro}</p><p class="notice privacy-notice">${c.privacy}</p><p class="story-status">${status}</p>
${section(c.sections.setting, `<div class="story-chips">${genres}</div>`, c.settingHint)}
${section(c.sections.feel, `<div class="story-grid">${scales}${format}</div>`)}
${section(c.sections.pillars, `<div class="story-grid">${pillars}</div>`, c.pillarsHint)}
${section(c.sections.story, `${text("heroArc")}${text("themes")}${text("inspirations")}`)}
${section(c.sections.safety, `<div class="story-grid">${text("lines")}${text("veils")}</div>`, c.safetyHint)}
${section(c.sections.notes, text("notes"))}</section>`;
}

type StoryResponseRow = { id: string; name: string; story: StoryAnswers; away: boolean };

/** Everyone connected, then players who have left but whose answers are kept in the room. */
function storyResponses(): StoryResponseRow[] {
  const ids = [self.id, ...party.filter((p) => p.id !== self.id).map((p) => p.id)];
  const present = ids.map((id, i) => ({ id, name: id === self.id ? hero.name || self.name : playerName(id, i), story: storyOf(id), away: false }));
  const away = Object.entries(storyArchive)
    .filter(([id]) => !ids.includes(id))
    .map(([id, e], i) => ({ id, name: e.name || playerName(id, ids.length + i), story: e.story, away: true }));
  return [...present, ...away];
}

function storyBriefView(): string {
  const c = storyCopy();
  const b = c.brief;
  const responses = storyResponses();
  const summary = summariseStories(responses);
  // The narrator usually has no questionnaire of their own, so they count only once they've answered.
  const counted = responses.filter((r) => !r.away && (r.id !== self.id || hasAnswers(r.story)));
  const answeredHere = counted.filter((r) => hasAnswers(r.story)).length;
  const waiting = counted.filter((r) => !hasAnswers(r.story)).map((r) => r.name);
  const away = responses.filter((r) => r.away);
  const saved = away.length
    ? `<p class="story-status">${b.saved} ${away.map((r) => `<span class="story-away">${esc(r.name)} <button type="button" class="link-button" data-story-forget="${esc(r.id)}">${b.forget}</button></span>`).join(" · ")}</p>`
    : "";
  const head = `<div class="roadmap-heading"><h2>${b.title}</h2>${summary.respondents ? `<button type="button" id="copy-brief" class="btn primary">${b.copy}</button>` : ""}</div><p class="story-intro">${b.intro}</p>
<p class="story-status">${esc(fill(b.respondents, { count: answeredHere, total: counted.length }))}${waiting.length ? ` ${esc(fill(b.waiting, { names: waiting.join(", ") }))}` : ""}</p>${saved}`;
  if (!summary.respondents) return `<section class="card story-card">${head}<div class="empty">${b.none}</div></section>`;
  const bar = (label: string, amount: number, max: number, detail: string, extra = "") =>
    `<div class="story-bar"><div class="story-bar-head"><span>${label}${extra}</span><small>${detail}</small></div><div class="story-meter" aria-hidden="true"><i style="width:${Math.round((amount / max) * 100)}%"></i></div></div>`;
  const genres = summary.genres.map((g) => bar(c.genres[g.genre], g.count, summary.respondents, String(g.count))).join("");
  const scales = summary.scales
    .map((s) =>
      bar(
        c.scales[s.scale].label,
        s.average,
        5,
        `${esc(levelLabel(c.scales[s.scale].levels, s.average))} · ${fill(b.average, { value: formatAverage(s.average, language), count: s.count })}`,
        s.split ? ` <b class="story-split">${b.split}</b>` : "",
      ),
    )
    .join("");
  const formats = summary.formats.map((f) => bar(c.formats[f.format], f.count, summary.respondents, String(f.count))).join("");
  const pillars = summary.pillars.map((p) => bar(c.pillars[p.pillar].label, p.average, 5, `${formatAverage(p.average, language)}/5`)).join("");
  const tags = (title: string, items: string[], kind: string) =>
    items.length ? `<p class="story-tags ${kind}"><b>${title}:</b> ${items.map((v) => `<span>${esc(v)}</span>`).join("")}</p>` : "";
  const focus = tags(b.focus, summary.pillars.filter((p) => p.average >= 3.5).map((p) => c.pillars[p.pillar].label), "focus");
  const downplay = tags(b.downplay, summary.pillars.filter((p) => p.average <= 2).map((p) => c.pillars[p.pillar].label), "downplay");
  const list = (items: string[]) => (items.length ? `<ul>${items.map((v) => `<li>${esc(v)}</li>`).join("")}</ul>` : `<p class="muted">${b.noLines}</p>`);
  const ideas = responses
    .filter((r) => hasAnswers(r.story))
    .map((r) => {
      const row = (label: string, v: string) => (v.trim() ? `<p><b>${label}:</b> ${esc(v.trim())}</p>` : "");
      const body = `${row(c.fields.heroArc.label, r.story.heroArc)}${row(c.fields.themes.label, r.story.themes)}${row(c.fields.inspirations.label, r.story.inspirations)}${row(c.fields.notes.label, r.story.notes)}`;
      if (!body) return "";
      const thread = r.story.heroArc.trim() ? `<button type="button" class="btn" data-story-thread="${esc(r.id)}">${b.addThread}</button>` : "";
      return `<article class="story-idea"><h4>${esc(r.away ? fill(b.away, { name: r.name }) : r.name)}</h4>${body}${thread}</article>`;
    })
    .join("");
  const advice = storyAdvice(summary, language);
  const fallback = briefFallback
    ? `<label class="story-field story-fallback"><span>${b.copyManual}</span><textarea id="brief-text" readonly>${esc(briefText(summary, language))}</textarea></label>`
    : "";
  return `<section class="card story-card story-brief">${head}${fallback}
${advice.length ? `<section class="story-advice"><h3>${b.suggestions}</h3><ul>${advice.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></section>` : ""}
<div class="story-brief-grid">${genres ? `<section><h3>${b.setting}</h3>${genres}</section>` : ""}${scales || formats ? `<section><h3>${b.feel}</h3>${scales}${formats ? `<h4>${b.format}</h4>${formats}` : ""}</section>` : ""}${pillars ? `<section><h3>${c.sections.pillars}</h3>${focus}${downplay}${pillars}</section>` : ""}<section class="story-safety"><h3>${b.safety}</h3><h4>${b.linesTitle}</h4>${list(summary.lines)}<h4>${b.veilsTitle}</h4>${list(summary.veils)}</section></div>
${ideas ? `<section><h3>${b.ideas}</h3><div class="story-ideas">${ideas}</div></section>` : ""}</section>`;
}

// ---- Narrator console ---------------------------------------------------------

/**
 * Categories that have hexagons on the sheet. The stored "trait" rule is kept for old
 * rooms but no longer applies: the rulebook hive has only qualities and abilities.
 */
const SHEET_CATEGORIES = CHARACTER_CATEGORIES.filter((category) => category !== "trait");

function creationRulesEditor(): string {
  const c = campaignCopy();
  const sections = SHEET_CATEGORIES.map((category) => {
    const rule = campaign.creationRules[category];
    const mode = (v: CharacterRule["mode"], label: string) => `<option value="${v}" ${rule.mode === v ? "selected" : ""}>${label}</option>`;
    return `<section class="creation-rule"><label for="rule-mode-${category}">${categoryLabel(category)}</label><select id="rule-mode-${category}" data-rule-mode="${category}" aria-label="${c.ruleMode}: ${categoryLabel(category)}">${mode("open", c.open)}${mode("suggestions", c.suggestions)}${mode("restricted", c.restricted)}</select><label for="rule-options-${category}">${c.optionsLabel}</label><textarea id="rule-options-${category}" data-rule-options="${category}" rows="3" maxlength="1620" placeholder="${c.optionsPlaceholder}">${esc(rule.options.join("\n"))}</textarea><details class="option-import" data-key="import-${category}"><summary>${c.importOptions}</summary><p>${c.importHelp}</p><textarea data-import-text="${category}" rows="3" maxlength="100000" aria-label="${c.importOptions}: ${categoryLabel(category)}" placeholder="${c.importPlaceholder}"></textarea><button type="button" class="btn" data-import-paste="${category}">${c.importPasted}</button><label for="rule-import-file-${category}">${c.importFile}</label><input id="rule-import-file-${category}" data-import-file="${category}" type="file" accept=".txt,.csv,text/plain,text/csv"><small data-import-status="${category}" role="status" aria-live="polite"></small></details></section>`;
  }).join("");
  return `<details class="creation-rules" data-key="creation-rules" data-draft-scope="creation-rules"><summary>${c.creation}</summary><p class="creation-rules-note">${c.creationHelp}</p><div class="creation-rule-grid">${sections}</div><div class="row"><button type="button" id="save-creation-rules" class="btn primary">${c.saveRules}</button><button type="button" id="reset-creation-rules" class="btn danger">${m().resetRules}</button></div></details>`;
}

function storageMeter(): string {
  const used = currentRoomBytes();
  const label = fill(m().storageOf, { used: (used / 1024).toFixed(1), total: ROOM_METADATA_LIMIT / 1024 });
  return `<div class="storage-meter"><b id="storage-label">${m().storageUsage}</b><meter min="0" max="${ROOM_METADATA_LIMIT}" low="${ROOM_METADATA_LIMIT * 0.7}" high="${ROOM_METADATA_LIMIT * 0.9}" optimum="0" value="${Math.min(used, ROOM_METADATA_LIMIT)}" aria-labelledby="storage-label"></meter><span>${label}</span></div>`;
}

function gmView(): string {
  if (!narratorView()) return narratorOnly();
  const c = t();
  const a = room.active;
  const players = [{ id: self.id, name: self.name }, ...party.filter((p) => p.id !== self.id).map((p) => ({ id: p.id, name: p.name }))];
  const cards = players
    .map((p) => {
      const h = heroOf(p.id);
      const st = room.heroStatuses[p.id] ?? { outOfScene: false, gmNote: "" };
      const counts = room.misfortuneTokens[p.id] ?? [0, 0, 0, 0];
      const isSelf = p.id === self.id;
      const pid = esc(p.id);
      const mis = h.misfortunes
        .map(
          (x, i) =>
            `<div class="gm-misfortune"><input data-misfortune-text="${pid}:${i}" maxlength="${LIMITS.misfortune}" value="${esc(x.label)}" placeholder="${L("Misfortune", "Sventura")}" ${isSelf ? "" : `readonly title="${esc(m().misfortuneReadonly)}"`}><div class="misfortune-counter"><button type="button" data-misfortune-delta="${pid}:${i}:-1" aria-label="${m().removeToken}">−</button><b>${counts[i] || 0} N</b><button type="button" data-misfortune-delta="${pid}:${i}:1" aria-label="${m().addToken}">+</button><button type="button" data-trigger-misfortune="${pid}:${i}" ${!x.label ? "disabled" : ""}>${L("Inflict", "Infliggi")}</button></div></div>`,
        )
        .join("");
      const avatar = h.image ? `<img src="${esc(h.image)}" alt="">` : `<div class="gm-avatar">${esc((h.name || p.name || "?").slice(0, 1))}</div>`;
      return `<article class="gm-hero-card ${st.outOfScene ? "out" : ""}">${avatar}<div><strong>${esc(h.name || p.name || c.hero)}</strong><small>${esc(h.archetype || "—")}</small><small>${h.misfortunes.filter((x) => x.label).length} ${L("misfortunes", "sventure")}</small></div><label><input type="checkbox" data-scene-status="${pid}" ${st.outOfScene ? "checked" : ""}> ${L("Out of scene", "Fuori scena")}</label><details class="gm-misfortune-panel" data-key="misfortunes-${pid}"><summary>${L("Misfortune controls", "Controlli sventure")}</summary>${mis}</details><textarea data-gm-note="${pid}" maxlength="${LIMITS.gmNote}" placeholder="${L("Narrator note", "Nota del narratore")}">${esc(st.gmNote)}</textarea></article>`;
    })
    .join("");
  const complications = room.complications
    .map((x) =>
      isEditing("complication", x.id)
        ? editorForm("complication", x.id, [{ key: "text", label: L("Complication", "Complicazione"), type: "text", value: x.text, max: LIMITS.complication }])
        : `<div class="complication ${x.spent ? "spent" : ""}"><label><input type="checkbox" data-spend-complication="${x.id}" ${x.spent ? "checked" : ""}> ${esc(x.text)}</label>${entryActions("complication", x.id, x.text, "data-delete-complication")}</div>`,
    )
    .join("");
  const composer = a
    ? `<p><strong>${esc(a.playerName)}</strong>: ${esc(a.action)}</p><div class="gm-numbers"><label>${m().difficulty}<input id="gm-difficulty" type="number" inputmode="numeric" step="1" min="0" max="8" value="${a.difficulty}"></label><label>${m().danger}<input id="gm-danger" type="number" inputmode="numeric" step="1" min="1" max="4" value="${a.danger}"></label></div><label class="gm-check"><input id="gm-crucial" type="checkbox" ${a.crucial ? "checked" : ""}> ${m().crucial}</label><label class="gm-check"><input id="gm-locked" type="checkbox" ${a.locked ? "checked" : ""}> ${L("Test locked", "Prova bloccata")}</label><button type="button" id="gm-save-test" class="btn primary full">${L("Update test", "Aggiorna prova")}</button>`
    : `<div class="empty">${L("No active test", "Nessuna prova attiva")}</div>`;
  return `<section class="card gm-console"><h2>${L("Narrator console", "Console narratore")}</h2><p class="notice privacy-notice">${c.hiddenNotice}</p>${storageMeter()}
<div class="campaign-dashboard"><div><b>${L("Session", "Sessione")}</b><input id="session-number" type="number" inputmode="numeric" step="1" min="1" max="9999" value="${room.sessionNumber}" aria-label="${L("Session", "Sessione")}"></div><div><b>${L("Active scene", "Scena attiva")}</b><input id="active-scene" maxlength="${LIMITS.activeScene}" value="${esc(room.activeScene)}" placeholder="${L("Scene title", "Titolo della scena")}"></div><div><b>${L("Active threads", "Fili attivi")}</b><span>${room.fateThreads.filter((x) => x.status !== "resolved").length}</span></div><div><b>${L("NPCs", "PNG in gioco")}</b><span>${room.npcs.length}</span></div><div><b>${L("Recent events", "Eventi recenti")}</b><span>${room.timeline.filter((x) => x.shared).length}</span></div></div>
<div class="gm-grid"><section><h3>${L("Test composer", "Compositore della prova")}</h3>${composer}</section>
<section><h3>${L("Complications", "Complicazioni")} <span class="pool-badge">${room.complicationPool}</span></h3><div class="complication-entry" data-draft-scope="complication"><input id="new-complication" maxlength="${LIMITS.complication}" placeholder="${L("Describe a complication", "Descrivi una complicazione")}"><button type="button" id="add-complication" class="btn" aria-label="${m().addComplication}">+</button></div><div class="complication-list">${complications || `<div class="empty">${L("No complications", "Nessuna complicazione")}</div>`}</div><div class="pool-controls"><button type="button" data-pool="-1" class="btn" aria-label="${m().poolDecrease}">− N</button><button type="button" data-pool="1" class="btn" aria-label="${m().poolIncrease}">+ N</button><button type="button" id="reset-pool" class="btn danger" ${room.complicationPool ? "" : "disabled"}>${m().resetPool}</button></div></section></div>
<section><h3>${L("Party dashboard", "Panoramica eroi")}</h3><div class="gm-party">${cards}</div></section>${creationRulesEditor()}</section>`;
}

// ---- Character option import (narrator) ----------------------------------------

function isCharacterCategory(v: string | undefined): v is CharacterCategory {
  return CHARACTER_CATEGORIES.some((category) => category === v);
}

function setCharacterImportStatus(category: CharacterCategory, message: string): void {
  const status = document.querySelector<HTMLElement>(`[data-import-status="${category}"]`);
  if (status) status.textContent = message;
}

function importCharacterOptions(category: CharacterCategory, source: string): boolean {
  const c = campaignCopy();
  const target = document.querySelector<HTMLTextAreaElement>(`[data-rule-options="${category}"]`);
  if (!target) return false;
  if (source.length > 100000) {
    setCharacterImportStatus(category, c.importTooLarge);
    return false;
  }
  const result = mergeCharacterOptions(target.value, source);
  if (!result.ok) {
    setCharacterImportStatus(category, result.reason === "empty" ? c.importEmpty : c.importInvalid);
    return false;
  }
  target.value = result.options.join("\n");
  target.dispatchEvent(new Event("input", { bubbles: true })); // keep the draft in sync
  setCharacterImportStatus(category, result.added ? c.importAdded.replace("{count}", String(result.added)) : c.importDuplicates);
  return true;
}

// ---- Images and hero files ----------------------------------------------------

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Invalid image"));
    img.src = url;
  });
}

/** Resizes and re-encodes a portrait until it is small enough to share. */
async function imageData(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    for (const [max, quality] of [
      [320, 0.72],
      [320, 0.6],
      [256, 0.6],
      [200, 0.5],
    ] as const) {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= IMAGE_TARGET_CHARS) return data;
    }
    throw new Error("too-large");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function exportHero(): void {
  const payload = JSON.stringify({ format: HERO_FILE_FORMAT, version: 1, hero }, null, 2);
  const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
  const link = document.createElement("a");
  const slug = hero.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  link.href = url;
  link.download = `${slug || "hero"}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function readHeroFile(file: File): Promise<Hero | null> {
  if (file.size > 500_000) return null;
  try {
    const parsed: unknown = JSON.parse(await file.text());
    const record = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
    if (!record || record.format !== HERO_FILE_FORMAT || !record.hero) return null;
    return normaliseHero(record.hero);
  } catch {
    return null;
  }
}

// ---- Event binding ------------------------------------------------------------

function on<E extends Element>(selector: string, type: string, handler: (el: E, event: Event) => void): void {
  document.querySelectorAll<E>(selector).forEach((el) => el.addEventListener(type, (event) => handler(el, event)));
}

async function performMove(traitId: string, slot: number): Promise<void> {
  movingTrait = null;
  dragged = null;
  const result = moveTrait(hero.traits, traitId, slot, campaign.creationRules);
  if (!result.ok) {
    if (result.reason === "not-allowed") toastError(campaignCopy().invalidChoice);
    render();
    return;
  }
  hero.traits = result.traits;
  await saveHero();
}

async function commitTraitEdit(traitId: string, raw: string): Promise<void> {
  if (editingTrait !== traitId) return;
  editingTrait = null;
  const trait = hero.traits.find((z) => z.id === traitId);
  if (!trait) return render();
  const rule = campaign.creationRules[SLOTS[trait.slot].kind];
  const text = clip(raw, LIMITS.trait);
  if (!text) {
    hero.traits = hero.traits.filter((z) => z.id !== traitId);
    await saveHero();
    return;
  }
  if (text === trait.label) return render();
  if (!isAllowedOption(rule, text)) {
    toastError(campaignCopy().invalidChoice);
    return render();
  }
  trait.label = canonicalOption(rule, text);
  await saveHero();
}

function bindHeroSheet(): void {
  const heroFields: Array<[string, "name" | "risk" | "notes1" | "notes2" | "archetype", number]> = [
    ["#name", "name", LIMITS.heroName],
    ["#risk", "risk", LIMITS.risk],
    ["#notes1", "notes1", LIMITS.notes],
    ["#notes2", "notes2", LIMITS.notes],
    ["#archetype", "archetype", LIMITS.archetype],
  ];
  for (const [selector, key, max] of heroFields) {
    on<HTMLInputElement>(selector, "change", async (el) => {
      if (el.disabled) return;
      const text = el.value.slice(0, max);
      if (key === "archetype" && text && !isAllowedOption(campaign.creationRules.archetype, text)) return toastError(campaignCopy().invalidChoice);
      hero[key] = key === "archetype" ? canonicalOption(campaign.creationRules.archetype, text.trim()) : text;
      await saveHero();
    });
  }
  on<HTMLTextAreaElement>("[data-misfortune]", "change", async (el) => {
    const index = Number(el.dataset.misfortune);
    if (!hero.misfortunes[index] || el.disabled) return;
    hero.misfortunes[index].label = el.value.slice(0, LIMITS.misfortune);
    await saveHero();
  });
  on<HTMLInputElement>("#adrenaline", "change", async (el) => {
    hero.adrenaline = el.checked;
    await saveHero();
  });
  on<HTMLInputElement>("#confusion", "change", async (el) => {
    hero.confusion = el.checked;
    await saveHero();
  });
  on<HTMLButtonElement>("[data-player]", "click", (el) => {
    selectedPlayerId = el.dataset.player!;
    movingTrait = null;
    editingTrait = null;
    render();
  });
  on<HTMLInputElement>("#character-image", "change", async (el) => {
    const file = el.files?.[0];
    if (!file) return;
    try {
      hero.image = await imageData(file);
      await saveHero();
    } catch (error) {
      toastError(error instanceof Error && error.message === "too-large" ? m().imageTooLarge : m().imageError);
    }
  });
  on("#remove-image", "click", async () => {
    hero.image = "";
    await saveHero();
  });
  on("#add-growth", "click", async (el) => {
    const trait = clip(value("#growth-trait"), LIMITS.growthTrait);
    const moment = clip(value("#growth-moment"), LIMITS.growthMoment);
    if (!trait && !moment) return;
    hero.growth = [...hero.growth, { id: uid(), moment: moment || trait, trait, session: `${L("Session", "Sessione")} ${room.sessionNumber}`, createdAt: now() }].slice(-50);
    clearDrafts(el.closest("[data-draft-scope]"));
    await saveHero();
  });
  on("#export-hero", "click", () => exportHero());
  on<HTMLInputElement>("#import-hero", "change", async (el) => {
    const file = el.files?.[0];
    el.value = "";
    if (!file) return;
    const imported = await readHeroFile(file);
    if (!imported) return toastError(m().importHeroError);
    pendingHeroImport = imported;
    render();
  });
  on("#cancel-hero-import", "click", () => {
    pendingHeroImport = null;
    render();
  });
  const confirmImport = document.querySelector<HTMLButtonElement>("#confirm-hero-import");
  if (confirmImport) {
    confirmByRepeat(confirmImport, m().confirmImport, async () => {
      if (!pendingHeroImport) return;
      hero = { ...pendingHeroImport };
      pendingHeroImport = null;
      notify(m().importHeroDone, "info", closeLabel());
      await saveHero();
    });
  }

  // Traits: add, edit in place, drag-and-drop and tap-to-move.
  on<HTMLSelectElement>("#trait-kind", "change", (el) => {
    if (el.value === "ability" || el.value === "quality") {
      traitCategory = el.value;
      render();
    }
  });
  on("#add-trait", "click", async (el) => {
    const label = clip(value("#new-trait"), LIMITS.trait);
    const slot = firstFreeSlot(hero.traits, traitCategory);
    const rule = campaign.creationRules[traitCategory];
    if (!label || slot < 0) return;
    if (!isAllowedOption(rule, label)) return toastError(campaignCopy().invalidChoice);
    hero.traits.push({ id: uid(), label: canonicalOption(rule, label), slot });
    clearDrafts(el.closest("[data-draft-scope]"));
    await saveHero();
  });
  on<HTMLButtonElement>("[data-edit]", "click", (el, e) => {
    e.stopPropagation();
    editingTrait = el.dataset.edit!;
    movingTrait = null;
    render();
    document.querySelector<HTMLElement>(`[data-trait-edit="${editingTrait}"]`)?.focus();
  });
  on<HTMLInputElement | HTMLSelectElement>("[data-trait-edit]", "keydown", (el, e) => {
    const key = (e as KeyboardEvent).key;
    if (key === "Enter") {
      e.preventDefault();
      void commitTraitEdit(el.dataset.traitEdit!, el.value);
    } else if (key === "Escape") {
      e.preventDefault();
      editingTrait = null;
      forgetDraft(el);
      render();
    }
  });
  on<HTMLInputElement | HTMLSelectElement>("[data-trait-edit]", "change", (el) => void commitTraitEdit(el.dataset.traitEdit!, el.value));
  on<HTMLInputElement | HTMLSelectElement>("[data-trait-edit]", "blur", (el) => void commitTraitEdit(el.dataset.traitEdit!, el.value));
  on("#cancel-move", "click", () => {
    movingTrait = null;
    render();
  });
  on<HTMLElement>("[data-trait]", "dragstart", (el, e) => {
    dragged = el.dataset.trait!;
    (e as DragEvent).dataTransfer!.effectAllowed = "move";
  });
  on<HTMLElement>(".sheet-card .editable [data-slot]", "dragover", (_el, e) => e.preventDefault());
  on<HTMLElement>(".sheet-card .editable [data-slot]", "drop", (el, e) => {
    e.preventDefault();
    if (dragged) void performMove(dragged, Number(el.dataset.slot));
  });
  const activateCell = (el: HTMLElement) => {
    const slot = Number(el.dataset.slot);
    const occupant = hero.traits.find((trait) => trait.slot === slot);
    if (movingTrait) {
      if (occupant?.id === movingTrait) {
        movingTrait = null;
        render();
      } else void performMove(movingTrait, slot);
    } else if (occupant) {
      movingTrait = occupant.id;
      render();
      document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)?.focus();
    }
  };
  on<HTMLElement>(".sheet-card .editable [data-slot]", "click", (el, e) => {
    if ((e.target as Element).closest("button,input,select,textarea")) return;
    activateCell(el);
  });
  on<HTMLElement>(".sheet-card .editable [data-slot]", "keydown", (el, e) => {
    const key = (e as KeyboardEvent).key;
    if ((e.target as Element) !== el) return;
    if (key === "Enter" || key === " ") {
      e.preventDefault();
      activateCell(el);
    } else if (key === "Escape" && movingTrait) {
      movingTrait = null;
      render();
    }
  });
}

function bindTest(): void {
  on("#publish", "click", async (el) => {
    const input = parseTestInput({ action: value("#action"), positive: value("#positive"), negative: value("#negative"), drawCount: value("#draw-count") });
    if (!input) return toastError(t().invalid);
    const isGM = canNarrate();
    const ok = await updateRoom((r) => {
      const previous = r.active;
      if (!canShareTest(previous, self.id, isGM)) {
        toastError(fill(m().testBusy, { name: previous?.playerName || t().hero }));
        return false;
      }
      // Updating your own unrevealed test keeps the narrator's settings for it.
      const keep = previous && !previous.revealed && previous.playerId === self.id ? previous : undefined;
      const playerName = hero.name || self.name;
      r.active = {
        testId: uid(),
        revealed: false,
        playerId: self.id,
        playerName,
        ...input,
        difficulty: keep?.difficulty ?? input.negative,
        danger: keep?.danger ?? 1,
        crucial: keep?.crucial ?? false,
        locked: keep?.locked ?? false,
      };
      r.timeline.push(event("test", L("Test shared", "Prova condivisa"), input.action, playerName));
    });
    if (ok) {
      setPrivateDraw(null);
      clearDrafts(el.closest("[data-draft-scope]"));
      render();
    }
  });
  on("#clear", "click", async () => {
    const ok = await updateRoom((r) => {
      if (!canClearTest(r.active, self.id, canNarrate())) return false;
      delete r.active;
    });
    if (ok) setPrivateDraw(null);
  });
  on("#draw", "click", () => {
    const a = room.active;
    if (!canDraw(a, self.id, canNarrate()) || !a) return;
    if (privateDraw && privateDraw.testId === a.testId) return; // one private draw per test
    setPrivateDraw({ ...a, id: uid(), tokens: drawTokens(a, randomIndex), revealedAt: now() });
    render();
  });
  on("#reveal", "click", async () => {
    const draw = privateDraw;
    if (!draw) return;
    const positives = draw.tokens.filter((x) => x === "positive").length;
    const negatives = draw.tokens.length - positives;
    let stale = false;
    const ok = await updateRoom((r) => {
      if (!r.active || r.active.testId !== draw.testId || r.active.revealed) {
        stale = true;
        return false;
      }
      r.active.revealed = true;
      r.history.push({ ...draw, revealed: true, revealedAt: now() });
      r.complicationPool = Math.min(999, r.complicationPool + negatives);
      r.timeline.push(event("draw", L("Draw revealed", "Estrazione rivelata"), `P ${positives} / N ${negatives} · ${draw.action}`, draw.playerName));
    });
    if (ok || stale) setPrivateDraw(null);
    if (stale) {
      toastError(L("The test changed before you revealed. Draw again for the current test.", "La prova è cambiata prima della rivelazione. Estrai di nuovo per la prova attuale."));
      render();
    }
  });
}

function bindTimelineAndCodex(): void {
  on("#add-timeline-note", "click", async (el) => {
    const title = clip(value("#timeline-title"), LIMITS.timelineTitle);
    if (!title || !canNarrate()) return;
    const detail = clip(value("#timeline-detail"), LIMITS.timelineDetail);
    const shared = checked("#timeline-shared");
    const scope = el.closest("[data-draft-scope]");
    if (await updateRoom((r) => void r.timeline.push(event("note", title, detail, self.name, shared)))) {
      clearDrafts(scope);
      render();
    }
  });
  const clearTimeline = document.querySelector<HTMLButtonElement>("#clear-timeline");
  if (clearTimeline) confirmByRepeat(clearTimeline, m().confirmClear, () => void updateRoom((r) => void (r.timeline = [])));
  on<HTMLButtonElement>("[data-delete-event]", "click", (el) => void updateRoom((r) => void (r.timeline = r.timeline.filter((x) => x.id !== el.dataset.deleteEvent))));
  on<HTMLButtonElement>("[data-timeline-filter]", "click", (el) => {
    timelineFilter = el.dataset.timelineFilter!;
    render();
  });

  on("#add-codex-entry", "click", async (el) => {
    if (!canNarrate()) return;
    const title = clip(value("#codex-title"), LIMITS.codexTitle);
    if (!title) return;
    const category = value("#codex-category") as CodexCategory;
    const detail = clip(value("#codex-detail"), LIMITS.codexDetail);
    const gmOnly = checked("#codex-gm-only");
    const scope = el.closest("[data-draft-scope]");
    if (await updateRoom((r) => void r.codex.push({ id: uid(), category, title, detail, gmOnly, updatedAt: now() }))) {
      clearDrafts(scope);
      render();
    }
  });
  on<HTMLButtonElement>("[data-delete-codex]", "click", (el) => {
    if (canNarrate()) void updateRoom((r) => void (r.codex = r.codex.filter((x) => x.id !== el.dataset.deleteCodex)));
  });
  on("#codex-search", "input", () => applyCodexFilter());
  on("#codex-filter", "change", () => applyCodexFilter());
}

function bindCampaignTools(): void {
  on("#add-npc", "click", async (el) => {
    if (!canNarrate()) return;
    const name = clip(value("#npc-name"), LIMITS.npcName);
    if (!name) return;
    const npc = {
      id: uid(),
      name,
      portrait: "",
      traits: clip(value("#npc-traits"), LIMITS.npcField),
      motivation: clip(value("#npc-motivation"), LIMITS.npcField),
      secrets: clip(value("#npc-secrets"), LIMITS.npcSecrets),
      status: clip(value("#npc-status"), LIMITS.npcField),
      gmOnly: true,
      updatedAt: now(),
    };
    const scope = el.closest("[data-draft-scope]");
    if (await updateRoom((r) => void r.npcs.push(npc))) {
      clearDrafts(scope);
      render();
    }
  });
  on<HTMLButtonElement>("[data-delete-npc]", "click", (el) => void updateRoom((r) => void (r.npcs = r.npcs.filter((x) => x.id !== el.dataset.deleteNpc))));

  on("#add-fate", "click", async (el) => {
    if (!canNarrate()) return;
    const title = clip(value("#fate-title"), LIMITS.fateTitle);
    if (!title) return;
    const status = FATE_STATUSES.find((s) => s === value("#fate-status")) ?? "open";
    const thread: FateThread = {
      id: uid(),
      title,
      detail: clip(value("#fate-detail"), LIMITS.fateDetail),
      status,
      characters: clip(value("#fate-characters"), LIMITS.fateCharacters).split(",").map((v) => v.trim()).filter(Boolean).slice(0, 20),
      scene: clip(value("#fate-scene"), LIMITS.fateScene),
      updatedAt: now(),
    };
    const scope = el.closest("[data-draft-scope]");
    if (await updateRoom((r) => void r.fateThreads.push(thread))) {
      clearDrafts(scope);
      render();
    }
  });
  on<HTMLSelectElement>("[data-fate-status]", "change", (el) => {
    const status = FATE_STATUSES.find((s) => s === el.value);
    if (!status) return;
    void updateRoom((r) => {
      const thread = r.fateThreads.find((x) => x.id === el.dataset.fateStatus);
      if (!thread) return false;
      thread.status = status;
      thread.updatedAt = now();
    });
  });
  on<HTMLButtonElement>("[data-delete-fate]", "click", (el) => void updateRoom((r) => void (r.fateThreads = r.fateThreads.filter((x) => x.id !== el.dataset.deleteFate))));

  on("#add-relation", "click", async (el) => {
    if (!canNarrate()) return;
    const from = clip(value("#relation-from"), LIMITS.relationName);
    const to = clip(value("#relation-to"), LIMITS.relationName);
    if (!from || !to) return;
    const relation = {
      id: uid(),
      from,
      to,
      kind: clip(value("#relation-kind"), LIMITS.relationKind),
      strength: Math.max(-3, Math.min(3, Math.trunc(Number(value("#relation-strength"))) || 0)),
      gmOnly: checked("#relation-gm-only"),
      updatedAt: now(),
    };
    const scope = el.closest("[data-draft-scope]");
    if (await updateRoom((r) => void r.relationships.push(relation))) {
      clearDrafts(scope);
      render();
    }
  });
  on<HTMLButtonElement>("[data-delete-relation]", "click", (el) => void updateRoom((r) => void (r.relationships = r.relationships.filter((x) => x.id !== el.dataset.deleteRelation))));

  on("#generate-recap", "click", () => {
    if (!canNarrate()) return;
    void updateRoom((r) => {
      const keyEvents = r.timeline
        .filter((x) => x.shared)
        .slice(-12)
        .reverse()
        .map((x) => (x.detail ? `${x.title}: ${x.detail}` : x.title))
        .slice(0, 5);
      const questions = r.fateThreads.filter((x) => x.status !== "resolved").map((x) => x.title);
      const session = `${L("Session", "Sessione")} ${r.sessionNumber}`;
      const summary = r.activeScene ? `${session} — ${r.activeScene}.` : `${session}.`;
      r.recaps.push({ id: uid(), summary, keyEvents, questions, createdAt: now() });
    });
  });
}

function bindNarratorConsole(): void {
  on<HTMLInputElement>("#session-number", "change", (el) => {
    const n = Math.trunc(Number(el.value));
    if (!Number.isFinite(n) || n < 1 || n > 9999) return toastError(L("Session must be a whole number from 1 to 9999.", "La sessione deve essere un numero intero da 1 a 9999."));
    void updateRoom((r) => void (r.sessionNumber = n));
  });
  on<HTMLInputElement>("#active-scene", "change", (el) => {
    const scene = clip(el.value, LIMITS.activeScene);
    void updateRoom((r) => void (r.activeScene = scene));
  });
  on("#gm-save-test", "click", async () => {
    const settings = parseNarratorSettings({ difficulty: value("#gm-difficulty"), danger: value("#gm-danger") });
    if (!settings) return toastError(m().invalidNarrator);
    const crucial = checked("#gm-crucial");
    const locked = checked("#gm-locked");
    await updateRoom((r) => {
      const a = r.active;
      if (!a) return false;
      if (a.positive + settings.difficulty < 1) {
        toastError(t().invalid);
        return false;
      }
      const bagChanged = a.negative !== settings.difficulty;
      a.difficulty = settings.difficulty;
      a.negative = settings.difficulty;
      a.danger = settings.danger;
      a.crucial = crucial;
      a.locked = locked;
      a.drawCount = Math.max(1, Math.min(a.drawCount, a.positive + a.negative, 4));
      if (bagChanged) a.testId = uid(); // a private draw from the old bag is no longer valid
    });
  });
  on("#add-complication", "click", async (el) => {
    const text = clip(value("#new-complication"), LIMITS.complication);
    if (!text) return;
    const scope = el.closest("[data-draft-scope]");
    const ok = await updateRoom((r) => {
      r.complications.push({ id: uid(), text, spent: false, createdAt: now() });
      r.timeline.push(event("complication", L("Complication added", "Complicazione aggiunta"), text));
    });
    if (ok) {
      clearDrafts(scope);
      render();
    }
  });
  on<HTMLInputElement>("[data-spend-complication]", "change", (el) => {
    void updateRoom((r) => {
      const item = r.complications.find((x) => x.id === el.dataset.spendComplication);
      if (!item) return false;
      item.spent = el.checked;
    });
  });
  on<HTMLButtonElement>("[data-delete-complication]", "click", (el) => void updateRoom((r) => void (r.complications = r.complications.filter((x) => x.id !== el.dataset.deleteComplication))));
  on<HTMLButtonElement>("[data-pool]", "click", (el) => {
    const delta = Number(el.dataset.pool);
    void updateRoom((r) => void (r.complicationPool = Math.max(0, Math.min(999, r.complicationPool + delta))));
  });
  on<HTMLInputElement>("[data-scene-status]", "change", (el) => {
    const id = el.dataset.sceneStatus!;
    const outOfScene = el.checked;
    const target = party.find((p) => p.id === id);
    const name = heroOf(id).name || target?.name || (id === self.id ? self.name : t().hero);
    void updateRoom((r) => {
      r.heroStatuses[id] = { ...(r.heroStatuses[id] ?? { gmNote: "" }), outOfScene };
      r.timeline.push(event("scene", outOfScene ? L("Left the scene", "Fuori scena") : L("Returned to the scene", "Rientra in scena"), name));
    });
  });
  on<HTMLTextAreaElement>("[data-gm-note]", "change", (el) => {
    const id = el.dataset.gmNote!;
    const gmNote = el.value.slice(0, LIMITS.gmNote);
    void updateRoom((r) => void (r.heroStatuses[id] = { ...(r.heroStatuses[id] ?? { outOfScene: false }), gmNote }));
  });
  on<HTMLInputElement>("[data-misfortune-text]", "change", async (el) => {
    const [playerId, indexText] = el.dataset.misfortuneText!.split(":");
    const index = Number(indexText);
    if (playerId !== self.id || !hero.misfortunes[index]) return;
    hero.misfortunes[index].label = el.value.slice(0, LIMITS.misfortune);
    await saveHero();
  });
  on<HTMLButtonElement>("[data-misfortune-delta]", "click", (el) => {
    const [playerId, indexText, deltaText] = el.dataset.misfortuneDelta!.split(":");
    const index = Number(indexText);
    const delta = Number(deltaText);
    void updateRoom((r) => {
      const counts = [...(r.misfortuneTokens[playerId] ?? [0, 0, 0, 0])];
      counts[index] = Math.max(0, Math.min(99, (counts[index] || 0) + delta));
      r.misfortuneTokens[playerId] = counts;
    });
  });
  on<HTMLButtonElement>("[data-trigger-misfortune]", "click", (el) => {
    const [playerId, indexText] = el.dataset.triggerMisfortune!.split(":");
    const index = Number(indexText);
    const target = heroOf(playerId);
    const misfortune = target.misfortunes[index];
    if (!misfortune?.label) return;
    void updateRoom((r) => {
      const counts = [...(r.misfortuneTokens[playerId] ?? [0, 0, 0, 0])];
      const used = Math.max(1, counts[index] || 0);
      counts[index] = 0;
      r.misfortuneTokens[playerId] = counts;
      r.timeline.push(event("complication", L("Misfortune inflicted", "Sventura inflitta"), `${target.name || t().hero}: ${misfortune.label} (${used} N)`));
    });
  });

  // Character creation rules.
  on<HTMLButtonElement>("[data-import-paste]", "click", (button) => {
    const category = button.dataset.importPaste;
    if (!isCharacterCategory(category)) return;
    const source = document.querySelector<HTMLTextAreaElement>(`[data-import-text="${category}"]`);
    if (source && importCharacterOptions(category, source.value)) {
      source.value = "";
      forgetDraft(source);
    }
  });
  on<HTMLInputElement>("[data-import-file]", "change", async (input) => {
    const category = input.dataset.importFile;
    const file = input.files?.[0];
    input.value = "";
    if (!isCharacterCategory(category) || !file) return;
    if (file.size > 100000) return setCharacterImportStatus(category, campaignCopy().importFileTooLarge);
    try {
      importCharacterOptions(category, await file.text());
    } catch (error) {
      console.error("Unable to read character option file", error);
      setCharacterImportStatus(category, campaignCopy().importReadError);
    }
  });
  on("#save-creation-rules", "click", async (el) => {
    if (!canNarrate()) return;
    const creationRules = { ...campaign.creationRules };
    for (const category of SHEET_CATEGORIES) {
      const mode = value(`[data-rule-mode="${category}"]`);
      const options = value(`[data-rule-options="${category}"]`).split(/\r?\n/).map((option) => option.trim()).filter(Boolean);
      const unique = options.filter((option, index, list) => list.findIndex((v) => v.toLocaleLowerCase() === option.toLocaleLowerCase()) === index);
      if (options.length > 20 || unique.some((option) => option.length > 80) || options.length !== unique.length) return toastError(campaignCopy().invalidRules);
      if (mode !== "open" && mode !== "suggestions" && mode !== "restricted") return;
      creationRules[category] = { mode, options: unique };
    }
    clearDrafts(el.closest("[data-draft-scope]"));
    await saveCampaign({ ...campaign, creationRules });
  });
  on<HTMLSelectElement>("#theme-select", "change", (el) => {
    if (isThemeId(el.value)) void saveCampaign({ ...campaign, theme: el.value });
  });
}

function bindStory(): void {
  on<HTMLInputElement>("[data-story-genre]", "change", async (el) => {
    const genre = GENRES.find((g) => g === el.dataset.storyGenre);
    if (!genre) return;
    story.genres = GENRES.filter((g) => (g === genre ? el.checked : story.genres.includes(g)));
    await saveStory();
  });
  const level = (el: HTMLSelectElement) => Math.max(0, Math.min(5, Math.trunc(Number(el.value)) || 0));
  on<HTMLSelectElement>("[data-story-scale]", "change", async (el) => {
    const scale = SCALES.find((k) => k === el.dataset.storyScale);
    if (!scale) return;
    story.scales[scale] = level(el);
    await saveStory();
  });
  on<HTMLSelectElement>("[data-story-pillar]", "change", async (el) => {
    const pillar = PILLARS.find((k) => k === el.dataset.storyPillar);
    if (!pillar) return;
    story.pillars[pillar] = level(el);
    await saveStory();
  });
  on<HTMLSelectElement>("#story-format", "change", async (el) => {
    story.format = FORMATS.find((f) => f === el.value) ?? "";
    await saveStory();
  });
  on<HTMLTextAreaElement>("[data-story-text]", "change", async (el) => {
    const field = STORY_TEXT_FIELDS.find((f) => f === el.dataset.storyText);
    if (!field) return;
    story[field] = el.value.slice(0, STORY_LIMITS[field]);
    await saveStory();
  });
  const clearStory = document.querySelector<HTMLButtonElement>("#clear-story");
  if (clearStory) {
    confirmByRepeat(clearStory, m().confirmClear, async () => {
      story = blankStory();
      clearDrafts(document.querySelector(".story-card"));
      notify(storyCopy().cleared, "info", closeLabel());
      await saveStory();
    });
  }
  on("#copy-brief", "click", async () => {
    const text = briefText(summariseStories(storyResponses()), language);
    try {
      await navigator.clipboard.writeText(text);
      notify(storyCopy().brief.copied, "info", closeLabel());
    } catch {
      briefFallback = true;
      render();
      const area = document.querySelector<HTMLTextAreaElement>("#brief-text");
      area?.focus();
      area?.select();
    }
  });
  on<HTMLButtonElement>("[data-story-forget]", "click", async (el) => {
    const id = el.dataset.storyForget;
    if (!canNarrate() || !OBR.isAvailable || !id || party.some((p) => p.id === id)) return;
    const result = await updateStoryArchive((archive) => void delete archive[id]);
    if (result === "saved") notify(storyCopy().brief.forgotten, "info", closeLabel());
    else if (result === "failed") toastError(m().saveFailed);
  });
  on<HTMLButtonElement>("[data-story-thread]", "click", async (el) => {
    if (!canNarrate()) return;
    const response = storyResponses().find((r) => r.id === el.dataset.storyThread);
    const arc = response?.story.heroArc.trim();
    if (!response || !arc) return;
    const thread: FateThread = {
      id: uid(),
      title: clip(fill(storyCopy().brief.threadTitle, { name: response.name }), LIMITS.fateTitle),
      detail: clip(arc, LIMITS.fateDetail),
      status: "open",
      characters: [clip(response.name, 200)],
      scene: "",
      updatedAt: now(),
    };
    if (await updateRoom((r) => void r.fateThreads.push(thread))) notify(storyCopy().brief.threadAdded, "info", closeLabel());
  });
}

function parseEditTarget(raw: string | undefined): { kind: EditKind; id: string } | null {
  const [kind, id] = (raw ?? "").split(":");
  const match = EDIT_KINDS.find((k) => k === kind);
  return match && id ? { kind: match, id } : null;
}

function closeEditor(): void {
  forgetDraftsWithPrefix(EDIT_DRAFT_PREFIX);
  editingItem = null;
  render();
}

/** Applies `patch` to the entry with `id`; cancels the write if someone else deleted it meanwhile. */
function patchEntry<T extends { id: string }>(list: T[], id: string, patch: Partial<T>): void | false {
  const entry = list.find((x) => x.id === id);
  if (!entry) return false;
  Object.assign(entry, patch);
}

/** Reads the open edit form. Returns the room change to apply, or null if a required field is empty. */
function roomEdit(kind: Exclude<EditKind, "growth">, id: string): ((r: RoomState) => void | false) | null {
  const text = (key: string, max: number) => clip(value(`#edit-${key}`), max);
  const flag = (key: string) => checked(`#edit-${key}`);
  const updatedAt = now();
  switch (kind) {
    case "recap": {
      const summary = text("summary", LIMITS.recapSummary);
      const keyEvents = clipLines(value("#edit-keyEvents"), 20, LIMITS.recapLine);
      const questions = clipLines(value("#edit-questions"), 50, LIMITS.recapLine);
      if (!summary && !keyEvents.length && !questions.length) return null;
      return (r) => patchEntry(r.recaps, id, { summary, keyEvents, questions });
    }
    case "codex": {
      const title = text("title", LIMITS.codexTitle);
      if (!title) return null;
      const category = CODEX_CATEGORIES.find((c) => c === value("#edit-category")) ?? "note";
      const detail = text("detail", LIMITS.codexDetail);
      const gmOnly = flag("gmOnly");
      return (r) => patchEntry(r.codex, id, { title, category, detail, gmOnly, updatedAt });
    }
    case "npc": {
      const name = text("name", LIMITS.npcName);
      if (!name) return null;
      const patch = {
        name,
        traits: text("traits", LIMITS.npcField),
        motivation: text("motivation", LIMITS.npcField),
        secrets: text("secrets", LIMITS.npcSecrets),
        status: text("status", LIMITS.npcField),
        updatedAt,
      };
      return (r) => patchEntry(r.npcs, id, patch);
    }
    case "fate": {
      const title = text("title", LIMITS.fateTitle);
      if (!title) return null;
      const patch = {
        title,
        detail: text("detail", LIMITS.fateDetail),
        status: FATE_STATUSES.find((s) => s === value("#edit-status")) ?? "open",
        characters: text("characters", LIMITS.fateCharacters).split(",").map((v) => v.trim()).filter(Boolean).slice(0, 20),
        scene: text("scene", LIMITS.fateScene),
        updatedAt,
      };
      return (r) => patchEntry(r.fateThreads, id, patch);
    }
    case "relation": {
      const from = text("from", LIMITS.relationName);
      const to = text("to", LIMITS.relationName);
      if (!from || !to) return null;
      const patch = {
        from,
        to,
        kind: text("kind", LIMITS.relationKind),
        strength: Math.max(-3, Math.min(3, Math.trunc(Number(value("#edit-strength"))) || 0)),
        gmOnly: flag("gmOnly"),
        updatedAt,
      };
      return (r) => patchEntry(r.relationships, id, patch);
    }
    case "timeline": {
      const title = text("title", LIMITS.timelineTitle);
      if (!title) return null;
      const patch = { title, detail: text("detail", LIMITS.timelineDetail), shared: flag("shared") };
      return (r) => patchEntry(r.timeline, id, patch);
    }
    case "complication": {
      const complication = text("text", LIMITS.complication);
      if (!complication) return null;
      return (r) => patchEntry(r.complications, id, { text: complication });
    }
  }
}

async function saveEdit(kind: EditKind, id: string): Promise<void> {
  if (kind === "growth") {
    const entry = hero.growth.find((x) => x.id === id);
    if (!entry) return closeEditor();
    const trait = clip(value("#edit-trait"), LIMITS.growthTrait);
    const moment = clip(value("#edit-moment"), LIMITS.growthMoment);
    if (!trait && !moment) return toastError(m().editRequired);
    entry.trait = trait;
    entry.moment = moment || trait;
    forgetDraftsWithPrefix(EDIT_DRAFT_PREFIX);
    editingItem = null;
    await saveHero();
    return;
  }
  if (!canNarrate()) return closeEditor();
  const change = roomEdit(kind, id);
  if (!change) return toastError(m().editRequired);
  if (await updateRoom(change)) closeEditor();
}

function bindEditing(): void {
  on<HTMLButtonElement>("[data-edit-item]", "click", (el) => {
    const target = parseEditTarget(el.dataset.editItem);
    if (!target) return;
    forgetDraftsWithPrefix(EDIT_DRAFT_PREFIX); // a form left open on another tab must not leak its text
    editingItem = target;
    render();
    document.querySelector<HTMLElement>(".item-editor input:not([type=checkbox]), .item-editor textarea, .item-editor select")?.focus();
  });
  on<HTMLButtonElement>("[data-save-edit]", "click", (el) => {
    const target = parseEditTarget(el.dataset.saveEdit);
    if (target) void saveEdit(target.kind, target.id);
  });
  on("[data-cancel-edit]", "click", () => closeEditor());
  on<HTMLElement>("[data-edit-form]", "keydown", (el, e) => {
    const key = (e as KeyboardEvent).key;
    if (key === "Escape") {
      e.preventDefault();
      closeEditor();
    } else if (key === "Enter" && e.target instanceof HTMLInputElement && e.target.type !== "checkbox") {
      e.preventDefault();
      const target = parseEditTarget(el.dataset.editForm);
      if (target) void saveEdit(target.kind, target.id);
    }
  });

  // Deleting and resetting.
  on<HTMLButtonElement>("[data-delete-growth]", "click", async (el) => {
    hero.growth = hero.growth.filter((x) => x.id !== el.dataset.deleteGrowth);
    await saveHero();
  });
  on<HTMLButtonElement>("[data-delete-recap]", "click", (el) => {
    if (canNarrate()) void updateRoom((r) => void (r.recaps = r.recaps.filter((x) => x.id !== el.dataset.deleteRecap)));
  });
  const confirmed = (selector: string, label: string, action: () => void | Promise<void>) => {
    const button = document.querySelector<HTMLButtonElement>(selector);
    if (button) confirmByRepeat(button, label, action);
  };
  confirmed("#clear-recaps", m().confirmClear, () => {
    if (canNarrate()) void updateRoom((r) => void (r.recaps = []));
  });
  confirmed("#clear-history", m().confirmClear, () => {
    if (canNarrate()) void updateRoom((r) => void (r.history = []));
  });
  confirmed("#reset-pool", m().confirmReset, () => {
    if (canNarrate()) void updateRoom((r) => void (r.complicationPool = 0));
  });
  confirmed("#reset-creation-rules", m().confirmReset, async () => {
    if (!canNarrate() && OBR.isAvailable) return;
    clearDrafts(document.querySelector('[data-draft-scope="creation-rules"]'));
    await saveCampaign({ ...campaign, creationRules: normaliseCampaign(undefined).creationRules });
  });
  confirmed("#reset-hero", m().confirmReset, async () => {
    hero = blankHero();
    movingTrait = null;
    editingTrait = null;
    pendingHeroImport = null;
    clearDrafts(document.querySelector(".sheet-card"));
    notify(m().resetHeroDone, "info", closeLabel());
    await saveHero();
  });
}

function bind(): void {
  bindEditing();
  bindHeroSheet();
  bindTest();
  bindTimelineAndCodex();
  bindCampaignTools();
  bindNarratorConsole();
  bindStory();
  on("#copy-manifest", "click", async (button) => {
    try {
      await navigator.clipboard.writeText(MANIFEST_URL);
      button.textContent = m().copied;
      (button as HTMLButtonElement).disabled = true;
    } catch {
      const code = document.querySelector(".help-manifest");
      if (code) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      notify(m().copyManual, "info", closeLabel());
    }
  });
}

// Header, tabs, language and view controls are handled once at document level.
document.addEventListener("click", (e) => {
  const target = e.target as Element;
  if (target.closest("#expand-window")) {
    expanded = !expanded;
    if (OBR.isAvailable) {
      void OBR.action.setWidth(expanded ? 1200 : 420);
      void OBR.action.setHeight(expanded ? 900 : 680);
    }
    render();
    return;
  }
  const tabButton = target.closest<HTMLElement>("[data-tab]");
  if (tabButton?.dataset.tab) {
    tab = tabButton.dataset.tab;
    briefFallback = false;
    movingTrait = null;
    editingTrait = null;
    editingItem = null;
    render();
    document.querySelector<HTMLElement>(`#tab-${tab}`)?.focus();
    return;
  }
  const viewButton = target.closest<HTMLElement>("[data-view]");
  if (viewButton?.dataset.view === "narrator" || viewButton?.dataset.view === "player") {
    setViewMode(viewButton.dataset.view);
    return;
  }
  const langButton = target.closest<HTMLElement>("[data-lang]");
  if (langButton?.dataset.lang === "it" || langButton?.dataset.lang === "en") {
    language = langButton.dataset.lang;
    writeLocal(LANG_KEY, language);
    render();
  }
});

// Arrow keys move between tabs (WAI-ARIA tabs pattern).
document.addEventListener("keydown", (e) => {
  const current = (e.target as Element).closest?.<HTMLElement>('[role="tab"]');
  if (!current || (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End")) return;
  const tabs = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));
  const index = tabs.indexOf(current);
  const next =
    e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : tabs[(index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
  e.preventDefault();
  next?.click();
});

// ---- Start-up -----------------------------------------------------------------

async function start(): Promise<void> {
  installDraftTracking();
  if (!OBR.isAvailable) {
    campaign = normaliseCampaign(readLocalJson(LOCAL_CAMPAIGN));    loaded = true;
    render();
    return;
  }
  render();
  try {
    await new Promise<void>((resolve) => OBR.onReady(() => resolve()));
    const [name, role, roomMetadata, playerMetadata, players] = await Promise.all([
      OBR.player.getName(),
      OBR.player.getRole(),
      OBR.room.getMetadata(),
      OBR.player.getMetadata(),
      OBR.party.getPlayers(),
    ]);
    self = { id: OBR.player.id, name, role };
    selectedPlayerId = self.id;
    party = players;
    applyRoomMetadata(roomMetadata);
    const shared = normaliseHero(playerMetadata[HERO_KEY]);
    loaded = true;
    if (shared.updatedAt !== ZERO_DATE) hero = shared;
    else await saveHero();
    // Player metadata lasts only while the player is in the room; re-share the local copy.
    const sharedStory = normaliseStory(playerMetadata[STORY_KEY]);
    if (sharedStory.updatedAt !== ZERO_DATE) story = sharedStory;
    // The room keeps answers after a player leaves; use them if they are newer
    // (for example, answered earlier from another browser).
    const archivedStory = storyArchive[self.id]?.story;
    if (archivedStory) story = newerStory(story, archivedStory);
    const archiveStale = hasAnswers(story) && (!archivedStory || Date.parse(story.updatedAt) > Date.parse(archivedStory.updatedAt));
    const playerStale = hasAnswers(story) && story.updatedAt !== sharedStory.updatedAt;
    if (archiveStale || playerStale) await saveStory(false);
    OBR.room.onMetadataChange((metadata) => {
      applyRoomMetadata(metadata);
      render();
    });
    OBR.party.onChange((players) => {
      party = players;
      render();
    });
    OBR.player.onChange((player) => {
      const shared = normaliseHero(player.metadata[HERO_KEY]);
      if (shared.updatedAt !== ZERO_DATE) hero = shared;
      const sharedStory = normaliseStory(player.metadata[STORY_KEY]);
      if (sharedStory.updatedAt !== ZERO_DATE) story = sharedStory;
      self ={ ...self, name: player.name, role: player.role };
      render();
    });
    render();
  } catch (error) {
    console.error("Unable to start the extension", error);
    renderLoadError();
  }
}

void start();
