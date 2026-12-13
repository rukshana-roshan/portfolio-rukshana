/* ==========================================================================
   focus.js — "focus" scroll effect (sections below Skills)
   --------------------------------------------------------------------------
   FADE IN    – cards start blurred/small and sharpen as they scroll in
   HEADINGS   – underline grows under each section title (--u)
   TIMELINE   – fills the Experience line down to the current entry
   CARDS      – marks the project card in the middle of the screen (.at)
   To add/remove animated elements, edit the selector list in `items`.
   Styles are in focus.css.
   ========================================================================== */

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('js-focus');
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- Which elements get the effect ---------- */
  const items = all(
    '#resume .center, #resume .center2, .why > *, .facts > div, #projects .center, .pj, #case-study .head, .wide, .step, #case-study .lib, #certificates .center, .cert, #hackerrank > div, .stats > div, .contacts li, #contactForm',
  );
  items.forEach((el) => el.classList.add('fo'));
  const heads = all(
    '#resume h2, #about h2, #projects h2, #case-study h2, #certificates h2, #contact h2',
  );
  heads.forEach((el) => el.classList.add('ul'));
  const dots = all('.tl .dot');
  dots.forEach((d) => d.insertAdjacentHTML('beforeend', '<span class="fill"></span>'));
  const rows = all('.tl > div');
  const cards = all('.pj, .step');
  const circ = document.querySelector('.circ');

  /* ---------- Runs on every scroll frame ---------- */
  let queued = false;
  function paint() {
    queued = false;
    const vh = innerHeight,
      end = scrollY + vh >= root.scrollHeight - 4;
    // measure first, then write, so scrolling stays smooth
    const seen = items.map((el) => (el.offsetParent ? el.getBoundingClientRect() : null));
    seen.forEach((r, i) => {
      if (!r) return;
      const el = items[i];
      const lag = (r.left / innerWidth) * vh * 0.06; // neighbours arrive one after another
      let t = end && r.top < vh ? 1 : clamp((vh - r.top - lag) / (vh * 0.3));
      if (t >= 1) {
        el.style.filter = el.style.opacity = el.style.scale = el.style.translate = '';
        return;
      }
      const e = t * (2 - t);
      if (innerWidth > 900) el.style.filter = `blur(${((1 - e) * 4).toFixed(1)}px)`;
      el.style.opacity = (0.12 + 0.88 * e).toFixed(3);
      el.style.scale = (0.9 + 0.1 * e).toFixed(4);
      el.style.translate = `0 ${((1 - e) * 36).toFixed(1)}px`;
    });
    heads.forEach((h) =>
      h.style.setProperty('--u', clamp((vh * 0.85 - h.getBoundingClientRect().top) / (vh * 0.25))),
    );

    // experience: pick the entry nearest the reading line and fill the line down to it
    const line = vh * 0.55;
    let best = 0,
      gap = Infinity;
    dots.forEach((d, i) => {
      const r = d.getBoundingClientRect(),
        g = Math.abs(r.top + 20 - line);
      if (g < gap) {
        gap = g;
        best = i;
      }
      d.lastElementChild.style.transform = `scaleY(${clamp((line - r.top - 38) / Math.max(1, r.height - 30))})`;
    });
    rows.forEach((row, i) => row.classList.toggle('at', Math.floor(i / 3) === best));

    cards.forEach((c) => {
      const r = c.getBoundingClientRect();
      c.classList.toggle('at', r.height > 0 && r.top < vh * 0.55 && r.bottom > vh * 0.45);
    });
    if (circ)
      circ.style.setProperty(
        '--ring',
        clamp((vh - circ.getBoundingClientRect().top) / (vh * 0.65)),
      );
  }
  /* ---------- Only repaint once per animation frame ---------- */
  const ask = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('click', () => setTimeout(ask, 60)); // filters and "show all" change what is on screen
  paint();
})();
