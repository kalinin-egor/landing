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

// Reuse the same chapter bodies, canvas and controls in both layouts.
const journey=$('#journey'), chapterList=$('#chapters');
const compact=matchMedia('(max-width:720px)');
const short=matchMedia('(max-height:420px)');
const contents=$('#contents'), chapterLinks=$$('.chapter-menu a');
const toolbar=$('.chapter-bar'), aside=$('.journey-aside');
const meter=$('.ticks'), reading=$('.reading'), more=$('.read-next');
const launch=$('.contents-open'), mode=$('.sheet-mode');
const mobile=()=>compact.matches && !!contents.showModal;
let fullStory=false;
const single=()=>mobile()&&!fullStory;
const heading=document.createElement('div');
heading.className='reader-head';
heading.innerHTML='<span class="year"></span><h3 tabindex="-1"></h3><p></p>';
const title=heading.querySelector('h3');
const titleOf=i=>chapterLinks[i].querySelector('b').textContent;

function presentChapter(index) {
  const row=rows[index];
  for(const other of rows) {
    const selected=other===row;
    if(other.hidden===selected)other.hidden=!selected;
    if(other.open!==selected||changing.has(other))settle(other,selected);
  }
  heading.querySelector('.year').textContent=row.querySelector('summary .year').textContent;
  title.textContent=titleOf(index);
  heading.querySelector('p').textContent=row.querySelector('.milestone>span').textContent;
  row.querySelector('.more').before(heading);
  more.href=index+1<rows.length?'#'+rows[index+1].id:'#projects';
  more.querySelector('b').textContent=index+1<rows.length?titleOf(index+1):more.dataset.end;
}

function arrange() {
  if(contents.open)contents.close();
  const isMobile=mobile();
  journey.classList.toggle('reader',isMobile);
  journey.classList.toggle('single',single());
  if(isMobile){
    aside.append(reading);
    toolbar.append(pager,meter);
    count.setAttribute('aria-live','polite');
  }else{
    toolbar.before(reading);
    aside.append(art,pager);
    art.append(meter);
    count.setAttribute('aria-live','off');
  }
  if(single()){
    chapterList.prepend(art);
    presentChapter(current);
  }else{
    heading.remove();
    if(isMobile)toolbar.prepend(art);
    for(const row of rows){
      row.hidden=false;
      settle(row,fullStory||row.open);
    }
  }
  sync();
}
function focusChapter(index) {
  (single()?title:rows[index].querySelector('summary')).focus({preventScroll:true});
}
function readMode(){
  fullStory=!fullStory;
  arrange();
  goTo(current,true);
  focusChapter(current);
}
compact.addEventListener('change',()=>{
  const bounds=chapterList.getBoundingClientRect();
  const inView=highlighted==='journey'||(bounds.top<innerHeight*.45&&bounds.bottom>140);
  if(compact.matches)fullStory=rows.every(row=>row.open);
  arrange();
  if(inView)goTo(current,true);
});

