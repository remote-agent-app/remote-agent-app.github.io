// Motion for the promo site: parallax layers, reveal-on-scroll, the pinned
// "how it works" story, and a gentle tilt on feature cards. All of it is skipped
// for people who ask their device for reduced motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // headline words arrive one after another
  $$('.headline .w').forEach((w, i) => { w.style.transitionDelay = `${0.08 + i * 0.1}s`; });
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  // reveal on scroll
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

  const nav = document.getElementById('nav');
  const story = document.getElementById('story');
  const bar = story && story.querySelector('.progress span');
  const layers = $$('[data-speed]').map((el) => ({ el, speed: parseFloat(el.dataset.speed) || 0 }));
  const sliders = $$('[data-xspeed]').map((el) => ({ el, speed: parseFloat(el.dataset.xspeed) || 0 }));
  const fixedLayer = (el) => getComputedStyle(el).position === 'fixed' || el.closest('.atmos');

  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY;
    const vh = innerHeight;
    nav.classList.toggle('scrolled', y > 20);

    // the "how it works" section is 3 screens tall; its content stays pinned
    // while the step changes with how far you have scrolled through it
    if (story) {
      const r = story.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      const step = String(Math.min(2, Math.floor(p * 3)));
      if (story.dataset.step !== step) story.dataset.step = step;
      if (bar) bar.style.setProperty('--p', p.toFixed(3));
    }
    if (reduce) return;

    for (const { el, speed } of layers) {
      let offset;
      if (fixedLayer(el)) {
        offset = y * speed; // background colour fields drift with the page
      } else {
        const r = el.getBoundingClientRect();
        const centre = r.top + r.height / 2 - (el._last || 0); // where it would be without our shift
        offset = (centre - vh / 2) * speed; // drift relative to the middle of the screen
      }
      el._last = offset;
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    }
    for (const { el, speed } of sliders) {
      const r = el.parentElement.getBoundingClientRect();
      el.style.translate = `${((r.top - vh) * speed).toFixed(1)}px 0`;
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  // a soft light follows the pointer across cards
  if (!reduce && matchMedia('(hover: hover)').matches) {
    for (const el of $$('.card, .guide-card')) {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    }
  }

  // feature cards lean slightly toward the pointer
  if (!reduce && matchMedia('(hover: hover)').matches) {
    for (const card of $$('.card')) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    }
  }

  // download buttons: be honest until real links exist
  for (const a of $$('.store')) {
    a.addEventListener('click', (e) => {
      if (a.getAttribute('href') !== '#download') return;
      e.preventDefault();
      const note = document.querySelector('.download .fine');
      note.textContent = 'The iPhone app is coming later. For now, Remote Agent works on Mac and Android.';
    });
  }
})();
