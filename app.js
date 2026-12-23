'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
document.documentElement.classList.add('js');
const menu = $('.menu-toggle'); const nav = $('#nav');
function closeMenu(){ menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open navigatie'); nav.classList.remove('open'); }
menu.addEventListener('click',()=> { const open = menu.getAttribute('aria-expanded') === 'true'; if(open) closeMenu(); else {menu.setAttribute('aria-expanded','true'); menu.setAttribute('aria-label','Sluit navigatie'); nav.classList.add('open');} });
$$('#nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches && 'IntersectionObserver' in window){ const reveal = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');e.target.classList.remove('pending');reveal.unobserve(e.target);}}), {threshold:.08}); $$('.reveal').forEach(el=>{el.classList.add('pending');reveal.observe(el);}); }
const hero = $('#hero-visual'); const heroImage = $('#hero-image');
if(!reduce.matches && matchMedia('(hover: hover) and (pointer: fine)').matches){ let queued = false, x = 0, y = 0; hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5; y=(e.clientY-r.top)/r.height-.5;if(!queued){queued=true;requestAnimationFrame(()=>{heroImage.style.setProperty('--tx',`${x*-10}px`);heroImage.style.setProperty('--ty',`${y*-6}px`);queued=false;});}});hero.addEventListener('pointerleave',()=>{heroImage.style.setProperty('--tx','0px');heroImage.style.setProperty('--ty','0px');}); }
const film = $('#documentary');const overlay=$('#film-overlay');const videoError=$('#video-error');
overlay.addEventListener('click',async()=>{overlay.hidden=true; try{await film.play();film.focus();}catch{film.controls=true;videoError.hidden=false;}});
film.addEventListener('play',()=>{overlay.hidden=true;videoError.hidden=true;});film.addEventListener('error',()=>{overlay.hidden=true;videoError.hidden=false;});
const dialog=$('#lightbox'), lightboxImage=$('#lightbox-image'), caption=$('#lightbox-caption'), prev=$('#prev-photo'), next=$('#next-photo'); let lightboxItems=[], current=0, opener=null;
function cards(){return $$('[data-lightbox]');}
function showPhoto(index){current=(index+lightboxItems.length)%lightboxItems.length;const item=lightboxItems[current];lightboxImage.src=item.dataset.lightbox;lightboxImage.alt=item.querySelector('img')?.alt || item.dataset.caption;caption.textContent=item.dataset.caption;prev.hidden=next.hidden=lightboxItems.length<2;}
function openPhoto(item){lightboxItems=cards();opener=item;showPhoto(lightboxItems.indexOf(item));dialog.showModal();document.body.style.overflow='hidden';$('#lightbox-close').focus();}
document.addEventListener('click',e=>{const item=e.target.closest('button[data-lightbox]');if(item)openPhoto(item);});
$('#lightbox-close').addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>showPhoto(current-1));next.addEventListener('click',()=>showPhoto(current+1));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{document.body.style.overflow='';lightboxImage.removeAttribute('src');opener?.focus();});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showPhoto(current-1);if(e.key==='ArrowRight')showPhoto(current+1);});
async function loadArchive(){const gallery=$('#owner-gallery'),state=$('#gallery-state'),count=$('#photo-count');try{const response=await fetch('gallery.json',{cache:'no-cache'});if(!response.ok)throw Error('Fotoarchief niet beschikbaar');const data=await response.json();if(!Array.isArray(data))throw Error('Ongeldig fotoarchief');
const photos=data.filter(p=>p&&typeof p.src==='string'&&typeof p.caption==='string'&&/^photos\/(?:[A-Za-z0-9._~!%()'*-]|%[0-9a-fA-F]{2})+\.(?:jpg|jpeg|png|webp|avif)$/i.test(p.src)); const fragment=document.createDocumentFragment(); for (const p of photos){const button=document.createElement('button');button.type='button';button.className='gallery-card';button.dataset.lightbox=p.src;button.dataset.caption=p.caption;const img=document.createElement('img');img.src=p.src;img.alt=p.caption;img.loading='lazy';img.decoding='async';const label=document.createElement('span');label.textContent=p.caption;button.append(img,label);fragment.append(button);}gallery.replaceChildren(fragment);count.textContent=`${photos.length} ${photos.length===1?'foto':"foto's"}`;state.hidden=photos.length>0;
}catch{state.hidden=false;state.querySelector('p').textContent='Het fotoarchief is tijdelijk niet beschikbaar.';state.querySelector('small').textContent='Probeer het later opnieuw.';count.textContent='';}}
loadArchive();
