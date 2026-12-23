import { readdir, mkdir, cp, rm, writeFile, stat, readFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
await rm(dist, { force: true, recursive: true });
await mkdir(dist, { recursive: true });
for(const file of ['index.html','styles.css','app.js']) await cp(path.join(root,file),path.join(dist,file));
await cp(path.join(root,'assets'),path.join(dist,'assets'),{recursive:true});
await mkdir(path.join(dist,'media'),{recursive:true});
const partsDir=path.join(root,'media','parts');
const parts=(await readdir(partsDir)).filter(n=>/^film-\d{2}\.part$/.test(n)).sort();
if(parts.length!==25 || parts.some((name,i)=>name!==`film-${String(i).padStart(2,'0')}.part`)) throw new Error('Filmfragmenten ontbreken.');
const film=path.join(dist,'media','heinz-plum-film.mp4');
await writeFile(film,Buffer.alloc(0));
for(const part of parts) await appendFile(film,await readFile(path.join(partsDir,part)));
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
console.log(`Built: ${photos.length} photo(s) in gallery.`);
