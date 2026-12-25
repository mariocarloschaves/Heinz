import assert from 'node:assert/strict';
import { cp, readFile, rm, access, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const name='__mcc_test Opel & 1972.webp',clip='__mcc_test Eerste rit.mp4';
const fixture=path.join(root,'photos',name),video=path.join(root,'videos',clip);
const bad=path.join(root,'videos','__mcc_test.html');
const home=path.join(root,'homepage','exterieur.webp');
const otherHome=(await readdir(path.join(root,'homepage'))).some(n=>/^exterieur\.(jpe?g|png|webp|avif)$/i.test(n));
const created=[];
const config=path.join(root,'content','website.json');
const originalConfig=await readFile(config,'utf8');
const orderedPhoto='020 - Zijkant.webp',firstPhoto='010 - Voorkant.webp';
const secondPath='photos/exterieur/'+encodeURIComponent(orderedPhoto),firstPath='photos/exterieur/'+encodeURIComponent(firstPhoto);
const homePath='homepage/heinz/'+encodeURIComponent('010 - Portret.webp');
async function copyFixture(source,target){await cp(source,target,{force:false,errorOnExist:true});created.push(target);}
const build=()=>execFileSync(process.execPath,[path.join(root,'scripts','build.mjs')],{cwd:root,stdio:'inherit'});
try {
  await copyFixture(path.join(root,'assets','hero.webp'),fixture);
  await copyFixture(path.join(root,'assets','road-loop.mp4'),video);
  await writeFile(bad,'<script>test</script>',{flag:'wx'});created.push(bad);
  if(!otherHome)await copyFixture(path.join(root,'assets','front.webp'),home);
  await copyFixture(path.join(root,'assets','front.webp'),path.join(root,'photos','exterieur',orderedPhoto));
  await copyFixture(path.join(root,'assets','front.webp'),path.join(root,'photos','exterieur',firstPhoto));
  await copyFixture(path.join(root,'assets','portrait.webp'),path.join(root,'homepage','heinz','010 - Portret.webp'));
  await writeFile(config,JSON.stringify({version:1,text:{heroTagline:'Hallo <Heinz> & familie'},order:[secondPath,firstPath],captions:{[secondPath]:'Test <foto>'},homepage:{heinz:homePath},visibility:{drive:false}}));
  build();
  const media=JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8'));
  const photo=media.find(p=>p.src===`photos/${encodeURIComponent(name)}`);
  const movie=media.find(p=>p.src===`videos/${encodeURIComponent(clip)}`);
  assert.equal(photo?.type,'photo','Uploaded photo must appear in archive');
  assert.equal(movie?.type,'video','Uploaded clip must appear in archive');
  assert.equal(movie?.mimeType,'video/mp4');
  assert.ok(!media.some(p=>p.src.endsWith('.html')));
  await access(path.join(root,'dist','photos',name));await access(path.join(root,'dist','videos',clip));
  assert.deepEqual(media.slice(0,2).map(m=>m.src),[secondPath,firstPath]);
  assert.equal(media[0].caption,'Test <foto>');assert.equal(media[0].album,'exterieur');
  const dash=JSON.parse(await readFile(path.join(root,'dist','dashboard-data.json'),'utf8'));
  assert.equal(dash.fields.length,36);assert.equal(dash.albums.length,7);assert.equal(dash.slots.length,7);
  assert.equal(dash.slots.find(m=>m.id==='heinz').current,homePath);
  const html=await readFile(path.join(root,'dist','index.html'),'utf8');
  assert.ok(html.includes('Hallo &lt;Heinz&gt; &amp; familie'));assert.ok(html.includes('Test &lt;foto&gt;'));assert.ok(html.includes('data-album="exterieur"'));
  assert.ok(html.includes('class="exhibit-thumbnails"'));assert.ok(html.includes('<section hidden class="drive"'));assert.ok(html.includes('src="'+homePath+'"'));
  assert.ok(html.includes('Opel &amp; 1972'),'Gallery captions must be escaped');
  assert.ok(html.includes('data-photo-group="personal"'));
  for(const filter of ['all','photo','video','opel','personal'])assert.ok(html.includes('data-filter="'+filter+'"'));
  assert.ok(html.includes(`href="${photo.src}"`));
  assert.ok(html.includes('controls playsinline preload="none"'));
  assert.ok(html.includes(`src="${movie.src}" type="video/mp4"`));
  assert.ok(html.includes('id="gallery-state" hidden'));
  if(!otherHome){
    assert.ok(html.includes('class="exhibit-image-link" href="homepage/exterieur.webp"'));
    assert.ok(html.includes('data-lightbox="homepage/exterieur.webp"'));
    assert.ok(html.includes('src="homepage/exterieur.webp"'));
    assert.ok(html.includes('data-production-image="07" href="assets/production/07.webp"'));
    const guide=await readFile(path.join(root,'dist','handleiding.html'),'utf8');
    assert.ok(guide.includes('data-preview-slot="exterieur" src="homepage/exterieur.webp"'));
  }
} finally {await writeFile(config,originalConfig);for(const file of created)await rm(file,{force:true});build();}
assert.ok(!(JSON.parse(await readFile(path.join(root,'dist','gallery.json'),'utf8')).some(p=>p.src.includes('__mcc_test'))));
const guide=await readFile(path.join(root,'dist','upload.html'),'utf8');
for(const folder of ['photos','videos','homepage'])assert.ok(guide.includes('https://github.com/mariocarloschaves/Heinz/upload/main/'+folder));
assert.ok(guide.includes('Commit changes'));assert.ok(guide.includes('dashboard.js'));assert.ok(guide.includes('HEIC'));assert.ok(guide.includes('name="robots" content="noindex"'));
const publicHtml=await readFile(path.join(root,'dist','index.html'),'utf8');
assert.ok(!publicHtml.includes('upload.html'),'Owner upload guide must not be linked from public portfolio');
const productionCards=[...publicHtml.matchAll(/data-production-image="(\d{2})" href="assets\/production\/\1\.webp"/g)];
assert.equal(productionCards.length,65);assert.equal(new Set(productionCards.map(m=>m[1])).size,65);
for(const [,id] of productionCards)await access(path.join(root,'dist','assets','production',id+'.webp'));
assert.ok(publicHtml.includes('filmische AI-reconstructies, geen authentieke persoonlijke'));
for(const [view,file,slot] of [['exterior','front.webp','exterieur'],['interior','interior.webp','interieur'],['engine','engine.webp','techniek']]){
  assert.ok(publicHtml.includes('id="view-'+view+'"'));
  assert.ok(publicHtml.includes('class="exhibit-image-link" href="assets/'+file+'"')||publicHtml.includes('class="exhibit-image-link" href="homepage/'+slot+'.'));
}
console.log('Photo and video upload, type filtering, safe filenames, homepage override, cleanup, private guide link and 65 production images verified.');
