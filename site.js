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

// Show Me demo: plays a short scene for each example. Purely an illustration.
(() => {
  const win = document.querySelector('.showme .win');
  if (!win) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = win.querySelector('.win-body');
  const ring = win.querySelector('.ring');
  const svg = win.querySelector('.draw');
  const said = document.getElementById('demo-said');
  const answer = document.getElementById('demo-answer');
  const title = document.getElementById('win-title');
  const buttons = Array.from(document.querySelectorAll('.showme .try button'));
  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    win.className = 'win'; win.dataset.scene = 'idle';
    svg.innerHTML = ''; title.textContent = 'Report.pages';
  };
  const ringOn = (el) => {
    const b = body.getBoundingClientRect(), r = el.getBoundingClientRect();
    Object.assign(ring.style, { left: `${r.left - b.left - 6}px`, top: `${r.top - b.top - 5}px`, width: `${r.width + 12}px`, height: `${r.height + 10}px` });
    win.classList.add('ring-on');
  };
  const listen = (text, then) => {
    win.classList.add('listening');
    said.textContent = 'Listening…';
    answer.textContent = '';
    let i = 0;
    const step = () => {
      said.textContent = '“' + text.slice(0, ++i) + (i < text.length ? '' : '”');
      if (i < text.length) later(28, step); else { win.classList.remove('listening'); later(250, then); }
    };
    later(350, step);
  };
  const shape = (d, color, delay, label, lx, ly) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.style.stroke = color; p.style.color = color;
    svg.appendChild(p);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = reduce ? 0 : len;
    p.style.transition = 'stroke-dashoffset .9s cubic-bezier(.2,.7,.1,1), fill .4s .8s';
    later(delay, () => { p.style.strokeDashoffset = 0; p.style.fill = color.replace(')', ', .16)').replace('rgb', 'rgba'); });
    if (label) later(delay + 700, () => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', lx); t.setAttribute('y', ly); t.setAttribute('text-anchor', 'middle'); t.textContent = label;
      svg.appendChild(t);
    });
  };
  const scenes = {
    pdf() {
      listen('How do I save this as a PDF?', () => {
        answer.textContent = 'First, open the File menu. I put a ring around it.';
        ringOn(win.querySelector('.m-file'));
        later(1600, () => { win.classList.add('menu-open'); answer.textContent = 'Then choose Export To.'; });
        later(1950, () => ringOn(win.querySelector('.ex')));
        later(3300, () => { win.classList.add('sub-open');
          answer.innerHTML = 'And then PDF…<br><span class="yes">Click it?</span> Say yes and I will.'; });
        later(3650, () => ringOn(win.querySelector('.pdf')));
      });
    },
    triangle() {
      listen('Draw a triangle', () => {
        shape('M300 50 L410 240 L190 240 Z', 'rgb(79, 91, 255)', 0, 'triangle', 300, 275);
        answer.textContent = 'Drawn on your screen. You can click right through it, and it fades away by itself.';
      });
    },
    model() {
      listen('Make a cylinder and a cube', () => {
        win.dataset.scene = 'model';
        answer.textContent = 'A cylinder and a cube in 3D. Drag to turn them, scroll to zoom.';
      });
    },
    blender() {
      listen('Open Blender and build them', () => {
        title.textContent = 'Blender';
        win.dataset.scene = 'blender';
        answer.textContent = 'Blender is opening with a cylinder and a cube already built.';
      });
    },
  };
  for (const b of buttons) {
    b.addEventListener('click', () => {
      reset();
      buttons.forEach((x) => x.classList.toggle('on', x === b));
      scenes[b.dataset.demo]();
    });
  }
  // play the first example once the demo scrolls into view
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); buttons[0].click(); }
  }, { threshold: 0.5 });
  io.observe(win);
})();

// Motion, round 2: a scroll line, the hero phone playing its conversation, cards arriving in turn,
// and buttons that lean toward the pointer. Skipped for reduced motion.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) return;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // a thin line along the top shows how far down the page you are
  const line = document.createElement('div');
  line.className = 'scroll-line';
  line.setAttribute('aria-hidden', 'true');
  document.body.appendChild(line);
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // cards in a row arrive one after another
  for (const grid of new Set($$('.card.reveal').map((c) => c.parentElement))) {
    $$(':scope > .reveal', grid).forEach((c, i) => { c.style.transitionDelay = `${Math.min(i, 6) * 0.08}s`; });
  }

  // the phone in the hero plays the conversation: you type, it looks, the file arrives, it answers
  const screen = document.querySelector('.hero .screen');
  if (screen) {
    const me = screen.querySelector('.bubble.me');
    const steps = [me, screen.querySelector('.status'), screen.querySelector('.filecard'), screen.querySelector('.bubble.bot')];
    if (steps.every(Boolean)) {
      const said = me.textContent;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      let visible = true;
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(screen);
      screen.classList.add('demo');
      const play = async () => {
        for (;;) {
          while (!visible || document.hidden) await wait(400);
          screen.classList.toggle('fade', false);
          me.textContent = '';
          const caret = document.createElement('span');
          caret.className = 'caret';
          me.append(caret);
          me.classList.add('on');
          for (const ch of said) { caret.before(ch); await wait(38 + Math.random() * 40); }
          caret.replaceWith('');
          await wait(450);
          steps[1].classList.add('on'); await wait(1300);
          steps[2].classList.add('on'); await wait(800);
          steps[3].classList.add('on'); await wait(4200);
          screen.classList.add('fade'); await wait(600);
          steps.forEach((s) => s.classList.toggle('on', false));
          await wait(500);
        }
      };
      setTimeout(play, 900);
    }
  }

  // buttons lean gently toward the pointer
  if (fine) {
    for (const b of $$('.btn.big, .btn.primary')) {
      b.classList.add('magnetic');
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    }
  }
})();
