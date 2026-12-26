'use strict';
const $=s=>document.querySelector(s);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const repo='https://github.com/mariocarloschaves/Heinz';
function link(label,url,cls='button secondary'){const a=el('a',cls,label);a.href=url;a.target='_blank';a.rel='noopener';return a}
function button(label,fn,cls='button secondary'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
function option(value,label){const o=el('option','',label);o.value=value;return o}
let data,settings,byId,ids,initial,dirty=false,page=1;
const pageSize=18;
const albumRank=m=>{const i=data.albums.findIndex(a=>a.id===m.album);return i<0?99:i};
const natural=(a,b)=>albumRank(a)-albumRank(b)||a.filename.localeCompare(b.filename,'nl',{numeric:true})||a.src.localeCompare(b.src);
const fmtSize=n=>n<1024*1024?Math.round(n/1024)+' KB':(n/(1024*1024)).toFixed(1)+' MB';
const caption=m=>Object.hasOwn(settings.captions,m.src)?settings.captions[m.src]:m.defaultCaption;
const folderUrl=(verb,folder)=>repo+'/'+verb+'/main/'+folder;
function mark(){
  dirty=JSON.stringify(settings)!==initial;
  $('#savebar').hidden=!dirty;
  $('#save-status').textContent=dirty?'Aanpassingen nog niet gepubliceerd':'Geen wijzigingen';
}
function setOrder(next){ids=next;settings.order=[...ids];mark();renderList();renderHome()}
function orderedMedia(){return ids.map(id=>byId.get(id))}
function renderAlbums(){
  const grid=$('#album-grid');grid.replaceChildren();
  for(const a of data.albums){
    const files=data.media.filter(m=>m.album===a.id),photo=files.find(m=>m.type==='photo'),p=files.filter(m=>m.type==='photo').length;
    const card=el('article','album-card'),im=el('img');const current=data.slots.find(s=>s.album===a.id)?.current||photo?.src||a.image;if(current)im.src=current;else im.hidden=true;im.alt=a.label;im.loading='lazy';
    const body=el('div','album-body');body.append(el('h3','',a.label),el('p','',a.description),el('div','counts',p+' foto’s · '+(files.length-p)+' video’s'));
    const actions=el('div','album-actions');actions.append(link('Foto’s uploaden',folderUrl('upload','photos/'+a.id),'button gold'),link('Video’s uploaden',folderUrl('upload','videos/'+a.id)));
    const manage=el('a','','Bekijk & orden bestanden');manage.href='#bestanden';manage.onclick=()=>{$('#album-select').value=a.id;$('#type-select').value='all';$('#search').value='';page=1;renderList()};actions.append(manage);body.append(actions);card.append(im,body);grid.append(card);
  }
}
function filtered(){
  const album=$('#album-select').value,type=$('#type-select').value,query=$('#search').value.trim().toLocaleLowerCase('nl');
  return orderedMedia().filter(m=>(album==='home'?m.folder.startsWith('homepage'):!m.folder.startsWith('homepage')&&(album==='all'||m.album===album))&&(type==='all'||m.type===type)&&(!query||(m.filename+' '+caption(m)).toLocaleLowerCase('nl').includes(query)));
}
function move(id,pos,visible){
  const from=visible.findIndex(x=>x.src===id);if(from<0||!Number.isInteger(pos)||pos<0||pos>=visible.length||from===pos)return;
  const subset=visible.map(m=>m.src),subsetSet=new Set(subset);subset.splice(from,1);subset.splice(pos,0,id);let i=0;
  page=Math.floor(pos/pageSize)+1;setOrder(ids.map(x=>subsetSet.has(x)?subset[i++]:x));
  document.getElementById('position-'+encodeURIComponent(id))?.focus();
}
function renderList(){
  const visible=filtered(),pages=Math.max(1,Math.ceil(visible.length/pageSize));page=Math.min(page,pages);
  const list=$('#media-list');list.replaceChildren();$('#list-count').textContent=visible.length+' bestand'+(visible.length===1?'':'en')+' · '+(visible.length?'Positie binnen dit overzicht':'Geen bestanden');
  const pagination=$('#pagination');pagination.replaceChildren();
  if(!visible.length){list.append(el('p','empty','Geen bestanden gevonden. Voeg foto’s of video’s toe via de albummappen.'));return}
  for(const [i,m] of visible.slice((page-1)*pageSize,page*pageSize).entries()){
    const index=(page-1)*pageSize+i,row=el('article','media-row'),thumb=link('',m.src,'media-thumb');thumb.setAttribute('aria-label','Open '+m.filename);
    if(m.type==='photo'){const img=el('img','media-thumb');img.src=m.src;img.alt=caption(m);img.loading='lazy';thumb.append(img)}else thumb.textContent='▶ Video';
    const info=el('div','media-info');info.append(el('small','',m.folder+' / '+m.filename+' · '+fmtSize(m.size)));
    const label=el('label','','Bijschrift');const input=el('input');input.type='text';input.maxLength=180;input.value=caption(m);input.addEventListener('change',()=>{const v=input.value.trim();if(v&&v!==m.defaultCaption)settings.captions[m.src]=v;else delete settings.captions[m.src];input.value=caption(m);mark()});label.append(input);info.append(label,link('Bestand op GitHub (wijzigen/verwijderen)',repo+'/blob/main/'+m.src,''));
    const controls=el('div','move'),up=button('↑',()=>move(m.src,index-1,visible),''),down=button('↓',()=>move(m.src,index+1,visible),'');
    up.disabled=index===0;down.disabled=index===visible.length-1;up.setAttribute('aria-label','Verplaats omhoog: '+m.filename);down.setAttribute('aria-label','Verplaats omlaag: '+m.filename);
    const position=el('input');position.type='number';position.min=1;position.max=visible.length;position.value=index+1;position.id='position-'+encodeURIComponent(m.src);position.setAttribute('aria-label','Positie van '+m.filename);position.addEventListener('change',()=>{const target=Number(position.value)-1;if(Number.isInteger(target)&&target>=0&&target<visible.length)move(m.src,target,visible);else position.value=index+1});
    controls.append(up,position,down);row.append(thumb,info,controls);list.append(row);
  }
  if(pages>1){const prev=button('Vorige',()=>{page--;renderList()}),next=button('Volgende',()=>{page++;renderList()});prev.disabled=page===1;next.disabled=page===pages;pagination.append(prev,el('span','',page+' / '+pages),next)}
}
function autoFor(slot){
  const ordered=orderedMedia(),folder=ordered.filter(m=>m.folder==='homepage/'+slot.id),oldFolder=ordered.filter(m=>slot.legacy&&m.folder==='homepage/'+slot.legacy),legacy=ordered.filter(m=>m.folder==='homepage'&&m.slot===slot.id);
  const chapter=ordered.filter(m=>m.type==='photo'&&slot.album&&m.album===slot.album&&!m.folder.startsWith('homepage'));
  return folder[0]?.src||oldFolder[0]?.src||(legacy.length===1?legacy[0].src:null)||chapter.find(m=>m.folder==='photos/'+slot.album)?.src||chapter[0]?.src||slot.image;
}
function renderHome(){
  const grid=$('#home-grid');grid.replaceChildren();
  for(const slot of data.slots){
    const card=el('article','home-card'),im=el('img');im.alt=slot.label;im.loading='lazy';
    const body=el('div','home-body');body.append(el('h3','',slot.label),el('p','',slot.description));
    const label=el('label','','Welke foto moet hier staan?'),select=el('select');select.append(option('auto','Automatisch (eerste foto uit de map)'));if(slot.image)select.append(option('default','Originele foto herstellen'));
    const photos=orderedMedia().filter(m=>m.type==='photo');for(const m of photos.filter(m=>m.folder==='homepage/'+slot.id))select.append(option(m.src,'Deze map · '+caption(m)));
    for(const m of photos.filter(m=>m.folder!=='homepage/'+slot.id))select.append(option(m.src,(m.folder.startsWith('homepage')?'Startpagina':'Album '+(data.albums.find(a=>a.id===m.album)?.label||''))+' · '+caption(m)));
    select.value=settings.homepage[slot.id]||'auto';if(!select.value)select.value='auto';
    function preview(){const chosen=select.value==='auto'?autoFor(slot):select.value==='default'?slot.image:select.value;if(chosen){im.hidden=false;im.src=chosen}else{im.hidden=true;im.removeAttribute('src')}im.style.objectFit='contain'}
    select.addEventListener('change',()=>{if(select.value==='auto')delete settings.homepage[slot.id];else settings.homepage[slot.id]=select.value;preview();mark()});
    label.append(select);body.append(label,link('Foto’s uploaden naar deze plek',folderUrl('upload','homepage/'+slot.id),'button gold'));card.append(im,body);grid.append(card);preview();
  }
}
function renderTexts(){
  const container=$('#text-fields');container.replaceChildren();
  const groups=[...new Set(data.fields.map(f=>f.group))];
  for(const [i,group] of groups.entries()){
    const details=el('details','text-group');details.open=i===0;details.append(el('summary','',group));const grid=el('div','text-grid');
    for(const field of data.fields.filter(f=>f.group===group)){
      const label=el('label','text-label'+(field.max>100?' long':'')),head=el('span','',field.label),input=el(field.max>100?'textarea':'input');if(field.max>100)input.rows=3;input.maxLength=field.max;input.value=field.current;
      function update(){const v=input.value.trim();if(v&&v!==field.default)settings.text[field.id]=v;else delete settings.text[field.id];mark()}
      input.addEventListener('change',()=>{update();if(!input.value.trim())input.value=field.default});
      const reset=button('Herstel tekst',e=>{input.value=field.default;update()},'');reset.setAttribute('aria-label','Herstel '+field.label);head.append(reset);label.append(head,input);grid.append(label);
    }details.append(grid);container.append(details)
  }
}
function renderVisibility(){
  const container=$('#visibility-fields');container.replaceChildren();
  for(const f of data.visibilityFields){const label=el('label','switch-row',f.label),check=el('input');check.type='checkbox';check.checked=settings.visibility[f.id]!==false;check.addEventListener('change',()=>{if(check.checked)delete settings.visibility[f.id];else settings.visibility[f.id]=false;mark()});label.append(check);container.append(label)}
}
function json(){return JSON.stringify(settings,null,2)+'\n'}
async function init(){
  try{
    const response=await fetch('dashboard-data.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);data=await response.json();if(data.version!==1)throw Error('Ongeldige versie');
    settings=structuredClone(data.settings);initial=JSON.stringify(settings);byId=new Map([...data.media,...data.homeMedia].map(m=>[m.src,m]));const explicit=settings.order.filter(id=>byId.has(id));const used=new Set(explicit);ids=[...explicit,...Array.from(byId.values()).filter(m=>!used.has(m.src)).sort(natural).map(m=>m.src)];
    $('#stat-photos').textContent=data.media.filter(m=>m.type==='photo').length;$('#stat-videos').textContent=data.media.filter(m=>m.type==='video').length;$('#stat-albums').textContent=data.albums.length;$('#stat-slots').textContent=data.slots.length;const hero=data.slots.find(s=>s.id==='hero');if(hero?.current)$('#dashboard-hero').src=hero.current;
    $('#load-status').textContent=data.configWarning||'Actuele websitegegevens geladen. Upload eerst je bestanden en vernieuw daarna deze pagina voordat je gaat ordenen.';if(!data.configWarning)$('#load-status').classList.add('ok');
    for(const a of data.albums)$('#album-select').append(option(a.id,a.label));
    for(const selector of ['#album-select','#type-select','#search'])$(selector).addEventListener(selector==='#search'?'input':'change',()=>{page=1;renderList()});
    $('#natural-order').onclick=()=>{if(!confirm('Alle handmatig opgeslagen volgordes op naam sorteren?'))return;settings.order=[];ids=Array.from(byId.values()).sort(natural).map(m=>m.src);page=1;mark();renderList();renderHome()};
    renderAlbums();renderList();renderHome();renderTexts();renderVisibility();
    $('#download').disabled=false;$('#download').onclick=()=>{const blob=new Blob([json()],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='website.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)};
    $('#copy').disabled=false;$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(json());$('#copy-status').textContent='Gekopieerd. Plak de inhoud in GitHub en klik Commit changes.'}catch{$('#copy-status').textContent='Kopiëren niet beschikbaar. Gebruik Instellingen downloaden.'}};
    addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=''}});
  }catch(e){$('#load-status').textContent='Websitegegevens laden niet. Vernieuw de pagina of gebruik de GitHub-handleiding onderaan.';console.error(e)}
}
document.querySelectorAll('.sidebar nav a').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.sidebar nav a').forEach(x=>x.classList.toggle('selected',x===a))}));
init();
