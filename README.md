# Not the End Companion for Owlbear Rodeo

![Not the End Companion logo](public/logo-v1.png)

A bilingual, browser-based companion extension for playing **Not the End** in **Owlbear Rodeo**.

The extension provides shared hero sheets, a draggable HexSys-inspired hive, token draws, a bilingual rules reference, session history, and narrator tools. It is designed to run entirely inside an Owlbear Rodeo room, with no installation required for players.

> **Unofficial fan-made project.** This extension is not affiliated with or endorsed by the creators or publishers of *Not the End* or by Owlbear Rodeo. No official illustrations are included.

## Install

Add this manifest URL as a custom extension in Owlbear Rodeo:

```text
https://dahir90.github.io/not-the-end-owlbear/manifest.json
```

Then enable **Not the End Companion** in the Owlbear Rodeo room. Players joining that room can use the extension from the room's extension menu.

## Live extension

- Extension: https://dahir90.github.io/not-the-end-owlbear/
- Manifest: https://dahir90.github.io/not-the-end-owlbear/manifest.json
- Source: https://github.com/Dahir90/not-the-end-owlbear

## Features

### Shared hero sheets

- Hero name and character image
- “What I risk for” field
- Notes areas
- Archetype
- Draggable hexagonal hive
- Editable qualities, abilities, and traits
- Four misfortune slots
- Adrenaline and Confusion states
- Read-only viewing of other connected players' sheets
- Character data shared through Owlbear Rodeo player metadata

### HexSys test tools

- Positive and negative token bag
- Draw one to four tokens without replacement
- Private draw before revealing the result
- Shared draw history
- Difficulty and danger controls
- Crucial-test and test-lock controls

### Narrator tools

- GM-only console based on the Owlbear Rodeo player role
- Party dashboard
- Complication pool and complication queue
- Misfortune token controls
- Inflict misfortunes and record them in the timeline
- Mark heroes in or out of the scene
- Private GM notes

### Session timeline

- Automatically records tests, revealed draws, complications, and scene changes
- Shared and GM-only notes
- Event filtering
- GM controls to delete or clear entries

### Rules and accessibility

- Italian and English interface
- Bilingual rules reference
- Compact and expanded layouts
- Responsive layout for smaller screens
- Keyboard-visible controls and reduced-motion support

## Language

Use the **ITA / ENG** switch in the extension header. Each player can choose a language independently.

## Window modes

- **Compact:** optimised for use beside the Owlbear scene
- **Expanded:** opens the extension at a larger size for the full character sheet and rules reference

## Hosting and deployment

This project is deployed with GitHub Pages. Every push to the `main` branch triggers the workflow in:

```text
.github/workflows/deploy.yml
```

The workflow installs dependencies, builds the Vite project, uploads `dist`, and deploys the result to GitHub Pages.

## Development

Requirements:

- Node.js 22 or later
- npm

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project structure

```text
.github/workflows/   GitHub Pages deployment
public/              Manifest, icon, and logo
src/                 Extension code and styles
index.html           Vite entry page
vite.config.ts       Vite and GitHub Pages configuration
```

## Support and feedback

Use the repository's Issues page for bug reports, compatibility problems, and feature requests:

https://github.com/Dahir90/not-the-end-owlbear/issues

When reporting a problem, include:

- Browser and version
- Desktop or mobile device
- Owlbear Rodeo room role: GM or player
- Compact or expanded mode
- Steps to reproduce the problem
- Screenshot or console error, when available

## Privacy and data

The extension stores shared game state through Owlbear Rodeo metadata. Character images are resized and compressed in the browser before being added to a player's shared hero data. Private GM notes are intended for the narrator interface.

Do not use the extension to store sensitive personal information.

## Verification status

This extension is not currently verified by Owlbear Rodeo. Verification requires acceptance into the official extension store and successful community review against Owlbear Rodeo's verification requirements.

## Credits and attribution

- *Not the End* and HexSys are associated with their respective creators and publishers.
- Owlbear Rodeo is associated with its respective creators.
- Extension implementation and companion interface: Dahir90.

## Licence

No software licence has been granted yet. Until a licence is added, the source code remains publicly viewable but is not offered for reuse, modification, or redistribution.
