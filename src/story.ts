// Story questionnaire: what kind of story each player would like to play, and the
// narrator's brief that combines every answer. Answers travel in player metadata, which
// any client can write, so they are normalised here before use. Keep this module free
// of DOM and SDK imports so it can be tested in Node.
import type { Language } from "./i18n.ts";
import { asArray, asDate, asInt, asOneOf, asRecord, asText, isSafeId, ZERO_DATE } from "./sanitize.ts";

export const GENRES = ["fantasy", "sci-fi", "horror", "noir", "historical", "post-apocalyptic", "contemporary", "surprise"] as const;
export type Genre = (typeof GENRES)[number];
/** 1–5 scales; 0 means "no preference". */
export const SCALES = ["tone", "pace", "agency"] as const;
export type Scale = (typeof SCALES)[number];
/** Kinds of scene a player can ask for more or less of; 0 = not answered, 1–5 = interest. */
export const PILLARS = ["exploration", "intrigue", "action", "mystery", "drama", "dilemmas"] as const;
export type Pillar = (typeof PILLARS)[number];
export const FORMATS = ["oneshot", "arc", "campaign"] as const;
export type Format = (typeof FORMATS)[number];
export const STORY_TEXT_FIELDS = ["themes", "inspirations", "heroArc", "lines", "veils", "notes"] as const;
export type StoryTextField = (typeof STORY_TEXT_FIELDS)[number];

export const STORY_LIMITS: Record<StoryTextField, number> = {
  themes: 500,
  inspirations: 500,
  heroArc: 500,
  lines: 300,
  veils: 300,
  notes: 500,
};

export type StoryAnswers = {
  genres: Genre[];
  scales: Record<Scale, number>;
  pillars: Record<Pillar, number>;
  format: Format | "";
  updatedAt: string;
} & Record<StoryTextField, string>;

export const blankStory = (): StoryAnswers => ({
  genres: [],
  scales: { tone: 0, pace: 0, agency: 0 },
  pillars: { exploration: 0, intrigue: 0, action: 0, mystery: 0, drama: 0, dilemmas: 0 },
  format: "",
  themes: "",
  inspirations: "",
  heroArc: "",
  lines: "",
  veils: "",
  notes: "",
  updatedAt: ZERO_DATE,
});

export function normaliseStory(value: unknown): StoryAnswers {
  const x = asRecord(value) ?? {};
  const story = blankStory();
  const genres = asArray(x.genres);
  story.genres = GENRES.filter((genre) => genres.includes(genre));
  const scales = asRecord(x.scales) ?? {};
  for (const scale of SCALES) story.scales[scale] = asInt(scales[scale], 0, 5, 0);
  const pillars = asRecord(x.pillars) ?? {};
  for (const pillar of PILLARS) story.pillars[pillar] = asInt(pillars[pillar], 0, 5, 0);
  story.format = asOneOf<Format | "">(x.format, FORMATS, "");
  for (const field of STORY_TEXT_FIELDS) story[field] = asText(x[field], STORY_LIMITS[field]);
  story.updatedAt = asDate(x.updatedAt);
  return story;
}

/** True when at least one question has an answer. */
export function hasAnswers(story: StoryAnswers): boolean {
  return (
    story.genres.length > 0 ||
    SCALES.some((s) => story.scales[s] > 0) ||
    PILLARS.some((p) => story.pillars[p] > 0) ||
    story.format !== "" ||
    STORY_TEXT_FIELDS.some((f) => story[f].trim() !== "")
  );
}

// ---- Room archive -------------------------------------------------------------
// Player metadata is deleted by Owlbear when a player leaves, so each player also keeps
// a copy of their answers in room metadata. Room metadata is limited to 16 kB for the
// whole room, so archived answers leave out unanswered fields.

export const STORY_NAME_LIMIT = 80;
/** Upper bound on archived players, so tampered metadata cannot grow without limit. */
export const STORY_ARCHIVE_MAX = 24;

export type ArchivedStory = { name: string; story: StoryAnswers };
export type StoryArchive = Record<string, ArchivedStory>;

