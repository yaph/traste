# Testing traste

Use Bun, Node.js, npm and tar from the repository root. Install dependencies
and the Chromium build used by Playwright.

```sh
bun install --frozen-lockfile
bunx playwright-core install chromium
```

If you already have Chrome or Chromium, skip the browser installation and
set `CHROMIUM_PATH` to its executable, for example `export CHROMIUM_PATH=/usr/bin/chromium`.

## Run the checks

```sh
bun run typecheck
bun run build
bun test
```

Rebuild after source changes. The browser and package tests read the generated
files in `dist/`. The development server only updates the unminified browser bundle.

| Test file | Coverage |
|---|---|
| [music.test.ts](tests/music.test.ts) | Chromatic positions, enharmonics, octaves, filters, note labels, instrument presets and invalid configurations |
| [browser.test.ts](tests/browser.test.ts) | Example page, SVG geometry, drawing and clearing notes, keyboard and pointer events, MIDI, sizing, layout stability, focus, note colors and destruction |
| [package.test.ts](tests/package.test.ts) | Extract the npm tarball into a temporary consumer, check Node imports and CommonJS loading, and type-check both module formats with TypeScript |

Run one file with `bun test tests/browser.test.ts`, for example.
GitHub Actions runs the checks on pushes and pull requests using Chrome on Ubuntu.

## Release checks

Run `make check` for the local type check, build and test suite.
From a clean checkout, run `make release-check version=2.0.0` with the
version in `package.json`. This also checks for existing tags on the local
repository and origin, installs a fresh tarball into a temporary npm project,
loads both module formats and verifies the packaged documentation. It needs
network access and leaves tags and the registry unchanged.

Only `make release version=2.0.0` publishes the verified tarball, creates the
annotated tag and pushes that tag to origin. If tagging fails after publication,
finish the tag manually without republishing the package.
