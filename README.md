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
- Notes and archetype
- Draggable hexagonal hive
- Editable qualities, abilities, and traits
- Four misfortune slots
- Adrenaline and Confusion states
- Read-only viewing of connected players' sheets
- Character data shared through Owlbear Rodeo player metadata
- Character growth journal

### HexSys test tools

- Positive and negative token bag
- Draw one to four tokens without replacement
- Private draw before revealing a result
- Shared draw history
- Difficulty and danger controls
- Crucial-test and test-lock controls

### Narrator tools

- Narrator console, available to the Owlbear Rodeo GM role
- Narrator / Player view switch, so the GM can check what players see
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
- Campaign dashboard with active scene, session number, recent events, NPCs, and active fate threads

### Rules and interface

- Built-in Help tab with installation and first-session guidance
- English and Italian interface
- Bilingual rules reference
- Compact and expanded layouts
- Responsive layout for smaller screens
- Visible keyboard focus and reduced-motion support

## Language

Use the **ITA / ENG** switch in the extension header. Each player can choose a language independently.

## Window modes

- **Compact:** designed for use beside the Owlbear Rodeo scene
- **Expanded:** larger view for the full character sheet, rules reference, timeline, and Narrator console

## Campaign appearance and character creation

The narrator can choose a shared campaign appearance: Classic, Fantasy, Sci-fi, Horror / Dark fantasy, or Noir / Mystery. Each theme changes the palette and presentation without changing the character-sheet layout: Classic uses clean solid borders and sans-serif headings; Fantasy adds parchment-like double borders and serif headings; Sci-fi uses technical accent rules and monospaced metadata; Horror uses darker crimson-edged panels and serif headings; Noir uses monochrome borders, double-rule headings, and typewriter-style metadata.

In the Narrator console, narrators can configure character creation fields (archetype, qualities, abilities, and traits) as open text, suggested options, or allowed options only. They can paste or import a line-based `.txt` / `.csv` list into each field; imported options are added to the draft list, with duplicates removed. Each field supports up to 20 options of 80 characters each. Existing character entries are preserved if a list changes; entries outside a newly restricted list are flagged for review. These restrictions guide and validate use of the extension UI; they are not server-side tamper protection.

## Privacy and data

The extension stores hero sheets in Owlbear Rodeo player metadata and all other game state in room metadata. Everyone in the room receives both. Character images are resized and compressed in the browser before being added to a player's shared hero data.

Entries hidden from players (narrator notes, NPC secrets, hidden timeline notes, and hidden codex or relationship entries) are left out of the players' view only. They are not encrypted, and anyone in the room can read them with browser developer tools. Don't use them for real secrets.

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

- Node.js 22 or later
- npm

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Deployment

The extension is deployed with GitHub Pages. Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the Vite project and deploys `dist`.

## Project structure

```text
LICENSE              CC BY-NC-SA 4.0 licence text
NOTICE.md            Copyright, attribution, and licence notice
.github/workflows/   GitHub Pages deployment
public/              Manifest, icon, and logo
src/                 Extension code and styles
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
- Appunti e archetipo
- Alveare esagonale trascinabile
- Qualità, abilità e tratti modificabili
- Quattro spazi per le sventure
- Stati Adrenalina e Confusione
- Visualizzazione in sola lettura delle schede dei giocatori connessi
- Dati del personaggio condivisi tramite i metadati giocatore di Owlbear Rodeo

### Strumenti per le prove HexSys

- Sacchetto con token positivi e negativi
- Estrazione da uno a quattro token senza reinserimento
- Estrazione privata prima di rivelare il risultato
- Cronologia condivisa delle estrazioni
- Controlli di difficoltà e pericolo
- Controlli per prova cruciale e blocco della prova

### Strumenti del narratore

- Console riservata al GM in base al ruolo Owlbear Rodeo
- Selettore di vista Narratore / Giocatore, per controllare ciò che vedono i giocatori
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

### Regole e interfaccia

- Scheda Aiuto con installazione e guida alla prima sessione
- Interfaccia italiana e inglese
- Riassunto bilingue delle regole
- Modalità compatta ed espansa
- Layout adattivo per schermi più piccoli
- Focus da tastiera visibile e supporto alla riduzione delle animazioni

## Lingua

Usa il selettore **ITA / ENG** nell'intestazione. Ogni giocatore può scegliere la lingua in modo indipendente.

## Modalità della finestra

- **Compatta:** pensata per l'uso accanto alla scena di Owlbear Rodeo
- **Espansa:** vista più ampia per scheda, regole, cronologia e console del narratore

## Privacy e dati

L'estensione salva le schede eroe nei metadati giocatore di Owlbear Rodeo e tutto il resto dello stato di gioco nei metadati della stanza. Chiunque nella stanza riceve entrambi. Le immagini dei personaggi vengono ridimensionate e compresse nel browser prima di essere aggiunte ai dati condivisi del giocatore.

Le voci nascoste ai giocatori (note del narratore, segreti dei PNG, note della cronologia e voci del codex o delle relazioni nascoste) sono escluse solo dalla vista dei giocatori. Non sono cifrate e chiunque nella stanza può leggerle con gli strumenti per sviluppatori del browser: non usarle per segreti veri.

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

- Node.js 22 o successivo
- npm

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Pubblicazione

L'estensione è pubblicata con GitHub Pages. Ogni aggiornamento del ramo `main` avvia `.github/workflows/deploy.yml`, che compila il progetto Vite e pubblica `dist`.

## Struttura del progetto

```text
LICENSE              Testo della licenza CC BY-NC-SA 4.0
NOTICE.md            Avviso su copyright, attribuzione e licenza
.github/workflows/   Pubblicazione su GitHub Pages
public/              Manifest, icona e logo
src/                 Codice e stili dell'estensione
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