const list=$('.chapter-menu');
const years=$$('.year-jumps button');
const starts=years.map(button=>chapterLinks.find(link=>link.hash==='#'+button.dataset.yearStart));
let jumpPosition;
function markYear(link){
  const index=chapterLinks.indexOf(link);
  let active=0;
  starts.forEach((start,i)=>{if(chapterLinks.indexOf(start)<=index)active=i;});
  years.forEach((button,i)=>button.classList.toggle('here',i===active));
}
list.addEventListener('scroll',()=>{
  if(!contents.open||list.scrollTop===jumpPosition)return;
  jumpPosition=undefined;
  const line=list.getBoundingClientRect().top+2;
  const end=list.scrollHeight-list.clientHeight-list.scrollTop<2;
  markYear(end?chapterLinks.at(-1):chapterLinks.find(link=>link.getBoundingClientRect().bottom>line));
},{passive:true});
function revealInList(link,center){
  const top=link.getBoundingClientRect().top-list.getBoundingClientRect().top;
  list.scrollTop+=top-(center?(list.clientHeight-link.offsetHeight)/2:0);
  jumpPosition=list.scrollTop;
  markYear(link);
}
launch.addEventListener('click',()=>{
  contents.showModal();
  revealInList(chapterLinks[current],true);
  if(!quiet()&&contents.animate)contents.animate([
    {opacity:.4,transform:'translateY(12%)'},{opacity:1,transform:'translateY(0)'}
  ],{duration:260,easing});
});
$('.sheet-close').onclick=()=>contents.close();
contents.addEventListener('click',e=>{
  if(e.target===contents && e.clientY<contents.getBoundingClientRect().top)contents.close();
});
mode.onclick=()=>{
  contents.close();
  readMode();
};
for(const [i,jump] of years.entries()){
  jump.onclick=()=>{
    const link=starts[i];
    revealInList(link,false);
    link.focus({preventScroll:true});
  };
}

// Leave vertical scrolling, system edge gestures, zoom and photo taps to the browser.
let swipe;
function releaseSwipe(){
  if(!swipe)return;
  const {row,offset}=swipe;
  swipe=null;
  if(!offset)return;
  row.style.removeProperty('transform');
  if(!quiet())row.animate([{transform:'translateX('+offset+'px)'},{transform:'none'}],{duration:210,easing});
}
chapterList.addEventListener('touchstart',event=>{
  releaseSwipe();
  if(!single()||event.touches.length!==1||event.target.closest('a,button,.machine'))return;
  const {clientX:x,clientY:y}=event.touches[0];
  if(x>26 && x<innerWidth-26)swipe={x,y,at:performance.now(),row:rows[current]};
},{passive:true});
chapterList.addEventListener('touchmove',event=>{
  if(!swipe)return;
  const dx=event.touches[0].clientX-swipe.x,dy=event.touches[0].clientY-swipe.y;
  if(event.touches.length>1||Math.abs(dy)>Math.max(10,Math.abs(dx)*.65))return releaseSwipe();
  if(!quiet()&&Math.abs(dx)>8){
    const limit=(dx<0?next:prev).disabled?10:42;
    swipe.offset=limit*Math.tanh(dx/120);
    swipe.row.style.transform='translateX('+swipe.offset+'px)';
  }
},{passive:true});
chapterList.addEventListener('touchcancel',releaseSwipe,{passive:true});
window.addEventListener('pagehide',releaseSwipe);
chapterList.addEventListener('touchend',event=>{
  const start=swipe;
  releaseSwipe();
  if(!start||start.row!==rows[current]||!single()||event.touches.length||performance.now()-start.at>850||!getSelection()?.isCollapsed)return;
  const dx=event.changedTouches[0].clientX-start.x,dy=event.changedTouches[0].clientY-start.y;
  if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.7))(dx<0?next:prev).click();
},{passive:true});
chapterList.addEventListener('keydown',event=>{
  if(!single()||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    (event.key==='ArrowLeft'?prev:next).click();
    focusChapter(current);
  }
});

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
  chapterLinks[current]?.removeAttribute('aria-current');
  chapterLinks[index].setAttribute('aria-current','step');
  if(single())presentChapter(index);
  current = index;
  prev.disabled = !index;
  next.disabled = index===rows.length-1;
}

