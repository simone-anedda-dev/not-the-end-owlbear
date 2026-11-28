# Not the End Companion – Owlbear Rodeo MVP

A small browser-only Owlbear Rodeo extension prototype for private playtesting.

## Included

- Local hero name, concept and trait list
- Shared test setup stored in Owlbear room metadata
- Light/dark token bag
- Private local draw followed by deliberate reveal
- Shared revealed-result history (latest 20 entries)
- Standalone preview mode outside Owlbear

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL to preview. For local Owlbear Rodeo development, keep Vite running and add this local extension manifest URL:

```text
http://localhost:5173/manifest.json
```

The included `vite.config.ts` enables the CORS origin required by Owlbear Rodeo. If Vite selects a different port, use the port shown in the terminal.

## Build and host

```bash
npm run build
```

Host the contents of `dist/` on any HTTPS static host. Install the hosted `manifest.json` URL in Owlbear Rodeo.

## Important MVP limitations

- Hero data is stored in each browser's localStorage, not shared or portable.
- The unrevealed draw is generated and held locally. This is suitable for a trusted friends-only game, not adversarial play.
- Shared room metadata is intentionally kept small; history is capped at 20 entries.
- This project contains no rulebook text or official artwork.
- The token draw currently draws one token per test. Extend the domain before adding multi-draw resolution rules.

## Next recommended iteration

Move heroes into player or character-item metadata, add a proper SVG hex hive, allow configurable multi-token draws, and add tests for metadata migration and concurrent room updates.

## Version 0.2 branding update

- Editorial ivory, charcoal and muted-red visual system
- Condensed display typography and angular layout
- Original hexagonal icon and interface motifs
- Higher contrast controls, clearer focus states and reduced-motion support
- Fan-made, unofficial disclaimer and no copied rulebook artwork

## Version 0.3 language update

- Added a persistent ITA/ENG language switch in the extension header
- Translated navigation, hero controls, tests, validation, history and disclaimer text
- Localised revealed-result dates for Italian and British English
- Each player can choose a language independently; the choice is stored in that browser

## Version 0.4 hive update

- Replaced trait chips with an interactive eight-cell hexagonal hero hive
- Hero name and concept form the central hexagon
- Empty hive positions visibly invite additional traits
- Selecting a populated trait hexagon removes it
- Restyled drawn tokens as original light/dark hexagonal pieces
- Preserved the ITA/ENG switch and responsive layout

## Version 0.5

- Drag and drop trait hexagons to rearrange the hive
- Save each hero in Owlbear player metadata and display heroes for connected players
- Add a player sheet selector; only the owner edits their own sheet
- Draw one to four tokens without replacement
- Present circular light/dark tokens in a cloth-bag layout
- Keep unrevealed draws local and revealed draws in room metadata

## Version 0.6 supplied-sheet layout

- Rebuilt the hero sheet around the supplied three-column layout
- Added name, what-I-risk-for, two notes areas, archetype, eighteen hive positions, four misfortunes, adrenaline and confusion
- Added complete Italian and English labels through the existing ITA/ENG switch
- Kept hero sheets shared through Owlbear player metadata
- Kept draggable hive traits, owner-only editing and shared player selection
- Updated positive/negative tokens to the black-and-white circular layout shown on the supplied sheet

## Version 0.7 rules and window controls

- Added a bilingual Rules / Regole tab based on the supplied reference image
- Added Expand / Compact controls using the Owlbear action resize API
- Expanded view uses a 1200 x 900 action window; compact view returns to 1100 x 760

## Version 0.8 compact and portraits

- Compact action window is now 460 x 700
- Expanded action window remains 1200 x 900
- Added character image upload, in-browser resize/compression, preview and removal
- The image is stored with the player's shared hero metadata

## Version 0.9 compact layout tuning

- Reduced compact window to 420 x 680
- Added a purpose-built compact layout rather than a horizontally scrolling desktop sheet
- Stacked portrait, identity, hive, notes, misfortunes and states for narrow use
- Scaled and centred the full hive while preserving all draggable slots
- Made navigation and player selection sticky in compact mode
- Reflowed tests and the rules reference for narrow screens

## Version 0.10 GM console

- GM-only console tab detected from the Owlbear player role
- Test composer for difficulty, danger, crucial-test status and locking
- Complication pool that increases from revealed negative tokens
- Editable complication queue with spent/resolved state
- Party dashboard with portraits, archetypes, misfortune counts, scene status and GM notes

## Version 0.11 session timeline

- Added a shared Session Timeline tab for all players
- Automatically records shared tests, revealed draws, complications and scene exits/returns
- GM can add public or private timeline notes
- GM can filter, delete and clear timeline entries
- Timeline retains the latest 100 events in room metadata

## Version 0.12 GM misfortune controls

- Added expandable misfortune controls to each hero in the GM party dashboard
- GM can assign and remove negative-token counters on all four misfortune slots
- GM can inflict a named misfortune, clear its assigned counters and log it to the shared timeline
- The owner's misfortune names can be edited directly from the GM console
- Other players' sheet text remains owner-controlled while GM token state is stored in room metadata
