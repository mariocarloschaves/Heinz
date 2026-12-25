import { readdir, mkdir, cp, rm, writeFile, stat, readFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
await rm(dist, { force: true, recursive: true });
await mkdir(dist, { recursive: true });
for(const file of ['styles.css','app.js','upload.html']) await cp(path.join(root,file),path.join(dist,file));
await cp(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true});
await mkdir(path.join(dist,'media'),{recursive:true});
const partsDir=path.join(root,'media','parts');
const parts=(await readdir(partsDir)).filter(n=>/^film-\d{2}\.part$/.test(n)).sort();
if(parts.length!==25 || parts.some((name,i)=>name!==`film-${String(i).padStart(2,'0')}.part`)) throw new Error('Filmfragmenten ontbreken.');
const film=path.join(dist,'media','heinz-plum-film.mp4');
await writeFile(film,Buffer.alloc(0));
const hash=createHash('sha256');
for(const part of parts){const bytes=await readFile(path.join(partsDir,part)); hash.update(bytes); await appendFile(film,bytes);}
if(hash.digest('hex')!=='6cf89a066d797c8aba06f9c1192b2777f38aa9ba39acedec790e3ce6a7cf1ad6') throw new Error('Filmfragmenten zijn gewijzigd of beschadigd.');
if((await stat(film)).size!==73622688) throw new Error('Het filmbestand is onvolledig.');
await mkdir(path.join(dist,'photos'),{recursive:true});
const entries = await readdir(path.join(root,'photos'),{withFileTypes:true});
const photos=[];
for(const entry of entries.sort((a,b)=>a.name.localeCompare(b.name,'nl',{numeric:true}))){
  if(!entry.isFile() || entry.name.startsWith('.') || !/\.(jpe?g|png|webp|avif)$/i.test(entry.name)) continue;
  const source=path.join(root,'photos',entry.name); const size=(await stat(source)).size;
  if(size>24*1024*1024) { console.warn(`Overgeslagen: ${entry.name} is groter dan 24 MiB`); continue; }
  await cp(source,path.join(dist,'photos',entry.name));
  const base=entry.name.slice(0,entry.name.lastIndexOf('.')).replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
  photos.push({src:`photos/${encodeURIComponent(entry.name)}`,caption:base || 'Opel GT foto'});
}
await writeFile(path.join(dist,'gallery.json'),JSON.stringify(photos,null,2)+'\n');
// Escape file-derived captions and attributes; photo filenames are never interpreted as HTML.
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const cards=photos.map(({src,caption})=>{
  const url=escapeHtml(src), label=escapeHtml(caption);
  const group=/^Opel GT(?:\b|$)/i.test(caption)?'opel':'personal';
  return `<a class="gallery-card" data-photo-group="${group}" href="${url}" data-lightbox="${url}" data-caption="${label}"><img src="${url}" alt="${label}" loading="lazy" decoding="async"><span>${label}</span></a>`;
}).join('\n');
const html=(await readFile(path.join(root,'index.html'),'utf8'))
  .replace('<!-- GALLERY_ITEMS -->',()=>cards)
  .replace("<!-- GALLERY_COUNT -->0 foto's",`${photos.length} ${photos.length===1?'foto':"foto's"}`)
  .replace('data-gallery-empty="placeholder"',photos.length?'hidden':'');
await writeFile(path.join(dist,'index.html'),html);
console.log(`Built: ${photos.length} photo(s) in gallery.`);
