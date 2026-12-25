import assert from 'node:assert/strict';
import { cp, readFile, rm, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const name='__mcc_test Opel & 1972.webp', fixture=path.join(root,'photos',name);
await cp(path.join(root,'assets','hero.webp'),fixture);
try { execFileSync(process.execPath,[path.join(root,'scripts','build.mjs')],{cwd:root,stdio:'inherit'});const photos=JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8'));const photo=photos.find(p=>p.src===`photos/${encodeURIComponent(name)}`);assert.ok(photo,'Uploaded photo must appear in archive');await access(path.join(root,'dist','photos',name));assert.ok(photo.caption.includes('Opel & 1972')); const html=await readFile(path.join(root,'dist','index.html'),'utf8'); assert.ok(html.includes('Opel &amp; 1972'),'Gallery captions must be escaped'); assert.ok(html.includes('data-photo-group="personal"'),'New photos must remain filterable'); assert.ok(html.includes('data-filter="opel"'),'Opel filter should be present'); assert.ok(html.includes(`href="${photo.src}"`),'Photo should appear in server-rendered gallery'); assert.ok(html.includes('id="gallery-state" hidden'),'Empty state should be hidden when photos exist'); } finally {await rm(fixture,{force:true});execFileSync(process.execPath,[path.join(root,'scripts','build.mjs')],{cwd:root,stdio:'inherit'});}
assert.ok(!(JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8')).some(p=>p.src.includes('__mcc_test'))));
const guide=await readFile(path.join(root,'dist','upload.html'),'utf8');
assert.ok(guide.includes('https://github.com/mariocarloschaves/Heinz/upload/main/photos'));
assert.ok(guide.includes('Commit changes'));
assert.ok(guide.includes('HEIC'));
assert.ok(!(await readFile(path.join(root,'dist','index.html'),'utf8')).includes('upload.html'),'Owner upload guide must not be linked from the public portfolio');
console.log('Photo upload, cleanup and owner guide checks passed.');

const publicHtml=await readFile(path.join(root,'dist','index.html'),'utf8');
const productionCards=[...publicHtml.matchAll(/data-production-image="(\d{2})" href="assets\/production\/\1\.webp"/g)];
assert.equal(productionCards.length,65,'All production images must be individually represented');
assert.equal(new Set(productionCards.map(m=>m[1])).size,65,'No duplicated production IDs');
for (const [,id] of productionCards) await access(path.join(root,'dist','assets','production',id+'.webp'));
assert.ok(publicHtml.includes('filmische AI-reconstructies, geen authentieke persoonlijke'), 'Provenance must be clear');
for (const [view,file] of [['exterior','front.webp'],['interior','interior.webp'],['engine','engine.webp']]){
  assert.ok(publicHtml.includes('id="view-'+view+'"'));
  assert.ok(publicHtml.includes('class="exhibit-image-link" href="assets/'+file+'"'));
}
console.log('65 production images and all three category photo links verified.');
