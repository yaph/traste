# traste

> A library for rendering guitar, bass and ukulele fretboard diagrams as SVG elements.

![Ukulele Fretboard](img/ukulele-fretboard.png 'UkeAlong.com Ukulele Fretboard')

This branch documents the upcoming 2.0.0 release. For the published version, see
[1.0.0](https://github.com/yaph/traste/tree/1.0.0). See [MIGRATION.md](MIGRATION.md)
for changes to note drawing and sizing.

## Install and use

Install with `npm install traste` or `bun add traste`. To try 2.0.0 before
publication, build the checkout as described below and run `npm pack`. Install
the resulting tarball in your application.

Create a container such as `<div id="board"></div>`. Once it exists, use the
ES module in your application to draw an E-flat major chord.

```js
import { Fretboard, ukulele } from 'traste';

const board = new Fretboard(ukulele, '#board');
board.drawNotes(['Eb', 'G', 'Bb']);
```

For CommonJS, use `const { Fretboard, ukulele } = require('traste')`.
Rendering requires a browser DOM. TypeScript declarations are included.

For a plain HTML page, copy `dist/traste.min.js` alongside the page.
Both browser bundles expose the global `traste` object.

```html
<div id="uke"></div>
<script src="./traste.min.js"></script>
<script>
    const uke = new traste.Fretboard(traste.ukulele, '#uke');
    uke.drawNotes();
</script>
```

## Sizing and layout stability

By default the SVG fills the container's content width. Its height and labels
scale proportionally, with no minimum width. The SVG keeps the same elements
and keyboard focus as the container changes size.

Reserve space before the first paint to prevent layout shifts. The helper
returns width divided by height. Use it when generating markup or before
rendering the board.

```js
import { Fretboard, fretboardAspectRatio, guitar } from 'traste';

const slot = document.querySelector('#guitar');
slot.style.aspectRatio = String(fretboardAspectRatio(guitar));
const guitarBoard = new Fretboard(guitar, '#guitar');
guitarBoard.drawNotes();
```

If JavaScript loads after first paint, include the ratio in the initial HTML
or CSS. For the built-in guitar use `aspect-ratio: 40 / 13`. For the built-in
ukulele and bass use `aspect-ratio: 40 / 9`. Put padding on an outer wrapper
or use `box-sizing: content-box` on the slot so the ratio describes the SVG area.

For a fixed width in pixels, pass a third argument, for example
`new Fretboard(ukulele, '#board', 240)`. Choose a width that fits the available
space. Call `board.resize(320)` to change it or `board.resize()` to restore
responsive sizing.

## Drawing notes

| Method | Effect |
|---|---|
| `new Fretboard(instrument, selector, width?)` | Append an SVG without notes to the first matching element. |
| `drawNotes(notes?)` | Replace the visible notes. Omit the list to show all positions. |
| `addNotes(notes?)` | Add matching notes while keeping other positions. Omit the list to add all positions. |
| `drawNoteAtPosition(note, string, fret)` | Set the label at one position, replacing any previous note there. |
| `clearNotes()` | Remove all notes while keeping the board. |
| `resize(width?)` | Set a finite, non-negative pixel width or return to automatic sizing. |
| `destroy()` | Remove this board. Calling it again is safe. Other methods then throw. |

String and fret indexes start at zero. String 0 is the top string in the
diagram. Fret 0 is the open string. Filters match by pitch class, so
`drawNotes(['Bb2'])` shows every B-flat position with the label B♭2.

## Instruments

Use `guitar`, `bass`, `ukulele` or a custom `Instrument`. This example changes
the ukulele's fourth string to low G.

```ts
import { ukulele, validateInstrument, type Instrument } from 'traste';

const lowG: Instrument = { ...ukulele, tuning: ['A4', 'E4', 'C4', 'G3'] };
validateInstrument(lowG);
```

The constructor validates and copies the configuration. Each tuning entry needs
an octave and a matching positive, finite value in `string_gauges`. The open
strings and all fretted positions must fall within MIDI 0–127. Use a non-negative
integer for `fret_count` and positive integers for `fret_markers`. Markers above
the last fret are ignored.

## Events

Click a note or focus it and press Enter or Space. The bubbling `traste:note`
event carries a `TrasteNoteEventDetail` object. The note preserves the supplied
spelling. MIDI comes from the open string and fret, even for custom labels.

```js
document.querySelector('#board').addEventListener('traste:note', event => {
    const { note, midi, string, fret } = event.detail;
    console.log(note, midi, string, fret);
});
```

## Note helpers

- `noteIndex(name)` returns a chromatic index from A (0) to G♯ (11), ignoring octaves.
- `noteAtPosition(rootIndex, position, notes?)` transposes by semitones. With a filter it returns the first matching spelling or `null`.
- `noteLabel(name)` formats a display label. For example, `bb` becomes B♭ and `c#4` becomes C♯4.

## Development

Use Bun, Node.js, npm and tar. For the browser tests, install Chromium with
`bunx playwright-core install chromium` after installing dependencies or set
`CHROMIUM_PATH` to an existing Chrome or Chromium executable.

```sh
bun install --frozen-lockfile
bun run typecheck
bun run build
bun test
bun run serve
```

Open `/examples/index.html` on the development server. The server watches the
unminified browser bundle. Run the full build before testing or packing.

## Demo

- [Chord Detector for Ukulele](https://ukealong.com/tool/chord-detector/)
- [Scales Explorer for Ukulele](https://ukealong.com/tool/scales/)

## License

[MIT](LICENSE) © [Ramiro Gómez](https://ramiro.org/)
