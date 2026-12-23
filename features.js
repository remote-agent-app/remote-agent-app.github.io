// The features page: search, and show only one device's features.
(() => {
  const items = Array.from(document.querySelectorAll('.feat'));
  const groups = Array.from(document.querySelectorAll('.fgroup'));
  const box = document.getElementById('fsearch');
  const count = document.getElementById('fcount');
  const buttons = Array.from(document.querySelectorAll('.fdev button'));
  let dev = '';
  const text = new Map(items.map((i) => [i, (i.closest('.fgroup').querySelector('h2').textContent + ' ' + i.querySelector('h3').textContent + ' ' + i.querySelector('p').textContent + ' ' + (i.querySelector('q')?.textContent || '')).toLowerCase()]));
  function show() {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const i of items) {
      const ok = (!dev || i.dataset.dev.includes(dev)) && words.every((w) => text.get(i).includes(w));
      i.hidden = !ok;
      if (ok) n += 1;
    }
    for (const g of groups) g.hidden = !g.querySelector('.feat:not([hidden])');
    for (const a of document.querySelectorAll('.fjump a')) a.hidden = document.querySelector(a.getAttribute('href')).hidden;
    count.textContent = !words.length && !dev ? '' : n ? `${n} ${n === 1 ? 'feature' : 'features'}` : 'Nothing found. Try another word.';
  }
  box.addEventListener('input', show);
  for (const b of buttons) b.addEventListener('click', () => {
    dev = b.dataset.dev;
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    show();
  });
  show();
})();
