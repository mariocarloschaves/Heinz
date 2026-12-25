import { readdir, mkdir, cp, rm, writeFile, stat, readFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const maxBytes=24*1024*1024;
const imageExt=/\.(jpe?g|png|webp|avif)$/i;
const videoTypes={'.mp4':'video/mp4','.m4v':'video/mp4','.webm':'video/webm','.mov':'video/quicktime'};
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const captionFor=name=>name.slice(0,name.lastIndexOf('.')).replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
const photoGroup=caption=>/^Opel GT(?:\b|$)/i.test(caption)?'opel':'personal';
const mediaURL=(dir,name)=>dir+'/'+encodeURIComponent(name);
async function files(dir){
  try{return (await readdir(path.join(root,dir),{withFileTypes:true})).filter(e=>e.isFile()&&!e.name.startsWith('.')).sort((a,b)=>a.name.localeCompare(b.name,'nl',{numeric:true}));}
  catch(e){if(e.code==='ENOENT')return [];throw e;}
}
async function permitted(source){
  const size=(await stat(source)).size;
  if(size===0||size>maxBytes){console.warn('Overgeslagen: '+path.basename(source)+' is leeg of groter dan 24 MiB.');return false;}
  return true;
}
await rm(dist,{force:true,recursive:true});
await mkdir(dist,{recursive:true});
for(const file of ['styles.css','app.js']) await cp(path.join(root,file),path.join(dist,file));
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
// File types are allowlisted; never copy scripts or linked files from owner folders.
const media=[];
for(const dir of ['photos','videos']){
  await mkdir(path.join(dist,dir),{recursive:true});
  for(const entry of await files(dir)){
    const ext=path.extname(entry.name).toLowerCase();
    const isPhoto=imageExt.test(entry.name)&&dir==='photos', mime=Object.hasOwn(videoTypes,ext)?videoTypes[ext]:null;
    if(!isPhoto&&!mime)continue;
    const source=path.join(root,dir,entry.name);
    if(!await permitted(source))continue;
    await cp(source,path.join(dist,dir,entry.name));
    const caption=captionFor(entry.name)||(isPhoto?'Opel GT foto':'Video van Heinz');
    media.push({src:mediaURL(dir,entry.name),caption,type:isPhoto?'photo':'video',group:photoGroup(caption),...(isPhoto?{}:{mimeType:mime})});
  }
}
await writeFile(path.join(dist,'gallery.json'),JSON.stringify(media,null,2)+'\n');
const cards=media.map(({src,caption,type,group,mimeType})=>{
  const url=escapeHtml(src),label=escapeHtml(caption);
  if(type==='video')return `<article class="owner-video-card" data-media-type="video" data-photo-group="${group}"><div class="owner-video-player"><video controls playsinline preload="none" aria-label="${label}"><source src="${url}" type="${mimeType}">Je browser ondersteunt deze video niet.</video><button class="owner-video-play" type="button" aria-label="Speel video af: ${label}"><span class="owner-play-icon" aria-hidden="true">▶</span><span>Bekijk video</span></button></div><div class="owner-video-info"><h4>${label}</h4><a href="${url}" download class="owner-video-download" aria-label="Download video: ${label}">Download</a></div><p class="owner-video-error" hidden>Deze video kan niet worden afgespeeld in je browser. Gebruik Download om hem te openen.</p></article>`;
  return `<a class="gallery-card" data-media-type="photo" data-photo-group="${group}" href="${url}" data-lightbox="${url}" data-caption="${label}"><img src="${url}" alt="${label}" loading="lazy" decoding="async"><span>${label}</span></a>`;
}).join('\n');
const photoCount=media.filter(m=>m.type==='photo').length,videoCount=media.length-photoCount;
const countText=(p,v)=>[p||!v?p+(p===1?' foto':" foto's"):'',v?v+(v===1?' video':" video's"):''].filter(Boolean).join(' · ');
let html=(await readFile(path.join(root,'index.html'),'utf8'))
  .replace('<!-- GALLERY_ITEMS -->',()=>cards)
  .replace("<!-- GALLERY_COUNT -->0 foto's",countText(photoCount,videoCount))
  .replace('data-gallery-empty="placeholder"',media.length?'hidden':'');
// Personal homepage overrides are restricted to these seven slots. Original assets and film archive stay untouched.
const slots={hero:'hero-car.webp',heinz:'portrait.webp',detail:'story-detail.webp',exterieur:'front.webp',interieur:'interior.webp',techniek:'engine.webp',filmcover:'hero.webp'};
const overrides={};
await mkdir(path.join(dist,'homepage'),{recursive:true});
const homepageFiles=await files('homepage');
for(const [slot,original] of Object.entries(slots)){
  const matches=homepageFiles.filter(e=>imageExt.test(e.name)&&path.basename(e.name,path.extname(e.name)).toLowerCase()===slot);
  if(matches.length>1){console.warn('Meerdere bestanden voor '+slot+'; standaardfoto blijft behouden. Bewaar één bestand per naam.');continue;}
  if(matches.length!==1)continue;
  const entry=matches[0],source=path.join(root,'homepage',entry.name);
  if(!await permitted(source))continue;
  const target=slot+path.extname(entry.name).toLowerCase();
  await cp(source,path.join(dist,'homepage',target));
  overrides[slot]={original:'assets/'+original,url:'homepage/'+target};
}
const archiveStart=html.indexOf('<section class="archive ');
let front=html.slice(0,archiveStart),archive=html.slice(archiveStart);
for(const [slot,{original,url}] of Object.entries(overrides)){
  front=front.replaceAll(original,url);
  if(slot==='hero'){
    front=front.replace('class="hero" aria-labelledby','class="hero hero-photo-mode" aria-labelledby').replace('Opel GT 1972 · Visuele impressie','Opel GT 1972 · Eigen foto');
  }
  if(slot==='filmcover')front=front.replace('class="drive" aria-labelledby',`class="drive" style="background-image:url('${url}')" aria-labelledby`);
  if(['exterieur','interieur','techniek'].includes(slot)){
    front=front.replace(new RegExp(`(data-lightbox="${url}" data-caption="[^"]*) · Filmbeeld"`,'g'),'$1 · Eigen foto"');
    front=front.replace(new RegExp(`(src="${url}" alt=")Filmbeeld van `,'g'),'$1Foto van ');
  }
}
if(['exterieur','interieur','techniek'].some(slot=>overrides[slot]))front=front.replace('Beelden uit de documentaire','Filmbeelden en eigen foto’s');
html=front+archive;
await writeFile(path.join(dist,'index.html'),html);
let guide=await readFile(path.join(root,'upload.html'),'utf8');
for(const [slot,{url}] of Object.entries(overrides))guide=guide.replace(new RegExp(`(data-preview-slot="${slot}" src=")[^"]+"`),'$1'+url+'"');
await writeFile(path.join(dist,'upload.html'),guide);
console.log(`Built: ${photoCount} photo(s), ${videoCount} video(s), ${Object.keys(overrides).length} homepage override(s).`);
