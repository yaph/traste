import { test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('packed package works in Node and TypeScript consumers', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'traste-'));
    try {
        const archive = execFileSync('npm', ['pack', '--silent', '--ignore-scripts', '--pack-destination', cwd],
            { encoding: 'utf8' }).trim();
        const target = join(cwd, 'node_modules/traste');
        mkdirSync(target, { recursive: true });
        execFileSync('tar', ['-xzf', join(cwd, archive), '--strip-components=1', '-C', target]);
        for (const [mode, load] of [['module', "import * as t from 'traste'"], ['commonjs', "const t = require('traste')"]]) {
            execFileSync('node', ['--input-type=' + mode, '-e',
                load + "; if (typeof t.Fretboard !== 'function' || t.noteIndex('A') !== 0) throw Error('exports')"], { cwd });
        }
        for (const ext of ['mts', 'cts']) {
            writeFileSync(join(cwd, 'consumer.' + ext), `
                import { Fretboard, ukulele, type Instrument } from 'traste';
                const instrument: Instrument = ukulele;
                new Fretboard(instrument, '#board').drawNotes();
            `);
        }
        execFileSync('node', [resolve('node_modules/typescript/bin/tsc'), '--strict', '--module', 'NodeNext',
            '--noEmit', 'consumer.mts', 'consumer.cts'], { cwd, stdio: 'inherit' });
    } finally {
        rmSync(cwd, { recursive: true, force: true });
    }
}, 30000);
