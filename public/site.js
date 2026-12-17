const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.2,.75,.2,1)';
const rows = $$('.steps details');
const art = $('.machine');
const all = $('.read-all');
const pager = $('.pager');
const pad = n => String(n).padStart(2, '0');
const layers = $$('.layer');
const ticks = $$('.ticks i');
const [prev,next] = $$('.pager button');
const count = $('.pager output');
let current = -1;
let selectedAt;

function update(index) {
  if (index < 0 || current === index) return;
  const step = Math.round(index * (layers.length-1) / (rows.length-1));
  art.dataset.step = step;
  art.dataset.chapter = index;
  layers.forEach((layer,i) => {
    layer.classList.toggle('active',i===step);
    layer.classList.toggle('raised',i>step);
  });
  ticks.forEach((tick,i) => {
    tick.classList.toggle('past',i<index);
    tick.classList.toggle('current',i===index);
  });
  count.textContent = pad(index+1)+' / '+pad(rows.length);
  if (current !== -1 && !reduced.matches) {
    count.animate([{transform:`translateY(${index>current?5:-5}px)`,opacity:.55},{transform:'none',opacity:1}],{duration:220,easing});
  }
  current = index;
  prev.disabled = !index;
  next.disabled = index===rows.length-1;
}

function sync() {
  const expanded = rows.every(row => row.open);
  all.setAttribute('aria-expanded', String(expanded));
  all.textContent = expanded ? all.dataset.collapse : all.dataset.expand;
}
const changing = new Map();
function settle(row,open) {
  changing.get(row)?.cancel();
  changing.delete(row);
  row.classList.remove('moving');
  row.open = open;
}

// Leave native details intact for keyboard navigation and non-scripted visitors.
// Measure again on a second click so a reversal starts at the current height.
function toggle(row,summary) {
  const open = changing.has(row) ? !changing.get(row).opening : !row.open;
  const start = row.getBoundingClientRect().height;
  settle(row,open);
  const end = row.getBoundingClientRect().height;
  row.open = true;
  row.classList.add('moving');
  const transition = row.animate([{height:start+'px'},{height:end+'px'}],
    {duration:open?420:310,easing});
  transition.opening = open;
  changing.set(row,transition);
  transition.onfinish = () => {
    if (changing.get(row) === transition) settle(row,open);
  };
  if (open) summary.nextElementSibling.animate(
    [{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],
    {duration:330,easing});
}

const language = $('.language a:not([aria-current])');
const otherPath = language.pathname;
const stateChanges = new MutationObserver(sync);
rows.forEach((row,index) => {
  const summary = row.querySelector('summary');
  stateChanges.observe(row,{attributes:true,attributeFilter:['open']});
  summary.addEventListener('click', event => {
    update(index);
    selectedAt=scrollY;
    if (!reduced.matches && row.animate) {
      event.preventDefault();
      toggle(row,summary);
    }
    language.href = otherPath+'#'+row.id;
  });
});
all.hidden = pager.hidden = false;
all.addEventListener('click', () => {
  selectedAt=undefined;
  const open = !rows.every(row=>row.open);
  for (const row of rows) settle(row,open);
  update(0);
  sync();
});

let navigating = false;
let release;
function goTo(index,instant=false) {
  const target = rows[index];
  selectedAt=undefined;
  update(index);
  navigating = true;
  clearTimeout(release);
  release = setTimeout(()=>{ navigating=false; },900);
  language.href = otherPath+'#'+target.id;
  target.scrollIntoView({behavior:instant||reduced.matches?'instant':'smooth',block:'start'});
}
function showAnchor() {
  const index = rows.findIndex(row => '#'+row.id === location.hash);
  if (index<0) return;
  rows.forEach((row,i)=>settle(row,i===index));
  goTo(index,true);
}
for (const control of [prev,next]) {
  control.addEventListener('click',()=>{
    const index=current+Number(control.dataset.move);
    const target=rows[index];
    if (!target) return;
    settle(target,true);
    history.replaceState(null,'','#'+target.id);
    goTo(index);
    if (control.disabled) target.querySelector('summary').focus({preventScroll:true});
  });
}
for (const link of $$('.about a')) {
  link.addEventListener('click',event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target=$(link.hash);
    settle(target,true);
    history.pushState(null,'',link.hash);
    goTo(rows.indexOf(target));
    target.querySelector('summary').focus({preventScroll:true});
  });
}
update(0);
sync();
showAnchor();
window.addEventListener('hashchange',showAnchor);
for(const event of ['wheel','touchstart','scrollend']) {
  window.addEventListener(event,()=>{navigating=false;},{passive:true});
}

