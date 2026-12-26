import { readdir, mkdir, cp, rm, writeFile, stat, readFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { albums, slots, textFields, visibilityFields } from './site-content.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const maxBytes=24*1024*1024;
const imageExt=/\.(jpe?g|png|webp|avif)$/i;
const videoTypes={'.mp4':'video/mp4','.m4v':'video/mp4','.webm':'video/webm','.mov':'video/quicktime'};
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const captionFor=name=>name.slice(0,name.lastIndexOf('.')).replace(/^\d{1,5}\s*[-_.]\s*/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
const photoGroup=caption=>/^Opel GT(?:\b|$)/i.test(caption)?'opel':'personal';
const mediaURL=(dir,name)=>dir+'/'+encodeURIComponent(name).replace(/'/g,'%27');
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
for(const file of ['styles.css','app.js','upload.html','dashboard.css','dashboard.js','handleiding.html']) await cp(path.join(root,file),path.join(dist,file));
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
// Only known folders and media extensions are copied; owner input never becomes executable HTML.
const settings={version:1,text:{},order:[],captions:{},homepage:{},visibility:{}};
let configWarning='';
let raw={};
try{
  const file=path.join(root,'content','website.json');
  if((await stat(file)).size>1024*1024)throw Error('Instellingen zijn te groot');
  raw=JSON.parse(await readFile(file,'utf8'));
  if(!raw||raw.version!==1)throw Error('Onbekende versie');
}catch(e){if(e.code!=='ENOENT'){configWarning='Instellingen konden niet worden gelezen. Standaardwaarden worden getoond.';console.warn(configWarning);}raw={};}
const own=(o,k)=>o&&typeof o==='object'&&Object.hasOwn(o,k)?o[k]:undefined;
const media=[],homeMedia=[];
async function scan(dir,album,home=false,slot=null){
  await mkdir(path.join(dist,dir),{recursive:true});
  for(const entry of await files(dir)){
    const ext=path.extname(entry.name).toLowerCase();
    const isPhoto=imageExt.test(entry.name)&&!dir.startsWith('videos'),mime=Object.hasOwn(videoTypes,ext)?videoTypes[ext]:null;
    if(!isPhoto&&(!mime||home))continue;
    const source=path.join(root,dir,entry.name);
    if(!await permitted(source))continue;
    await cp(source,path.join(dist,dir,entry.name));
    const defaultCaption=captionFor(entry.name)||(isPhoto?'Opel GT foto':'Video van Heinz');
    const src=mediaURL(dir,entry.name),custom=own(raw.captions,src);
    if(typeof custom==='string'&&custom.trim()&&custom.length<=180)settings.captions[src]=custom.trim();
    const classified=album||(/(?:transport|ophaal|aankoop)/i.test(defaultCaption)?'aankoop-transport': /bezichtiging/i.test(defaultCaption)?'bezichtiging':/Opel GT.*(?:garage|dak|poets|motorkap|carrosserie)/i.test(defaultCaption)?'het-begin':'diverse-werkzaamheden');
    const actualSlot=home?(slot||slots.find(s=>s.id===path.basename(entry.name,ext).toLowerCase()||s.legacy===path.basename(entry.name,ext).toLowerCase())?.id||null):null;
    const item={src,filename:entry.name,folder:dir,album:classified,slot:actualSlot,caption:settings.captions[src]||defaultCaption,defaultCaption,size:(await stat(source)).size,type:isPhoto?'photo':'video',group:classified!=='diverse-werkzaamheden'?'opel':photoGroup(defaultCaption),...(isPhoto?{}:{mimeType:mime})};
    (home?homeMedia:media).push(item);
  }
}
for(const dir of ['photos','videos']){
  await scan(dir,null);
  for(const album of albums){await scan(dir+'/'+album.id,album.id);if(album.legacy)await scan(dir+'/'+album.legacy,album.id);}
}
await scan('homepage',null,true);
for(const slot of slots){await scan('homepage/'+slot.id,slot.album||null,true,slot.id);if(slot.legacy)await scan('homepage/'+slot.legacy,slot.album||null,true,slot.id);}
const all=[...media,...homeMedia],byId=new Map(all.map(m=>[m.src,m]));
const seen=new Set();
for(const id of Array.isArray(raw.order)?raw.order:[])if(typeof id==='string'&&byId.has(id)&&!seen.has(id)){seen.add(id);settings.order.push(id);}
const rank=new Map(settings.order.map((id,i)=>[id,i]));
const albumRank=new Map(albums.map((a,i)=>[a.id,i]));
const natural=(a,b)=>(albumRank.get(a.album)??99)-(albumRank.get(b.album)??99)||a.filename.localeCompare(b.filename,'nl',{numeric:true})||a.src.localeCompare(b.src);
const order=(a,b)=>(rank.get(a.src)??Infinity)-(rank.get(b.src)??Infinity)||natural(a,b);
media.sort(order);homeMedia.sort(order);
const fields=[];
let html=await readFile(path.join(root,'index.html'),'utf8');
html=html.replace(/<!-- edit:([A-Za-z0-9]+) -->([\s\S]*?)<!-- \/edit -->/g,(full,id,original)=>{
  const field=textFields.find(f=>f.id===id);if(!field)return original;
  const value=own(raw.text,id);
  if(typeof value==='string'&&value.trim()&&value.length<=field.max&&value.trim()!==original)settings.text[id]=value.trim();
  fields.push({...field,default:original,current:settings.text[id]||original});
  return settings.text[id]?escapeHtml(settings.text[id]):original;
});
for(const f of visibilityFields){if(own(raw.visibility,f.id)===false)settings.visibility[f.id]=false;}
const photoCount=media.filter(m=>m.type==='photo').length,videoCount=media.length-photoCount;
const countText=(p,v)=>[p||!v?p+(p===1?' foto':" foto's"):'',v?v+(v===1?' video':" video's"):''].filter(Boolean).join(' · ');
const cards=media.map(({src,caption,type,group,mimeType,album})=>{
  const url=escapeHtml(src),label=escapeHtml(caption),attrs=`data-media-type="${type}" data-photo-group="${group}" data-album="${album}"`;
  if(type==='video')return `<article class="owner-video-card" ${attrs}><div class="owner-video-player"><video controls playsinline preload="none" aria-label="${label}"><source src="${url}" type="${mimeType}">Je browser ondersteunt deze video niet.</video><button class="owner-video-play" type="button" aria-label="Speel video af: ${label}"><span class="owner-play-icon" aria-hidden="true">▶</span><span>Bekijk video</span></button></div><div class="owner-video-info"><h4>${label}</h4><a href="${url}" download class="owner-video-download">Download</a></div><p class="owner-video-error" hidden>Deze video kan niet worden afgespeeld in je browser. Gebruik Download om hem te openen.</p></article>`;
  return `<a class="gallery-card" ${attrs} href="${url}" data-lightbox="${url}" data-caption="${label}"><img src="${url}" alt="${label}" loading="lazy" decoding="async"><span>${label}</span></a>`;
}).join('\n');
html=html.replace('<!-- GALLERY_ITEMS -->',()=>cards).replace("<!-- GALLERY_COUNT -->0 foto's",countText(photoCount,videoCount)).replace('data-gallery-empty="placeholder"',media.length?'hidden':'').replace('<!-- ALBUM_OPTIONS -->',albums.map(a=>`<option value="${a.id}">${a.label}</option>`).join(''));
const archiveStart=html.indexOf('<section class="archive ');
let front=html.slice(0,archiveStart),archive=html.slice(archiveStart);
const slotData=[];
for(const slot of slots){
  const folder=homeMedia.filter(m=>m.folder==='homepage/'+slot.id);
  const oldFolder=homeMedia.filter(m=>slot.legacy&&m.folder==='homepage/'+slot.legacy);
  const legacy=homeMedia.filter(m=>m.folder==='homepage'&&m.slot===slot.id);
  const chapter=media.filter(m=>m.type==='photo'&&slot.album&&m.album===slot.album);
  // New folders take precedence over the old folder names; existing files remain available.
  const automatic=folder[0]?.src||oldFolder[0]?.src||(legacy.length===1?legacy[0].src:null)||chapter.find(m=>m.folder==='photos/'+slot.album)?.src||chapter[0]?.src||slot.image;
  const selected=own(raw.homepage,slot.id)??(slot.legacy?own(raw.homepage,slot.legacy):undefined);
  if((selected==='default'&&slot.image)||selected==='auto'||(typeof selected==='string'&&byId.get(selected)?.type==='photo'))settings.homepage[slot.id]=selected;
  const choice=settings.homepage[slot.id]||'auto';
  const current=choice==='default'?slot.image:choice==='auto'?automatic:choice;
  slotData.push({...slot,current,automatic});
  if(!slot.album&&current&&current!==slot.image){
    front=front.replaceAll(slot.image,escapeHtml(current));
    if(slot.id==='hero')front=front.replace('class="hero" aria-labelledby','class="hero hero-photo-mode" aria-labelledby').replace('Opel GT 1972 · Visuele impressie','Opel GT 1972 · Eigen foto').replace('width="1600" height="800" alt="" fetchpriority="high"','width="1600" height="1201" alt="" fetchpriority="high"');
    if(slot.id==='hero')front=front.replace(/(<meta property="og:image" content=")[^"]+(")/,(_,a,b)=>a+'https://heinz-opel-gt-preview.vercel.app/'+escapeHtml(current)+b);
    if(slot.id==='filmcover')front=front.replace('class="drive" aria-labelledby',`class="drive" style="background-image:url('${escapeHtml(current)}')" aria-labelledby`);
  }
}
const timelineTabs=[],timelinePanels=[];
for(const [i,a] of albums.entries()){
  const st=slotData.find(s=>s.album===a.id),selected=st.current,active=i===0?' active':'',yes=i===0?'true':'false';
  const field=textFields.find(f=>f.id===a.field),value=own(raw.text,a.field);
  if(typeof value==='string'&&value.trim()&&value.length<=field.max&&value.trim()!==a.description)settings.text[a.field]=value.trim();
  const description=settings.text[a.field]||a.description;
  fields.push({...field,default:a.description,current:description});
  const chapter=media.filter(m=>m.album===a.id),cover=byId.get(selected);
  const photos=[...chapter.filter(m=>m.type==='photo'),...homeMedia.filter(m=>m.slot===a.id&&m.type==='photo')].sort(order).filter(m=>m.src!==selected);
  const label=escapeHtml(a.label),desc=escapeHtml(description),url=selected?escapeHtml(selected):null;
  const coverLabel=escapeHtml(cover?.caption||a.label);
  const thumb=url?`<img src="${url}" alt="" loading="lazy" decoding="async" width="160" height="120">`:'<span class="timeline-noimage">Nog geen foto</span>';
  timelineTabs.push(`<button id="tab-${a.id}" class="exhibit-tab${active}" role="tab" aria-selected="${yes}" aria-controls="view-${a.id}" data-view="${a.id}" tabindex="${i===0?0:-1}">${thumb}<span><strong>${label}</strong><small>${countText(chapter.filter(m=>m.type==='photo').length,chapter.filter(m=>m.type==='video').length)}</small></span><span class="tab-dot" aria-hidden="true"></span></button>`);
  const heading=`<div class="timeline-description"><p class="eyebrow"><span class="gold-line"></span> ${a.year?'JAAR '+a.year:'RESTAURATIE'}</p><h3>${label}</h3><p>${desc}</p></div>`;
  const image=url?`<a class="exhibit-image-link timeline-image" href="${url}" data-lightbox="${url}" data-caption="${coverLabel}" aria-label="Bekijk foto: ${label}"><img src="${url}" alt="${coverLabel}" loading="lazy" decoding="async"></a>`:'<p class="timeline-empty">Heinz voegt hier binnenkort zijn eigen foto’s toe.</p>';
  const items=photos.map(m=>`<a class="exhibit-thumb" href="${escapeHtml(m.src)}" data-lightbox="${escapeHtml(m.src)}" data-caption="${escapeHtml(m.caption)}"><img src="${escapeHtml(m.src)}" alt="${escapeHtml(m.caption)}" loading="lazy" decoding="async"><span>${escapeHtml(m.caption)}</span></a>`).join('');
  const videos=chapter.filter(m=>m.type==='video');
  const clips=videos.map(m=>`<a class="timeline-video-link" href="${escapeHtml(m.src)}" target="_blank" rel="noopener">Bekijk video: ${escapeHtml(m.caption)}</a>`).join('');
  timelinePanels.push(`<article id="view-${a.id}" class="exhibit-view${active}" data-panel="${a.id}" role="tabpanel" aria-labelledby="tab-${a.id}" aria-hidden="${i!==0}">${image}${heading}${items?`<div class="exhibit-album"><p>Meer foto's in dit hoofdstuk</p><div class="exhibit-thumbnails">${items}</div></div>`:''}${clips?`<div class="timeline-video-links">${clips}</div>`:''}</article>`);
}
front=front.replace('<!-- TIMELINE_TABS -->',()=>timelineTabs.join('')).replace('<!-- TIMELINE_PANELS -->',()=>timelinePanels.join(''));
html=front+archive;
const sectionClasses={story:'story section-light',opel:'exhibit section-dark',drive:'drive',film:'film section-dark',archive:'archive section-light'};
const navIds={story:'verhaal',opel:'opel',film:'film',archive:'archief'};
for(const [id,cls] of Object.entries(sectionClasses))if(settings.visibility[id]===false){
  html=html.replace(`<section class="${cls}"`,`<section hidden class="${cls}"`);
  if(navIds[id])html=html.replace(new RegExp(`<a(?=[^>]*href="#${navIds[id]}")[^>]*>`,'g'),m=>m.replace('<a','<a hidden'));
}
for(const id of ['stills','production'])if(settings.visibility[id]===false)html=html.replace(`data-owner-section="${id}"`,`hidden data-owner-section="${id}"`);
await writeFile(path.join(dist,'index.html'),html);
let guide=await readFile(path.join(root,'handleiding.html'),'utf8');
for(const slot of slotData.filter(s=>s.current))guide=guide.replace(new RegExp(`(data-preview-slot="${slot.id}" src=")[^"]+"`),(_,a)=>a+escapeHtml(slot.current)+'"');
await writeFile(path.join(dist,'handleiding.html'),guide);

await writeFile(path.join(dist,'gallery.json'),JSON.stringify(media,null,2)+'\n');
await writeFile(path.join(dist,'dashboard-data.json'),JSON.stringify({version:1,media,homeMedia,albums:albums.map(a=>({...a,image:slotData.find(s=>s.album===a.id)?.current||null})),slots:slotData,fields,visibilityFields,settings,configWarning},null,2)+'\n');
console.log(`Built: ${photoCount} photos, ${videoCount} videos, ${homeMedia.length} homepage images, ${fields.length} text controls.`);
