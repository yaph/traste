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

Install [git-changelog](https://pawamoy.github.io/git-changelog/) with
`uv tool install git-changelog` or `pipx install git-changelog`. Use a checkout
with the release tags and full history.

From a clean checkout, run `make release-check version=2.0.0` with the
version in `package.json`. This also checks for existing tags on the local
repository and origin, installs a fresh tarball into a temporary npm project,
loads both module formats and verifies the packaged documentation. It needs
network access and leaves tags and the registry unchanged.

Both release commands preview the changelog diff. The generator uses the
requested version and includes all commits since the previous tag. To supply
curated notes instead, put a heading such as `## 2.0.0 (unreleased)` directly
below the insertion marker. The script keeps the draft body and generates
the dated heading and comparison link. Earlier entries stay unchanged.

`make release-check` leaves the working tree unchanged. After checks pass,
`make release version=2.0.0` commits the updated `CHANGELOG.md` locally,
publishes the tested tarball, then tags the changelog commit and pushes only
that tag to origin. Push the branch separately to share the commit there.
If publication fails, retrying reuses the committed entry.
If tagging fails after publication,
finish the tag manually without republishing the package.
