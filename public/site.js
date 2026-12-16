const rows = [...document.querySelectorAll('.steps details')];
const art = document.querySelector('.machine');
function update(current) {
  const index = rows.indexOf(current);
  art.dataset.step = index;
  art.querySelector('output').textContent = '0'+(index+1)+' / 0'+rows.length;
}
rows.forEach(row => row.addEventListener('toggle', () => {
  if (row.open) {
    for (const other of rows) if (other !== row) other.open = false;
    update(row);
  }
}));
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