// Keep the reading marker and the language switcher on the visible section.
const progress=$('.read-progress');
const navLinks=$$('#nav a');
const sections=navLinks.map(link=>$(link.hash)).concat($('#contact'));
const chapterList=$('#chapters');
const compact=matchMedia('(max-width:720px)');
const short=matchMedia('(max-height:420px)');
const header=$('header');
let frame, highlighted;
function readPage() {
  frame=null;
  const top=short.matches?14:header.offsetHeight+20;
  const line=top+(compact.matches&&!short.matches?62:0)+18;
  const section=sections.filter(s=>s.getBoundingClientRect().top<=top+42).at(-1);
  const bounds=chapterList.getBoundingClientRect();
  const length=document.documentElement.scrollHeight-innerHeight;
  const atBottom=length-scrollY<=3;
  const id=atBottom?'contact':section?.id;
  if (selectedAt!==undefined && Math.abs(scrollY-selectedAt)>10) selectedAt=undefined;
  if(!navigating && selectedAt===undefined && bounds.top<innerHeight && bounds.bottom>line) {
    update(rows.findIndex(row=>row.getBoundingClientRect().bottom>line));
  }
  if(highlighted!==id){
    highlighted=id;
    for(const link of navLinks){
      if(link.hash==='#'+id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  if(!navigating){
    const anchor=id==='journey' && (bounds.top<=line || selectedAt!==undefined) ? rows[current].id : id;
    const href=otherPath+(anchor?'#'+anchor:'');
    if(language.getAttribute('href')!==href) language.setAttribute('href',href);
  }
  progress.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/(length||1)))})`;
}
function scheduleRead() {
  if(!frame) frame=requestAnimationFrame(readPage);
}
window.addEventListener('scroll',scheduleRead,{passive:true});
window.addEventListener('resize',scheduleRead);
window.addEventListener('pageshow',scheduleRead);
if('ResizeObserver' in window) new ResizeObserver(scheduleRead).observe(document.body);
scheduleRead();

// The same viewer serves photos and independently verifiable certificates.
const viewer = $('.viewer');
if (viewer?.showModal) {
  const photo = new Image();
  const verify = $('.viewer-proof');
  $('.viewer-frame').append(photo);
  for (const link of $$('.chapter-photo a,.proof')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const certificate = link.classList.contains('proof');
      const source = link.querySelector('img');
      viewer.classList.toggle('document',certificate);
      verify.hidden = !certificate;
      if (certificate) verify.href=link.nextElementSibling.href;
      photo.width=certificate?1772:1080;
      photo.height=certificate?928:1920;
      photo.src = link.href;
      photo.alt = source.alt;
      viewer.showModal();
      if (!reduced.matches) {
        const from=source.getBoundingClientRect();
        const to=photo.getBoundingClientRect();
        const x=from.left+from.width/2-to.left-to.width/2;
        const y=from.top+from.height/2-to.top-to.height/2;
        const scale=Math.min(.92,from.width/to.width);
        $('.viewer-frame').animate([
          {transform:`translate(${x}px,${y}px) scale(${scale})`,opacity:.35},
          {transform:'none',opacity:1}
        ],{duration:390,easing});
      }
    });
  }
  viewer.addEventListener('click', event => {
    if (!event.target.closest('a')) viewer.close();
  });
}
const menu = $('.mobile');
const nav = $('#nav');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  if (nav.classList.toggle('open')) {
    menu.setAttribute('aria-expanded', 'true');
    navLinks[0].focus({preventScroll:true});
  } else closeMenu();
});
document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
});

reduced.addEventListener('change',()=>{
  if(!reduced.matches) return;
  for (const [row,animation] of changing) settle(row,animation.opening);
  for (const animation of document.getAnimations()) animation.cancel();
});

// Send a short wave around the footer ring from a different point for each link.
const wire=$$('.coil ellipse');
const contact=$('.contact');
const pause=$('.hold');
const waves=new Map();
function ripple(origin=0) {
  if (reduced.matches || pause.matches('[aria-pressed=true]') || !contact.animate) return;
  wire.forEach((ellipse,i)=>{
    const delta=Math.abs(i/wire.length-origin);
    const delay=1150*Math.min(delta,1-delta);
    const old=waves.get(ellipse);
    const start=old?getComputedStyle(ellipse).transform:'none';
    old?.cancel();
    const pulse=ellipse.animate([
      {transform:start},
      {transform:'rotate(64deg) scale(1.04,.54)',offset:.46},
      {transform:'none'}
    ],{duration:920,delay,easing:'ease-in-out',fill:'backwards'});
    waves.set(ellipse,pulse);
    pulse.onfinish=()=>waves.delete(ellipse);
  });
}
const destinations=$$('.contact a,.coil');
destinations.forEach((link,i)=>{
  const excite=()=>ripple(i/destinations.length);
  link.addEventListener('pointerenter',excite);
  link.addEventListener('focus',excite);
});
pause.addEventListener('click',()=>{
  for (const pulse of waves.values()) pulse.cancel();
  waves.clear();
});

if ('IntersectionObserver' in window) {
  const appear = new IntersectionObserver(items => {
    let delay=0;
    for (const item of items) if (item.isIntersecting) {
      const el=item.target;
      el.classList.add('in');
      appear.unobserve(el);
      if (reduced.matches || !el.animate || item.boundingClientRect.top<innerHeight*.5) continue;
      if (el===contact) ripple();
      if (el.matches('.reveal,.contact')) continue;
      el.animate([{opacity:.15,transform:'translateY(18px)'},{opacity:1,transform:'none'}],
        {duration:490,easing,delay,fill:'backwards'});
      delay=Math.min(140,delay+45);
    }
  }, {rootMargin:'0px 0px 0px 0px'});
  $$('.reveal,.contact,.split h2:not(.sr),.about p,.project,.entry,.spotlight,.course').forEach(el=>appear.observe(el));
}
