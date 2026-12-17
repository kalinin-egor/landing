const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause=$('.hold');
const quiet=()=>reduced.matches || pause.getAttribute('aria-pressed')==='true';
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
  if (current !== -1 && !quiet()) {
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
    if (!quiet() && row.animate) {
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
  const far=Math.abs(target.getBoundingClientRect().top)>innerHeight*2.5;
  target.scrollIntoView({behavior:instant||quiet()||far?'instant':'smooth',block:'start'});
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
for (const link of $$('.about a,.era a')) {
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
  followCourse();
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
      if (!quiet()) {
        const from=(certificate && !deck.hidden ? deck : source).getBoundingClientRect();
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
// Use immediate native anchor navigation for long jumps across the expanded story.
for(const link of $$('header a[href^="#"],.bottom a[href="#top"]')){
  link.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const target=$(link.hash);
    if(!target||Math.abs(target.getBoundingClientRect().top)<innerHeight*2.5)return;
    document.documentElement.style.scrollBehavior='auto';
    requestAnimationFrame(()=>document.documentElement.style.removeProperty('scroll-behavior'));
  });
}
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

function syncMotion(){
  pause.hidden=reduced.matches;
  if(!quiet()) return;
  for (const [row,animation] of changing) settle(row,animation.opening);
  for (const animation of document.getAnimations()) animation.cancel();
}
reduced.addEventListener('change',syncMotion);
pause.addEventListener('click',()=>{
  const pressed=pause.getAttribute('aria-pressed')!=='true';
  pause.setAttribute('aria-pressed',String(pressed));
  pause.title=pressed?pause.dataset.play:pause.getAttribute('aria-label');
  document.documentElement.toggleAttribute('data-rest',pressed);
  syncMotion();
});
syncMotion();

// Send a short wave around the footer ring from a different point for each link.
const wire=$$('.coil ellipse');
const contact=$('.contact');
const waves=new Map();
function ripple(origin=0) {
  if (quiet() || !contact.animate) return;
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
      if (quiet() || !el.animate || item.boundingClientRect.top<innerHeight*.5) continue;
      if (el===contact) ripple();
      if (el.matches('.reveal,.contact')) continue;
      el.animate([{opacity:.15,transform:'translateY(18px)'},{opacity:1,transform:'none'}],
        {duration:490,easing,delay,fill:'backwards'});
      delay=Math.min(140,delay+45);
    }
  }, {rootMargin:'0px 0px 0px 0px'});
  $$('.reveal,.contact,.split h2:not(.sr),.about p,.project,.entry,.spotlight,.course').forEach(el=>appear.observe(el));
}

function tilt(surface,art,depth) {
  const reset=()=>art.style.removeProperty('transform');
  surface.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||quiet())return;
    const r=surface.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    art.style.transform=`perspective(900px) rotateX(${-depth*y}deg) rotateY(${depth*x}deg)`;
  });
  surface.addEventListener('pointerleave',reset);
  pause.addEventListener('click',reset);
  reduced.addEventListener('change',reset);
}
tilt($('.spotlight'),$('.masthead'),17);
for(const entry of $$('.entry')){
  const cover=entry.querySelector('figure,.vc');
  tilt(entry,cover,16);
}

// Each preview comes from the same credential as its text and verification URL.
const deck=$('.deck');
const proofs=$$('.proof');
const wide=matchMedia('(min-width:940px) and (min-height:540px)');
const cards=proofs.map((link,i)=>{
  const preview=link.querySelector('.paper').cloneNode(true);
  preview.querySelector('img').alt='';
  preview.setAttribute('aria-hidden','true');
  deck.append(preview);
  link.dataset.number=pad(i+1);
  return preview;
});
let selected=-1;
function choose(i) {
  if(selected===i || deck.hidden || i<0)return;
  const last=selected;
  selected=i;
  for (const [j,card] of cards.entries()){
    const offset=(j-i+cards.length)%cards.length;
    card.dataset.order=offset;
    proofs[j].classList.toggle('selected',i===j);
    card.getAnimations().filter(a=>a.id==='shuffle').forEach(a=>a.cancel());
  }
  deck.setAttribute('aria-label',proofs[i].getAttribute('aria-label'));
  if(last<0 || quiet() || !deck.animate)return;
  const side=i>last?-1:1;
  // Lift the outgoing certificate before returning it to the bottom of the pile.
  cards[last].animate([
    {zIndex:5,transform:'none',opacity:1},
    {zIndex:5,transform:`translate3d(${side*18}%, -38%, 38px) rotate(${side*12}deg) rotateX(12deg)`,opacity:0}
  ],{duration:420,easing:'cubic-bezier(.38,0,.36,1)',id:'shuffle'});
  cards[i].animate([
    {transform:`rotate(${-side*8}deg) translateY(-6%) scale(.96)`},
    {transform:'none'}
  ],{duration:600,easing,id:'shuffle'});
}
function followCourse(){
  if(deck.hidden || viewer.open)return;
  const bounds=$('.certificates').getBoundingClientRect();
  if(bounds.bottom<0 || bounds.top>innerHeight)return;
  const pointed=$('.course:hover .proof');
  if(pointed && matchMedia('(hover:hover)').matches){
    choose(proofs.indexOf(pointed));
    return;
  }
  const line=innerHeight*.4;
  let index=proofs.findIndex(link=>link.getBoundingClientRect().bottom>line);
  choose(index<0?proofs.length-1:index);
}
function setupDeck(){
  deck.hidden=!wide.matches;
  if(wide.matches){
    choose(0);
    followCourse();
  }
}
wide.addEventListener('change',setupDeck);
setupDeck();
for(const [i,proof] of proofs.entries()){
  const row=proof.closest('.course');
  row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')choose(i);});
  row.addEventListener('focusin',()=>choose(i));
}
deck.addEventListener('click',()=>proofs[selected].click());
tilt(deck,deck,10);
