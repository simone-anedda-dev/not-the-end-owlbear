// The bilingual Help tab: installation, a quick start, a section-by-section user guide
// and the formats of the files the extension can import. Sections are <details> with a
// data-key so their open/closed state survives re-renders (see captureUi in ui.ts).
// Keep this in step with the "User guide" sections of README.md.
import type { Language } from "./i18n.ts";

const MANIFEST = "https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json";

type Section = { key: string; title: string; body: string };
type HelpCopy = {
  title: string;
  installTitle: string;
  installSteps: string[];
  copy: string;
  quickTitle: string;
  playerTitle: string;
  player: string[];
  narratorTitle: string;
  narrator: string[];
  guideTitle: string;
  guideIntro: string;
  sections: Section[];
  creditsTitle: string;
  credits: string;
};

const list = (items: string[], ordered = false) => {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map((item) => `<li>${item}</li>`).join("")}</${tag}>`;
};
const code = (text: string) => `<pre class="help-code"><code>${text}</code></pre>`;
const table = (head: [string, string], rows: Array<[string, string]>) =>
  `<div class="help-table-wrap"><table class="help-table"><thead><tr><th>${head[0]}</th><th>${head[1]}</th></tr></thead><tbody>${rows
    .map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`)
    .join("")}</tbody></table></div>`;

const OPTIONS_EXAMPLE_EN = `Quick-witted
Stubborn
Loyal to a fault
"Strong, but slow"`;

const OPTIONS_EXAMPLE_IT = `Arguto
Testardo
Leale fino in fondo
"Forte, ma lento"`;

const HERO_EXAMPLE_EN = `{
  "format": "not-the-end-hero",
  "version": 1,
  "hero": {
    "name": "Mira Vale",
    "risk": "My younger brother",
    "notes1": "Old map\\nLantern\\nA favour from the harbourmaster",
    "notes2": "Trust is earned, not given",
    "archetype": "Smuggler",
    "traits": [
      { "id": "q1", "label": "Quick-witted", "slot": 5 },
      { "id": "q2", "label": "Stubborn", "slot": 6 },
      { "id": "a1", "label": "Lockpicking", "slot": 0 },
      { "id": "a2", "label": "Sailing", "slot": 11 }
    ],
    "misfortunes": [
      { "id": "m1", "label": "Sprained ankle" },
      { "id": "m2", "label": "" },
      { "id": "m3", "label": "" },
      { "id": "m4", "label": "" }
    ],
    "adrenaline": false,
    "confusion": false,
    "growth": [
      {
        "id": "g1",
        "trait": "Quick-witted",
        "moment": "Talked our way past the guards",
        "session": "Session 2",
        "createdAt": "2026-11-20T20:30:00.000Z"
      }
    ],
    "image": ""
  }
}`;

const HERO_EXAMPLE_IT = `{
  "format": "not-the-end-hero",
  "version": 1,
  "hero": {
    "name": "Mira Vale",
    "risk": "Mio fratello minore",
    "notes1": "Vecchia mappa\\nLanterna\\nUn favore del capitano di porto",
    "notes2": "La fiducia si guadagna",
    "archetype": "Contrabbandiera",
    "traits": [
      { "id": "q1", "label": "Arguta", "slot": 5 },
      { "id": "q2", "label": "Testarda", "slot": 6 },
      { "id": "a1", "label": "Scassinare", "slot": 0 },
      { "id": "a2", "label": "Navigare", "slot": 11 }
    ],
    "misfortunes": [
      { "id": "m1", "label": "Caviglia slogata" },
      { "id": "m2", "label": "" },
      { "id": "m3", "label": "" },
      { "id": "m4", "label": "" }
    ],
    "adrenaline": false,
    "confusion": false,
    "growth": [
      {
        "id": "g1",
        "trait": "Arguta",
        "moment": "Abbiamo convinto le guardie a farci passare",
        "session": "Sessione 2",
        "createdAt": "2026-11-20T20:30:00.000Z"
      }
    ],
    "image": ""
  }
}`;

const en: HelpCopy = {
  title: "How to use the extension",
  installTitle: "Installation",
  installSteps: [
    "In Owlbear Rodeo, open your profile's <strong>Extensions</strong> page, choose <strong>Add custom extension</strong> and paste the manifest URL below.",
    "Open a room as its owner (GM) and enable <strong>Not the End Companion</strong> in the room's extension settings.",
    "Everyone in the room can now open it from the extension icon at the top of the room. Players don't need to install anything.",
  ],
  copy: "Copy manifest URL",
  quickTitle: "Quick start",
  playerTitle: "As a player",
  player: [
    "Before the first session, open <strong>Story</strong> and tell the narrator what kind of story you'd like to play.",
    "Open <strong>Hero</strong>. Add a portrait, your hero's name, <em>What I risk for</em>, Resources and Lessons.",
    "Type your archetype in the centre hexagon, then use the field under the hive to add qualities and abilities.",
    "When you face a test, open <strong>Test</strong>, describe what you do, set the tokens and press <strong>Share test</strong>.",
    "Press <strong>Draw privately</strong>, look at your tokens, then <strong>Reveal to room</strong>.",
    "Use <strong>Export hero</strong> after each session to keep a backup of your sheet.",
  ],
  narratorTitle: "As narrator",
  narrator: [
    "Before the first session, ask the players to fill in the <strong>Story</strong> questionnaire, then read the <strong>Story brief</strong> in the same tab to outline the sessions.",
    "Open <strong>Narrator</strong>. Set the session number and the active scene.",
    "Optional: choose an <strong>Adventure theme</strong> in the header and set up <strong>Character creation options</strong> at the bottom of the console.",
    "When a player shares a test, set its difficulty, danger, crucial and lock options in the <strong>Test composer</strong> and press <strong>Update test</strong>.",
    "Spend the N tokens collected in the complication pool, and track misfortunes in the <strong>Party dashboard</strong>.",
    "Record the campaign in <strong>Codex</strong>, <strong>NPCs</strong>, <strong>Fate threads</strong> and <strong>Relationships</strong>; press <strong>Generate recap</strong> at the end of the session.",
  ],
  guideTitle: "User guide",
  guideIntro: "Open a section to read how each part of the extension works.",
  sections: [
    {
      key: "basics",
      title: "Window, language and tabs",
      body: `${list([
        "<strong>Tabs</strong> run across the top. <strong>Narrator</strong>, <strong>NPCs</strong> and <strong>Fate threads</strong> appear only to the room's GM, in Narrator view. With the keyboard, focus a tab and use the arrow keys, Home and End to move between tabs.",
        "<strong>ITA / ENG</strong> changes the language for you only. Your choice is remembered in this browser.",
        "<strong>Expand</strong> enlarges the window for the full sheet and the console; <strong>Compact</strong> shrinks it to sit beside the map.",
        "<strong>Adventure theme</strong> (narrator only) changes the look for everyone: Classic, Fantasy, Sci-fi, Horror / Dark fantasy or Noir / Mystery. The layout stays the same. Players see the current theme's name in the header.",
        "<strong>View: Narrator / Player</strong> (GM only) shows the extension as players see it, without the narrator tabs and hidden entries. Your permissions don't change: you can still update, clear and draw for any test.",
        "<strong>Connected</strong> in the header means the extension is linked to the room. <strong>Preview</strong> means it was opened outside Owlbear Rodeo; nothing is shared with anyone.",
        "Text fields save when you leave them (click elsewhere or press Tab). Checkboxes, lists and buttons save straight away.",
        "<strong>Rules</strong> is a short summary of the game's rules for tests, tokens, taking a risk, crucial tests, leaving the scene and the end.",
      ])}`,
    },
    {
      key: "hero",
      title: "Hero sheet",
      body: `${list([
        "<strong>Hero sheets</strong>: the buttons at the top switch between <strong>My hero</strong> and the heroes of the other people connected. Other heroes are read-only.",
        "<strong>Portrait</strong>: press <strong>Add image</strong> and choose a PNG, JPEG or WebP file. It is resized to at most 320 pixels and compressed before it is shared. If the image is reported as too detailed, use a smaller or simpler picture. <strong>Remove image</strong> deletes it.",
        "<strong>Hero name</strong>, <strong>What I risk for</strong>, <strong>Resources</strong> (up to 5: equipment, contacts, money, documents…) and <strong>Lessons</strong> are free text.",
        "<strong>Misfortunes</strong>: four slots on the right. Type a misfortune's name when you receive one; the narrator places N tokens on it from the console. Only you can rename your misfortunes.",
        "<strong>States</strong>: tick <strong>Adrenaline</strong> or <strong>Confusion</strong> when your hero is in that state.",
      ])}
<h4>The hive</h4>
${list([
  "The centre hexagon is your <strong>archetype</strong>. Type it in, or choose it from the list if the narrator has set allowed options.",
  "The 6 hexagons around it are <strong>qualities</strong>; the 12 in the outer ring are <strong>abilities</strong>.",
  "<strong>Add a trait</strong>: under the hive, choose <strong>Qualities</strong> or <strong>Abilities</strong>, type the trait (or pick it from the list) and press <strong>Add</strong>. It goes into the first empty hexagon of that kind. A kind is greyed out when its hexagons are full. The small hint next to the field says whether the narrator allows open text, offers suggestions or allows listed options only.",
  "<strong>Move a trait</strong>: drag a filled hexagon onto another one. On a touch screen or with the keyboard, tap the hexagon (or focus it and press Enter or Space), then tap the hexagon where it should go. If that hexagon is filled, the two traits swap. Tap the selected hexagon again, press Escape or choose <strong>Cancel move</strong> to stop.",
  "<strong>Edit a trait</strong>: press ✎ on the hexagon, change the text and press Enter or click elsewhere. Escape cancels. Delete all the text, or choose <strong>— Remove —</strong> from a list, to remove the trait.",
  "If the narrator changes the allowed options, traits that are no longer on a list are kept but outlined, and a warning appears under the hive. Change them with the narrator.",
])}
<h4>Growth journal</h4>
<p>When your hero changes, write the <strong>Trait changed</strong> and the <strong>Significant moment</strong>, then press <strong>Record growth</strong>. Each entry is labelled with the session number set by the narrator. The newest entries appear first; the last 50 are kept. On your own sheet, ✎ edits an entry (<strong>Save</strong>, or Enter, keeps the change; <strong>Cancel</strong>, or Escape, discards it) and × deletes it.</p>
<h4>Backup and moving to another device</h4>
<p>Your hero is saved in this browser and follows you to every room you open here. <strong>Export hero</strong> downloads it as a <code>.json</code> file. On another device or browser, press <strong>Import hero</strong>, choose the file, then press <strong>Replace my hero with “…”</strong> twice to confirm. Importing replaces your whole current hero. See <em>Files you can import</em> for the file's format.</p>
<h4>Starting over</h4>
<p><strong>Reset hero</strong> clears the whole sheet (name, portrait, traits, misfortunes, states, notes and growth journal) so you can make a new hero. Press it twice to confirm. It can't be undone, so export a backup first if you might want the hero back.</p>`,
    },
    {
      key: "tests",
      title: "Tests and draws",
      body: `<p>The room has one shared test at a time. Everyone sees it, but only the person who drew sees the tokens until they are revealed.</p>
${list(
  [
    "Open <strong>Test</strong> and write what you do in <strong>Describe what you do</strong>.",
    "Set <strong>Positive tokens (P)</strong>, from 0 to 18: usually one for each trait you bring into play. Set <strong>Negative tokens (N)</strong>, from 0 to 8, as the narrator tells you.",
    "Set <strong>Draw 1 to 4</strong>: how many tokens you draw. It can't be more than the tokens in the bag.",
    "Press <strong>Share test</strong>. The test appears under <strong>Shared test</strong> for everyone, with the bag and the danger, difficulty, crucial and locked badges, and it is logged on the timeline.",
    "Wait for the narrator if they want to adjust the test. Changing the difficulty changes the bag.",
    "Press <strong>Draw privately</strong>. Tokens are drawn at random without replacement, and only you see them. You get one draw per test, and it is kept if you reload.",
    "Press <strong>Reveal to room</strong>. The draw is added to <strong>History</strong> and the timeline, and the N drawn are added to the narrator's complication pool.",
  ],
  true,
)}
<h4>Who can do what</h4>
${list([
  "While a test is not yet revealed, only the player who shared it (unless the narrator locked it) and the narrator can change it with <strong>Update test</strong>, remove it with <strong>Clear</strong> or draw for it. Updating your own test keeps the narrator's settings.",
  "Once a test is revealed, anyone can share the next one, which replaces it.",
  "If the test changes before you reveal your draw (for example, the narrator changes the difficulty), your private draw is discarded and you draw again.",
  "Taking a risk (drawing up to 5 tokens) is not automated: play it at the table, using the <strong>Rules</strong> tab.",
])}
<h4>History</h4>
<p><strong>History</strong> lists revealed draws, newest first, with the player, the tokens, the action and the time. The last 20 are kept. The narrator can press <strong>Clear history</strong> twice to delete them all.</p>`,
    },
    {
      key: "timeline",
      title: "Session timeline",
      body: `${list([
        "The timeline records events automatically: tests shared, draws revealed, complications added, misfortunes inflicted, and heroes leaving or returning to the scene.",
        "Use the filter buttons (All, Tests, Draws, Complications, Scene, Notes) to show one kind of event.",
        "Narrator: write an <strong>Event title</strong> (required) and optional <strong>Note details</strong>, then press <strong>Add note</strong>. Untick <strong>Visible to players</strong> to hide the note from players' view.",
        "Narrator: ✎ edits an event's title, details and visibility; × deletes it. <strong>Clear</strong> deletes them all; press it twice to confirm.",
        "The last 100 events are kept. When room storage is full, the oldest events are removed first.",
      ])}`,
    },
    {
      key: "codex",
      title: "Campaign Codex",
      body: `${list([
        "Everyone can read the Codex. Type in <strong>Search the codex</strong> to search titles and details, and use the category list to show only one category.",
        "Narrator: write a <strong>Title</strong> (required), choose a category (Characters, Locations, Factions, Important items or Session notes), add <strong>Details</strong> and press <strong>Add entry</strong>.",
        "Tick <strong>Hidden from players</strong> to keep an entry out of players' view.",
        "Narrator: ✎ edits an entry (title, category, details and visibility); × deletes it. Up to 50 entries are kept.",
      ])}`,
    },
    {
      key: "relations",
      title: "Relationships",
      body: `${list([
        "Everyone can read the relationship web. Only the narrator adds, edits and deletes relationships.",
        "Fill in <strong>Character or NPC</strong> and <strong>Related to</strong> (both required) and the kind of bond (trust, rivalry, duty…).",
        "Set the strength with the slider, from −3 (hostile) through 0 to +3 (strong bond).",
        "Tick <strong>Hidden from players</strong> if needed, then press <strong>Add relation</strong>. ✎ edits a relationship, including its strength and visibility; × deletes it. Up to 100 are kept.",
      ])}`,
    },
    {
      key: "recap",
      title: "Session recaps",
      body: `${list([
        "At the end of a session, the narrator presses <strong>Generate recap</strong>. Everyone can read the recaps.",
        "A recap records the session number and active scene, the last 5 timeline events visible to players as <em>Key events</em>, and every fate thread not yet resolved as <em>Outstanding questions</em>.",
        "A recap is a snapshot: later changes to the timeline or threads don't update it. The narrator can press ✎ to correct the summary, key events and outstanding questions (one per line), or × to delete a recap. <strong>Clear all</strong> deletes every recap; press it twice to confirm. The last 20 are kept.",
      ])}`,
    },
    {
      key: "story",
      title: "Story questionnaire",
      body: `<p>The <strong>Story</strong> tab lets players tell the narrator what kind of story they would like to play. The narrator uses the combined answers as the grounds for outlining the sessions.</p>
<h4>As a player</h4>
${list([
  "Every question is optional. Your answers are saved as you change them (text fields when you leave them) and stay in this browser, so they follow you to every room you open here.",
  "<strong>Setting</strong>: tick every kind of setting you'd enjoy, or <em>Surprise me</em>.",
  "<strong>Feel</strong>: choose the tone (light to dark), the pace (slow-burn to fast), who drives the plot (the narrator to the heroes) and the format (standalone sessions, a short arc or a long campaign). <em>No preference</em> leaves a question out.",
  "<strong>What you enjoy</strong>: for exploration, intrigue and dialogue, action and danger, mystery, personal drama and moral dilemmas, choose how much you'd like, from <em>Not for me</em> to <em>Essential</em>.",
  "<strong>Your story</strong>: your hero's story, themes you'd like to explore, and inspirations (books, films, series, games).",
  "<strong>Lines and veils</strong>: lines are content that must not appear in the story; veils are content that may happen, but off-screen. Write one per line or separate them with commas. The narrator sees everyone's lines and veils in one list, without names.",
  "<strong>Clear my answers</strong> (pressed twice) empties the questionnaire.",
  "Only the narrator's view shows your answers, but they are stored in your shared player data, which anyone in the room could read with browser developer tools. Don't write anything you need to keep secret.",
])}
<h4>As narrator</h4>
${list([
  "In Narrator view the tab shows the <strong>Story brief</strong>: how many people in the room have answered and who hasn't yet, and the answers combined.",
  "<strong>Setting</strong> and <strong>Format</strong> show how many players chose each option. <strong>Feel</strong> shows the average for tone, pace and plot, and marks a question <em>players disagree</em> when answers are 3 or more steps apart.",
  "<strong>What you enjoy</strong> lists the average interest in each kind of scene, with <em>Focus on</em> (average 3.5 or more) and <em>Keep light</em> (2 or less).",
  "<strong>Suggestions for the outline</strong> turns the answers into planning advice. <strong>Players' ideas</strong> lists each player's hero story, themes, inspirations and notes.",
  "<strong>Add as fate thread</strong> creates an open fate thread from a player's hero story, linked to that hero.",
  "<strong>Copy brief</strong> copies the whole brief as text to paste into your notes. If copying is blocked, the text appears in a box for you to select and copy.",
  "Answers are shared while each player is in the room. A player who answered in an earlier visit appears again when they reopen the extension. To fill in a questionnaire yourself, switch to Player view.",
])}`,
    },
    {
      key: "console",
      title: "Narrator console",
      body: `<p>The <strong>Narrator</strong> tab is visible only to the room's GM, in Narrator view.</p>
${list([
  "<strong>Room storage</strong> shows how much of the room's 16 kB is used, by this and every other extension.",
  "<strong>Session</strong> (1–9999) labels growth entries and recaps. <strong>Active scene</strong> appears in recaps. The other boxes count active fate threads, NPCs and events visible to players.",
])}
<h4>Test composer</h4>
${list([
  "Shows the active test. <strong>Difficulty</strong> (0–8) sets the number of N tokens in the bag, replacing the number the player entered. <strong>Danger</strong> (1–4) is shown to everyone on the test.",
  "Tick <strong>Crucial test</strong> to mark it as crucial. Tick <strong>Test locked</strong> so the player can no longer change or clear it; they can still draw.",
  "Press <strong>Update test</strong> to apply. If the bag changes, any private draw already made is discarded.",
  "You can also draw and reveal for a player's test from the <strong>Test</strong> tab.",
])}
<h4>Complications</h4>
${list([
  "The number next to the title is the complication pool: the N tokens you can spend. It grows by every N revealed in a draw. Use <strong>− N</strong> and <strong>+ N</strong> to change it by hand, or press <strong>Reset pool to 0</strong> twice to empty it.",
  "Write a complication and press <strong>+</strong> to add it to the list and the timeline. Tick it when it has been used; ✎ edits its text and × deletes it. Up to 30 are kept.",
])}
<h4>Party dashboard</h4>
${list([
  "There is one card for each person connected, including you.",
  "Tick <strong>Out of scene</strong> when a hero leaves the scene; the change is logged on the timeline.",
  "<strong>Misfortune controls</strong> list the hero's four misfortunes. Use − and + to place N tokens on each. <strong>Inflict</strong> (available once the misfortune has a name) logs it on the timeline with its tokens and sets its tokens back to 0. Only the player can rename their misfortunes.",
  "<strong>Narrator note</strong> is a note on each hero, hidden from players' view.",
])}
<p>Below the party dashboard is <strong>Character creation options</strong>, explained in its own section.</p>`,
    },
    {
      key: "creation",
      title: "Character creation options (narrator)",
      body: `<p>At the bottom of the Narrator console, open <strong>Character creation options</strong> to guide what players can enter for the <strong>Archetype</strong>, <strong>Qualities</strong> and <strong>Abilities</strong>.</p>
${table(
  ["Mode", "What players see"],
  [
    ["Open text", "A free text field. The list is not used."],
    ["Suggestions", "A text field that suggests the listed options as they type. Any text is accepted."],
    ["Allowed options only", "A list to choose from. If you haven't added options, the field is disabled."],
  ],
)}
${list(
  [
    "Choose the mode for each field.",
    "Write the options in <strong>Allowed options</strong>, one per line: up to 20, at most 80 characters each, with no repeats.",
    "Or open <strong>Import a list</strong>: paste options and press <strong>Add pasted options</strong>, or choose a <code>.txt</code> or <code>.csv</code> file under <strong>Import a text file</strong>. Imported options are added to the box above; repeats are skipped.",
    "Press <strong>Save character rules</strong>. Nothing changes for players until you save. <strong>Reset to open text</strong> (press it twice) sets every field back to open text and empties the lists.",
  ],
  true,
)}
${list([
  "Options match regardless of capital letters, and the list's spelling is used.",
  "Heroes' existing entries are never deleted. Entries that are not on a restricted list are outlined on the sheet, with a warning for the player.",
  "These options guide the extension's forms. They don't stop someone from editing shared data by other means.",
])}`,
    },
    {
      key: "campaign",
      title: "NPCs and fate threads (narrator)",
      body: `<h4>NPCs</h4>
${list([
  "Fill in <strong>Name</strong> (required), <strong>Traits</strong>, <strong>Motivation</strong>, <strong>Secrets</strong> and <strong>Status</strong>, then press <strong>Add NPC</strong>. ✎ edits every field of an NPC; × deletes it. Up to 50 are kept.",
  "The NPCs tab is shown only in Narrator view, but it is stored in shared room data: see <em>Storage, privacy and limits</em>.",
])}
<h4>Fate threads</h4>
${list([
  "Fill in <strong>Thread title</strong> (required), <strong>Details</strong>, the status, <strong>Linked characters</strong> (separated by commas) and <strong>Linked scene</strong>, then press <strong>Add thread</strong>.",
  "Change a thread's status (Open, In progress, Resolved) from the list on its card. ✎ edits all of its fields; × deletes it. Up to 50 are kept.",
  "Threads that are not resolved count as active on the console and appear as <em>Outstanding questions</em> in recaps.",
])}`,
    },
    {
      key: "files",
      title: "Files you can import",
      body: `<p>The extension imports two kinds of file. Both must be plain text saved as UTF-8.</p>
<h4>1. Character option lists (.txt or .csv), narrator</h4>
<p>Used in <strong>Character creation options → Import a list</strong>, one file per field (Archetype, Qualities or Abilities). Put one option on each line:</p>
${code(OPTIONS_EXAMPLE_EN)}
${list([
  "One option per line. Empty lines and spaces at the start or end of a line are ignored.",
  "Commas don't split a line: <code>Strong, but slow</code> is a single option. A CSV file must therefore have <strong>one column</strong>, with no header row (a header would be imported as an option).",
  "A line wrapped in double quotes has the quotes removed, so spreadsheet exports work. Inside quotes, write <code>\"\"</code> for a double quote.",
  "Repeated options are skipped, regardless of capital letters.",
  "The file can be at most 100 KB. After importing, the field can hold at most 20 options, each at most 80 characters; otherwise nothing is imported and a message explains why.",
  "From a spreadsheet: put the options in column A, with no header, and save as CSV (UTF-8) or as a text file.",
])}
<h4>2. Hero files (.json)</h4>
<p>Used by <strong>Import hero</strong> on the Hero tab. The easiest way to make one is to press <strong>Export hero</strong> and edit the downloaded file. To write one by hand, use this structure:</p>
${code(HERO_EXAMPLE_EN)}
${table(
  ["Field", "Content"],
  [
    ["<code>format</code>", "Required. Exactly <code>\"not-the-end-hero\"</code>."],
    ["<code>version</code>", "<code>1</code>."],
    ["<code>hero</code>", "Required. The hero; every field inside it is optional, and a missing field starts empty."],
    ["<code>name</code>, <code>archetype</code>", "Text, up to 80 characters on the sheet."],
    ["<code>risk</code>", "<em>What I risk for</em>, up to 300 characters."],
    ["<code>notes1</code>, <code>notes2</code>", "<em>Resources</em> and <em>Lessons</em>, up to 2,000 characters each. Write <code>\\n</code> for a new line."],
    ["<code>traits</code>", "List of <code>{ \"id\", \"label\", \"slot\" }</code>. <code>slot</code> picks the hexagon: <strong>5–10</strong> are qualities, <strong>0–4</strong> and <strong>11–17</strong> are abilities. One trait per slot; labels up to 80 characters."],
    ["<code>misfortunes</code>", "Up to 4 <code>{ \"id\", \"label\" }</code>, in slot order. Missing slots are left empty."],
    ["<code>adrenaline</code>, <code>confusion</code>", "<code>true</code> or <code>false</code>."],
    ["<code>growth</code>", "List of <code>{ \"id\", \"trait\", \"moment\", \"session\", \"createdAt\" }</code>. <code>createdAt</code> is a date such as <code>\"2026-11-20T20:30:00.000Z\"</code>. The last 50 are kept."],
    ["<code>image</code>", "Leave <code>\"\"</code> and add the portrait from the sheet. Exported files contain the portrait as a PNG, JPEG or WebP data URL."],
  ],
)}
${list([
  "Each <code>id</code> may contain only letters, digits, <code>-</code> and <code>_</code> (up to 64), and must be different from the other ids in its list. A trait or growth entry with a missing or invalid id is skipped.",
  "The file can be at most 500 KB and must be valid JSON: double quotes around names and text, commas between items and no comma after the last one.",
  "Importing doesn't check the narrator's allowed options; entries that are not allowed are outlined on the sheet.",
  "If the file is rejected with <em>“That file isn't a hero exported from this extension”</em>, check that it is valid JSON and that <code>format</code> is spelled exactly as above.",
])}`,
    },
    {
      key: "privacy",
      title: "Storage, privacy and limits",
      body: `${list([
        "Hero sheets are stored in Owlbear Rodeo player data; everything else, including entries hidden from players, is stored in room data. Everyone in the room receives both.",
        "Entries hidden from players (narrator notes, NPCs, hidden timeline notes, hidden codex entries and relationships) are left out of players' view only. They are not encrypted: anyone in the room can read them with the browser's developer tools. Don't use them for real secrets.",
        "Owlbear Rodeo allows 16 kB of room data, shared by all the room's extensions. When a change doesn't fit, the oldest timeline events and revealed draws are removed first. Codex entries, NPCs, threads, relationships and recaps are never removed automatically: if they fill the room, the change is refused and you need to delete some.",
        "Your hero is also saved in this browser. Private browsing, or clearing site data, can lose it: export a backup.",
        "Don't store sensitive personal information in the extension.",
      ])}`,
    },
    {
      key: "trouble",
      title: "Troubleshooting",
      body: `${table(
        ["Message or problem", "What to do"],
        [
          ["<em>Room storage is full</em>", "Delete some codex entries, NPCs, threads, relationships or recaps. The narrator can check usage on the console."],
          ["<em>…'s test is still in progress</em>", "Wait for that player to reveal, or ask the narrator to clear the test."],
          ["<em>Add an action, at least one token, and a valid draw count</em>", "Fill in the action, put at least one token in the bag and draw no more than 4 tokens, nor more than the bag holds."],
          ["<em>Choose an option from the narrator's allowed list</em>", "The narrator restricted that field. Pick from the list, or ask the narrator to add the option."],
          ["<em>This image is too detailed to share</em>", "Use a smaller or simpler image, or crop it first."],
          ["<em>That file isn't a hero exported from this extension</em>", "See <em>Files you can import → Hero files</em>."],
          ["<em>Import would exceed 20 options…</em>", "Shorten the list or remove options already in the box, then import again."],
          ["<em>The extension couldn't connect to Owlbear Rodeo</em>", "Press <strong>Reload</strong>. If it keeps happening, reload the room."],
          ["A hidden tab or button is missing", "Narrator tools need the GM role in the room and <strong>View: Narrator</strong>."],
        ],
      )}
<p>To report a problem, open an issue on <a href="https://github.com/simone-anedda-dev/not-the-end-owlbear/issues" target="_blank" rel="noopener noreferrer">GitHub</a> and include your browser, device, role (narrator or player), compact or expanded mode, and the steps that cause the problem.</p>`,
    },
  ],
  creditsTitle: "Credits and licence",
  credits: `<p>Unofficial, non-commercial, fan-made extension. Original code and interface © 2026 Simone Anedda.</p><p><em>Not the End</em> is a game by Claudio Pustorino (game design: Claudio Pustorino, Fabio Airoldi, Claudio Serena), published by Fumble srls, and uses the HexSys game system.</p><p>Includes rules text and game terms adapted from the <em>Not the End</em> rulebook, released under <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/it/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 3.0 IT</a>; the material was summarised, translated, and reorganised. This extension is licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>. The licence does not cover the names and logos of their respective owners. <a href="https://github.com/simone-anedda-dev/not-the-end-owlbear/blob/main/NOTICE.md" target="_blank" rel="noopener noreferrer">Full notice</a>.</p><p>Not affiliated with, sponsored by, or endorsed by Claudio Pustorino, Fumble srls, Mana Project Studio, or Owlbear Rodeo.</p><p>Complete and authoritative rules: <a href="https://www.fumblegdr.it/giochi/not-the-end/" target="_blank" rel="noopener noreferrer">Italian edition (Fumble)</a> · <a href="https://www.drivethrurpg.com/en/product/369261/Not-The-End--Corebook" target="_blank" rel="noopener noreferrer">English edition (Mana Project Studio)</a>.</p>`,
};

const it: HelpCopy = {
  title: "Come usare l'estensione",
  installTitle: "Installazione",
  installSteps: [
    "In Owlbear Rodeo apri la pagina <strong>Extensions</strong> del tuo profilo, scegli <strong>Add custom extension</strong> e incolla l'indirizzo del manifest qui sotto.",
    "Apri una stanza come proprietario (GM) e attiva <strong>Not the End Companion</strong> nelle impostazioni delle estensioni della stanza.",
    "Ora chiunque nella stanza può aprirla dall'icona dell'estensione in alto nella stanza. I giocatori non devono installare nulla.",
  ],
  copy: "Copia manifest",
  quickTitle: "Per iniziare",
  playerTitle: "Come giocatore",
  player: [
    "Prima della prima sessione, apri <strong>Storia</strong> e racconta al narratore che tipo di storia vorresti giocare.",
    "Apri <strong>Eroe</strong>. Aggiungi un ritratto, il nome dell'eroe, <em>Per cosa rischio</em>, Risorse e Lezioni.",
    "Scrivi l'archetipo nell'esagono centrale, poi usa il campo sotto l'alveare per aggiungere qualità e abilità.",
    "Quando affronti una prova, apri <strong>Prova</strong>, descrivi ciò che fai, imposta i token e premi <strong>Condividi prova</strong>.",
    "Premi <strong>Estrai in privato</strong>, guarda i token, poi <strong>Rivela alla stanza</strong>.",
    "Usa <strong>Esporta eroe</strong> dopo ogni sessione per avere una copia della scheda.",
  ],
  narratorTitle: "Come narratore",
  narrator: [
    "Prima della prima sessione, chiedi ai giocatori di compilare il questionario <strong>Storia</strong>, poi leggi la <strong>Sintesi per la storia</strong> nella stessa scheda per preparare le sessioni.",
    "Apri <strong>Narratore</strong>. Imposta il numero della sessione e la scena attiva.",
    "Facoltativo: scegli un <strong>Tema dell’avventura</strong> nell'intestazione e configura le <strong>Opzioni creazione personaggio</strong> in fondo alla console.",
    "Quando un giocatore condivide una prova, imposta difficoltà, pericolo, prova cruciale e blocco nel <strong>Compositore della prova</strong> e premi <strong>Aggiorna prova</strong>.",
    "Spendi i token N raccolti nella riserva delle complicazioni e gestisci le sventure nella <strong>Panoramica eroi</strong>.",
    "Registra la campagna in <strong>Codex</strong>, <strong>PNG</strong>, <strong>Fili del destino</strong> e <strong>Relazioni</strong>; premi <strong>Genera riassunto</strong> a fine sessione.",
  ],
  guideTitle: "Guida",
  guideIntro: "Apri una sezione per leggere come funziona ogni parte dell'estensione.",
  sections: [
    {
      key: "basics",
      title: "Finestra, lingua e schede",
      body: `${list([
        "Le <strong>schede</strong> sono in alto. <strong>Narratore</strong>, <strong>PNG</strong> e <strong>Fili del destino</strong> compaiono solo al GM della stanza, nella vista Narratore. Da tastiera, seleziona una scheda e usa le frecce, Home e Fine per spostarti.",
        "<strong>ITA / ENG</strong> cambia la lingua solo per te. La scelta viene ricordata in questo browser.",
        "<strong>Espandi</strong> ingrandisce la finestra per la scheda completa e la console; <strong>Compatta</strong> la rimpicciolisce per tenerla accanto alla mappa.",
        "<strong>Tema dell’avventura</strong> (solo narratore) cambia l'aspetto per tutti: Classico, Fantasy, Fantascienza, Horror / Dark fantasy o Noir / Mistero. La disposizione resta la stessa. I giocatori vedono il nome del tema nell'intestazione.",
        "<strong>Vista: Narratore / Giocatore</strong> (solo GM) mostra l'estensione come la vedono i giocatori, senza le schede del narratore e le voci nascoste. I tuoi permessi non cambiano: puoi sempre aggiornare, cancellare ed estrarre per qualsiasi prova.",
        "<strong>Connesso</strong> nell'intestazione indica che l'estensione è collegata alla stanza. <strong>Anteprima</strong> indica che è stata aperta fuori da Owlbear Rodeo: non viene condiviso nulla.",
        "I campi di testo si salvano quando li lasci (clicca altrove o premi Tab). Caselle, elenchi e pulsanti salvano subito.",
        "<strong>Regole</strong> è un breve riassunto delle regole su prove, token, rischiare, prove cruciali, uscire di scena e la fine.",
      ])}`,
    },
    {
      key: "hero",
      title: "Scheda eroe",
      body: `${list([
        "<strong>Schede eroe</strong>: i pulsanti in alto passano da <strong>Il mio eroe</strong> agli eroi delle altre persone connesse. Gli eroi degli altri sono in sola lettura.",
        "<strong>Ritratto</strong>: premi <strong>Aggiungi immagine</strong> e scegli un file PNG, JPEG o WebP. Viene ridimensionato a massimo 320 pixel e compresso prima di essere condiviso. Se l'immagine risulta troppo dettagliata, usane una più piccola o semplice. <strong>Rimuovi immagine</strong> la elimina.",
        "<strong>Nome eroe</strong>, <strong>Per cosa rischio</strong>, <strong>Risorse</strong> (fino a 5: equipaggiamento, contatti, denaro, documenti…) e <strong>Lezioni</strong> sono testo libero.",
        "<strong>Sventure</strong>: quattro spazi a destra. Scrivi il nome della sventura quando ne ricevi una; il narratore vi colloca i token N dalla console. Solo tu puoi rinominare le tue sventure.",
        "<strong>Stati</strong>: spunta <strong>Adrenalina</strong> o <strong>Confusione</strong> quando l'eroe si trova in quello stato.",
      ])}
<h4>L'alveare</h4>
${list([
  "L'esagono centrale è l'<strong>archetipo</strong>. Scrivilo, oppure sceglilo dalla lista se il narratore ha impostato opzioni consentite.",
  "I 6 esagoni intorno sono le <strong>qualità</strong>; i 12 dell'anello esterno sono le <strong>abilità</strong>.",
  "<strong>Aggiungere un tratto</strong>: sotto l'alveare scegli <strong>Qualità</strong> o <strong>Abilità</strong>, scrivi il tratto (o sceglilo dalla lista) e premi <strong>Aggiungi</strong>. Va nel primo esagono libero di quel tipo. Un tipo è disattivato quando i suoi esagoni sono pieni. Il suggerimento accanto al campo indica se il narratore permette testo libero, offre suggerimenti o accetta solo le opzioni consentite.",
  "<strong>Spostare un tratto</strong>: trascina un esagono compilato su un altro. Su schermo touch o da tastiera, tocca l'esagono (o selezionalo e premi Invio o Spazio), poi tocca l'esagono di destinazione. Se è occupato, i due tratti si scambiano. Tocca di nuovo l'esagono scelto, premi Esc o scegli <strong>Annulla spostamento</strong> per fermarti.",
  "<strong>Modificare un tratto</strong>: premi ✎ sull'esagono, cambia il testo e premi Invio o clicca altrove. Esc annulla. Cancella tutto il testo, o scegli <strong>— Rimuovi —</strong> da una lista, per eliminare il tratto.",
  "Se il narratore cambia le opzioni consentite, i tratti non più presenti in una lista restano ma vengono evidenziati, e sotto l'alveare compare un avviso. Modificali insieme al narratore.",
])}
<h4>Diario di crescita</h4>
<p>Quando l'eroe cambia, scrivi il <strong>Tratto evoluto</strong> e il <strong>Momento significativo</strong>, poi premi <strong>Registra crescita</strong>. Ogni voce riporta il numero di sessione impostato dal narratore. Le voci più recenti compaiono per prime; vengono conservate le ultime 50. Sulla tua scheda, ✎ modifica una voce (<strong>Salva</strong>, o Invio, conferma; <strong>Annulla</strong>, o Esc, scarta le modifiche) e × la elimina.</p>
<h4>Copia di sicurezza e cambio di dispositivo</h4>
<p>Il tuo eroe è salvato in questo browser e ti segue in ogni stanza che apri qui. <strong>Esporta eroe</strong> lo scarica come file <code>.json</code>. Su un altro dispositivo o browser premi <strong>Importa eroe</strong>, scegli il file, poi premi due volte <strong>Sostituisci il mio eroe con “…”</strong> per confermare. L'importazione sostituisce tutto l'eroe attuale. Il formato del file è descritto in <em>File che puoi importare</em>.</p>
<h4>Ricominciare da capo</h4>
<p><strong>Azzera eroe</strong> svuota tutta la scheda (nome, ritratto, tratti, sventure, stati, appunti e diario di crescita) per creare un nuovo eroe. Premilo due volte per confermare. Non si può annullare: se pensi di volere di nuovo l'eroe, esportane prima una copia.</p>`,
    },
    {
      key: "tests",
      title: "Prove ed estrazioni",
      body: `<p>Nella stanza c'è una sola prova condivisa alla volta. Tutti la vedono, ma solo chi estrae vede i token finché non li rivela.</p>
${list(
  [
    "Apri <strong>Prova</strong> e scrivi ciò che fai in <strong>Descrivi ciò che fai</strong>.",
    "Imposta i <strong>Token positivi (P)</strong>, da 0 a 18: di solito uno per ogni tratto che metti in gioco. Imposta i <strong>Token negativi (N)</strong>, da 0 a 8, come indicato dal narratore.",
    "Imposta <strong>Estrai da 1 a 4</strong>: quanti token estrai. Non possono essere più di quelli nel sacchetto.",
    "Premi <strong>Condividi prova</strong>. La prova compare in <strong>Prova condivisa</strong> per tutti, con il sacchetto e le indicazioni di pericolo, difficoltà, prova cruciale e blocco, e viene registrata nella cronologia.",
    "Attendi il narratore se vuole modificare la prova. Cambiare la difficoltà cambia il sacchetto.",
    "Premi <strong>Estrai in privato</strong>. I token vengono estratti a caso senza reinserimento e li vedi solo tu. Hai una sola estrazione per prova, che resta anche se ricarichi.",
    "Premi <strong>Rivela alla stanza</strong>. L'estrazione viene aggiunta a <strong>Cronologia</strong> e alla cronologia della sessione, e gli N estratti vanno nella riserva delle complicazioni del narratore.",
  ],
  true,
)}
<h4>Chi può fare cosa</h4>
${list([
  "Finché la prova non è rivelata, solo il giocatore che l'ha condivisa (se il narratore non l'ha bloccata) e il narratore possono modificarla con <strong>Aggiorna prova</strong>, rimuoverla con <strong>Cancella</strong> o estrarre. Aggiornare la tua prova mantiene le impostazioni del narratore.",
  "Dopo la rivelazione, chiunque può condividere la prova successiva, che sostituisce quella precedente.",
  "Se la prova cambia prima che tu riveli l'estrazione (per esempio il narratore cambia la difficoltà), l'estrazione privata viene annullata ed estrai di nuovo.",
  "Rischiare (estrarre fino a 5 token) non è automatizzato: gestiscilo al tavolo seguendo la scheda <strong>Regole</strong>.",
])}
<h4>Cronologia</h4>
<p><strong>Cronologia</strong> elenca le estrazioni rivelate, dalla più recente, con giocatore, token, azione e ora. Vengono conservate le ultime 20. Il narratore può premere due volte <strong>Svuota cronologia</strong> per eliminarle tutte.</p>`,
    },
    {
      key: "timeline",
      title: "Cronologia della sessione",
      body: `${list([
        "La cronologia registra automaticamente: prove condivise, estrazioni rivelate, complicazioni aggiunte, sventure inflitte ed eroi che escono o rientrano in scena.",
        "Usa i filtri (Tutti, Prove, Estrazioni, Complicazioni, Scena, Note) per mostrare un solo tipo di evento.",
        "Narratore: scrivi un <strong>Titolo evento</strong> (obbligatorio) e, se vuoi, i <strong>Dettagli della nota</strong>, poi premi <strong>Aggiungi nota</strong>. Togli la spunta da <strong>Visibile ai giocatori</strong> per nasconderla alla loro vista.",
        "Narratore: ✎ modifica titolo, dettagli e visibilità di un evento; × lo elimina. <strong>Svuota</strong> li elimina tutti; premilo due volte per confermare.",
        "Vengono conservati gli ultimi 100 eventi. Quando lo spazio della stanza è pieno, vengono rimossi per primi i più vecchi.",
      ])}`,
    },
    {
      key: "codex",
      title: "Codex della campagna",
      body: `${list([
        "Tutti possono leggere il Codex. Scrivi in <strong>Cerca nel codex</strong> per cercare in titoli e dettagli, e usa l'elenco delle categorie per mostrarne una sola.",
        "Narratore: scrivi un <strong>Titolo</strong> (obbligatorio), scegli una categoria (Personaggi, Luoghi, Fazioni, Oggetti importanti o Note di sessione), aggiungi i <strong>Dettagli</strong> e premi <strong>Aggiungi voce</strong>.",
        "Spunta <strong>Nascosto ai giocatori</strong> per escludere una voce dalla loro vista.",
        "Narratore: ✎ modifica una voce (titolo, categoria, dettagli e visibilità); × la elimina. Vengono conservate fino a 50 voci.",
      ])}`,
    },
    {
      key: "relations",
      title: "Relazioni",
      body: `${list([
        "Tutti possono leggere la rete delle relazioni. Solo il narratore aggiunge, modifica ed elimina le relazioni.",
        "Compila <strong>Personaggio o PNG</strong> e <strong>Destinatario</strong> (entrambi obbligatori) e il tipo di legame (fiducia, rivalità, debito…).",
        "Imposta l'intensità con il cursore, da −3 (ostile) a 0 fino a +3 (legame forte).",
        "Spunta <strong>Nascosto ai giocatori</strong> se serve, poi premi <strong>Aggiungi relazione</strong>. ✎ modifica una relazione, compresi intensità e visibilità; × la elimina. Ne vengono conservate fino a 100.",
      ])}`,
    },
    {
      key: "recap",
      title: "Riassunti di sessione",
      body: `${list([
        "A fine sessione il narratore preme <strong>Genera riassunto</strong>. Tutti possono leggere i riassunti.",
        "Un riassunto registra numero di sessione e scena attiva, gli ultimi 5 eventi della cronologia visibili ai giocatori come <em>Eventi chiave</em> e tutti i fili del destino non risolti come <em>Domande aperte</em>.",
        "Un riassunto è un'istantanea: le modifiche successive a cronologia o fili non lo aggiornano. Il narratore può premere ✎ per correggere riassunto, eventi chiave e domande aperte (uno per riga), o × per eliminarlo. <strong>Elimina tutti</strong> cancella ogni riassunto; premilo due volte per confermare. Vengono conservati gli ultimi 20.",
      ])}`,
    },
    {
      key: "story",
      title: "Questionario sulla storia",
      body: `<p>La scheda <strong>Storia</strong> permette ai giocatori di dire al narratore che tipo di storia vorrebbero giocare. Il narratore usa le risposte riunite come base per preparare le sessioni.</p>
<h4>Come giocatore</h4>
${list([
  "Ogni domanda è facoltativa. Le risposte vengono salvate mentre le cambi (i campi di testo quando li lasci) e restano in questo browser, quindi ti seguono in ogni stanza che apri qui.",
  "<strong>Ambientazione</strong>: spunta tutte le ambientazioni che ti piacerebbero, oppure <em>Sorprendimi</em>.",
  "<strong>Atmosfera</strong>: scegli il tono (da leggero a cupo), il ritmo (da lento a rapido), chi guida la trama (dal narratore agli eroi) e il formato (sessioni autoconclusive, un breve arco o una lunga campagna). <em>Nessuna preferenza</em> esclude la domanda.",
  "<strong>Cosa ti piace</strong>: per esplorazione, intrigo e dialogo, azione e pericolo, mistero, dramma personale e dilemmi morali, scegli quanto ne vorresti, da <em>Non fa per me</em> a <em>Indispensabile</em>.",
  "<strong>La tua storia</strong>: la storia del tuo eroe, i temi che vorresti esplorare e le ispirazioni (libri, film, serie, giochi).",
  "<strong>Limiti e veli</strong>: i limiti sono contenuti che non devono comparire nella storia; i veli sono contenuti che possono accadere, ma fuori scena. Scrivine uno per riga o separali con virgole. Il narratore vede limiti e veli di tutti in un'unica lista, senza nomi.",
  "<strong>Cancella le mie risposte</strong> (premuto due volte) svuota il questionario.",
  "Le tue risposte compaiono solo nella vista del narratore, ma sono salvate nei tuoi dati condivisi di giocatore, che chiunque nella stanza può leggere con gli strumenti per sviluppatori del browser. Non scrivere nulla che debba restare segreto.",
])}
<h4>Come narratore</h4>
${list([
  "Nella vista Narratore la scheda mostra la <strong>Sintesi per la storia</strong>: quante persone nella stanza hanno risposto, chi manca ancora e le risposte riunite.",
  "<strong>Ambientazione</strong> e <strong>Formato</strong> mostrano quanti giocatori hanno scelto ogni opzione. <strong>Atmosfera</strong> mostra la media di tono, ritmo e trama, e segna una domanda con <em>pareri discordi</em> quando le risposte distano 3 passi o più.",
  "<strong>Cosa ti piace</strong> elenca l'interesse medio per ogni tipo di scena, con <em>Punta su</em> (media 3,5 o più) e <em>Tieni leggero</em> (2 o meno).",
  "<strong>Suggerimenti per la traccia</strong> trasforma le risposte in consigli di preparazione. <strong>Idee dei giocatori</strong> elenca storia dell'eroe, temi, ispirazioni e note di ogni giocatore.",
  "<strong>Aggiungi come filo del destino</strong> crea un filo del destino aperto dalla storia dell'eroe di un giocatore, collegato a quell'eroe.",
  "<strong>Copia sintesi</strong> copia l'intera sintesi come testo da incollare nei tuoi appunti. Se la copia è bloccata, il testo compare in un riquadro da selezionare e copiare.",
  "Le risposte sono condivise mentre ogni giocatore è nella stanza. Chi ha risposto in una visita precedente ricompare quando riapre l'estensione. Per compilare tu un questionario, passa alla vista Giocatore.",
])}`,
    },
    {
      key: "console",
      title: "Console del narratore",
      body: `<p>La scheda <strong>Narratore</strong> è visibile solo al GM della stanza, nella vista Narratore.</p>
${list([
  "<strong>Spazio della stanza</strong> mostra quanto dei 16 kB della stanza è usato, da questa e da tutte le altre estensioni.",
  "<strong>Sessione</strong> (1–9999) etichetta voci di crescita e riassunti. <strong>Scena attiva</strong> compare nei riassunti. Gli altri riquadri contano i fili attivi, i PNG e gli eventi visibili ai giocatori.",
])}
<h4>Compositore della prova</h4>
${list([
  "Mostra la prova attiva. <strong>Difficoltà</strong> (0–8) imposta il numero di token N nel sacchetto, sostituendo quello inserito dal giocatore. <strong>Pericolo</strong> (1–4) è mostrato a tutti sulla prova.",
  "Spunta <strong>Prova cruciale</strong> per segnarla come cruciale. Spunta <strong>Prova bloccata</strong> perché il giocatore non possa più modificarla o cancellarla; può comunque estrarre.",
  "Premi <strong>Aggiorna prova</strong> per applicare. Se il sacchetto cambia, un'eventuale estrazione privata già fatta viene annullata.",
  "Puoi anche estrarre e rivelare per la prova di un giocatore dalla scheda <strong>Prova</strong>.",
])}
<h4>Complicazioni</h4>
${list([
  "Il numero accanto al titolo è la riserva delle complicazioni: i token N che puoi spendere. Cresce con ogni N rivelato in un'estrazione. Usa <strong>− N</strong> e <strong>+ N</strong> per modificarla a mano, o premi due volte <strong>Azzera la riserva</strong> per svuotarla.",
  "Scrivi una complicazione e premi <strong>+</strong> per aggiungerla all'elenco e alla cronologia. Spuntala quando è stata usata; ✎ ne modifica il testo e × la elimina. Ne vengono conservate fino a 30.",
])}
<h4>Panoramica eroi</h4>
${list([
  "C'è una scheda per ogni persona connessa, te compreso.",
  "Spunta <strong>Fuori scena</strong> quando un eroe esce di scena; il cambio viene registrato nella cronologia.",
  "<strong>Controlli sventure</strong> elenca le quattro sventure dell'eroe. Usa − e + per collocare token N su ciascuna. <strong>Infliggi</strong> (disponibile quando la sventura ha un nome) la registra nella cronologia con i suoi token e li riporta a 0. Solo il giocatore può rinominare le proprie sventure.",
  "<strong>Nota del narratore</strong> è una nota su ogni eroe, nascosta alla vista dei giocatori.",
])}
<p>Sotto la panoramica si trovano le <strong>Opzioni creazione personaggio</strong>, spiegate nella loro sezione.</p>`,
    },
    {
      key: "creation",
      title: "Opzioni creazione personaggio (narratore)",
      body: `<p>In fondo alla console del narratore apri <strong>Opzioni creazione personaggio</strong> per guidare ciò che i giocatori possono inserire in <strong>Archetipo</strong>, <strong>Qualità</strong> e <strong>Abilità</strong>.</p>
${table(
  ["Modalità", "Cosa vedono i giocatori"],
  [
    ["Testo libero", "Un campo di testo libero. La lista non viene usata."],
    ["Suggerimenti", "Un campo di testo che suggerisce le opzioni della lista mentre si scrive. Qualsiasi testo è accettato."],
    ["Solo opzioni consentite", "Una lista da cui scegliere. Se non hai aggiunto opzioni, il campo è disattivato."],
  ],
)}
${list(
  [
    "Scegli la modalità di ogni campo.",
    "Scrivi le opzioni in <strong>Opzioni consentite</strong>, una per riga: massimo 20, ciascuna di massimo 80 caratteri, senza ripetizioni.",
    "Oppure apri <strong>Importa una lista</strong>: incolla le opzioni e premi <strong>Aggiungi opzioni incollate</strong>, o scegli un file <code>.txt</code> o <code>.csv</code> in <strong>Importa un file di testo</strong>. Le opzioni importate si aggiungono al riquadro sopra; le ripetizioni vengono saltate.",
    "Premi <strong>Salva regole personaggio</strong>. Per i giocatori non cambia nulla finché non salvi. <strong>Ripristina testo libero</strong> (premilo due volte) riporta ogni campo al testo libero e svuota le liste.",
  ],
  true,
)}
${list([
  "Le opzioni corrispondono senza distinguere maiuscole e minuscole, e viene usata la grafia della lista.",
  "Le voci già presenti negli eroi non vengono mai eliminate. Quelle che non sono in una lista ristretta vengono evidenziate sulla scheda, con un avviso per il giocatore.",
  "Queste opzioni guidano i moduli dell'estensione. Non impediscono a qualcuno di modificare i dati condivisi in altri modi.",
])}`,
    },
    {
      key: "campaign",
      title: "PNG e fili del destino (narratore)",
      body: `<h4>PNG</h4>
${list([
  "Compila <strong>Nome</strong> (obbligatorio), <strong>Tratti</strong>, <strong>Motivazione</strong>, <strong>Segreti</strong> e <strong>Stato</strong>, poi premi <strong>Aggiungi PNG</strong>. ✎ modifica tutti i campi di un PNG; × lo elimina. Ne vengono conservati fino a 50.",
  "La scheda PNG è mostrata solo nella vista Narratore, ma è salvata nei dati condivisi della stanza: vedi <em>Spazio, privacy e limiti</em>.",
])}
<h4>Fili del destino</h4>
${list([
  "Compila <strong>Titolo</strong> (obbligatorio), <strong>Dettagli</strong>, lo stato, <strong>Personaggi collegati</strong> (separati da virgole) e <strong>Scena collegata</strong>, poi premi <strong>Aggiungi filo</strong>.",
  "Cambia lo stato di un filo (Aperto, In corso, Risolto) dall'elenco sulla sua scheda. ✎ ne modifica tutti i campi; × lo elimina. Ne vengono conservati fino a 50.",
  "I fili non risolti contano come attivi nella console e compaiono come <em>Domande aperte</em> nei riassunti.",
])}`,
    },
    {
      key: "files",
      title: "File che puoi importare",
      body: `<p>L'estensione importa due tipi di file. Entrambi devono essere testo semplice salvato in UTF-8.</p>
<h4>1. Liste di opzioni del personaggio (.txt o .csv), narratore</h4>
<p>Si usano in <strong>Opzioni creazione personaggio → Importa una lista</strong>, un file per campo (Archetipo, Qualità o Abilità). Scrivi un'opzione per riga:</p>
${code(OPTIONS_EXAMPLE_IT)}
${list([
  "Un'opzione per riga. Le righe vuote e gli spazi all'inizio o alla fine di una riga vengono ignorati.",
  "Le virgole non dividono la riga: <code>Forte, ma lento</code> è una sola opzione. Un file CSV deve quindi avere <strong>una sola colonna</strong>, senza riga di intestazione (verrebbe importata come opzione).",
  "Una riga racchiusa tra virgolette doppie perde le virgolette, così funzionano le esportazioni dai fogli di calcolo. Dentro le virgolette, scrivi <code>\"\"</code> per una virgoletta doppia.",
  "Le opzioni ripetute vengono saltate, senza distinguere maiuscole e minuscole.",
  "Il file può essere di massimo 100 KB. Dopo l'importazione il campo può contenere al massimo 20 opzioni, ciascuna di massimo 80 caratteri; altrimenti non viene importato nulla e un messaggio spiega il motivo.",
  "Da un foglio di calcolo: metti le opzioni nella colonna A, senza intestazione, e salva come CSV (UTF-8) o come file di testo.",
])}
<h4>2. File eroe (.json)</h4>
<p>Si usano con <strong>Importa eroe</strong> nella scheda Eroe. Il modo più semplice per crearne uno è premere <strong>Esporta eroe</strong> e modificare il file scaricato. Per scriverlo a mano usa questa struttura:</p>
${code(HERO_EXAMPLE_IT)}
${table(
  ["Campo", "Contenuto"],
  [
    ["<code>format</code>", "Obbligatorio. Esattamente <code>\"not-the-end-hero\"</code>."],
    ["<code>version</code>", "<code>1</code>."],
    ["<code>hero</code>", "Obbligatorio. L'eroe; ogni campo al suo interno è facoltativo, e un campo mancante parte vuoto."],
    ["<code>name</code>, <code>archetype</code>", "Testo, fino a 80 caratteri sulla scheda."],
    ["<code>risk</code>", "<em>Per cosa rischio</em>, fino a 300 caratteri."],
    ["<code>notes1</code>, <code>notes2</code>", "<em>Risorse</em> e <em>Lezioni</em>, fino a 2.000 caratteri ciascuno. Scrivi <code>\\n</code> per andare a capo."],
    ["<code>traits</code>", "Elenco di <code>{ \"id\", \"label\", \"slot\" }</code>. <code>slot</code> indica l'esagono: <strong>5–10</strong> sono qualità, <strong>0–4</strong> e <strong>11–17</strong> sono abilità. Un tratto per esagono; testo fino a 80 caratteri."],
    ["<code>misfortunes</code>", "Fino a 4 <code>{ \"id\", \"label\" }</code>, nell'ordine degli spazi. Gli spazi mancanti restano vuoti."],
    ["<code>adrenaline</code>, <code>confusion</code>", "<code>true</code> o <code>false</code>."],
    ["<code>growth</code>", "Elenco di <code>{ \"id\", \"trait\", \"moment\", \"session\", \"createdAt\" }</code>. <code>createdAt</code> è una data come <code>\"2026-11-20T20:30:00.000Z\"</code>. Vengono conservate le ultime 50."],
    ["<code>image</code>", "Lascia <code>\"\"</code> e aggiungi il ritratto dalla scheda. I file esportati contengono il ritratto come data URL PNG, JPEG o WebP."],
  ],
)}
${list([
  "Ogni <code>id</code> può contenere solo lettere, cifre, <code>-</code> e <code>_</code> (fino a 64) e deve essere diverso dagli altri id del suo elenco. Un tratto o una voce di crescita senza id valido viene saltato.",
  "Il file può essere di massimo 500 KB e deve essere JSON valido: virgolette doppie attorno a nomi e testi, virgole tra gli elementi e nessuna virgola dopo l'ultimo.",
  "L'importazione non controlla le opzioni consentite dal narratore; le voci non consentite vengono evidenziate sulla scheda.",
  "Se il file viene rifiutato con <em>“Il file non è un eroe esportato da questa estensione”</em>, controlla che sia JSON valido e che <code>format</code> sia scritto esattamente come sopra.",
])}`,
    },
    {
      key: "privacy",
      title: "Spazio, privacy e limiti",
      body: `${list([
        "Le schede eroe sono salvate nei dati giocatore di Owlbear Rodeo; tutto il resto, comprese le voci nascoste ai giocatori, nei dati della stanza. Chiunque nella stanza riceve entrambi.",
        "Le voci nascoste ai giocatori (note del narratore, PNG, note nascoste della cronologia, voci del codex e relazioni nascoste) sono escluse solo dalla loro vista. Non sono cifrate: chiunque nella stanza può leggerle con gli strumenti per sviluppatori del browser. Non usarle per segreti veri.",
        "Owlbear Rodeo concede 16 kB di dati per stanza, condivisi da tutte le estensioni della stanza. Quando una modifica non ci sta, vengono rimossi per primi gli eventi più vecchi della cronologia e le estrazioni rivelate. Voci del codex, PNG, fili, relazioni e riassunti non vengono mai rimossi automaticamente: se riempiono la stanza la modifica viene rifiutata e devi eliminarne alcuni.",
        "Il tuo eroe è salvato anche in questo browser. La navigazione privata, o la cancellazione dei dati del sito, possono farlo perdere: esporta una copia.",
        "Non inserire informazioni personali sensibili nell'estensione.",
      ])}`,
    },
    {
      key: "trouble",
      title: "Risoluzione dei problemi",
      body: `${table(
        ["Messaggio o problema", "Cosa fare"],
        [
          ["<em>Lo spazio della stanza è pieno</em>", "Elimina alcune voci del codex, PNG, fili, relazioni o riassunti. Il narratore può controllare lo spazio nella console."],
          ["<em>La prova di … è ancora in corso</em>", "Attendi che quel giocatore riveli, o chiedi al narratore di cancellare la prova."],
          ["<em>Aggiungi un’azione, almeno un token e un numero valido di estrazioni</em>", "Scrivi l'azione, metti almeno un token nel sacchetto ed estrai al massimo 4 token, e non più di quelli nel sacchetto."],
          ["<em>Scegli un’opzione dalla lista consentita dal narratore</em>", "Il narratore ha ristretto quel campo. Scegli dalla lista, o chiedi al narratore di aggiungere l'opzione."],
          ["<em>L’immagine è troppo dettagliata per essere condivisa</em>", "Usa un'immagine più piccola o semplice, o ritagliala prima."],
          ["<em>Il file non è un eroe esportato da questa estensione</em>", "Vedi <em>File che puoi importare → File eroe</em>."],
          ["<em>L’importazione supererebbe il limite di 20 opzioni…</em>", "Accorcia la lista o rimuovi opzioni già presenti nel riquadro, poi importa di nuovo."],
          ["<em>L’estensione non è riuscita a collegarsi a Owlbear Rodeo</em>", "Premi <strong>Ricarica</strong>. Se succede ancora, ricarica la stanza."],
          ["Manca una scheda o un pulsante", "Gli strumenti del narratore richiedono il ruolo GM nella stanza e <strong>Vista: Narratore</strong>."],
        ],
      )}
<p>Per segnalare un problema apri una segnalazione su <a href="https://github.com/simone-anedda-dev/not-the-end-owlbear/issues" target="_blank" rel="noopener noreferrer">GitHub</a> indicando browser, dispositivo, ruolo (narratore o giocatore), modalità compatta o espansa e i passaggi che causano il problema.</p>`,
    },
  ],
  creditsTitle: "Crediti e licenza",
  credits: `<p>Estensione amatoriale, non ufficiale e non commerciale. Codice e interfaccia originali © 2026 Simone Anedda.</p><p><em>Not the End</em> è un gioco di Claudio Pustorino (game design: Claudio Pustorino, Fabio Airoldi, Claudio Serena), pubblicato a cura di Fumble srls, e utilizza il sistema di gioco HexSys.</p><p>Include testi di regole e termini di gioco adattati dal <em>Manuale di gioco</em> di <em>Not the End</em>, rilasciato con licenza <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/it/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 3.0 IT</a>; il materiale è stato riassunto, tradotto e riorganizzato. L'estensione è rilasciata con licenza <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>. La licenza non copre nomi e loghi dei rispettivi titolari. <a href="https://github.com/simone-anedda-dev/not-the-end-owlbear/blob/main/NOTICE.md" target="_blank" rel="noopener noreferrer">Avviso completo</a>.</p><p>Non affiliata, sponsorizzata né approvata da Claudio Pustorino, Fumble srls, Mana Project Studio o Owlbear Rodeo.</p><p>Regole complete e ufficiali: <a href="https://www.fumblegdr.it/giochi/not-the-end/" target="_blank" rel="noopener noreferrer">edizione italiana (Fumble)</a> · <a href="https://www.drivethrurpg.com/en/product/369261/Not-The-End--Corebook" target="_blank" rel="noopener noreferrer">edizione inglese (Mana Project Studio)</a>.</p>`,
};

export function helpView(language: Language): string {
  const c = language === "it" ? it : en;
  const sections = c.sections
    .map((s) => `<details class="help-section" data-key="help-${s.key}"><summary>${s.title}</summary><div class="help-body">${s.body}</div></details>`)
    .join("");
  return `<section class="card help-card"><h2>${c.title}</h2>
<div class="help-install"><h3>${c.installTitle}</h3>${list(c.installSteps, true)}<code class="help-manifest">${MANIFEST}</code><button type="button" id="copy-manifest" class="btn primary">${c.copy}</button></div>
<h3 class="help-heading">${c.quickTitle}</h3>
<div class="help-grid"><article><h3>${c.playerTitle}</h3>${list(c.player, true)}</article><article><h3>${c.narratorTitle}</h3>${list(c.narrator, true)}</article></div>
<h3 class="help-heading">${c.guideTitle}</h3><p class="help-intro">${c.guideIntro}</p>
<div class="help-sections">${sections}</div>
<div class="help-grid"><article class="help-credits"><h3>${c.creditsTitle}</h3>${c.credits}</article></div></section>`;
}
