#!/usr/bin/env bun
import * as esbuild from 'esbuild';

const shared = {
    entryPoints: ['src/index.ts'],
    bundle: true,
    format: 'iife',
    globalName: 'traste',
};

await esbuild.build({ ...shared, outfile: 'dist/traste.js' });
await esbuild.build({ ...shared, outfile: 'dist/traste.min.js', minify: true });

for (const [format, extension] of [['esm', 'mjs'], ['cjs', 'cjs']]) {
    await esbuild.build({
        entryPoints: shared.entryPoints,
        bundle: true,
        format,
        outfile: `dist/traste.${extension}`,
    });
}
