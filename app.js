/* ==========================================================================
   app.js — main page behaviour
   --------------------------------------------------------------------------
   1. AUTO COUNTERS      – counts projects & certificates, updates the text
   2. FILTER TABS        – "All / Websites / Games…" buttons
   3. SHOW ALL BUTTON    – hides cards past data-limit until clicked
   4. ACTIVE NAV LINK    – highlights the menu link of the visible section
   5. IMAGE VIEWER       – full-screen lightbox for [data-zoom] elements
   6. CONTACT FORM       – opens the visitor's email app with the message
   7. MOBILE MENU        – ☰ / ✕ toggle on small screens
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. AUTO COUNTERS
   You never need to type the numbers by hand. When you add or remove a
   project/certificate card in index.html, these update automatically:
     - hero:  "11 Projects" / "19 Certificates"
     - tabs:  any tab label ending in "(number)", e.g. "All (19)", "HackerRank (7)"
     - "Show all 11 projects ↓" / "Show all 19 certificates ↓" buttons
   -------------------------------------------------------------------------- */
(() => {
  const projects = document.querySelectorAll('#plist > [data-cat]').length;
  const certificates = document.querySelectorAll('#clist > [data-cat]').length;

  // Hero counters
  const heroProjects = document.querySelector('.exp .num');
  const heroCerts = document.querySelector('.exp p');
  if (heroProjects) heroProjects.textContent = projects + ' Projects';
  if (heroCerts) heroCerts.textContent = certificates + ' Certificates';

  // "Show all" buttons
  const moreProjects = document.querySelector('.more[data-list="#plist"]');
  const moreCerts = document.querySelector('.more[data-list="#clist"]');
  if (moreProjects) moreProjects.textContent = 'Show all ' + projects + ' projects ↓';
  if (moreCerts) moreCerts.textContent = 'Show all ' + certificates + ' certificates ↓';

  // Tab labels that end with "(number)"
  document.querySelectorAll('.tabs').forEach((bar) => {
    const cards = [...document.querySelectorAll(bar.dataset.group + ' > [data-cat]')];
    bar.querySelectorAll('.tab').forEach((tab) => {
      if (!/\(\d+\)$/.test(tab.textContent)) return; // no number in this label
      const filter = tab.dataset.filter;
      const count =
        filter === 'all'
          ? cards.length
          : cards.filter((card) => card.dataset.cat.split(' ').includes(filter)).length;
      tab.textContent = tab.textContent.replace(/\(\d+\)$/, '(' + count + ')');
    });
  });
})();

/* --------------------------------------------------------------------------
   2. FILTER TABS
   Each .tabs bar has data-group="#listId". Clicking a tab hides every card
   whose data-cat does not contain the tab's data-filter value.
   -------------------------------------------------------------------------- */
document.querySelectorAll('.tabs').forEach((bar) => {
  bar.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;

    // highlight the clicked tab
    bar.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t === tab));

    // show / hide cards
    document.querySelectorAll(bar.dataset.group + ' > [data-cat]').forEach((card) => {
      card.hidden =
        tab.dataset.filter !== 'all' && !card.dataset.cat.split(' ').includes(tab.dataset.filter);
    });
  });
});

/* --------------------------------------------------------------------------
   3. SHOW ALL BUTTON
   Lists with data-limit="N" only show the first N cards (on the "All" tab)
   until the "Show all" button is clicked.
   -------------------------------------------------------------------------- */
function trim(list) {
  const open = list.dataset.open === '1';
  const filtered =
    document.querySelector('.tabs[data-group="#' + list.id + '"] .tab.on').dataset.filter !== 'all';

  // cards past the limit get the "over" class (hidden by CSS)
  [...list.children].forEach((card, i) =>
    card.classList.toggle('over', !open && !filtered && i >= +list.dataset.limit),
  );

  // hide the button once everything is visible, or while a filter is active
  document.querySelector('.more[data-list="#' + list.id + '"]').hidden = open || filtered;
}

