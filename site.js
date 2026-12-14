// Remote Agent download page: fade-in on scroll, gentle parallax, nav shadow, "coming soon" note.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
    io.observe(el);
  });

  const nav = document.getElementById("nav");
  const movers = [...document.querySelectorAll("[data-speed]")];
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 10);
    if (!still) for (const m of movers) m.style.translate = `0 ${(y * parseFloat(m.dataset.speed)).toFixed(1)}px`;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  const note = document.getElementById("note");
  document.querySelectorAll("[data-soon]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    note.hidden = false;
  }));
})();
