import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , version, output] = process.argv;
const original = readFileSync('CHANGELOG.md', 'utf8');
const marker = '<!-- insertion marker -->\n';
const parts = original.split(marker);
if (parts.length !== 2) throw new Error('Expected one changelog insertion marker.');

const [intro, entries] = parts;
const title = `## [${version}](`;
const draft = `## ${version} (unreleased)\n`;
const sections = entries.split(/(?=^## )/m);
const published = sections.filter(section => section.startsWith(title));
if (published.length) {
    // A previous attempt may have committed the notes before npm failed.
    if (published.length !== 1 || !entries.startsWith(title) || entries.includes(draft)) {
        throw new Error(`Conflicting changelog entries for ${version}.`);
    }
    writeFileSync(output, original);
} else {
    const notes = entries.startsWith(draft) ? sections.shift().slice(draft.length).trim() : '';
    const history = sections.join('');
    if (history.includes(' (unreleased)\n')) throw new Error('Unexpected unreleased version.');

    // Work on a copy. git-changelog would otherwise insert a second version above the draft.
    const prefix = intro + marker;
    writeFileSync(output, prefix + history);
    execFileSync('git-changelog', ['--bump', version, '--include-all', '--in-place', '--output', output],
        { stdio: 'inherit' });
    const generated = readFileSync(output, 'utf8').split(marker)[1]?.split(/(?=^## )/m)[0];
    if (!generated?.startsWith(title)) {
        throw new Error(`git-changelog did not generate the expected entry for ${version}.`);
    }
    const entry = generated.trimEnd();
    const header = entry.split(/^### /m)[0].trimEnd();
    const release = notes ? header + '\n\n' + notes : entry;
    writeFileSync(output, prefix + release + '\n\n' + history);
}