/** Drops unanswered fields; normaliseStory restores them on the way back in. */
export function compactStory(story: StoryAnswers): Record<string, unknown> {
  const out: Record<string, unknown> = { updatedAt: story.updatedAt };
  if (story.genres.length) out.genres = story.genres;
  const scales = Object.fromEntries(SCALES.filter((k) => story.scales[k] > 0).map((k) => [k, story.scales[k]]));
  if (Object.keys(scales).length) out.scales = scales;
  const pillars = Object.fromEntries(PILLARS.filter((k) => story.pillars[k] > 0).map((k) => [k, story.pillars[k]]));
  if (Object.keys(pillars).length) out.pillars = pillars;
  if (story.format) out.format = story.format;
  for (const field of STORY_TEXT_FIELDS) if (story[field].trim()) out[field] = story[field];
  return out;
}

export function normaliseStoryArchive(value: unknown): StoryArchive {
  const x = asRecord(value) ?? {};
  const archive: StoryArchive = {};
  for (const [id, entry] of Object.entries(x).slice(0, STORY_ARCHIVE_MAX)) {
    const e = asRecord(entry);
    if (!isSafeId(id) || !e) continue;
    const story = normaliseStory(e.story);
    if (hasAnswers(story)) archive[id] = { name: asText(e.name, STORY_NAME_LIMIT), story };
  }
  return archive;
}

/** The archive as written to room metadata. */
export function compactStoryArchive(archive: StoryArchive): Record<string, unknown> {
  return Object.fromEntries(Object.entries(archive).map(([id, e]) => [id, { name: e.name, story: compactStory(e.story) }]));
}

/** The more recently updated of two copies of the same player's answers. */
export function newerStory(a: StoryAnswers, b: StoryAnswers): StoryAnswers {
  return Date.parse(b.updatedAt) > Date.parse(a.updatedAt) ? b : a;
}

// ---- Narrator brief -----------------------------------------------------------

