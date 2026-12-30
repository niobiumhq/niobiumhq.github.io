# Niobium Website (`niobiumhq.github.io`)

Static website for [Niobium for Windows](https://github.com/niobiumhq/windows) in English, Polish, German, and Spanish.

## Development

```bash
npm ci
npm run dev
```

## Build & Test

```bash
npm run build
npm test
```

The preview picture for links is drawn from the page itself: `SITE_SHOTS=1 npx playwright test preview`, then build again.

## Where things are

- `src/parts/`: one file for each part of the page, with its styles next to it
- `src/lib/film.ts` and `src/lib/plate.ts`: the metal. The colours come from the thickness of an oxide film, like on real niobium. Each saved step, day or answer is one layer (`src/parts/Plate.tsx`)
- `src/fonts/`: Archivo for headlines, cut down to the letters of the four languages. Another language needs more letters
- `src/text/`: every word in four languages. `type.ts` makes sure that no language misses a line
- `src/styles/tokens.css`: colours, sizes and distances shared with the app. `npm run tokens -- ../windows` copies them from a clone of the app, and stops if the app does not have one that the site needs
- `src/release.json`: version, size and checksum of the installer. Change it with each release: the download links, the checksum check on the page and `llms.txt` read it

## Publish to GitHub Pages

```bash
npm run publish-site          # dry run
npm run publish-site -- --yes # push dist/ to gh-pages branch
```
