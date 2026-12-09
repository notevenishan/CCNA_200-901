# Compass: CCNA Automation (200-901) study portal

Made by Ishan Kataria.

An interactive study portal for CCNA Automation (200-901 CCNAAUTO v1.1). The chapters are built at compile time from the eight Markdown notes in the parent folder, and the practice papers come from the main question bank of [ikataria/ccna-200-901-practice](https://wwwin-github.cisco.com/ikataria/ccna-200-901-practice) (the video question set is not included). Edit a `.md` file and the dev server reloads with the new content.

## Run it

Node.js is not installed system-wide on this machine. A portable copy lives in `../.tools/node` (git-ignored).

```bash
cd portal
export PATH="$PWD/../.tools/node/bin:$PATH"   # skip if you have Node 22+ installed
npm install                                    # first time only
npm run dev                                    # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with live reload when the notes change |
| `npm run build` | Content audit, then typecheck, then a static build in `dist/` (open over any static server) |
| `npm run deploy` | Builds, then publishes `dist/` to the `gh-pages` branch. The live site is [wwwin-github.cisco.com/pages/ikataria/CCNA_200-901](https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-901/). |
| `npm run audit:content` | Re-parses the notes and fails if any heading, code block, table row or list item is missing. Also checks that every drill item links to a real section and every practice paper question has a valid answer key. |
| `node scripts/import-practice-papers.ts <clone>` | Re-imports the practice papers from a local clone of the practice repo into `src/data/practice-papers.json`. It repairs options that were merged in the source bank and fixes the answer keys the notes identify as wrong. |

## How content flows

- `src/content/parse.ts` lexes each Markdown file with `marked` into a typed block and inline tree. Any token type it doesn't recognise fails the build, so nothing is silently dropped.
- `vite.config.ts` exposes that tree as the `virtual:study-data` module.
- Derived from the notes automatically:
  - reader sections and their checkboxes;
  - the 255 flash-drill cards (every *Practice-bank patterns* row);
  - the quick-reference drawer;
  - the `Cmd+K` index (every table row);
  - drag-and-drop sets (status codes, ports, DevNet resources, platform auth, renames, Git, SD-WAN, OSI);
  - the 3-week roadmap.
- Written by hand, each item pointing at the notes section it tests:
  - `src/data/fillBlanks.ts`: fill-in-the-blank syntax drills.
  - `src/data/exhibits.ts`: exhibit-first questions.
- Imported: `src/data/practice-papers.json`, 323 practice paper questions (single, multi-select and drag-and-drop) used by the Practice papers page (mock exam, practice by domain, retry missed).

## Keyboard

| Keys | Where | Action |
| --- | --- | --- |
| `Cmd/Ctrl+K` or `/` | anywhere | Instant lookup: ports, status codes, Git, renames, any table row |
| `\` | anywhere | Toggle the quick reference drawer |
| `J` / `K` | reader, drills | Next / previous section, card, exercise or set |
| `X` | reader | Toggle the current section as mastered |
| `Space` | drills | Reveal, check, submit or next |
| `1`–`9` | drills | Choose an option, place a token, or drop the selected chip |
| `←` / `→` | fill-in | Move between blanks |
| `T` | exhibit inspector | Switch between the 10-second timer and manual reveal |

Progress (sections, drill and practice-paper history, roadmap ticks, theme) is stored in `localStorage` under `ccnaauto.fieldmanual.v1`.
