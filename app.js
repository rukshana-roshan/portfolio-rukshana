document.querySelectorAll('.tabs').forEach(bar => {
  bar.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    bar.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t === tab));
    document.querySelectorAll(bar.dataset.group + ' > [data-cat]').forEach(card => {
      card.hidden = tab.dataset.filter !== 'all' && !card.dataset.cat.split(' ').includes(tab.dataset.filter);
    });
  });
});

function trim(list) {
  const open = list.dataset.open === '1';
  const filtered = document.querySelector('.tabs[data-group="#' + list.id + '"] .tab.on').dataset.filter !== 'all';
  [...list.children].forEach((card, i) => card.classList.toggle('over', !open && !filtered && i >= +list.dataset.limit));
  document.querySelector('.more[data-list="#' + list.id + '"]').hidden = open || filtered;
}
document.querySelectorAll('[data-limit]').forEach(trim);
document.querySelectorAll('.tabs').forEach(bar => bar.addEventListener('click', () => trim(document.querySelector(bar.dataset.group))));
document.querySelectorAll('.more').forEach(btn => btn.addEventListener('click', () => {
  const list = document.querySelector(btn.dataset.list);
  list.dataset.open = '1';
  trim(list);
}));

const links = [...document.querySelectorAll('nav ul a')];
const spy = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + en.target.id));
}), { rootMargin: '-30% 0px -65% 0px' });
links.forEach(a => { const t = document.querySelector(a.hash); if (t) spy.observe(t); });

const zoom = document.getElementById('zoom');
let group = [], at = 0;
function show(i) {
  at = (i + group.length) % group.length;
  const item = group[at], img = zoom.querySelector('img');
  img.src = item.dataset.zoom;
  img.alt = item.dataset.title;
  zoom.querySelector('h3').textContent = item.dataset.title;
  zoom.querySelector('#zs').textContent = item.dataset.sub;
  zoom.querySelector('#zc').textContent = (at + 1) + ' / ' + group.length;
  img.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
}
document.addEventListener('click', e => {
  const item = e.target.closest('[data-zoom]');
  const step = e.target.closest('[data-step]');
  if (item) {
    const box = item.closest('#plist, #clist, section');
    const seen = new Set();
    group = [...box.querySelectorAll('[data-zoom]')].filter(el => el.offsetParent && !seen.has(el.dataset.zoom) && seen.add(el.dataset.zoom));
    zoom.showModal();
    show(group.findIndex(el => el.dataset.zoom === item.dataset.zoom));
  } else if (step) {
    show(at + +step.dataset.step);
  } else if (e.target === zoom || e.target.closest('[data-close]')) {
    zoom.close();
  }
});
zoom.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') show(at + 1);
  if (e.key === 'ArrowLeft') show(at - 1);
});

document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `From: ${f.get('name')} (${f.get('email')})\n\n${f.get('message')}`;
  location.href = `mailto:rukshanaroshan.it@gmail.com?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(body)}`;
});

const navEl = document.querySelector('nav'), menu = navEl.querySelector('.menu');
const setMenu = open => { navEl.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? '✕' : '☰'; };
menu.addEventListener('click', () => setMenu(!navEl.classList.contains('open')));
navEl.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
