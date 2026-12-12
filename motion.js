(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (calm.matches) return;
  const wide = matchMedia('(min-width: 901px) and (min-height: 560px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('motion');

  const $ = s => document.querySelector(s);
  const fx = {};
  document.querySelectorAll('[data-fx]').forEach(el => fx[el.dataset.fx] = el);
  const track = $('.htrack'), header = $('header'), bar = $('.progress'), circ = $('.circ');
  const panels = [...document.querySelectorAll('.dark, .soft')];

  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => v * v * (3 - 2 * v);
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const mix = (a, b, t) => a + (b - a) * t;
  const set = (el, o) => {
    if ('t' in o) el.style.transform = o.t;
    if ('o' in o) { el.style.opacity = o.o; el.style.visibility = o.o < 0.02 ? 'hidden' : 'visible'; }
    if ('b' in o) el.style.filter = o.b > 0.3 ? `blur(${o.b.toFixed(1)}px)` : '';
  };

  let zoomTo = 1.35, cine = false;
  function measure() {
    cine = wide.matches;
    root.classList.toggle('cine', cine);
    root.style.setProperty('--head', header.offsetHeight + 'px');
    Object.values(fx).forEach(el => el.removeAttribute('style'));
    // never let the zoomed head slide under the menu
    zoomTo = Math.min(1.42, (innerHeight - header.offsetHeight - 24) / fx.person.offsetHeight);
    zoomTo = Math.max(1.08, zoomTo);
  }

  function scene(p) {
    const zin = seg(p, 0.05, 0.46), zout = seg(p, 0.76, 1), gone = seg(p, 0.03, 0.27);
    const size = mix(mix(1, zoomTo, zin), 0.94, zout);
    fx.person.style.transform = `translateX(-50%) scale(${size.toFixed(4)})`;
    // orange: grows wide, then drops out of focus behind the sharp portrait
    set(fx.circle, { t: `translateX(-50%) scale(${mix(1, 2.5, zin) - 0.9 * zout})`, b: 70 * zin, o: mix(1, 0.4, zin) * (1 - 0.8 * zout) });
    set(fx.glow, { t: `scale(${mix(0.45, 1.15, zin) - 0.25 * zout})`, o: zin * (1 - 0.75 * zout) });
    set(fx.hello, { t: `translateY(${-50 * gone}px)`, o: 1 - gone });
    set(fx.l1, { t: `translateY(${-90 * gone}px) scale(${1 + 0.12 * gone})`, o: 1 - gone, b: 14 * gone });
    const g2 = seg(p, 0.07, 0.32);
    set(fx.l2, { t: `translateY(${-70 * g2}px) scale(${1 + 0.08 * g2})`, o: 1 - g2, b: 14 * g2 });
    set(fx.quote, { t: `translateX(${-180 * gone}px)`, o: 1 - gone, b: 10 * gone });
    set(fx.exp, { t: `translateX(${180 * gone}px)`, o: 1 - gone, b: 10 * gone });
    set(fx.cta, { t: `translateX(-50%) translateY(${60 * gone}px)`, o: 1 - gone });
    set(fx.hint, { o: 1 - seg(p, 0, 0.08) });
    set(fx.giant, { t: `translateX(calc(-50% + ${mix(18, -14, p)}vw))`, o: 0.85 * seg(p, 0.24, 0.46) * (1 - zout) });
    const inL = seg(p, 0.36, 0.52), inR = seg(p, 0.46, 0.62), out = seg(p, 0.76, 0.92);
    set(fx.sayl, { t: `translate(${-90 * (1 - inL)}px, ${-80 * out}px)`, o: inL * (1 - out) });
    set(fx.sayr, { t: `translate(${90 * (1 - inR)}px, ${-80 * out}px)`, o: inR * (1 - out) });
  }

  // phones and short screens: same idea without pinning
  function soft(p) {
    const t = ease(p);
    fx.person.style.transform = `translateX(-50%) scale(${1 + 0.14 * Math.sin(Math.PI * clamp(p * 0.9))})`;
    set(fx.circle, { t: `translateX(-50%) scale(${1 + 0.7 * t})`, b: 34 * t, o: 1 - 0.45 * t });
    set(fx.glow, { t: `scale(${0.5 + 0.5 * t})`, o: 0.8 * t });
    const g = seg(p, 0.15, 0.7);
    set(fx.l1, { t: `translateY(${-26 * g}px)`, o: 1 - 0.85 * g, b: 6 * g });
    set(fx.l2, { t: `translateY(${-14 * g}px)`, o: 1 - 0.85 * g, b: 6 * g });
  }

  let now = 0, goal = 0, running = false;
  function read() {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
    goal = cine ? clamp(scrollY / (track.offsetHeight - innerHeight)) : clamp(scrollY / (innerHeight * 0.75));
    panels.forEach(el => {
      const t = ease(clamp((innerHeight - (el.offsetTop - scrollY)) / (innerHeight * 0.7)));
      el.style.transform = t < 0.999 ? `scale(${0.9 + 0.1 * t})` : '';
    });
    if (circ) {
      const r = circ.getBoundingClientRect();
      circ.firstElementChild.style.scale = 1 + 0.18 * clamp(1 - (r.top + r.height / 2) / innerHeight);
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    now += (goal - now) * 0.14;
    if (Math.abs(goal - now) < 0.0004) now = goal;
    (cine ? scene : soft)(now);
    if (now !== goal) requestAnimationFrame(tick); else running = false;
  }
  function reset() { measure(); read(); now = goal; (cine ? scene : soft)(now); }
  addEventListener('scroll', read, { passive: true });
  let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW || cine) { lastW = innerWidth; reset(); } });
  reset();

  // cards and headings arrive as they enter the screen
  const io = new IntersectionObserver(list => list.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    io.unobserve(el);
    el.classList.add('in');
    setTimeout(() => el.classList.remove('rv', 'in'), 1300);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.marks > div, .head, .center, .svc, .mini, .tl > div, .why > *, .facts > div, .pj, .cert, .step, .contacts li, form').forEach(el => {
    el.classList.add('rv');
    el.style.setProperty('--d', ([...el.parentElement.children].indexOf(el) % 4) * 90 + 'ms');
    io.observe(el);
  });

  // gentle 3D tilt on project windows
  if (fine) document.querySelectorAll('.bframe').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
})();
