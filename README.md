# Not the End Companion for Owlbear Rodeo

![Not the End Companion logo](public/logo-v1.png)

[English](#english) | [Italiano](#italiano)

> **Unofficial fan-made project / Progetto amatoriale non ufficiale**  
> This extension is not affiliated with or endorsed by the creators or publishers of *Not the End* or by Owlbear Rodeo. No official illustrations are included.  
> Questa estensione non è affiliata né approvata dagli autori o editori di *Not the End* o da Owlbear Rodeo. Non include illustrazioni ufficiali.

---

# English

A bilingual companion extension for playing **Not the End** in **Owlbear Rodeo**. It provides shared hero sheets, a draggable hexagonal hive, token draws, a rules reference, session history, and narrator tools inside the Owlbear Rodeo room.

## Install

Add this manifest URL as a custom extension in Owlbear Rodeo:

```text
https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json
```

Then enable **Not the End Companion** in your room. Players joining the room can access it from the room's extension menu without installing anything locally. If you previously installed it from the old manifest URL, update or reinstall the extension using this URL.

## Links

- [Open the live extension](https://simone-anedda-dev.github.io/not-the-end-owlbear/)
- [View the extension manifest](https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json)
- [View the source repository](https://github.com/simone-anedda-dev/not-the-end-owlbear)
- [Report a bug or request a feature](https://github.com/simone-anedda-dev/not-the-end-owlbear/issues)

## Features

### Shared hero sheets

- Hero name and character image
- “What I risk for” field
- Resources and Lessons fields
- Hexagonal hive laid out as in the rulebook: archetype in the centre, 6 qualities around it, 12 abilities in the outer ring
- Drag a hexagon, or tap it and then tap another one (works on touch screens and with the keyboard)
- Archetype, qualities, and abilities edited in place
- Four misfortune slots
- Adrenaline and Confusion states
- Read-only viewing of connected players' sheets
- Character data shared through Owlbear Rodeo player metadata
- Character growth journal
- Export and import your hero as a file

### HexSys test tools

- Positive and negative token bag
- Draw one to four tokens without replacement
- One private draw per test, kept until you reveal it
- Shared draw history
- Danger, difficulty, crucial-test, and lock status shown to everyone
- Only the test's owner or the narrator can change, clear, or draw from a test; once revealed, anyone can start the next one. A locked test can be changed only by the narrator.

### Narrator tools

- Narrator console, available to the Owlbear Rodeo GM role
- Narrator / Player view switch, so the GM can check what players see
- Room storage meter
- Party dashboard
- Complication pool and queue
- Misfortune token controls
- Inflict misfortunes and record them in the timeline
- Mark heroes in or out of the scene
- Narrator notes on each hero (hidden from players' view; see [Privacy and data](#privacy-and-data))

### Session timeline

- Automatically records tests, revealed draws, complications, and scene changes
- Shared notes and notes hidden from players
- Event filtering
- Narrator controls to delete or clear entries

### Campaign Codex

- Shared searchable entries
- Characters, locations, factions, important items, and session notes
- Entries can be hidden from players' view
- Persistent campaign-wide room storage

### Campaign planning and narrative tools

- NPC manager and fate thread tracker
- Relationship web
- Structured session recaps
- Story questionnaire for players, combined into a story brief for the narrator to outline the sessions
- Campaign dashboard with active scene, session number, recent events, NPCs, and active fate threads

### Rules and interface

- Built-in Help tab with a full user guide and the formats of the files you can import
- English and Italian interface
- Bilingual rules reference
- Compact and expanded layouts
- Responsive layout for smaller screens
- Visible keyboard focus and reduced-motion support

## Quick start

**As a player**

1. Open **Hero**. Add a portrait, your hero's name, *What I risk for*, Resources and Lessons.
2. Type your archetype in the centre hexagon, then use the field under the hive to add qualities and abilities.
3. When you face a test, open **Test**, describe what you do, set the tokens and press **Share test**.
4. Press **Draw privately**, look at your tokens, then **Reveal to room**.
5. Use **Export hero** after each session to keep a backup of your sheet.

**As narrator**

1. Open **Narrator**. Set the session number and the active scene.
2. Optional: choose an **Adventure theme** in the header and set up **Character creation options** at the bottom of the console.
3. When a player shares a test, set its difficulty, danger, crucial and lock options in the **Test composer** and press **Update test**.
4. Spend the N tokens collected in the complication pool, and track misfortunes in the **Party dashboard**.
5. Record the campaign in **Codex**, **NPCs**, **Fate threads** and **Relationships**; press **Generate recap** at the end of the session.

## User guide

The same guide is available in the extension's **Help** tab, in English and Italian.

### Window, language and tabs

- **Tabs** run across the top. **Narrator**, **NPCs** and **Fate threads** appear only to the room's GM, in Narrator view. With the keyboard, focus a tab and use the arrow keys, Home and End to move between tabs.
- **ITA / ENG** changes the language for you only. Your choice is remembered in this browser.
- **Expand** enlarges the window for the full sheet and the console; **Compact** shrinks it to sit beside the map.
- **Adventure theme** (narrator only) changes the look for everyone: Classic, Fantasy, Sci-fi, Horror / Dark fantasy or Noir / Mystery. Each theme changes the palette, borders and fonts; the layout stays the same. Players see the current theme's name in the header.
- **View: Narrator / Player** (GM only) shows the extension as players see it, without the narrator tabs and hidden entries. Your permissions don't change.
- **Connected** in the header means the extension is linked to the room. **Preview** means it was opened outside Owlbear Rodeo; nothing is shared.
- Text fields save when you leave them (click elsewhere or press Tab). Checkboxes, lists and buttons save straight away.
- **Rules** is a short summary of the rules for tests, tokens, taking a risk, crucial tests, leaving the scene and the end.

### Hero sheet

- **Hero sheets**: the buttons at the top switch between **My hero** and the heroes of the other people connected. Other heroes are read-only.
- **Portrait**: press **Add image** and choose a PNG, JPEG or WebP file. It is resized to at most 320 pixels and compressed before it is shared. If it is reported as too detailed, use a smaller or simpler picture.
- **Hero name**, **What I risk for**, **Resources** (up to 5: equipment, contacts, money, documents…) and **Lessons** are free text.
- **Misfortunes**: four slots. Type a misfortune's name when you receive one; the narrator places N tokens on it from the console. Only you can rename your misfortunes.
- **States**: tick **Adrenaline** or **Confusion** when your hero is in that state.

**The hive**

- The centre hexagon is your **archetype**. Type it in, or choose it from the list if the narrator has set allowed options.
- The 6 hexagons around it are **qualities**; the 12 in the outer ring are **abilities**.
- **Add a trait**: under the hive, choose **Qualities** or **Abilities**, type the trait (or pick it from the list) and press **Add**. It goes into the first empty hexagon of that kind. A kind is greyed out when its hexagons are full.
- **Move a trait**: drag a filled hexagon onto another one. On a touch screen or with the keyboard, tap the hexagon (or focus it and press Enter or Space), then tap where it should go. If that hexagon is filled, the two traits swap. Tap the selected hexagon again, press Escape or choose **Cancel move** to stop.
- **Edit a trait**: press ✎ on the hexagon, change the text and press Enter or click elsewhere. Escape cancels. Delete all the text, or choose **— Remove —** from a list, to remove the trait.
- If the narrator changes the allowed options, traits no longer on a list are kept but outlined, with a warning under the hive.

**Growth journal**: write the **Trait changed** and the **Significant moment**, then press **Record growth**. Each entry is labelled with the session number set by the narrator. The last 50 are kept. On your own sheet, ✎ edits an entry (**Save** or Enter keeps it, **Cancel** or Escape discards) and × deletes it.

**Backup**: your hero is saved in this browser and follows you to every room you open there. **Export hero** downloads it as a `.json` file. On another device, press **Import hero**, choose the file, then press **Replace my hero with "…"** twice to confirm. Importing replaces your whole current hero. See [Files you can import](#files-you-can-import).

**Starting over**: **Reset hero** (pressed twice) clears the whole sheet — name, portrait, traits, misfortunes, states, notes and growth journal. It can't be undone, so export a backup first.

### Tests and draws

The room has one shared test at a time. Everyone sees it, but only the person who drew sees the tokens until they are revealed.

1. Open **Test** and write what you do in **Describe what you do**.
2. Set **Positive tokens (P)**, 0–18 (usually one for each trait you bring into play), and **Negative tokens (N)**, 0–8, as the narrator tells you.
3. Set **Draw 1 to 4**. It can't be more than the tokens in the bag.
4. Press **Share test**. Everyone sees the test with the bag and the danger, difficulty, crucial and locked badges; it is logged on the timeline.
5. Wait for the narrator if they want to adjust the test. Changing the difficulty changes the bag.
6. Press **Draw privately**. Tokens are drawn at random without replacement and only you see them. You get one draw per test, kept if you reload.
7. Press **Reveal to room**. The draw goes to **History** and the timeline, and the N drawn are added to the narrator's complication pool.

- While a test is not revealed, only the player who shared it (unless the narrator locked it) and the narrator can update it, clear it or draw for it. Updating your own test keeps the narrator's settings.
- Once a test is revealed, anyone can share the next one, which replaces it.
- If the test changes before you reveal, your private draw is discarded and you draw again.
- Taking a risk (drawing up to 5 tokens) is not automated: play it at the table.
- **History** lists revealed draws, newest first. The last 20 are kept. The narrator can press **Clear history** twice to delete them all.

### Session timeline

- Records automatically: tests shared, draws revealed, complications added, misfortunes inflicted, and heroes leaving or returning to the scene.
- Filter buttons: All, Tests, Draws, Complications, Scene, Notes.
- Narrator: write an **Event title** (required) and optional details, then press **Add note**. Untick **Visible to players** to hide it from players' view. ✎ edits an event's title, details and visibility; × deletes one event; **Clear** (pressed twice) deletes them all.
- The last 100 events are kept; when room storage is full, the oldest go first.

### Campaign Codex

- Everyone can search titles and details and filter by category.
- Narrator: write a **Title** (required), choose a category (Characters, Locations, Factions, Important items or Session notes), add **Details** and press **Add entry**. Tick **Hidden from players** to keep it out of players' view. ✎ edits an entry; × deletes it. Up to 50 entries.

### Relationships

- Everyone can read the relationship web; only the narrator adds, edits (✎) and deletes (×).
- Fill in **Character or NPC** and **Related to** (both required) and the kind of bond, set the strength from −3 to +3 with the slider, optionally tick **Hidden from players**, and press **Add relation**. Up to 100.

### Session recaps

- The narrator presses **Generate recap**; everyone can read the result.
- A recap records the session number and active scene, the last 5 timeline events visible to players (*Key events*) and every unresolved fate thread (*Outstanding questions*).
- A recap is a snapshot; later changes to the timeline or threads don't update it. The narrator can press ✎ to correct the summary, key events and outstanding questions (one per line), × to delete a recap, or **Clear all** (pressed twice) to delete every recap. The last 20 are kept.

### Story questionnaire

The **Story** tab lets players tell the narrator what kind of story they would like to play; the narrator uses the combined answers as the grounds for outlining the sessions.

As a player:

- Every question is optional. Answers save as you change them (text fields when you leave them) and stay in this browser, so they follow you to every room you open there.
- **Setting**: tick every kind of setting you'd enjoy, or *Surprise me*.
- **Feel**: tone (light to dark), pace (slow-burn to fast), who drives the plot (the narrator to the heroes) and format (standalone sessions, a short arc or a long campaign). *No preference* leaves a question out.
- **What you enjoy**: how much exploration, intrigue and dialogue, action and danger, mystery, personal drama and moral dilemmas you'd like, from *Not for me* to *Essential*.
- **Your story**: your hero's story, themes to explore, and inspirations.
- **Lines and veils**: lines are content that must not appear; veils are content that may happen off-screen only. One per line or comma-separated. The narrator sees everyone's lines and veils in one list, without names.
- **Clear my answers** (pressed twice) empties the questionnaire.
- Only the narrator's view shows your answers, but they are stored in your shared player data, which anyone in the room could read with browser developer tools.

As narrator (Narrator view), the tab shows the **Story brief**:

- How many people in the room have answered, and who hasn't yet.
- Votes for each setting and format; the average tone, pace and plot, marked *players disagree* when answers are 3 or more steps apart; the average interest in each kind of scene, with *Focus on* (3.5 or more) and *Keep light* (2 or less).
- Everyone's lines and veils combined, **Suggestions for the outline** derived from the answers, and each player's hero story, themes, inspirations and notes.
- **Add as fate thread** creates an open fate thread from a player's hero story. **Copy brief** copies the whole brief as text for your notes.
- Answers are shared while each player is in the room; a player who answered earlier appears again when they reopen the extension. Switch to Player view to fill in a questionnaire yourself.

### Narrator console

Visible only to the room's GM, in Narrator view.

- **Room storage** shows how much of the room's 16 kB is used by all extensions.
- **Session** (1–9999) labels growth entries and recaps; **Active scene** appears in recaps. The other boxes count active threads, NPCs and events visible to players.
- **Test composer**: **Difficulty** (0–8) sets the number of N tokens in the bag, replacing the player's number; **Danger** (1–4) is shown on the test. **Crucial test** marks it as crucial. **Test locked** stops the player changing or clearing it (they can still draw). Press **Update test**. If the bag changes, a private draw already made is discarded. You can also draw and reveal for a player's test from the **Test** tab.
- **Complications**: the number beside the title is the pool of N tokens you can spend; it grows with every N revealed, and **− N** / **+ N** change it by hand; **Reset pool to 0** (pressed twice) empties it. Write a complication and press **+** to add it to the list and the timeline; tick it when used; ✎ edits its text; × deletes. Up to 30.
- **Party dashboard**: one card per connected person. **Out of scene** logs the change on the timeline. **Misfortune controls** place N tokens on each misfortune with − and +; **Inflict** (once the misfortune has a name) logs it with its tokens and resets them to 0. **Narrator note** is hidden from players' view.

### Character creation options (narrator)

At the bottom of the Narrator console, **Character creation options** guide what players can enter for the **Archetype**, **Qualities** and **Abilities**.

| Mode | What players see |
| --- | --- |
| Open text | A free text field. The list is not used. |
| Suggestions | A text field that suggests the listed options. Any text is accepted. |
| Allowed options only | A list to choose from. With no options, the field is disabled. |

1. Choose the mode for each field.
2. Write the options in **Allowed options**, one per line: up to 20, at most 80 characters each, no repeats.
3. Or open **Import a list**: paste options and press **Add pasted options**, or choose a `.txt` / `.csv` file under **Import a text file**. Imported options are added to the box; repeats are skipped.
4. Press **Save character rules**. Nothing changes for players until you save. **Reset to open text** (pressed twice) sets every field back to open text and empties the lists.

Options match regardless of capital letters, and the list's spelling is used. Existing hero entries are never deleted; those not on a restricted list are outlined on the sheet. These options guide the extension's forms; they are not server-side tamper protection.

### NPCs and fate threads (narrator)

- **NPCs**: fill in **Name** (required), **Traits**, **Motivation**, **Secrets** and **Status**, then press **Add NPC**. ✎ edits every field; × deletes. Up to 50. The tab is shown only in Narrator view, but it is stored in shared room data (see [Privacy and data](#privacy-and-data)).
- **Fate threads**: fill in **Thread title** (required), **Details**, the status, **Linked characters** (comma-separated) and **Linked scene**, then press **Add thread**. Change status (Open, In progress, Resolved) from each card's list. Unresolved threads count as active and appear in recaps. ✎ edits every field; × deletes. Up to 50.

## Files you can import

The extension imports two kinds of file. Both must be plain text saved as UTF-8.

### Character option lists (.txt or .csv)

Used by the narrator in **Character creation options → Import a list**, one file per field (Archetype, Qualities or Abilities). One option per line:

```text
Quick-witted
Stubborn
Loyal to a fault
"Strong, but slow"
```

- Empty lines and spaces at the start or end of a line are ignored.
- Commas don't split a line: `Strong, but slow` is one option. A CSV must have **one column** and **no header row** (a header would be imported as an option).
- A line wrapped in double quotes has the quotes removed, so spreadsheet exports work. Inside quotes, `""` stands for a double quote.
- Repeats are skipped, regardless of capital letters.
- At most 100 KB per file. After importing, a field can hold at most 20 options of at most 80 characters each; otherwise nothing is imported and a message explains why.
- From a spreadsheet: put the options in column A, with no header, and save as CSV (UTF-8) or text.

### Hero files (.json)

Used by **Import hero** on the Hero tab. The easiest way to make one is to press **Export hero** and edit the downloaded file. To write one by hand:

```json
{
  "format": "not-the-end-hero",
  "version": 1,
  "hero": {
    "name": "Mira Vale",
    "risk": "My younger brother",
    "notes1": "Old map\nLantern\nA favour from the harbourmaster",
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
}
```

| Field | Content |
| --- | --- |
| `format` | Required. Exactly `"not-the-end-hero"`. |
| `version` | `1`. |
| `hero` | Required. Every field inside it is optional; a missing field starts empty. |
| `name`, `archetype` | Text, up to 80 characters on the sheet. |
| `risk` | *What I risk for*, up to 300 characters. |
| `notes1`, `notes2` | *Resources* and *Lessons*, up to 2,000 characters each. `\n` is a new line. |
| `traits` | List of `{ "id", "label", "slot" }`. Slots **5–10** are qualities; **0–4** and **11–17** are abilities. One trait per slot; labels up to 80 characters. |
| `misfortunes` | Up to 4 `{ "id", "label" }`, in slot order. Missing slots stay empty. |
| `adrenaline`, `confusion` | `true` or `false`. |
| `growth` | List of `{ "id", "trait", "moment", "session", "createdAt" }`; `createdAt` is an ISO date. The last 50 are kept. |
| `image` | Leave `""` and add the portrait from the sheet. Exported files hold it as a PNG, JPEG or WebP data URL. |

- Each `id` may contain only letters, digits, `-` and `_` (up to 64) and must be unique within its list. A trait or growth entry with a missing or invalid id is skipped.
- At most 500 KB, and it must be valid JSON (double quotes, commas between items, no trailing comma).
- Importing doesn't check the narrator's allowed options; entries that aren't allowed are outlined on the sheet.
- *"That file isn't a hero exported from this extension"* means the file isn't valid JSON or `format` is wrong.

## Troubleshooting

| Message or problem | What to do |
| --- | --- |
| *Room storage is full* | Delete some codex entries, NPCs, threads, relationships or recaps. |
| *…'s test is still in progress* | Wait for that player to reveal, or ask the narrator to clear the test. |
| *Add an action, at least one token, and a valid draw count* | Fill in the action, put at least one token in the bag and draw 1–4 tokens, no more than the bag holds. |
| *Choose an option from the narrator's allowed list* | Pick from the list, or ask the narrator to add the option. |
| *This image is too detailed to share* | Use a smaller or simpler image. |
| *That file isn't a hero exported from this extension* | See [Hero files](#hero-files-json). |
| *Import would exceed 20 options…* | Shorten the list or remove options already in the box. |
| *The extension couldn't connect to Owlbear Rodeo* | Press **Reload**; if it persists, reload the room. |
| A narrator tab or button is missing | Narrator tools need the GM role and **View: Narrator**. |

## Privacy and data

The extension stores hero sheets and story questionnaire answers in Owlbear Rodeo player metadata and all other game state in room metadata. Everyone in the room receives both. Character images are resized and compressed in the browser before being added to a player's shared hero data.

Entries hidden from players (narrator notes, NPC secrets, hidden timeline notes, and hidden codex or relationship entries) are left out of the players' view only. They are not encrypted, and anyone in the room can read them with browser developer tools. Don't use them for real secrets.

Owlbear Rodeo limits room metadata to 16 kB, shared by every extension in the room. The Narrator console shows how much is used. When a change would not fit, the oldest timeline entries and revealed draws are removed first; codex entries, NPCs, threads, relationships, and recaps are never removed automatically, so if those fill the room the change is refused with a message.

Your hero is also saved in your browser, so it follows you to every room you open there. Use **Export hero** to keep a backup or move it to another device.

Do not use the extension to store sensitive personal information.

## Support

Use [GitHub Issues](https://github.com/simone-anedda-dev/not-the-end-owlbear/issues) for bug reports, compatibility problems, and feature requests.

Please include:

- Browser and version
- Desktop, phone, or tablet
- Owlbear Rodeo role: Narrator (GM) or player
- Compact or expanded mode
- Steps to reproduce the problem
- Screenshot or console error, when available

## Browser and device testing

Before requesting Owlbear Rodeo verification, testing should cover:

- Chrome, Firefox, and Safari
- Desktop, phone, and tablet layouts
- Narrator and player roles
- Private browsing or cookies disabled
- Rooms with a scene open and rooms without a scene open
- One-player and multiplayer rooms

## Verification status

This extension is not currently verified by Owlbear Rodeo. Verification requires acceptance into the official extension store, community review, and successful completion of Owlbear Rodeo's verification requirements.

## Development

Requirements:

- Node.js 22.6 or later
- npm

```bash
npm ci          # install the exact versions in package-lock.json
npm test        # unit tests for validation, storage limits, test rules and the hive
npm run dev     # local server
npm run build   # type-check and production build
npm run preview
```

While `npm run dev` is running, add `http://localhost:5173/not-the-end-owlbear/manifest.json` to Owlbear Rodeo. The dev server rewrites that manifest to point at your local code; the published manifest is unchanged.

## Deployment

The extension is deployed with GitHub Pages. Every push to `main` triggers `.github/workflows/deploy.yml`, which installs with `npm ci`, runs the tests, builds the Vite project and deploys `dist`.

## Project structure

```text
LICENSE              CC BY-NC-SA 4.0 licence text
NOTICE.md            Copyright, attribution, and licence notice
.github/workflows/   GitHub Pages deployment
public/              Manifest, icon, and logo
src/                 Extension code and styles
test/                Unit tests (npm test)
index.html           Vite entry page
vite.config.ts       Vite and GitHub Pages configuration
```

## Credits and attribution

- *Not the End* is a game by Claudio Pustorino. Game design: Claudio Pustorino, Fabio Airoldi, Claudio Serena. Published by [Fumble srls](https://fumblegdr.it). It uses the HexSys game system.
- Owlbear Rodeo belongs to its respective creators.
- Extension code and companion interface: © 2026 Simone Anedda.

For the complete and authoritative rules, please get the official game:

- [Italian edition — Fumble](https://www.fumblegdr.it/giochi/not-the-end/)
- [English edition — Mana Project Studio](https://www.drivethrurpg.com/en/product/369261/Not-The-End--Corebook)

## Licence

This extension includes rules text and game terms adapted from the *Not the End* rulebook (*Manuale di gioco*), which is released under [CC BY-NC-SA 3.0 IT](https://creativecommons.org/licenses/by-nc-sa/3.0/it/). Changes were made: the material was summarised, translated, and reorganised as an interactive Owlbear Rodeo extension.

The extension is licensed under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/). You may share and adapt it for non-commercial purposes, with attribution, under the same licence. See [NOTICE.md](NOTICE.md) for the full notice and [LICENSE](LICENSE) for the licence text.

The licence does not cover the names and logos of *Not the End*, HexSys, Fumble, Mana Project Studio, or Owlbear Rodeo. Third-party software packages remain under their own licences.

---

# Italiano

Un'estensione bilingue per giocare a **Not the End** in **Owlbear Rodeo**. Include schede eroe condivise, un alveare esagonale trascinabile, estrazione dei token, riassunto delle regole, cronologia della sessione e strumenti per il narratore direttamente nella stanza di Owlbear Rodeo.

## Installazione

Aggiungi questo indirizzo manifest come estensione personalizzata in Owlbear Rodeo:

```text
https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json
```

Attiva quindi **Not the End Companion** nella stanza. I giocatori che entrano nella stanza possono aprirla dal menu delle estensioni senza installare nulla sul proprio dispositivo. Se l'avevi installata usando il vecchio URL del manifest, aggiorna o reinstalla l'estensione usando questo URL.

## Collegamenti

- [Apri l'estensione](https://simone-anedda-dev.github.io/not-the-end-owlbear/)
- [Visualizza il manifest](https://simone-anedda-dev.github.io/not-the-end-owlbear/manifest.json)
- [Visualizza il repository](https://github.com/simone-anedda-dev/not-the-end-owlbear)
- [Segnala un problema o proponi una funzione](https://github.com/simone-anedda-dev/not-the-end-owlbear/issues)

## Funzioni

### Schede eroe condivise

- Nome e immagine del personaggio
- Campo “Per cosa rischio”
- Campi Risorse e Lezioni
- Alveare esagonale disposto come nel manuale: archetipo al centro, 6 qualità intorno e 12 abilità nell'anello esterno
- Trascina un esagono, oppure toccalo e poi tocca un altro esagono (funziona su schermi touch e con la tastiera)
- Archetipo, qualità e abilità modificabili direttamente nell'esagono
- Quattro spazi per le sventure
- Stati Adrenalina e Confusione
- Visualizzazione in sola lettura delle schede dei giocatori connessi
- Dati del personaggio condivisi tramite i metadati giocatore di Owlbear Rodeo
- Diario di crescita del personaggio
- Esportazione e importazione dell'eroe come file

### Strumenti per le prove HexSys

- Sacchetto con token positivi e negativi
- Estrazione da uno a quattro token senza reinserimento
- Una sola estrazione privata per prova, conservata finché non la riveli
- Cronologia condivisa delle estrazioni
- Pericolo, difficoltà, prova cruciale e blocco visibili a tutti
- Solo chi ha condiviso la prova o il narratore possono modificarla, cancellarla o estrarre; dopo la rivelazione chiunque può avviare la prova successiva. Una prova bloccata può essere modificata solo dal narratore.

### Strumenti del narratore

- Console riservata al GM in base al ruolo Owlbear Rodeo
- Selettore di vista Narratore / Giocatore, per controllare ciò che vedono i giocatori
- Indicatore dello spazio usato nella stanza
- Panoramica del gruppo
- Riserva e coda delle complicazioni
- Controlli dei token sulle sventure
- Possibilità di infliggere sventure e registrarle nella cronologia
- Stato dentro o fuori scena
- Note del narratore su ogni eroe (nascoste alla vista dei giocatori; vedi [Privacy e dati](#privacy-e-dati))

### Cronologia della sessione

- Registra automaticamente prove, estrazioni rivelate, complicazioni e cambi di scena
- Note condivise o nascoste ai giocatori
- Filtri degli eventi
- Controlli GM per eliminare eventi o svuotare la cronologia

### Codex della campagna

- Voci condivise e ricercabili
- Personaggi, luoghi, fazioni, oggetti importanti e note di sessione
- Voci che si possono nascondere alla vista dei giocatori
- Memorizzazione persistente condivisa nella stanza

### Strumenti di pianificazione e narrazione

- Gestione dei PNG e tracciamento dei fili del destino
- Rete delle relazioni
- Riassunti di sessione strutturati
- Questionario sulla storia per i giocatori, riunito in una sintesi con cui il narratore prepara le sessioni
- Pannello della campagna con scena attiva, numero di sessione, eventi recenti, PNG e fili del destino attivi

### Regole e interfaccia

- Scheda Aiuto con una guida completa e i formati dei file da importare
- Interfaccia italiana e inglese
- Riassunto bilingue delle regole
- Modalità compatta ed espansa
- Layout adattivo per schermi più piccoli
- Focus da tastiera visibile e supporto alla riduzione delle animazioni

## Per iniziare

**Come giocatore**

1. Apri **Eroe**. Aggiungi un ritratto, il nome dell'eroe, *Per cosa rischio*, Risorse e Lezioni.
2. Scrivi l'archetipo nell'esagono centrale, poi usa il campo sotto l'alveare per aggiungere qualità e abilità.
3. Quando affronti una prova, apri **Prova**, descrivi ciò che fai, imposta i token e premi **Condividi prova**.
4. Premi **Estrai in privato**, guarda i token, poi **Rivela alla stanza**.
5. Usa **Esporta eroe** dopo ogni sessione per avere una copia della scheda.

**Come narratore**

1. Apri **Narratore**. Imposta il numero della sessione e la scena attiva.
2. Facoltativo: scegli un **Tema dell’avventura** nell'intestazione e configura le **Opzioni creazione personaggio** in fondo alla console.
3. Quando un giocatore condivide una prova, imposta difficoltà, pericolo, prova cruciale e blocco nel **Compositore della prova** e premi **Aggiorna prova**.
4. Spendi i token N raccolti nella riserva delle complicazioni e gestisci le sventure nella **Panoramica eroi**.
5. Registra la campagna in **Codex**, **PNG**, **Fili del destino** e **Relazioni**; premi **Genera riassunto** a fine sessione.

## Guida

La stessa guida è disponibile nella scheda **Aiuto** dell'estensione, in italiano e in inglese.

### Finestra, lingua e schede

- Le **schede** sono in alto. **Narratore**, **PNG** e **Fili del destino** compaiono solo al GM della stanza, nella vista Narratore. Da tastiera, seleziona una scheda e usa le frecce, Home e Fine per spostarti.
- **ITA / ENG** cambia la lingua solo per te. La scelta viene ricordata in questo browser.
- **Espandi** ingrandisce la finestra per la scheda completa e la console; **Compatta** la rimpicciolisce per tenerla accanto alla mappa.
- **Tema dell’avventura** (solo narratore) cambia l'aspetto per tutti: Classico, Fantasy, Fantascienza, Horror / Dark fantasy o Noir / Mistero. Ogni tema cambia colori, bordi e caratteri; la disposizione resta la stessa. I giocatori vedono il nome del tema nell'intestazione.
- **Vista: Narratore / Giocatore** (solo GM) mostra l'estensione come la vedono i giocatori, senza le schede del narratore e le voci nascoste. I tuoi permessi non cambiano.
- **Connesso** nell'intestazione indica che l'estensione è collegata alla stanza. **Anteprima** indica che è stata aperta fuori da Owlbear Rodeo: non viene condiviso nulla.
- I campi di testo si salvano quando li lasci (clicca altrove o premi Tab). Caselle, elenchi e pulsanti salvano subito.
- **Regole** è un breve riassunto delle regole su prove, token, rischiare, prove cruciali, uscire di scena e la fine.

### Scheda eroe

- **Schede eroe**: i pulsanti in alto passano da **Il mio eroe** agli eroi delle altre persone connesse. Gli eroi degli altri sono in sola lettura.
- **Ritratto**: premi **Aggiungi immagine** e scegli un file PNG, JPEG o WebP. Viene ridimensionato a massimo 320 pixel e compresso prima di essere condiviso. Se risulta troppo dettagliato, usa un'immagine più piccola o semplice.
- **Nome eroe**, **Per cosa rischio**, **Risorse** (fino a 5: equipaggiamento, contatti, denaro, documenti…) e **Lezioni** sono testo libero.
- **Sventure**: quattro spazi. Scrivi il nome della sventura quando ne ricevi una; il narratore vi colloca i token N dalla console. Solo tu puoi rinominare le tue sventure.
- **Stati**: spunta **Adrenalina** o **Confusione** quando l'eroe si trova in quello stato.

**L'alveare**

- L'esagono centrale è l'**archetipo**. Scrivilo, oppure sceglilo dalla lista se il narratore ha impostato opzioni consentite.
- I 6 esagoni intorno sono le **qualità**; i 12 dell'anello esterno sono le **abilità**.
- **Aggiungere un tratto**: sotto l'alveare scegli **Qualità** o **Abilità**, scrivi il tratto (o sceglilo dalla lista) e premi **Aggiungi**. Va nel primo esagono libero di quel tipo. Un tipo è disattivato quando i suoi esagoni sono pieni.
- **Spostare un tratto**: trascina un esagono compilato su un altro. Su schermo touch o da tastiera, tocca l'esagono (o selezionalo e premi Invio o Spazio), poi tocca la destinazione. Se è occupata, i due tratti si scambiano. Tocca di nuovo l'esagono scelto, premi Esc o scegli **Annulla spostamento** per fermarti.
- **Modificare un tratto**: premi ✎ sull'esagono, cambia il testo e premi Invio o clicca altrove. Esc annulla. Cancella tutto il testo, o scegli **— Rimuovi —** da una lista, per eliminare il tratto.
- Se il narratore cambia le opzioni consentite, i tratti non più in una lista restano ma vengono evidenziati, con un avviso sotto l'alveare.

**Diario di crescita**: scrivi il **Tratto evoluto** e il **Momento significativo**, poi premi **Registra crescita**. Ogni voce riporta il numero di sessione impostato dal narratore. Vengono conservate le ultime 50. Sulla tua scheda, ✎ modifica una voce (**Salva** o Invio conferma, **Annulla** o Esc scarta) e × la elimina.

**Copia di sicurezza**: il tuo eroe è salvato in questo browser e ti segue in ogni stanza che apri lì. **Esporta eroe** lo scarica come file `.json`. Su un altro dispositivo premi **Importa eroe**, scegli il file, poi premi due volte **Sostituisci il mio eroe con "…"** per confermare. L'importazione sostituisce tutto l'eroe attuale. Vedi [File che puoi importare](#file-che-puoi-importare).

**Ricominciare da capo**: **Azzera eroe** (premuto due volte) svuota tutta la scheda — nome, ritratto, tratti, sventure, stati, appunti e diario di crescita. Non si può annullare: esporta prima una copia.

### Prove ed estrazioni

Nella stanza c'è una sola prova condivisa alla volta. Tutti la vedono, ma solo chi estrae vede i token finché non li rivela.

1. Apri **Prova** e scrivi ciò che fai in **Descrivi ciò che fai**.
2. Imposta i **Token positivi (P)**, da 0 a 18 (di solito uno per ogni tratto che metti in gioco), e i **Token negativi (N)**, da 0 a 8, come indicato dal narratore.
3. Imposta **Estrai da 1 a 4**. Non possono essere più dei token nel sacchetto.
4. Premi **Condividi prova**. Tutti vedono la prova con il sacchetto e le indicazioni di pericolo, difficoltà, prova cruciale e blocco; viene registrata nella cronologia.
5. Attendi il narratore se vuole modificare la prova. Cambiare la difficoltà cambia il sacchetto.
6. Premi **Estrai in privato**. I token vengono estratti a caso senza reinserimento e li vedi solo tu. Hai una sola estrazione per prova, che resta anche se ricarichi.
7. Premi **Rivela alla stanza**. L'estrazione va in **Cronologia** e nella cronologia della sessione, e gli N estratti vanno nella riserva delle complicazioni del narratore.

- Finché la prova non è rivelata, solo il giocatore che l'ha condivisa (se il narratore non l'ha bloccata) e il narratore possono aggiornarla, cancellarla o estrarre. Aggiornare la tua prova mantiene le impostazioni del narratore.
- Dopo la rivelazione, chiunque può condividere la prova successiva, che sostituisce la precedente.
- Se la prova cambia prima che tu riveli, l'estrazione privata viene annullata ed estrai di nuovo.
- Rischiare (estrarre fino a 5 token) non è automatizzato: gestiscilo al tavolo.
- **Cronologia** elenca le estrazioni rivelate, dalla più recente. Vengono conservate le ultime 20. Il narratore può premere due volte **Svuota cronologia** per eliminarle tutte.

### Cronologia della sessione

- Registra automaticamente: prove condivise, estrazioni rivelate, complicazioni aggiunte, sventure inflitte ed eroi che escono o rientrano in scena.
- Filtri: Tutti, Prove, Estrazioni, Complicazioni, Scena, Note.
- Narratore: scrivi un **Titolo evento** (obbligatorio) e, se vuoi, i dettagli, poi premi **Aggiungi nota**. Togli la spunta da **Visibile ai giocatori** per nasconderla alla loro vista. ✎ modifica titolo, dettagli e visibilità di un evento; × elimina un evento; **Svuota** (premuto due volte) li elimina tutti.
- Vengono conservati gli ultimi 100 eventi; quando lo spazio della stanza è pieno, vengono rimossi per primi i più vecchi.

### Codex della campagna

- Tutti possono cercare in titoli e dettagli e filtrare per categoria.
- Narratore: scrivi un **Titolo** (obbligatorio), scegli una categoria (Personaggi, Luoghi, Fazioni, Oggetti importanti o Note di sessione), aggiungi i **Dettagli** e premi **Aggiungi voce**. Spunta **Nascosto ai giocatori** per escluderla dalla loro vista. ✎ modifica una voce; × la elimina. Fino a 50 voci.

### Relazioni

- Tutti possono leggere la rete delle relazioni; solo il narratore aggiunge, modifica (✎) ed elimina (×).
- Compila **Personaggio o PNG** e **Destinatario** (entrambi obbligatori) e il tipo di legame, imposta l'intensità da −3 a +3 con il cursore, spunta se vuoi **Nascosto ai giocatori** e premi **Aggiungi relazione**. Fino a 100.

### Riassunti di sessione

- Il narratore preme **Genera riassunto**; tutti possono leggerlo.
- Un riassunto registra numero di sessione e scena attiva, gli ultimi 5 eventi della cronologia visibili ai giocatori (*Eventi chiave*) e tutti i fili del destino non risolti (*Domande aperte*).
- Un riassunto è un'istantanea: le modifiche successive a cronologia o fili non lo aggiornano. Il narratore può premere ✎ per correggere riassunto, eventi chiave e domande aperte (uno per riga), × per eliminarlo, o **Elimina tutti** (premuto due volte) per cancellarli tutti. Vengono conservati gli ultimi 20.

### Questionario sulla storia

La scheda **Storia** permette ai giocatori di dire al narratore che tipo di storia vorrebbero giocare; il narratore usa le risposte riunite come base per preparare le sessioni.

Come giocatore:

- Ogni domanda è facoltativa. Le risposte vengono salvate mentre le cambi (i campi di testo quando li lasci) e restano in questo browser, quindi ti seguono in ogni stanza che apri lì.
- **Ambientazione**: spunta tutte le ambientazioni che ti piacerebbero, oppure *Sorprendimi*.
- **Atmosfera**: tono (da leggero a cupo), ritmo (da lento a rapido), chi guida la trama (dal narratore agli eroi) e formato (sessioni autoconclusive, un breve arco o una lunga campagna). *Nessuna preferenza* esclude la domanda.
- **Cosa ti piace**: quanta esplorazione, intrigo e dialogo, azione e pericolo, mistero, dramma personale e dilemmi morali vorresti, da *Non fa per me* a *Indispensabile*.
- **La tua storia**: la storia del tuo eroe, i temi da esplorare e le ispirazioni.
- **Limiti e veli**: i limiti sono contenuti che non devono comparire; i veli sono contenuti che possono accadere solo fuori scena. Uno per riga o separati da virgole. Il narratore vede limiti e veli di tutti in un'unica lista, senza nomi.
- **Cancella le mie risposte** (premuto due volte) svuota il questionario.
- Le tue risposte compaiono solo nella vista del narratore, ma sono salvate nei tuoi dati condivisi di giocatore, che chiunque nella stanza può leggere con gli strumenti per sviluppatori del browser.

Come narratore (vista Narratore), la scheda mostra la **Sintesi per la storia**:

- Quante persone nella stanza hanno risposto e chi manca ancora.
- I voti per ogni ambientazione e formato; la media di tono, ritmo e trama, segnata con *pareri discordi* quando le risposte distano 3 passi o più; l'interesse medio per ogni tipo di scena, con *Punta su* (3,5 o più) e *Tieni leggero* (2 o meno).
- Limiti e veli di tutti riuniti, **Suggerimenti per la traccia** ricavati dalle risposte, e storia dell'eroe, temi, ispirazioni e note di ogni giocatore.
- **Aggiungi come filo del destino** crea un filo del destino aperto dalla storia dell'eroe di un giocatore. **Copia sintesi** copia l'intera sintesi come testo per i tuoi appunti.
- Le risposte sono condivise mentre ogni giocatore è nella stanza; chi ha risposto in precedenza ricompare quando riapre l'estensione. Passa alla vista Giocatore per compilare tu un questionario.

### Console del narratore

Visibile solo al GM della stanza, nella vista Narratore.

- **Spazio della stanza** mostra quanto dei 16 kB della stanza è usato da tutte le estensioni.
- **Sessione** (1–9999) etichetta voci di crescita e riassunti; **Scena attiva** compare nei riassunti. Gli altri riquadri contano fili attivi, PNG ed eventi visibili ai giocatori.
- **Compositore della prova**: **Difficoltà** (0–8) imposta il numero di token N nel sacchetto, sostituendo quello del giocatore; **Pericolo** (1–4) è mostrato sulla prova. **Prova cruciale** la segna come cruciale. **Prova bloccata** impedisce al giocatore di modificarla o cancellarla (può comunque estrarre). Premi **Aggiorna prova**. Se il sacchetto cambia, un'estrazione privata già fatta viene annullata. Puoi anche estrarre e rivelare per la prova di un giocatore dalla scheda **Prova**.
- **Complicazioni**: il numero accanto al titolo è la riserva di token N da spendere; cresce con ogni N rivelato, e **− N** / **+ N** la modificano a mano; **Azzera la riserva** (premuto due volte) la svuota. Scrivi una complicazione e premi **+** per aggiungerla all'elenco e alla cronologia; spuntala quando è usata; ✎ ne modifica il testo; × la elimina. Fino a 30.
- **Panoramica eroi**: una scheda per ogni persona connessa. **Fuori scena** registra il cambio nella cronologia. **Controlli sventure** collocano token N su ogni sventura con − e +; **Infliggi** (quando la sventura ha un nome) la registra con i suoi token e li riporta a 0. **Nota del narratore** è nascosta alla vista dei giocatori.

### Opzioni creazione personaggio (narratore)

In fondo alla console del narratore, **Opzioni creazione personaggio** guidano ciò che i giocatori possono inserire in **Archetipo**, **Qualità** e **Abilità**.

| Modalità | Cosa vedono i giocatori |
| --- | --- |
| Testo libero | Un campo di testo libero. La lista non viene usata. |
| Suggerimenti | Un campo di testo che suggerisce le opzioni della lista. Qualsiasi testo è accettato. |
| Solo opzioni consentite | Una lista da cui scegliere. Senza opzioni, il campo è disattivato. |

1. Scegli la modalità di ogni campo.
2. Scrivi le opzioni in **Opzioni consentite**, una per riga: massimo 20, ciascuna di massimo 80 caratteri, senza ripetizioni.
3. Oppure apri **Importa una lista**: incolla le opzioni e premi **Aggiungi opzioni incollate**, o scegli un file `.txt` / `.csv` in **Importa un file di testo**. Le opzioni importate si aggiungono al riquadro; le ripetizioni vengono saltate.
4. Premi **Salva regole personaggio**. Per i giocatori non cambia nulla finché non salvi. **Ripristina testo libero** (premuto due volte) riporta ogni campo al testo libero e svuota le liste.

Le opzioni corrispondono senza distinguere maiuscole e minuscole, e viene usata la grafia della lista. Le voci già presenti negli eroi non vengono mai eliminate; quelle fuori da una lista ristretta vengono evidenziate sulla scheda. Queste opzioni guidano i moduli dell'estensione; non sono una protezione lato server contro le manomissioni.

### PNG e fili del destino (narratore)

- **PNG**: compila **Nome** (obbligatorio), **Tratti**, **Motivazione**, **Segreti** e **Stato**, poi premi **Aggiungi PNG**. ✎ modifica tutti i campi; × elimina. Fino a 50. La scheda è mostrata solo nella vista Narratore, ma è salvata nei dati condivisi della stanza (vedi [Privacy e dati](#privacy-e-dati)).
- **Fili del destino**: compila **Titolo** (obbligatorio), **Dettagli**, lo stato, **Personaggi collegati** (separati da virgole) e **Scena collegata**, poi premi **Aggiungi filo**. Cambia lo stato (Aperto, In corso, Risolto) dall'elenco su ogni scheda. I fili non risolti contano come attivi e compaiono nei riassunti. ✎ modifica tutti i campi; × elimina. Fino a 50.

## File che puoi importare

L'estensione importa due tipi di file. Entrambi devono essere testo semplice salvato in UTF-8.

### Liste di opzioni del personaggio (.txt o .csv)

Si usano dal narratore in **Opzioni creazione personaggio → Importa una lista**, un file per campo (Archetipo, Qualità o Abilità). Un'opzione per riga:

```text
Arguto
Testardo
Leale fino in fondo
"Forte, ma lento"
```

- Le righe vuote e gli spazi all'inizio o alla fine di una riga vengono ignorati.
- Le virgole non dividono la riga: `Forte, ma lento` è una sola opzione. Un CSV deve avere **una sola colonna** e **nessuna riga di intestazione** (verrebbe importata come opzione).
- Una riga racchiusa tra virgolette doppie perde le virgolette, così funzionano le esportazioni dai fogli di calcolo. Dentro le virgolette, `""` indica una virgoletta doppia.
- Le ripetizioni vengono saltate, senza distinguere maiuscole e minuscole.
- Massimo 100 KB per file. Dopo l'importazione un campo può contenere al massimo 20 opzioni di massimo 80 caratteri; altrimenti non viene importato nulla e un messaggio spiega il motivo.
- Da un foglio di calcolo: metti le opzioni nella colonna A, senza intestazione, e salva come CSV (UTF-8) o testo.

### File eroe (.json)

Si usano con **Importa eroe** nella scheda Eroe. Il modo più semplice per crearne uno è premere **Esporta eroe** e modificare il file scaricato. Per scriverlo a mano:

```json
{
  "format": "not-the-end-hero",
  "version": 1,
  "hero": {
    "name": "Mira Vale",
    "risk": "Mio fratello minore",
    "notes1": "Vecchia mappa\nLanterna\nUn favore del capitano di porto",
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
}
```

| Campo | Contenuto |
| --- | --- |
| `format` | Obbligatorio. Esattamente `"not-the-end-hero"`. |
| `version` | `1`. |
| `hero` | Obbligatorio. Ogni campo al suo interno è facoltativo; un campo mancante parte vuoto. |
| `name`, `archetype` | Testo, fino a 80 caratteri sulla scheda. |
| `risk` | *Per cosa rischio*, fino a 300 caratteri. |
| `notes1`, `notes2` | *Risorse* e *Lezioni*, fino a 2.000 caratteri ciascuno. `\n` va a capo. |
| `traits` | Elenco di `{ "id", "label", "slot" }`. Gli slot **5–10** sono qualità; **0–4** e **11–17** sono abilità. Un tratto per slot; testo fino a 80 caratteri. |
| `misfortunes` | Fino a 4 `{ "id", "label" }`, nell'ordine degli spazi. Gli spazi mancanti restano vuoti. |
| `adrenaline`, `confusion` | `true` o `false`. |
| `growth` | Elenco di `{ "id", "trait", "moment", "session", "createdAt" }`; `createdAt` è una data ISO. Vengono conservate le ultime 50. |
| `image` | Lascia `""` e aggiungi il ritratto dalla scheda. I file esportati lo contengono come data URL PNG, JPEG o WebP. |

- Ogni `id` può contenere solo lettere, cifre, `-` e `_` (fino a 64) e deve essere unico nel suo elenco. Un tratto o una voce di crescita senza id valido viene saltato.
- Massimo 500 KB, e deve essere JSON valido (virgolette doppie, virgole tra gli elementi, nessuna virgola dopo l'ultimo).
- L'importazione non controlla le opzioni consentite dal narratore; le voci non consentite vengono evidenziate sulla scheda.
- *"Il file non è un eroe esportato da questa estensione"* significa che il file non è JSON valido o che `format` è sbagliato.

## Risoluzione dei problemi

| Messaggio o problema | Cosa fare |
| --- | --- |
| *Lo spazio della stanza è pieno* | Elimina alcune voci del codex, PNG, fili, relazioni o riassunti. |
| *La prova di … è ancora in corso* | Attendi che quel giocatore riveli, o chiedi al narratore di cancellare la prova. |
| *Aggiungi un’azione, almeno un token e un numero valido di estrazioni* | Scrivi l'azione, metti almeno un token nel sacchetto ed estrai da 1 a 4 token, non più di quelli nel sacchetto. |
| *Scegli un’opzione dalla lista consentita dal narratore* | Scegli dalla lista, o chiedi al narratore di aggiungere l'opzione. |
| *L’immagine è troppo dettagliata per essere condivisa* | Usa un'immagine più piccola o semplice. |
| *Il file non è un eroe esportato da questa estensione* | Vedi [File eroe](#file-eroe-json). |
| *L’importazione supererebbe il limite di 20 opzioni…* | Accorcia la lista o rimuovi opzioni già presenti nel riquadro. |
| *L’estensione non è riuscita a collegarsi a Owlbear Rodeo* | Premi **Ricarica**; se continua, ricarica la stanza. |
| Manca una scheda o un pulsante del narratore | Gli strumenti del narratore richiedono il ruolo GM e **Vista: Narratore**. |

## Privacy e dati

L'estensione salva le schede eroe e le risposte al questionario sulla storia nei metadati giocatore di Owlbear Rodeo e tutto il resto dello stato di gioco nei metadati della stanza. Chiunque nella stanza riceve entrambi. Le immagini dei personaggi vengono ridimensionate e compresse nel browser prima di essere aggiunte ai dati condivisi del giocatore.

Le voci nascoste ai giocatori (note del narratore, segreti dei PNG, note della cronologia e voci del codex o delle relazioni nascoste) sono escluse solo dalla vista dei giocatori. Non sono cifrate e chiunque nella stanza può leggerle con gli strumenti per sviluppatori del browser: non usarle per segreti veri.

Owlbear Rodeo limita i metadati della stanza a 16 kB, condivisi da tutte le estensioni presenti. La console del narratore mostra lo spazio usato. Quando una modifica non ci sta, vengono rimosse per prime le voci più vecchie della cronologia e delle estrazioni rivelate; voci del codex, PNG, fili, relazioni e riassunti non vengono mai rimossi automaticamente, quindi se riempiono la stanza la modifica viene rifiutata con un messaggio.

Il tuo eroe è salvato anche nel browser e ti segue in ogni stanza che apri lì. Usa **Esporta eroe** per averne una copia o per spostarlo su un altro dispositivo.

Non utilizzare l'estensione per memorizzare informazioni personali sensibili.

## Assistenza

Usa [GitHub Issues](https://github.com/simone-anedda-dev/not-the-end-owlbear/issues) per segnalare bug, problemi di compatibilità o proporre nuove funzioni.

Includi:

- Browser e versione
- Computer, telefono o tablet
- Ruolo nella stanza: GM o giocatore
- Modalità compatta o espansa
- Passaggi per riprodurre il problema
- Screenshot o errore della console, se disponibile

## Test di browser e dispositivi

Prima di richiedere la verifica di Owlbear Rodeo, i test dovrebbero includere:

- Chrome, Firefox e Safari
- Computer, telefono e tablet
- Ruoli GM e giocatore
- Navigazione privata o cookie disabilitati
- Stanze con e senza una scena aperta
- Stanze con un giocatore e con più giocatori

## Stato della verifica

L'estensione non è attualmente verificata da Owlbear Rodeo. La verifica richiede l'accettazione nello store ufficiale, la revisione della community e il superamento dei requisiti di verifica di Owlbear Rodeo.

## Sviluppo

Requisiti:

- Node.js 22.6 o successivo
- npm

```bash
npm ci          # installa le versioni esatte di package-lock.json
npm test        # test di validazione, limiti di spazio, regole delle prove e alveare
npm run dev     # server locale
npm run build   # controllo dei tipi e build di produzione
npm run preview
```

Con `npm run dev` attivo, aggiungi `http://localhost:5173/not-the-end-owlbear/manifest.json` a Owlbear Rodeo. Il server di sviluppo riscrive quel manifest perché punti al codice locale; il manifest pubblicato non cambia.

## Pubblicazione

L'estensione è pubblicata con GitHub Pages. Ogni aggiornamento del ramo `main` avvia `.github/workflows/deploy.yml`, che installa le dipendenze con `npm ci`, esegue i test, compila il progetto Vite e pubblica `dist`.

## Struttura del progetto

```text
LICENSE              Testo della licenza CC BY-NC-SA 4.0
NOTICE.md            Avviso su copyright, attribuzione e licenza
.github/workflows/   Pubblicazione su GitHub Pages
public/              Manifest, icona e logo
src/                 Codice e stili dell'estensione
test/                Test automatici (npm test)
index.html           Pagina iniziale Vite
vite.config.ts       Configurazione Vite e GitHub Pages
```

## Crediti e attribuzione

- *Not the End* è un gioco di Claudio Pustorino. Game design: Claudio Pustorino, Fabio Airoldi, Claudio Serena. Pubblicato a cura di [Fumble srls](https://fumblegdr.it). Utilizza il sistema di gioco HexSys.
- Owlbear Rodeo appartiene ai rispettivi autori.
- Codice dell'estensione e interfaccia companion: © 2026 Simone Anedda.

Per le regole complete e ufficiali, acquista il gioco ufficiale:

- [Edizione italiana — Fumble](https://www.fumblegdr.it/giochi/not-the-end/)
- [Edizione inglese — Mana Project Studio](https://www.drivethrurpg.com/en/product/369261/Not-The-End--Corebook)

## Licenza

Questa estensione include testi di regole e termini di gioco adattati dal *Manuale di gioco* di *Not the End*, rilasciato con licenza [CC BY-NC-SA 3.0 IT](https://creativecommons.org/licenses/by-nc-sa/3.0/it/). Sono state apportate modifiche: il materiale è stato riassunto, tradotto e riorganizzato come estensione interattiva per Owlbear Rodeo.

L'estensione è rilasciata con licenza [Creative Commons Attribuzione - Non commerciale - Condividi allo stesso modo 4.0 Internazionale (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it). Puoi condividerla e adattarla per scopi non commerciali, con attribuzione e con la stessa licenza. Consulta [NOTICE.md](NOTICE.md) per l'avviso completo e [LICENSE](LICENSE) per il testo della licenza.

La licenza non copre i nomi e i loghi di *Not the End*, HexSys, Fumble, Mana Project Studio e Owlbear Rodeo. I pacchetti software di terze parti restano soggetti alle rispettive licenze.