export type StoryResponse = { name: string; story: StoryAnswers };
export type ScaleSummary = { scale: Scale; average: number; count: number; min: number; max: number; split: boolean };
export type StorySummary = {
  respondents: number;
  genres: Array<{ genre: Genre; count: number }>;
  scales: ScaleSummary[];
  pillars: Array<{ pillar: Pillar; average: number; count: number }>;
  formats: Array<{ format: Format; count: number }>;
  lines: string[];
  veils: string[];
  ideas: Array<{ name: string; themes: string; inspirations: string; heroArc: string; notes: string }>;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Splits a lines/veils answer into entries (one per line, or separated by commas or semicolons). */
function entries(text: string): string[] {
  return text
    .split(/[\n;,]+/)
    .map((v) => v.trim())
    .filter(Boolean);
}

function uniqueCaseless(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((v) => {
    const key = v.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Combines answered questionnaires. Unanswered questions are left out of averages and counts. */
export function summariseStories(responses: StoryResponse[]): StorySummary {
  const answered = responses.filter((r) => hasAnswers(r.story));
  const genres = GENRES.map((genre) => ({ genre, count: answered.filter((r) => r.story.genres.includes(genre)).length }))
    .filter((g) => g.count > 0)
    .sort((a, b) => b.count - a.count);
  const scales = SCALES.flatMap((scale): ScaleSummary[] => {
    const values = answered.map((r) => r.story.scales[scale]).filter((v) => v > 0);
    if (!values.length) return [];
    const min = Math.min(...values);
    const max = Math.max(...values);
    return [{ scale, average: round1(values.reduce((a, b) => a + b, 0) / values.length), count: values.length, min, max, split: max - min >= 3 }];
  });
  const pillars = PILLARS.flatMap((pillar) => {
    const values = answered.map((r) => r.story.pillars[pillar]).filter((v) => v > 0);
    return values.length ? [{ pillar, average: round1(values.reduce((a, b) => a + b, 0) / values.length), count: values.length }] : [];
  }).sort((a, b) => b.average - a.average);
  const formats = FORMATS.map((format) => ({ format, count: answered.filter((r) => r.story.format === format).length }))
    .filter((f) => f.count > 0)
    .sort((a, b) => b.count - a.count);
  const ideas = answered
    .map((r) => ({ name: r.name, themes: r.story.themes.trim(), inspirations: r.story.inspirations.trim(), heroArc: r.story.heroArc.trim(), notes: r.story.notes.trim() }))
    .filter((i) => i.themes || i.inspirations || i.heroArc || i.notes);
  return {
    respondents: answered.length,
    genres,
    scales,
    pillars,
    formats,
    lines: uniqueCaseless(answered.flatMap((r) => entries(r.story.lines))),
    veils: uniqueCaseless(answered.flatMap((r) => entries(r.story.veils))),
    ideas,
  };
}

// ---- Copy ---------------------------------------------------------------------

type StoryCopy = {
  tab: string;
  title: string;
  intro: string;
  privacy: string;
  notAnswered: string;
  updated: string;
  savedLocal: string;
  clear: string;
  cleared: string;
  saveFailed: string;
  archiveFull: string;
  noPreference: string;
  notAnsweredOption: string;
  sections: { setting: string; feel: string; pillars: string; format: string; story: string; safety: string; notes: string };
  settingHint: string;
  pillarsHint: string;
  safetyHint: string;
  genres: Record<Genre, string>;
  scales: Record<Scale, { label: string; levels: [string, string, string, string, string] }>;
  pillars: Record<Pillar, { label: string; hint: string }>;
  pillarLevels: [string, string, string, string, string];
  formats: Record<Format, string>;
  fields: Record<StoryTextField, { label: string; placeholder: string }>;
  brief: {
    title: string;
    intro: string;
    respondents: string;
    waiting: string;
    none: string;
    setting: string;
    feel: string;
    split: string;
    focus: string;
    downplay: string;
    format: string;
    safety: string;
    linesTitle: string;
    veilsTitle: string;
    noLines: string;
    ideas: string;
    suggestions: string;
    copy: string;
    copied: string;
    copyManual: string;
    addThread: string;
    threadAdded: string;
    threadTitle: string;
    average: string;
    away: string;
    saved: string;
    forget: string;
    forgotten: string;
  };
  advice: {
    focus: string;
    downplay: string;
    agencyHigh: string;
    agencyLow: string;
    paceFast: string;
    paceSlow: string;
    toneDark: string;
    toneLight: string;
    split: string;
    arcs: string;
    safety: string;
    format: Record<Format, string>;
  };
};

export const storyText: Record<Language, StoryCopy> = {
  en: {
    tab: "Story",
    title: "Story questionnaire",
    intro: "Tell the narrator what kind of story you'd like to play. They use the answers to plan the sessions. Every answer is optional and you can change it at any time; changes are saved as you make them.",
    privacy: "Only the narrator's view shows your answers. They are stored in the room's shared data, which anyone in the room could read with browser developer tools, so don't write anything you need to keep secret. They stay in the room after you leave until you clear them or the narrator removes them.",
    notAnswered: "Not answered yet.",
    updated: "Shared with the narrator · updated {time}",
    savedLocal: "Saved in this browser · updated {time}",
    clear: "Clear my answers",
    cleared: "Your answers were cleared.",
    saveFailed: "Your answers couldn't be shared with the room. They are still saved in this browser; try again later.",
    archiveFull: "The room's storage is full, so your answers are shared only while you are in the room. Ask the narrator to free some space (for example, remove answers from players who have left).",
    noPreference: "No preference",
    notAnsweredOption: "—",
    sections: { setting: "Setting", feel: "Feel", pillars: "What you enjoy", format: "Format", story: "Your story", safety: "Lines and veils", notes: "Anything else" },
    settingHint: "Tick every kind of setting you'd enjoy.",
    pillarsHint: "How much of each would you like?",
    safetyHint: "Lines: content that must not appear in the story. Veils: content that may happen, but off-screen. The narrator sees these combined, without names. One per line or separated by commas.",
    genres: {
      fantasy: "Fantasy",
      "sci-fi": "Sci-fi",
      horror: "Horror / Dark fantasy",
      noir: "Noir / Mystery",
      historical: "Historical",
      "post-apocalyptic": "Post-apocalyptic",
      contemporary: "Contemporary / Urban",
      surprise: "Surprise me",
    },
    scales: {
      tone: { label: "Tone", levels: ["Light and hopeful", "Mostly light", "Balanced", "Mostly dark", "Dark and grim"] },
      pace: { label: "Pace", levels: ["Slow-burn", "Unhurried", "Balanced", "Brisk", "Fast and intense"] },
      agency: { label: "Who drives the plot", levels: ["The narrator leads", "Mostly the narrator", "Shared", "Mostly the heroes", "The heroes set the goals"] },
    },
    pillars: {
      exploration: { label: "Exploration", hint: "Travel, discovery, strange places" },
      intrigue: { label: "Intrigue and dialogue", hint: "Negotiation, politics, persuasion" },
      action: { label: "Action and danger", hint: "Fights, chases, escapes" },
      mystery: { label: "Mystery", hint: "Clues, secrets, investigation" },
      drama: { label: "Personal drama", hint: "Relationships, the past, growth" },
      dilemmas: { label: "Moral dilemmas", hint: "Hard choices with a price" },
    },
    pillarLevels: ["Not for me", "A little", "Some", "A lot", "Essential"],
    formats: { oneshot: "Standalone sessions", arc: "A short arc (3–6 sessions)", campaign: "A long campaign" },
    fields: {
      themes: { label: "Themes you'd like to explore", placeholder: "Loyalty, redemption, the price of power…" },
      inspirations: { label: "Inspirations", placeholder: "Books, films, series or games with the feel you want" },
      heroArc: { label: "Your hero's story", placeholder: "What should your hero's arc be about? What do you hope happens to them?" },
      lines: { label: "Lines (never include)", placeholder: "e.g. harm to children" },
      veils: { label: "Veils (keep off-screen)", placeholder: "e.g. torture" },
      notes: { label: "Anything else for the narrator", placeholder: "Scheduling, wishes, things you'd love to see…" },
    },
    brief: {
      title: "Story brief",
      intro: "Players' answers to the Story questionnaire, combined. Use them as the grounds for outlining the sessions. Answers stay in the room after a player leaves. Switch to Player view to fill in your own questionnaire.",
      respondents: "{count} of {total} people in the room have answered.",
      waiting: "Still to answer: {names}.",
      none: "No answers yet. Ask the players to open the Story tab and fill in the questionnaire.",
      setting: "Setting",
      feel: "Feel",
      split: "players disagree",
      focus: "Focus on",
      downplay: "Keep light",
      format: "Format",
      safety: "Lines and veils",
      linesTitle: "Lines — never include",
      veilsTitle: "Veils — keep off-screen",
      noLines: "None given.",
      ideas: "Players' ideas",
      suggestions: "Suggestions for the outline",
      copy: "Copy brief",
      copied: "Brief copied. Paste it into your notes.",
      copyManual: "Couldn't copy automatically. Select the text below and copy it with Ctrl+C (⌘C on Mac).",
      addThread: "Add as fate thread",
      threadAdded: "Fate thread added.",
      threadTitle: "{name}'s story",
      away: "{name} (not in the room)",
      saved: "Saved answers from players who aren't in the room:",
      forget: "Remove",
      forgotten: "Answers removed from the room.",
      average: "average {value} from {count}",
    },
    advice: {
      focus: "Build each session around at least one {pillars} scene.",
      downplay: "Keep {pillars} short or resolve it off-screen.",
      agencyHigh: "Prepare situations, NPCs and fate threads rather than a fixed plot, and let the heroes choose their goals.",
      agencyLow: "Prepare a clear main plot with strong hooks at the start of each session.",
      paceFast: "Open sessions in the middle of the action and end them on a cliffhanger.",
      paceSlow: "Leave room for quiet scenes, conversations and the consequences of earlier choices.",
      toneDark: "Let failures cost something real; misfortunes and hard choices should leave a mark.",
      toneLight: "Keep hope in reach: give the heroes wins worth celebrating and allies worth trusting.",
      split: "Players disagree on {scales}: alternate scenes so everyone gets moments they enjoy, and talk about it at the table.",
      arcs: "Give each hero's story a fate thread and bring at least one of them forward every session.",
      safety: "Check the lines and veils before each session; they apply to everyone.",
      format: {
        oneshot: "Plan self-contained sessions that each resolve a situation.",
        arc: "Plan a short arc with a clear end goal over 3–6 sessions.",
        campaign: "Plan a long campaign: seed threads early and let them pay off over many sessions.",
      },
    },
  },
  it: {
    tab: "Storia",
    title: "Questionario sulla storia",
    intro: "Racconta al narratore che tipo di storia ti piacerebbe giocare. Userà le risposte per preparare le sessioni. Ogni risposta è facoltativa e puoi cambiarla quando vuoi; le modifiche vengono salvate subito.",
    privacy: "Le tue risposte compaiono solo nella vista del narratore. Sono salvate nei dati condivisi della stanza, che chiunque nella stanza può leggere con gli strumenti per sviluppatori del browser: non scrivere nulla che debba restare segreto. Restano nella stanza anche dopo che esci, finché non le cancelli tu o non le rimuove il narratore.",
    notAnswered: "Non hai ancora risposto.",
    updated: "Condiviso con il narratore · aggiornato {time}",
    savedLocal: "Salvato in questo browser · aggiornato {time}",
    clear: "Cancella le mie risposte",
    cleared: "Le tue risposte sono state cancellate.",
    saveFailed: "Non è stato possibile condividere le risposte con la stanza. Sono ancora salvate in questo browser; riprova più tardi.",
    archiveFull: "Lo spazio della stanza è esaurito: le tue risposte sono condivise solo finché sei nella stanza. Chiedi al narratore di liberare spazio (per esempio rimuovendo le risposte di giocatori che sono usciti).",
    noPreference: "Nessuna preferenza",
    notAnsweredOption: "—",
    sections: { setting: "Ambientazione", feel: "Atmosfera", pillars: "Cosa ti piace", format: "Formato", story: "La tua storia", safety: "Limiti e veli", notes: "Altro" },
    settingHint: "Spunta tutte le ambientazioni che ti piacerebbero.",
    pillarsHint: "Quanto ne vorresti di ciascuno?",
    safetyHint: "Limiti: contenuti che non devono comparire nella storia. Veli: contenuti che possono accadere, ma fuori scena. Il narratore li vede riuniti, senza nomi. Uno per riga o separati da virgole.",
    genres: {
      fantasy: "Fantasy",
      "sci-fi": "Fantascienza",
      horror: "Horror / Dark fantasy",
      noir: "Noir / Mistero",
      historical: "Storico",
      "post-apocalyptic": "Post-apocalittico",
      contemporary: "Contemporaneo / Urbano",
      surprise: "Sorprendimi",
    },
    scales: {
      tone: { label: "Tono", levels: ["Leggero e pieno di speranza", "Per lo più leggero", "Equilibrato", "Per lo più cupo", "Cupo e crudo"] },
      pace: { label: "Ritmo", levels: ["Lento e graduale", "Disteso", "Equilibrato", "Sostenuto", "Rapido e intenso"] },
      agency: { label: "Chi guida la trama", levels: ["Guida il narratore", "Soprattutto il narratore", "Condivisa", "Soprattutto gli eroi", "Gli eroi scelgono gli obiettivi"] },
    },
    pillars: {
      exploration: { label: "Esplorazione", hint: "Viaggi, scoperte, luoghi strani" },
      intrigue: { label: "Intrigo e dialogo", hint: "Trattative, politica, persuasione" },
      action: { label: "Azione e pericolo", hint: "Scontri, inseguimenti, fughe" },
      mystery: { label: "Mistero", hint: "Indizi, segreti, indagini" },
      drama: { label: "Dramma personale", hint: "Relazioni, passato, crescita" },
      dilemmas: { label: "Dilemmi morali", hint: "Scelte difficili con un prezzo" },
    },
    pillarLevels: ["Non fa per me", "Un po’", "Abbastanza", "Molto", "Indispensabile"],
    formats: { oneshot: "Sessioni autoconclusive", arc: "Un breve arco (3–6 sessioni)", campaign: "Una lunga campagna" },
    fields: {
      themes: { label: "Temi che vorresti esplorare", placeholder: "Lealtà, redenzione, il prezzo del potere…" },
      inspirations: { label: "Ispirazioni", placeholder: "Libri, film, serie o giochi con l’atmosfera che cerchi" },
      heroArc: { label: "La storia del tuo eroe", placeholder: "Di cosa dovrebbe parlare l’arco del tuo eroe? Cosa speri che gli accada?" },
      lines: { label: "Limiti (mai inclusi)", placeholder: "es. violenza sui bambini" },
      veils: { label: "Veli (fuori scena)", placeholder: "es. tortura" },
      notes: { label: "Altro per il narratore", placeholder: "Disponibilità, desideri, cose che ti piacerebbe vedere…" },
    },
    brief: {
      title: "Sintesi per la storia",
      intro: "Le risposte dei giocatori al questionario Storia, riunite. Usale come base per preparare le sessioni. Le risposte restano nella stanza anche dopo che un giocatore esce. Passa alla vista Giocatore per compilare il tuo questionario.",
      respondents: "Hanno risposto {count} persone su {total} nella stanza.",
      waiting: "Devono ancora rispondere: {names}.",
      none: "Nessuna risposta per ora. Chiedi ai giocatori di aprire la scheda Storia e compilare il questionario.",
      setting: "Ambientazione",
      feel: "Atmosfera",
      split: "pareri discordi",
      focus: "Punta su",
      downplay: "Tieni leggero",
      format: "Formato",
      safety: "Limiti e veli",
      linesTitle: "Limiti — mai inclusi",
      veilsTitle: "Veli — fuori scena",
      noLines: "Nessuno indicato.",
      ideas: "Idee dei giocatori",
      suggestions: "Suggerimenti per la traccia",
      copy: "Copia sintesi",
      copied: "Sintesi copiata. Incollala nei tuoi appunti.",
      copyManual: "Copia automatica non riuscita. Seleziona il testo qui sotto e copialo con Ctrl+C (⌘C su Mac).",
      addThread: "Aggiungi come filo del destino",
      threadAdded: "Filo del destino aggiunto.",
      threadTitle: "La storia di {name}",
      away: "{name} (non è nella stanza)",
      saved: "Risposte salvate di giocatori che non sono nella stanza:",
      forget: "Rimuovi",
      forgotten: "Risposte rimosse dalla stanza.",
      average: "media {value} su {count}",
    },
    advice: {
      focus: "Costruisci ogni sessione attorno ad almeno una scena di {pillars}.",
      downplay: "Tieni brevi le scene di {pillars} o risolvile fuori scena.",
      agencyHigh: "Prepara situazioni, PNG e fili del destino invece di una trama fissa, e lascia che gli eroi scelgano i loro obiettivi.",
      agencyLow: "Prepara una trama principale chiara, con agganci forti all’inizio di ogni sessione.",
      paceFast: "Apri le sessioni nel mezzo dell’azione e chiudile con un colpo di scena.",
      paceSlow: "Lascia spazio a scene tranquille, dialoghi e conseguenze delle scelte passate.",
      toneDark: "Fai sì che i fallimenti costino davvero: sventure e scelte difficili devono lasciare il segno.",
      toneLight: "Tieni la speranza a portata di mano: vittorie da festeggiare e alleati di cui fidarsi.",
      split: "I giocatori non sono d’accordo su {scales}: alterna le scene perché ognuno abbia momenti che ama, e parlatene al tavolo.",
      arcs: "Dai alla storia di ogni eroe un filo del destino e fanne avanzare almeno uno in ogni sessione.",
      safety: "Rileggi limiti e veli prima di ogni sessione: valgono per tutti.",
      format: {
        oneshot: "Prepara sessioni autoconclusive che risolvano ciascuna una situazione.",
        arc: "Prepara un breve arco con un obiettivo finale chiaro in 3–6 sessioni.",
        campaign: "Prepara una lunga campagna: semina i fili presto e lasciali maturare in molte sessioni.",
      },
    },
  },
};

const fillIn = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

/** An average with the language's decimal separator (4.5 / 4,5). */
export function formatAverage(value: number, language: Language): string {
  return value.toLocaleString(language === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: 1 });
}

/** The level label nearest to an average on a 1–5 scale. */
export function levelLabel(levels: readonly string[], average: number): string {
  return levels[Math.min(4, Math.max(0, Math.round(average) - 1))];
}

/** Outline suggestions derived from the combined answers. */
export function storyAdvice(summary: StorySummary, language: Language): string[] {
  if (!summary.respondents) return [];
  const c = storyText[language];
  const join = (labels: string[]) => labels.join(language === "it" ? " e " : " and ");
  const advice: string[] = [];
  const focus = summary.pillars.filter((p) => p.average >= 3.5).slice(0, 2);
  if (focus.length) advice.push(fillIn(c.advice.focus, { pillars: join(focus.map((p) => c.pillars[p.pillar].label.toLocaleLowerCase(language))) }));
  const low = summary.pillars.filter((p) => p.average <= 2);
  if (low.length) advice.push(fillIn(c.advice.downplay, { pillars: join(low.map((p) => c.pillars[p.pillar].label.toLocaleLowerCase(language))) }));
  const scale = (s: Scale) => summary.scales.find((x) => x.scale === s);
  const agency = scale("agency");
  if (agency && !agency.split && agency.average >= 3.5) advice.push(c.advice.agencyHigh);
  if (agency && !agency.split && agency.average <= 2.5) advice.push(c.advice.agencyLow);
  const pace = scale("pace");
  if (pace && !pace.split && pace.average >= 3.5) advice.push(c.advice.paceFast);
  if (pace && !pace.split && pace.average <= 2.5) advice.push(c.advice.paceSlow);
  const tone = scale("tone");
  if (tone && !tone.split && tone.average >= 3.5) advice.push(c.advice.toneDark);
  if (tone && !tone.split && tone.average <= 2.5) advice.push(c.advice.toneLight);
  const split = summary.scales.filter((s) => s.split);
  if (split.length) advice.push(fillIn(c.advice.split, { scales: join(split.map((s) => c.scales[s.scale].label.toLocaleLowerCase(language))) }));
  const topFormat = summary.formats[0];
  if (topFormat && topFormat.count > (summary.formats[1]?.count ?? 0)) advice.push(c.advice.format[topFormat.format]);
  if (summary.ideas.some((i) => i.heroArc)) advice.push(c.advice.arcs);
  if (summary.lines.length || summary.veils.length) advice.push(c.advice.safety);
  return advice;
}

/** The brief as plain text, for pasting into notes. */
export function briefText(summary: StorySummary, language: Language): string {
  const c = storyText[language];
  const b = c.brief;
  const out: string[] = [`# ${b.title}`, ""];
  if (summary.genres.length) out.push(`## ${b.setting}`, ...summary.genres.map((g) => `- ${c.genres[g.genre]} (${g.count})`), "");
  if (summary.scales.length) {
    out.push(
      `## ${b.feel}`,
      ...summary.scales.map((s) => `- ${c.scales[s.scale].label}: ${levelLabel(c.scales[s.scale].levels, s.average)} (${fillIn(b.average, { value: formatAverage(s.average, language), count: s.count })})${s.split ? ` — ${b.split}` : ""}`),
      "",
    );
  }
  if (summary.pillars.length) out.push(`## ${c.sections.pillars}`, ...summary.pillars.map((p) => `- ${c.pillars[p.pillar].label}: ${formatAverage(p.average, language)}/5`), "");
  if (summary.formats.length) out.push(`## ${b.format}`, ...summary.formats.map((f) => `- ${c.formats[f.format]} (${f.count})`), "");
  out.push(`## ${b.linesTitle}`, ...(summary.lines.length ? summary.lines.map((v) => `- ${v}`) : [b.noLines]), "");
  out.push(`## ${b.veilsTitle}`, ...(summary.veils.length ? summary.veils.map((v) => `- ${v}`) : [b.noLines]), "");
  if (summary.ideas.length) {
    out.push(`## ${b.ideas}`);
    for (const idea of summary.ideas) {
      out.push(`### ${idea.name}`);
      if (idea.heroArc) out.push(`- ${c.fields.heroArc.label}: ${idea.heroArc}`);
      if (idea.themes) out.push(`- ${c.fields.themes.label}: ${idea.themes}`);
      if (idea.inspirations) out.push(`- ${c.fields.inspirations.label}: ${idea.inspirations}`);
      if (idea.notes) out.push(`- ${c.fields.notes.label}: ${idea.notes}`);
    }
    out.push("");
  }
  const advice = storyAdvice(summary, language);
  if (advice.length) out.push(`## ${b.suggestions}`, ...advice.map((a) => `- ${a}`), "");
  return out.join("\n").trimEnd() + "\n";
}
