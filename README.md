<p align="center">
  <a href="https://panther114.github.io/project-viper/">
    <img src="docs/images/banner.webp" alt="Project Viper: fighter-aircraft lineage of 15 air forces, with the Soviet and Russian lineage tree" width="100%">
  </a>
</p>

<p align="center">
  <b><a href="https://panther114.github.io/project-viper/">panther114.github.io/project-viper</a></b>
</p>

## Overview

Project Viper is an interactive reference to the fighter aircraft of 15 air
forces from 1944 to the present. Each air force is presented as a lineage tree
arranged by mission and decade, and each aircraft has a full record with
illustrations, specifications and service history. The site holds 279 aircraft
records in 379 service placements and runs in the browser without an account.

## Lineage Trees

Selecting an aircraft highlights its predecessors and successors and opens a
preview. Solid lines mark documented lineage; dashed lines mark a logical
progression that is not a documented link.

<img src="docs/images/lineage-tree.webp" alt="United States lineage tree with the F-15C/D selected and its links highlighted" width="100%">

## Aircraft Records

Each record gives a summary, a three-quarter view and a top view, service data,
performance, armament, production figures, operators and related aircraft.
Values that are calculated or estimated are labelled as such.

<img src="docs/images/aircraft-record.webp" alt="Full record of the Lockheed Martin F-22A Raptor" width="100%">

## Search and Themes

`Ctrl K` searches all air forces by name, manufacturer, role or air force. The
trees can also be filtered by mission and service status, and a dark and a light
theme are provided.

| Search Across All Air Forces | Light Theme (Royal Air Force) |
| :---: | :---: |
| <img src="docs/images/search.webp" alt="Search results for MiG-29 across several air forces" width="100%"> | <img src="docs/images/light-theme.webp" alt="Royal Air Force lineage tree in the light theme" width="100%"> |

## Mobile Layout

On narrow screens the tree is presented as a chronological list.

<img src="docs/images/mobile.webp" alt="Aircraft list and F-22A record on a phone screen" width="100%">

## Illustration Set

<img src="docs/images/gallery.webp" alt="Illustrations of the F-22A, F-14, Su-35S, MiG-29, J-20A, Typhoon, Rafale, Tejas and Kfir" width="100%">

The illustrations include generated artwork and are not evidence of an
aircraft's configuration.

## Coverage

| Air Force | Country | Placements | From |
| --- | --- | ---: | ---: |
| [United States fighters (USAF and naval)](https://panther114.github.io/project-viper/#/united-states) | United States | 69 | 1945 |
| [VVS / VKS](https://panther114.github.io/project-viper/#/soviet-russian) | Soviet Union and Russia | 66 | 1947 |
| [People's Liberation Army Air Force](https://panther114.github.io/project-viper/#/plaaf) | China | 28 | 1950 |
| [Indian Air Force](https://panther114.github.io/project-viper/#/indian-air-force) | India | 28 | 1948 |
| [French Air Force](https://panther114.github.io/project-viper/#/french-air-force) | France | 26 | 1949 |
| [Israeli Air Force](https://panther114.github.io/project-viper/#/israeli-air-force) | Israel | 24 | 1953 |
| [Royal Air Force](https://panther114.github.io/project-viper/#/royal-air-force) | United Kingdom | 22 | 1944 |
| [Pakistan Air Force](https://panther114.github.io/project-viper/#/pakistan-air-force) | Pakistan | 21 | 1951 |
| [Republic of China Air Force](https://panther114.github.io/project-viper/#/republic-of-china-air-force) | Taiwan | 18 | 1953 |
| [Italian Air Force](https://panther114.github.io/project-viper/#/italian-air-force) | Italy | 16 | 1951 |
| [Republic of Korea Air Force](https://panther114.github.io/project-viper/#/republic-of-korea-air-force) | South Korea | 16 | 1950 |
| [Swedish Air Force](https://panther114.github.io/project-viper/#/swedish-air-force) | Sweden | 15 | 1946 |
| [Japan Air Self-Defense Force](https://panther114.github.io/project-viper/#/japanese-air-self-defense-force) | Japan | 12 | 1955 |
| [Luftwaffe](https://panther114.github.io/project-viper/#/german-air-force) | West Germany and Germany | 11 | 1956 |
| [Royal Canadian Air Force](https://panther114.github.io/project-viper/#/royal-canadian-air-force) | Canada | 7 | 1948 |

The year is the earliest entry into service shown in the tree. Eligibility rules
are defined in [docs/COVERAGE_STANDARD.md](docs/COVERAGE_STANDARD.md).

## Data and Verification

Every displayed value is recorded with a status and its evidence in
`src/data/provenance/`, one file per aircraft. The records cite 226 distinct
source pages. Values marked `estimated` are plausible estimates rather than
facts; radar cross-section figures are always of this kind. The statuses and the
record format are defined in [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Local Development

Node.js 20.19 or newer is required.

```bash
npm install
npm run dev        # development server at http://127.0.0.1:4200
```

On Windows, `quickrun.bat` stops any process listening on port 4200 and then
starts the development server.

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and build into `dist/` |
| `npm start` | Serve `dist/` on `PORT` (default 4200) |
| `npm run validate` | Check data, images, provenance and generated files |
| `npm test` | Run the tests |
| `npm run lint` | Run ESLint |
| `npm run search:generate` | Rebuild the search index |

## Deployment

A push to `main` runs
[`.github/workflows/pages.yml`](.github/workflows/pages.yml), which validates the
data, tests and builds the application, and publishes it to GitHub Pages. The
repository also contains a `Dockerfile`, `railway.toml` and `nixpacks.toml` for
hosting with `npm start` in a container or on Railway.

## Repository Layout

The application is built with React, TypeScript and Vite.

| Path | Content |
| --- | --- |
| `src/App.tsx` | Air-force selector, tree, preview panel, record page, search and filters |
| `src/styles.css` | Layout and theme tokens |
| `src/data/aircraft-library.json` | Aircraft identity and facts shared by all trees |
| `src/data/tech-trees.json` | Tree metadata, columns and aircraft placements |
| `src/data/relationships.json` | Lineage links between aircraft |
| `src/data/provenance/` | Evidence record for each aircraft |
| `public/aircraft/` | Aircraft illustrations |
| `scripts/` | Validation, search index, image processing and server |
| `docs/` | Coverage, verification and review documents |
| `design-research/`, `design-system/` | Design notes (historical) and design tokens |

Flags in the record page are resolved from the country names listed in
`src/fleet-facts.ts`. Further notes for contributors are in
[docs/ITERATION.md](docs/ITERATION.md).

## Image Pipeline

Missing illustrations are produced with the Codex CLI image tool. Finished
aircraft are skipped, so the command can be repeated after a usage limit resets.
Generated artwork should be reviewed before it is committed.

```bash
python scripts/generate-aircraft-images.py
```

Backgrounds are removed with a separate script, which requires Python, OpenCV and
rembg.

```bash
python scripts/remove-aircraft-background.py
```

The script combines an edge-connected white mask with rembg on the exterior band
only, which avoids removing pale metal. If a run erodes too much, the originals
in `public/aircraft/` should be restored before it is repeated. Soft floor shadows
under the landing gear remain on some images.
