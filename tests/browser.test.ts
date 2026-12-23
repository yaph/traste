import { beforeAll, afterAll, expect, test } from 'bun:test';
import { chromium, type Browser } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

let browser: Browser;
beforeAll(async () => {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
}, 35000);
afterAll(async () => { await browser?.close(); });

test('example page renders all five boards from the IIFE', async () => {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(resolve('examples/index.html')).href);
    expect(await page.locator('svg.fretboard').count()).toBe(5);
    const uke = page.locator('#ukulele-all');
    expect(await uke.locator('.strings line').count()).toBe(4);
    expect(await uke.locator('.frets line').count()).toBe(13);
    expect(await uke.locator('.fret_markers circle').count()).toBe(5);
    expect(await uke.locator('.note').count()).toBe(52);
    await page.close();
});

async function boardPage() {
    const page = await browser.newPage();
    await page.setContent('<div id="board"></div>');
    await page.addScriptTag({ path: 'dist/traste.js' });
    await page.evaluate('window.uke = new traste.Fretboard(traste.ukulele, "#board")');
    return page;
}

test('drawing replaces, adds, updates and clears positions', async () => {
    const page = await boardPage();
    const notes = page.locator('.note');
    await page.evaluate('uke.drawNotes(["A"])');
    const count = await notes.count();
    expect(count).toBeGreaterThan(0);
    await page.evaluate('uke.addNotes(["C"])');
    expect(await notes.count()).toBeGreaterThan(count);
    await page.evaluate('uke.drawNotes(["A"]); uke.drawNoteAtPosition("A", 0, 0)');
    expect(await notes.count()).toBe(count);
    await page.evaluate('uke.clearNotes()');
    expect(await notes.count()).toBe(0);
    await page.evaluate('uke.destroy()');
    expect(await page.locator('svg').count()).toBe(0);
    await page.close();
});

test('pointer and keyboard activation bubble with MIDI and position', async () => {
    const page = await boardPage();
    await page.evaluate(`window.events = [];
        document.addEventListener('traste:note', e => events.push(e.detail));
        uke.drawNotes()`);
    const open = page.locator('.note[data-string="0"][data-fret="0"]');
    await open.locator('text').click();
    await open.press('Enter');
    await page.locator('.note[data-string="1"][data-fret="1"]').press('Space');
    const a = { note: 'A', midi: 69, string: 0, fret: 0 };
    expect(await page.evaluate('events')).toEqual([a, a, { note: 'F', midi: 65, string: 1, fret: 1 }]);
    await page.close();
});

test('reserved space stays stable and the SVG fits narrow and padded content boxes', async () => {
    const page = await browser.newPage();
    await page.addScriptTag({ path: 'dist/traste.js' });
    for (const padding of [0, 24]) {
        await page.setContent(`<div style="width:300px"><div id="board" style="box-sizing:content-box;padding:${padding}px"></div></div>
            <div id="below">Following content</div>`);
        const result = await page.evaluate(`(async () => {
            const board = document.querySelector('#board');
            const below = document.querySelector('#below');
            const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
            board.style.aspectRatio = traste.fretboardAspectRatio(traste.ukulele);
            await frame();
            const top = below.getBoundingClientRect().top;
            const uke = new traste.Fretboard(traste.ukulele, '#board');
            uke.drawNotes(['Bb2']);
            await frame();
            const svg = board.querySelector('svg');
            const rect = svg.getBoundingClientRect();
            const label = svg.querySelector('text').getBoundingClientRect();
            return [below.getBoundingClientRect().top - top, rect.width,
                board.scrollWidth - board.clientWidth, label.width > 0 && label.width < rect.width / 13];
        })()`);
        expect(result).toEqual([0, 300 - 2 * padding, 0, true]);
    }
    await page.close();
});

test('explicit width can be smaller than the former minimum', async () => {
    const page = await boardPage();
    await page.evaluate('uke.destroy(); new traste.Fretboard(traste.guitar, "#board", 240)');
    expect((await page.locator('svg').boundingBox())?.width).toBe(240);
    await page.close();
});

test('resizing preserves focus, note identity, DOM order and the viewBox', async () => {
    const page = await boardPage();
    await page.evaluate(`uke.drawNotes();
        window.nodes = [...document.querySelectorAll('.note')];
        window.originalViewBox = document.querySelector('svg').getAttribute('viewBox');
        nodes[4].focus();
        document.querySelector('#board').style.width = '300px'`);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    for (const [action, width] of [['', 300], ['uke.resize(180)', 180], ['uke.resize()', 300]] as const) {
        if (action) await page.evaluate(action);
        expect((await page.locator('svg').boundingBox())?.width).toBe(width);
        expect(await page.evaluate(`document.activeElement === nodes[4] &&
            document.querySelector('svg').getAttribute('viewBox') === originalViewBox &&
            document.querySelectorAll('.note').length === nodes.length &&
            nodes.every((node, i) => node === document.querySelectorAll('.note')[i])`)).toBe(true);
    }
    await expect(page.evaluate('uke.resize(-1)')).rejects.toThrow('width');
    await page.evaluate('uke.destroy()');
    await expect(page.evaluate('uke.resize()')).rejects.toThrow('destroyed');
    expect(await page.locator('svg').count()).toBe(0);
    await page.close();
});

test('lowercase names render with the corresponding pitch-class colors', async () => {
    const page = await boardPage();
    for (const [name, pitch, label] of [['b', 'B', 'B'], ['bb', 'Bb', 'B♭'], ['bb2', 'Bb', 'B♭2']]) {
        const sample = async (value: string) => {
            await page.evaluate(`uke.drawNotes([${JSON.stringify(value)}])`);
            const note = page.locator('.note').first();
            return [await note.locator('text').textContent(), await note.locator('circle').evaluate(el => el.style.fill)];
        };
        const [, color] = await sample(pitch);
        expect(color).toBeTruthy();
        expect(await sample(name)).toEqual([label, color]);
    }
    await page.close();
});