document.querySelectorAll('[data-limit]').forEach(trim);

document
  .querySelectorAll('.tabs')
  .forEach((bar) =>
    bar.addEventListener('click', () => trim(document.querySelector(bar.dataset.group))),
  );

document.querySelectorAll('.more').forEach((btn) =>
  btn.addEventListener('click', () => {
    const list = document.querySelector(btn.dataset.list);
    list.dataset.open = '1';
    trim(list);
  }),
);

/* --------------------------------------------------------------------------
   4. ACTIVE NAV LINK
   Highlights the menu link for the section currently in view.
   -------------------------------------------------------------------------- */
const links = [...document.querySelectorAll('nav ul a')];

const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (en.isIntersecting)
        links.forEach((a) => a.classList.toggle('on', a.hash === '#' + en.target.id));
    }),
  { rootMargin: '-30% 0px -65% 0px' },
);

links.forEach((a) => {
  const t = document.querySelector(a.hash);
  if (t) spy.observe(t);
});

/* --------------------------------------------------------------------------
   5. IMAGE VIEWER (LIGHTBOX)
   Any element with data-zoom="path/to/image.jpg" opens the <dialog id="zoom">.
   Optional: data-title (heading) and data-sub (caption).
   ← / → buttons and arrow keys move through the images of the same list.
   -------------------------------------------------------------------------- */
const zoom = document.getElementById('zoom');
let group = []; // images in the current list
let at = 0; // index of the image being shown

function show(i) {
  at = (i + group.length) % group.length; // wrap around at both ends
  const item = group[at];
  const img = zoom.querySelector('img');

  img.src = item.dataset.zoom;
  img.alt = item.dataset.title;
  zoom.querySelector('h3').textContent = item.dataset.title;
  zoom.querySelector('#zs').textContent = item.dataset.sub;
  zoom.querySelector('#zc').textContent = at + 1 + ' / ' + group.length;

  img.animate(
    [
      { opacity: 0, transform: 'scale(.96)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 280, easing: 'ease-out' },
  );
}

document.addEventListener('click', (e) => {
  const item = e.target.closest('[data-zoom]');
  const step = e.target.closest('[data-step]');

  if (item) {
    // collect the visible, unique images from the same list / section
    const box = item.closest('#plist, #clist, section');
    const seen = new Set();
    group = [...box.querySelectorAll('[data-zoom]')].filter(
      (el) => el.offsetParent && !seen.has(el.dataset.zoom) && seen.add(el.dataset.zoom),
    );
    zoom.showModal();
    show(group.findIndex((el) => el.dataset.zoom === item.dataset.zoom));
  } else if (step) {
    show(at + +step.dataset.step); // ← or → button
  } else if (e.target === zoom || e.target.closest('[data-close]')) {
    zoom.close(); // backdrop or "Close" button
  }
});

zoom.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') show(at + 1);
  if (e.key === 'ArrowLeft') show(at - 1);
});

/* --------------------------------------------------------------------------
   6. CONTACT FORM
   No server needed: builds a mailto: link and opens the visitor's email app.
   Change the address below to receive messages somewhere else.
   -------------------------------------------------------------------------- */
const CONTACT_EMAIL = 'rukshanaroshan.it@gmail.com';

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `From: ${f.get('name')} (${f.get('email')})\n\n${f.get('message')}`;
  location.href =
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent(f.get('subject'))}` +
    `&body=${encodeURIComponent(body)}`;
});

/* --------------------------------------------------------------------------
   7. MOBILE MENU
   The ☰ button opens the menu; clicking a link or pressing Esc closes it.
   -------------------------------------------------------------------------- */
const navEl = document.querySelector('nav');
const menu = navEl.querySelector('.menu');

const setMenu = (open) => {
  navEl.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? '✕' : '☰';
};

menu.addEventListener('click', () => setMenu(!navEl.classList.contains('open')));

navEl.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});
