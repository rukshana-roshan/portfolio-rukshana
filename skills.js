/* ==========================================================================
   skills.js — skills cards on touch screens
   --------------------------------------------------------------------------
   Phones have no hover, so the card nearest the middle of the screen
   (or the one tapped) plays its animation. Styles are in skills.css.
   ========================================================================== */

// Touch screens have no hover: play the card nearest the middle of the screen, or the one tapped.
(() => {
  if (matchMedia('(hover: hover)').matches) return;
  const cards = [...document.querySelectorAll('#skills .skill')];
  const play = (card) => cards.forEach((c) => c.classList.toggle('play', c === card));
  const io = new IntersectionObserver(
    (list) =>
      list.forEach((en) => {
        if (en.isIntersecting) play(en.target);
        else en.target.classList.remove('play');
      }),
    { rootMargin: '-45% 0px -45% 0px' },
  );
  cards.forEach((c) => {
    io.observe(c);
    c.addEventListener('click', () => play(c));
  });
})();
