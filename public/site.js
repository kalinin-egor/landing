const rows = [...document.querySelectorAll('.steps details')];
const art = document.querySelector('.machine');
const all = document.querySelector('.read-all');
const pad = n => String(n).padStart(2, '0');
const layers = art.querySelectorAll('.layer').length;
function update(row) {
  const index = rows.indexOf(row);
  if (index < 0) return;
  if (art.dataset.chapter === String(index)) return;
  art.dataset.chapter = index;
  art.dataset.step = Math.round(index * (layers-1) / (rows.length-1));
  art.querySelector('output').textContent = pad(index+1)+' / '+pad(rows.length);
}
function sync() {
  const expanded = rows.every(row => row.open);
  all.setAttribute('aria-expanded', String(expanded));
  all.textContent = expanded ? all.dataset.collapse : all.dataset.expand;
}
function showAnchor() {
  const target = rows.find(row => '#'+row.id === location.hash);
  if (!target) return;
  for (const row of rows) row.open = row === target;
  update(target);
  target.scrollIntoView({behavior:'instant',block:'start'});
}
const stateChanges = new MutationObserver(sync);
for (const row of rows) {
  stateChanges.observe(row, {attributes:true, attributeFilter:['open']});
  row.querySelector('summary').addEventListener('click',()=>update(row));
}
all.hidden = false;
all.addEventListener('click', () => {
  const open = !rows.every(row => row.open);
  for (const row of rows) row.open = open;
  update(rows[0]);
  sync();
});
showAnchor();
sync();
window.addEventListener('hashchange',showAnchor);
// Follow the first chapter being read while scrolling through the full story.
let readingFrame;
function trackReading() {
  if (readingFrame || !matchMedia('(min-width:721px)').matches) return;
  readingFrame = requestAnimationFrame(() => {
    readingFrame = null;
    const line = Math.min(120, window.innerHeight * 0.16);
    const current = rows.find(row => row.getBoundingClientRect().bottom > line);
    if (current && current.getBoundingClientRect().top < window.innerHeight) update(current);
  });
}
window.addEventListener('scroll',trackReading,{passive:true});
window.addEventListener('resize',trackReading);
// With no dialog support the photo links still open the original frame.
const viewer = document.querySelector('.viewer');
if (viewer?.showModal) {
  const photo = new Image();
  viewer.append(photo);
  for (const link of document.querySelectorAll('.chapter-photo a')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', () => viewer.close());
}
const menu = document.querySelector('.mobile');
const nav = document.querySelector('#nav');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  if (nav.classList.toggle('open')) menu.setAttribute('aria-expanded', 'true');
  else closeMenu();
});
document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const appear = new IntersectionObserver(items => {
    for (const item of items) if (item.isIntersecting) {
      item.target.classList.add('in');
      appear.unobserve(item.target);
    }
  }, {rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.reveal').forEach(el => appear.observe(el));
}
