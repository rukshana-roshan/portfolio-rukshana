/* ==========================================================================
   textfx.js — text effects (sections below Skills)
   --------------------------------------------------------------------------
   LETTERS  – section titles (h2) animate letter by letter
   WORDS    – card titles and descriptions animate word by word
   LIT      – long paragraphs light up word by word as you scroll
   SLIDE / POP / MARK – list items, tags and highlighted words
   COUNT UP – HackerRank numbers count up from 0
   Effects replay each time the element scrolls back into view.
   Styles are in textfx.css.
   ========================================================================== */

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- split(): wrap words/letters in <span>s so they can animate ---------- */
  // wrap every word (or letter) without losing the bold and coloured parts
  function split(el, letters) {
    let n = 0;
    if (letters) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = (node) =>
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 1) return walk(child);
        if (child.nodeType !== 3 || !child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) return frag.append(part);
          const w = document.createElement('span');
          w.className = 'w';
          if (letters) {
            w.setAttribute('aria-hidden', 'true');
            [...part].forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'c';
              c.textContent = ch;
              c.style.setProperty('--i', n++);
              w.append(c);
            });
          } else {
            w.textContent = part;
            w.style.setProperty('--i', n++);
          }
          frag.append(w);
        });
        child.replaceWith(frag);
      });
    walk(el);
    return n;
  }

  const hosts = [];
  const add = (sel, cls) =>
    all(sel).forEach((el) => {
      el.classList.add(cls);
      hosts.push(el);
    });

  /* ---------- Choose which elements get which effect ---------- */
  all('#resume h2, #about h2, #projects h2, #case-study h2, #certificates h2, #contact h2').forEach(
    (h) => {
      split(h, true);
      h.classList.add('tx-letters');
      hosts.push(h);
    },
  );
  all(
    '.tl h3, .pj h3, .step h4, #case-study .lib h3, .cert b, #hackerrank h3, .facts dd, .idtag b, .foot b, .pj p:not(.tags):not(.links), .step p, #case-study .lib p, #contact .contacts a',
  ).forEach((el) => {
    const n = split(el);
    el.style.setProperty('--step', Math.min(70, 900 / Math.max(1, n)) + 'ms');
    el.classList.add('tx-words');
    hosts.push(el);
  });
  const lit = all('#about .why p, #case-study .head p, #contact .why > div > p');
  lit.forEach((p) => {
    split(p);
    p.classList.add('tx-lit');
    p.words = all('.w', p);
  });

  all('.tl ul, .pj ul.ticks').forEach((list) =>
    all('li', list).forEach((li, i) => li.style.setProperty('--i', i)),
  );
  add('.tl li, .pj ul.ticks li', 'tx-slide');
  all('.soft-skills, .pj .tags, #case-study .chips').forEach((list) =>
    [...list.children].forEach((c, i) => c.style.setProperty('--i', i)),
  );
  add('.soft-skills li, .pj .tags span, #case-study .chips li', 'tx-pop');
  add('#about .hl, #case-study .hl, .pj .hl', 'tx-mark');

  /* ---------- COUNT UP numbers ---------- */
  // numbers count up
  const nums = all('#hackerrank .trio b, .stats.mid b');
  function count(el) {
    const [, pre, raw, post] = el.dataset.n.match(/^(\D*)([\d,]+)(.*)$/);
    const to = +raw.replace(/,/g, ''),
      t0 = performance.now();
    (function tick(t) {
      const k = clamp((t - t0) / 1400),
        v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = k < 1 ? pre + v.toLocaleString('en-US') + post : el.dataset.n;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  nums.forEach((el) => {
    el.dataset.n = el.textContent.trim();
    el.style.fontVariantNumeric = 'tabular-nums';
    hosts.push(el);
  });

  /* ---------- Start effects when elements scroll into view ---------- */
  const play = (el) => {
    if (el.classList.contains('go')) return;
    el.classList.add('go');
    if (el.dataset.n) count(el);
  };
  const enter = new IntersectionObserver(
    (l) => l.forEach((e) => e.isIntersecting && play(e.target)),
    { rootMargin: '0px 0px -12% 0px' },
  );
  // reset only once fully off screen, so the effect plays again on the next visit
  const leave = new IntersectionObserver((l) =>
    l.forEach((e) => !e.isIntersecting && e.target.classList.remove('go')),
  );
  hosts.forEach((el) => {
    enter.observe(el);
    leave.observe(el);
  });

  /* ---------- LIT paragraphs: update on scroll ---------- */
  let queued = false;
  function paint() {
    queued = false;
    const vh = innerHeight,
      end = scrollY + vh >= document.documentElement.scrollHeight - 4;
    lit.forEach((p) => {
      const r = p.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      const words = p.words;
      const k = end ? 1 : clamp((vh * 0.92 - r.top) / (vh * 0.28 + r.height * 0.6));
      words.forEach(
        (w, i) =>
          (w.style.opacity = (0.16 + 0.84 * clamp((k * (words.length + 8) - i) / 8)).toFixed(2)),
      );
    });
    if (end)
      hosts.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height && r.top < vh && r.bottom > 0) play(el);
      });
  }
  const ask = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  paint();
})();