function sync() {
  const expanded = mobile()?fullStory:rows.every(row=>row.open);
  all.setAttribute('aria-expanded', String(expanded));
  all.textContent = expanded ? (mobile()?all.dataset.single:all.dataset.collapse) : all.dataset.expand;
  mode.textContent=all.textContent;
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
  if(mobile())return readMode();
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
  const old=current;
  const before=single()?chapterList.getBoundingClientRect().top:0;
  selectedAt=undefined;
  update(index);
  if(single()&&index!==old&&!quiet()&&target.animate){
    target.animate([{transform:'translateX('+(index>old?24:-24)+'px)',opacity:.25},
      {transform:'none',opacity:1}],{duration:270,easing});
  }
  navigating = true;
  clearTimeout(release);
  release = setTimeout(()=>{ navigating=false; },900);
  language.href = otherPath+'#'+target.id;
  if(single()){
    const top=chapterList.getBoundingClientRect().top;
    const edge=short.matches?14:$('header').offsetHeight;
    // Keep the controls under the thumb on consecutive taps, even for long photos.
    const baseline=edge+toolbar.offsetHeight;
    const anchor=instant||before<baseline||before>innerHeight*.48 ? baseline : before;
    if(Math.abs(top-anchor)>.5)window.scrollBy({top:top-anchor,behavior:'instant'});
    return;
  }
  const far=Math.abs(target.getBoundingClientRect().top)>innerHeight*2.5;
  target.scrollIntoView({behavior:instant||quiet()||far?'instant':'smooth',block:'start'});
}
function showAnchor() {
  const index = rows.findIndex(row => '#'+row.id === location.hash);
  if (index<0) return;
  if(!mobile()||!fullStory)rows.forEach((row,i)=>settle(row,i===index));
  else settle(rows[index],true);
  goTo(index,true);
}
// Keep rapid page turns below WebKit's history update limit.
let lastTurn=-Infinity, pendingTurn;
function chapterAddress(hash,replace){
  clearTimeout(pendingTurn);
  if(location.hash===hash)return;
  if(!replace)return history.pushState(null,'',hash);
  const previous=location.hash;
  const save=()=>{
    if(location.hash!==previous)return;
    history.replaceState(null,'',hash);
    lastTurn=performance.now();
  };
  const delay=140-(performance.now()-lastTurn);
  if(delay>0)pendingTurn=setTimeout(save,delay);
  else save();
}
for (const control of [prev,next]) {
  control.addEventListener('click',()=>{
    const index=current+Number(control.dataset.move);
    const target=rows[index];
    if (!target) return;
    settle(target,true);
    chapterAddress('#'+target.id,true);
    goTo(index);
    if (control.disabled) focusChapter(index);
  });
}
for (const link of $$('.about a,.era a,.chapter-menu a,.read-next')) {
  link.addEventListener('click',event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target=$(link.hash);
    const index=rows.indexOf(target);
    if(index===-1)return;
    event.preventDefault();
    if(contents.open)contents.close();
    settle(target,true);
    chapterAddress(link.hash,link===more);
    goTo(index,mobile()&&link!==more);
    focusChapter(index);
  });
}
update(0);
arrange();
showAnchor();
window.addEventListener('hashchange',showAnchor);
for(const event of ['wheel','touchstart','scrollend']) {
  window.addEventListener(event,()=>{navigating=false;},{passive:true});
}

// Keep the reading marker and the language switcher on the visible section.
const progress=$('.read-progress');
const navLinks=$$('#nav a');
const sections=navLinks.map(link=>$(link.hash)).concat($('#contact'));
const header=$('header');
let frame, highlighted;
function readPage() {
  frame=null;
  const top=short.matches?14:header.offsetHeight+20;
  const line=top+(compact.matches&&!short.matches?(mobile()?toolbar.offsetHeight:62):0)+18;
  const section=sections.filter(s=>s.getBoundingClientRect().top<=top+42).at(-1);
  const bounds=chapterList.getBoundingClientRect();
  const length=document.documentElement.scrollHeight-innerHeight;
  const atBottom=length-scrollY<=3;
  const id=atBottom?'contact':section?.id;
  if (selectedAt!==undefined && Math.abs(scrollY-selectedAt)>10) selectedAt=undefined;
  if(!single() && !navigating && selectedAt===undefined && bounds.top<innerHeight && bounds.bottom>line) {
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
    const anchor=id==='journey' && (single() || bounds.top<=line || selectedAt!==undefined) ? rows[current].id : id;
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
