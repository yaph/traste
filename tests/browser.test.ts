import { beforeAll, afterAll, expect, test } from 'bun:test';
import { chromium, type Browser } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

let browser: Browser;
beforeAll(async () => {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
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
