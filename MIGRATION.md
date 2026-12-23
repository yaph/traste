# Migrating from traste 1.0.0 to 2.0.0

## Choose whether to replace or add notes

In 1.0.0, repeated calls to `drawNotes()` accumulated notes. In 2.0.0,
`drawNotes()` replaces the current selection. Use `addNotes()` for subsequent
layers.

```js
board.drawNotes(['C', 'E', 'G']);
board.addNotes(['Bb']);          // Keep the triad and add the seventh.
board.drawNotes(['F', 'A', 'C']); // Replace the entire selection.
```

Each string and fret pair has one note. Calling `drawNoteAtPosition()` twice
at the same position updates it. Use `clearNotes()` to empty the diagram.

## Update sizing

The default width changed from 95% of the measured container width to 100%
of its content width. The old minimum of 26 pixels per position is gone.
To retain the former margin, give a wrapper 95% width.

The browser scales the SVG through its `viewBox`. Remove any resize handlers
that rebuild the diagram. A numeric third constructor argument still sets a
fixed pixel width. Use `resize(width)` to set it later or `resize()` to fill
the container again. Call `destroy()` when removing a board.

To prevent a layout shift, reserve space before first paint using
`fretboardAspectRatio(instrument)`. See [sizing examples](README.md#sizing-and-layout-stability)
for CSS ratios and padded containers.

## Check custom instruments and event handlers

- Supply octave-qualified tuning notes, one positive gauge per string and a fret range within MIDI 0–127. Run `validateInstrument(config)` to check a configuration before drawing.
- Note filters match pitch classes across octaves. Lowercase `b` and `bb` display as B and B♭.
- Listen for the bubbling `traste:note` event on the container to handle clicks on circles and labels as well as Enter and Space. The detail contains `note`, `midi`, `string` and `fret`. Both indexes are zero-based.

## Use the public entry point

Import named exports from `traste` with ES modules or CommonJS. TypeScript
resolves declarations automatically. Replace deep source imports with package
imports. The browser scripts `dist/traste.js` and `dist/traste.min.js` still
provide the global `traste` object.

The [README](README.md) covers the bass preset, note helpers, TypeScript types
and Bun development commands.
