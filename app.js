'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const menu = $('.menu-toggle'), nav = $('#nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigatie');nav.classList.remove('open')}
menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')closeMenu();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Sluit navigatie');nav.classList.add('open')}});
$$('#nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
document.addEventListener('pointerdown',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
matchMedia('(min-width: 761px)').addEventListener?.('change',closeMenu);
if(!reduce.matches && 'IntersectionObserver' in window){
  const reveal = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');e.target.classList.remove('pending');reveal.unobserve(e.target)}}),{threshold:.07});
  $$('.reveal').forEach(el=>{el.classList.add('pending');reveal.observe(el)});
}
const progress=$('.reading-progress');let scrollQueued=false;
function onScroll(){if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+ Math.min(1,Math.max(0,max>0?scrollY/max:0))+')';
  scrollQueued=false;
})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
if('IntersectionObserver' in window){
  const links=$$('#nav a'),sections=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const activeObs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+entry.target.id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}},{rootMargin:'-22% 0px -45% 0px'});
  sections.forEach(section=>activeObs.observe(section));
}
function pointerDepth(el,callback,reset){
  if(reduce.matches||!fine.matches)return;let queued=false,px=0,py=0;
  el.addEventListener('pointermove',ev=>{const r=el.getBoundingClientRect();px=(ev.clientX-r.left)/r.width-.5;py=(ev.clientY-r.top)/r.height-.5;if(!queued){queued=true;requestAnimationFrame(()=>{callback(px,py);queued=false})}});
  el.addEventListener('pointerleave',()=>{px=py=0;reset()});
}
const hero=$('#hero-visual');
function heroDepth(x,y){hero.style.setProperty('--dx',(x*31).toFixed(2)+'px');hero.style.setProperty('--dy',(y*18).toFixed(2)+'px');hero.style.setProperty('--ry',(x*-3.2).toFixed(2)+'deg');hero.style.setProperty('--rx',(y*2.1).toFixed(2)+'deg')}
pointerDepth(hero,heroDepth,()=>heroDepth(0,0));
const exhibit=$('#exhibit-stage');
function exhibitDepth(x,y){exhibit.style.setProperty('--ex-x',(x*-14).toFixed(2)+'px');exhibit.style.setProperty('--ex-y',(y*-8).toFixed(2)+'px')}
pointerDepth(exhibit,exhibitDepth,()=>exhibitDepth(0,0));
const tabs=$$('.exhibit-tab'),panels=$$('.exhibit-view');
function chooseView(key,focus=false){
  tabs.forEach(tab=>{const yes=tab.dataset.view===key;tab.classList.toggle('active',yes);tab.setAttribute('aria-selected',String(yes));tab.tabIndex=yes?0:-1;if(yes&&focus)tab.focus()});
  panels.forEach(panel=>{const yes=panel.dataset.panel===key;panel.classList.toggle('active',yes);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','tab-'+panel.dataset.panel);panel.setAttribute('aria-hidden',String(!yes))});
}
if(tabs.length)chooseView(tabs[0].dataset.view);
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>{chooseView(tab.dataset.view);if(matchMedia('(max-width:760px)').matches)exhibit.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'})});tab.addEventListener('keydown',e=>{let target;if(e.key==='ArrowRight'||e.key==='ArrowDown')target=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')target=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')target=0;else if(e.key==='End')target=tabs.length-1;else return;e.preventDefault();chooseView(tabs[target].dataset.view,true)})});
const drive=$('#drive-video'),motion=$('#motion-toggle'),motionLabel=$('#motion-label'),motionSymbol=motion.querySelector('.motion-symbol');
let wantsMotion=!reduce.matches&&!navigator.connection?.saveData, motionInView=false;
function motionUI(playing){motionLabel.textContent=playing?'Beweging pauzeren':'Beweging afspelen';motionSymbol.textContent=playing?'Ⅱ':'▶';motion.setAttribute('aria-pressed',String(playing));motion.setAttribute('aria-label',playing?'Pauzeer het stille filmfragment':'Speel het stille filmfragment af')}
function initDrive(){if(!drive.getAttribute('src'))drive.src=drive.dataset.src}
async function playDrive(){initDrive();try{await drive.play()}catch{motionUI(false)}}
drive.addEventListener('play',()=>motionUI(true));drive.addEventListener('pause',()=>motionUI(false));drive.addEventListener('error',()=>motionUI(false));
motion.addEventListener('click',()=>{if(!drive.paused){wantsMotion=false;drive.pause()}else{wantsMotion=true;playDrive()}});
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{motionInView=entries[0].isIntersecting;if(motionInView&&wantsMotion)playDrive();else drive.pause()},{threshold:.35}).observe($('.drive'))}
document.addEventListener('visibilitychange',()=>{if(document.hidden)drive.pause();else if(wantsMotion&&motionInView)playDrive()});
reduce.addEventListener?.('change',()=>{if(reduce.matches){wantsMotion=false;drive.pause();heroDepth(0,0);exhibitDepth(0,0)}});
const film=$('#documentary'),overlay=$('#film-overlay'),videoError=$('#video-error');
async function playFilm(at=null){
  overlay.hidden=true;videoError.hidden=true;
  if(at!==null){if(film.readyState>0)film.currentTime=at;else film.addEventListener('loadedmetadata',()=>{film.currentTime=Math.min(at,Math.max(0,film.duration-1))},{once:true})}
  try{await film.play()}catch{film.controls=true;videoError.hidden=false}
}
overlay.addEventListener('click',()=>{playFilm();film.focus()});
film.addEventListener('play',()=>{overlay.hidden=true;videoError.hidden=true;drive.pause()});film.addEventListener('error',()=>{overlay.hidden=true;videoError.hidden=false});
$$('.chapter').forEach(btn=>btn.addEventListener('click',()=>{playFilm(Number(btn.dataset.seek));$('#film-frame').scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});film.focus({preventScroll:true})}));
const dialog=$('#lightbox'),lightboxImage=$('#lightbox-image'),caption=$('#lightbox-caption'),prev=$('#prev-photo'),next=$('#next-photo');let items=[],current=0,opener=null;
const filters=$('#gallery-filters'), ownerGallery=$('#owner-gallery'), photoCount=$('#photo-count');
const ownerCards=Array.from(ownerGallery.querySelectorAll('[data-media-type]'));
const ownerVideos=Array.from(ownerGallery.querySelectorAll('video'));
const filterEmpty=$('#gallery-filter-empty');
function mediaCount(cards){
  const photos=cards.filter(card=>card.dataset.mediaType==='photo').length,videos=cards.length-photos;
  return [photos||!videos?photos+(photos===1?' foto':" foto's"):'',videos?videos+(videos===1?' video':" video's"):''].filter(Boolean).join(' · ');
}
if(ownerCards.length&&filters){
  filters.hidden=false;
  const album=$('#album-filter');let filter='all';
  function applyFilters(){
    const visible=ownerCards.filter(card=>{
      const type=card.dataset.mediaType,group=card.dataset.photoGroup;
      const show=(filter==='all'||filter===type||(type==='photo'&&filter===group))&&(!album||album.value==='all'||album.value===card.dataset.album);
      card.hidden=!show;if(!show)card.querySelector('video')?.pause();return show;
    });
    photoCount.textContent=mediaCount(visible);filterEmpty.hidden=visible.length!==0;
  }
  filters.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
    filter=button.dataset.filter;filters.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));applyFilters();
  }));
  album?.addEventListener('change',applyFilters);
}
ownerVideos.forEach(video=>{
  const card=video.closest('.owner-video-card'),start=card.querySelector('.owner-video-play'),error=card.querySelector('.owner-video-error');
  function fallback(){start.hidden=true;error.hidden=false;}
  start.addEventListener('click',async()=>{start.hidden=true;error.hidden=true;try{await video.play();}catch{fallback();}});
  video.addEventListener('error',fallback);
  video.querySelector('source')?.addEventListener('error',fallback);
  video.addEventListener('play',()=>{
    start.hidden=true;error.hidden=true;film.pause();drive.pause();
    ownerVideos.forEach(other=>{if(other!==video)other.pause()});
  });
});
film.addEventListener('play',()=>ownerVideos.forEach(video=>video.pause()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)ownerVideos.forEach(video=>video.pause())});
function cards(item){const gallery=item.closest('.owner-gallery,.film-gallery,.exhibit-view');return Array.from((gallery||document).querySelectorAll('[data-lightbox]')).filter(card=>!card.hidden)}
function showPhoto(index){if(!items.length)return;current=(index+items.length)%items.length;const item=items[current];lightboxImage.src=item.dataset.lightbox;lightboxImage.alt=item.querySelector('img')?.alt || item.dataset.caption;caption.textContent=item.dataset.caption;$('#lightbox-counter').textContent=(current+1)+' / '+items.length;prev.hidden=next.hidden=items.length<2}
function openPhoto(item){items=cards(item);opener=item;showPhoto(items.indexOf(item));dialog.showModal();document.documentElement.classList.add('lightbox-open');$('#lightbox-close').focus()}
if(typeof dialog.showModal==='function'){
  document.addEventListener('click',e=>{const item=e.target.closest('[data-lightbox]');if(item){e.preventDefault();openPhoto(item)}});
  $('#lightbox-close').addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>showPhoto(current-1));next.addEventListener('click',()=>showPhoto(current+1));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{document.documentElement.classList.remove('lightbox-open');lightboxImage.removeAttribute('src');opener?.focus({preventScroll:true})});
  const stage=$('.lightbox-stage');let touch=null;
  stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
  stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  stage.addEventListener('touchend',e=>{if(!touch||e.touches.length||e.changedTouches.length!==1){touch=null;return}const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)showPhoto(current+(dx<0?1:-1))},{passive:true});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(current-1)}if(e.key==='ArrowRight'){e.preventDefault();showPhoto(current+1)}});
}
