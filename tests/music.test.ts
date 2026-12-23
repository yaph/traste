import { expect, test } from 'bun:test';
import { bass, guitar, ukulele, validateInstrument, noteAtPosition, noteIndex, noteLabel } from '../src';

test('chromatic positions, octaves and alternate spellings', () => {
    'A A# B C C# D D# E F F# G G#'.split(' ').forEach((name, i) => {
        expect(noteIndex(name)).toBe(i);
        expect(noteAtPosition(0, i)).toBe(name);
    });
    for (const [flat, sharp] of [['Db', 'C#'], ['Eb3', 'D#'], ['Bb2', 'A#']]) {
        expect(noteIndex(flat)).toBe(noteIndex(sharp));
        expect(noteAtPosition(noteIndex(sharp), 12, [flat])).toBe(flat);
    }
    expect(noteLabel('Bb2')).toBe('B♭2');
    expect(noteLabel('C#')).toBe('C♯');
    expect(() => noteIndex('H')).toThrow();
    expect(() => noteAtPosition(0, 0.5)).toThrow();
});

test('filter major and minor thirds across octaves', () => {
    const root = noteIndex('C4');
    for (const fret of [0, 12, 24]) {
        expect(noteAtPosition(root, fret)).toBe('C');
        expect(noteAtPosition(root, fret + 1)).toBe('C#');
        expect(noteAtPosition(root, fret + 3, ['C', 'E', 'G'])).toBeNull();
        expect(noteAtPosition(root, fret + 3, ['C', 'Eb', 'G'])).toBe('Eb');
    }
});

test('instrument presets, custom tuning and invalid ranges', () => {
    for (const instrument of [guitar, bass, ukulele, { ...ukulele, tuning: ['A4','E4','C4','G3'] }]) {
        expect(() => validateInstrument(instrument)).not.toThrow();
    }
    for (const patch of [{ tuning: [] }, { string_gauges: [1] }, { fret_count: -1 },
        { fret_markers: [0] }, { tuning: ['A', 'E4', 'C4', 'G4'] }, { fret_count: 100 }]) {
        expect(() => validateInstrument({ ...ukulele, ...patch })).toThrow();
    }
});

test('only accidental b becomes a flat sign', () => {
    for (const [name, label] of [['b', 'B'], ['bb', 'B♭'], ['bb2', 'B♭2'], ['c#4', 'C♯4']]) {
        expect(noteLabel(name)).toBe(label);
        expect(noteIndex(name)).toBe(noteIndex(name[0].toUpperCase() + name.slice(1)));
    }
});
