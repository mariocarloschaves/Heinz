import assert from 'node:assert/strict';
import { cp, readFile, rm, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const name='__mcc_test Opel & 1972.webp', fixture=path.join(root,'photos',name);
await cp(path.join(root,'assets','hero.webp'),fixture);
try { execFileSync(process.execPath,[path.join(root,'scripts','build.mjs')],{cwd:root,stdio:'inherit'});const photos=JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8'));const photo=photos.find(p=>p.src===`photos/${encodeURIComponent(name)}`);assert.ok(photo,'Uploaded photo must appear in archive');await access(path.join(root,'dist','photos',name));assert.ok(photo.caption.includes('Opel & 1972')); } finally {await rm(fixture,{force:true});execFileSync(process.execPath,[path.join(root,'scripts','build.mjs')],{cwd:root,stdio:'inherit'});}
assert.ok(!(JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8')).some(p=>p.src.includes('__mcc_test'))));
console.log('Photo upload and cleanup checks passed.');
