# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](http://semver.org/spec/v2.0.0.html).

<!-- insertion marker -->
## [2.0.0](https://github.com/yaph/traste/releases/tag/2.0.0) - 2026-12-23

<small>[Compare with 1.0.0](https://github.com/yaph/traste/compare/1.0.0...2.0.0)</small>

### Breaking changes

- `drawNotes()` replaces the current selection. Use `addNotes()` to layer notes. Each string and fret pair holds one note.
- Invalid instrument configurations and out-of-range positions now throw. Include an octave in every tuning note and supply one positive gauge per string.
- Fretboards fill the container's content width by default. The former 95% width and minimum width have been removed.
- The package exports map exposes the root entry point and `dist/*`. Replace deep source imports with named exports from `traste`.

See the [migration guide](MIGRATION.md) for examples.

### Added

- Add a bass preset, instrument validation, note helpers and public TypeScript types.
- Dispatch bubbling `traste:note` events with the note, MIDI number, string and fret. Activate notes by clicking or pressing Enter or Space.
- Add `resize()`, `destroy()` and `fretboardAspectRatio()` for sizing, cleanup and reserving space before rendering.
- Provide ES module and CommonJS builds alongside both browser bundles.
- Add Bun tests and GitHub Actions checks for types, builds, packaging and browser behavior.

### Fixed

- Scale the SVG and its labels through the viewBox to fit narrow and padded containers and preserve keyboard focus on resize ([#10](https://github.com/yaph/traste/issues/10)).
- Handle lowercase note letters, flats and octave suffixes consistently in note calculations, labels and colors.
- Resolve package declarations from `dist/index.d.ts` and depend directly on `@tonaljs/note`.

## [1.0.0](https://github.com/yaph/traste/releases/tag/1.0.0) - 2026-04-14

<small>[Compare with 0.3.0](https://github.com/yaph/traste/compare/0.3.0...1.0.0)</small>

### Added

- Add build script ([a56a524](https://github.com/yaph/traste/commit/a56a524b612bc4b55a36ec0849db7080472c805b) by Ramiro Gómez).
- Add example ([2c3022d](https://github.com/yaph/traste/commit/2c3022d37648d4389cfb8571772616e4398a8ccc) by Ramiro Gómez).
- Add github funding info ([9e33bf8](https://github.com/yaph/traste/commit/9e33bf86e955bbef7caea24777aa163ad6288d46) by Ramiro Gómez).
- Add optional width argument to drawFretboard and remove max_width restriction. ([d6a81f2](https://github.com/yaph/traste/commit/d6a81f280a0bb838d4c252477f77358bbb008355) by Ramiro Gómez).
- Add FUNDING info ([9ae57b4](https://github.com/yaph/traste/commit/9ae57b403d0c3bfd1a032810df494bb7acb61ef8) by Ramiro Gómez).
- Add Makefile with dist and release tasks ([69ca78f](https://github.com/yaph/traste/commit/69ca78f870e0f2471128f0b1852c3c6294f28820) by Ramiro Gómez).

### Fixed

- Fix file names. Upgrade dependencies. Improve npm scripts. ([9dae86f](https://github.com/yaph/traste/commit/9dae86fb2e890af03e586f395983980d9861ba36) by Ramiro Gómez).
- Fix #7: Set note color by default and deprecate noteColors function. ([e8e31ef](https://github.com/yaph/traste/commit/e8e31ef09ba76c00f7d8f15a91e036263b9b8002) by Ramiro Gómez).
- Fix issue #6: Add font family for note name. ([c2d989a](https://github.com/yaph/traste/commit/c2d989ad3990069ad847a66d7991f4463cef6df8) by Ramiro Gómez).

### Changed

- Change examples to show more name variants ([2fdb33d](https://github.com/yaph/traste/commit/2fdb33dce8f2816be627af0dea6aee4098679176) by Ramiro Gómez).

### Removed

- Remove example ([0d88048](https://github.com/yaph/traste/commit/0d88048b56477b8c0238cabdb86fbf0fe04ae659) by Ramiro Gómez).
- Remove non working make task ([1293a76](https://github.com/yaph/traste/commit/1293a76b08c0e7a4a5d9fe54d778cf713e0ed0b1) by Ramiro Gómez).

## [0.3.0](https://github.com/yaph/traste/releases/tag/0.3.0) - 2021-06-29

<small>[Compare with 0.1.1](https://github.com/yaph/traste/compare/0.1.1...0.3.0)</small>

### Added

- Add preview image and link to ukealong.com chord detector Reference tonal in example page Version bump ([3146281](https://github.com/yaph/traste/commit/31462819971e8ea9a75362206e445c3387db4de2) by Ramiro Gómez).
- Add tonaljs ([26f63b3](https://github.com/yaph/traste/commit/26f63b3c87e42b810253b02ae696ca93119b782b) by Ramiro Gómez).

## [0.1.1](https://github.com/yaph/traste/releases/tag/0.1.1) - 2019-12-25

<small>[Compare with 0.1.0](https://github.com/yaph/traste/compare/0.1.0...0.1.1)</small>

### Fixed

- Fix name of GitHub repo. ([9494b3f](https://github.com/yaph/traste/commit/9494b3f78dbbb8df3207646da2a570cf708d7452) by Ramiro Gómez).

## [0.1.0](https://github.com/yaph/traste/releases/tag/0.1.0) - 2019-12-25

<small>[Compare with first commit](https://github.com/yaph/traste/compare/30d6457941157dfb9222cd4bccda0ab518fda32f...0.1.0)</small>

### Added

- Add demo link ([33bd13f](https://github.com/yaph/traste/commit/33bd13f29bdd7379ae1b128e8c3ec2c035db9cc1) by Ramiro Gómez).
- Add chord names to headings. ([37552be](https://github.com/yaph/traste/commit/37552bed04b836eb62e8dd104885890c02ad4f92) by Ramiro Gómez).
- Add and use noteAtPosition function. ([5f6186a](https://github.com/yaph/traste/commit/5f6186a74e9dcc724a7cbb1896eb34fcb729e4cb) by Ramiro Gómez).
- Add instruments and notes scripts. ([6450e4e](https://github.com/yaph/traste/commit/6450e4e9f5e8eb4d5180924feafa1954ddc2723e) by Ramiro Gómez).

### Changed

- Change title ([ad8a3c6](https://github.com/yaph/traste/commit/ad8a3c6c058d64b2914e738b50c087ab752607f1) by Ramiro Gómez).
- Change color of assumed fifth note. Add case for 7 notes assuming major scale. ([28cc95f](https://github.com/yaph/traste/commit/28cc95ff740e55466b6da3c70224bbfd16547a85) by Ramiro Gómez).

### Removed

- Remove extension ([9a8efac](https://github.com/yaph/traste/commit/9a8efac536e65e2d095ad931a9355fbc9553c23b) by Ramiro Gómez).
- Remove cruft ([9a30801](https://github.com/yaph/traste/commit/9a30801401a815bbf705cff50485af53c21d5056) by Ramiro Gómez).

