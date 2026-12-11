/* webapp_pro — entrance orchestration + scroll reveals, reduced-motion guarded, FAIL-SAFE.
   Usage: add class "reveal" (+ optional style="--d:.15s" per-element stagger).
   [09/10/2026] FAIL-SAFE: content is hidden ONLY once this script runs (html.reveal-ready), and is revealed by the
   observer AND by a position check on scroll/resize/load — a reveal can never leave content invisible (a bench site
   kept its photos clipped to nothing because its own observer never fired). */
(() => {
  const all = () => document.querySelectorAll('.reveal:not(.in-view)');
  const show = el => el.classList.add('in-view');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { all().forEach(show); return; }
  document.documentElement.classList.add('reveal-ready');
  const check = () => {
    const h = window.innerHeight || document.documentElement.clientHeight;
    all().forEach(el => { const r = el.getBoundingClientRect(); if (r.top < h * 0.95 && r.bottom > 0) show(el); });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }, { threshold: 0 });
    all().forEach(el => io.observe(el));
  }
  let t = 0;
  const later = () => { if (!t) t = requestAnimationFrame(() => { t = 0; check(); }); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  addEventListener('load', check);
  addEventListener('beforeprint', () => all().forEach(show));
  check();
})();
/* Pair with CSS — the hidden state ONLY under .reveal-ready (no JS = everything visible):
.reveal-ready .reveal { opacity: 0; translate: 0 14px; transition: opacity .5s var(--ease-out) var(--d,0s), translate .5s var(--ease-out) var(--d,0s); }
.reveal-ready .reveal.in-view { opacity: 1; translate: 0 0; } */
