/* Homepage preview v2 interactions: hover image on services, cursor circle on work, parallax tiles, reveals */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  // services: image follows the cursor
  const fol = $(".q-follow");
  if (fol && fine && !reduce) {
    let x = 0, y = 0, tx = 0, ty = 0;
    $$(".q-svc").forEach((li) => {
      li.addEventListener("pointerenter", () => { fol.src = li.dataset.img; fol.classList.add("is-on"); });
      li.addEventListener("pointerleave", () => fol.classList.remove("is-on"));
    });
    addEventListener("pointermove", (e) => { tx = e.clientX + 170; ty = e.clientY; });
    (function loop() { x += (tx - x) * 0.14; y += (ty - y) * 0.14; fol.style.left = x + "px"; fol.style.top = y + "px"; requestAnimationFrame(loop); })();
  }

  // work: big circle cursor
  const cur = $(".q-cursor");
  if (cur && fine && !reduce) {
    let x = 0, y = 0, tx = 0, ty = 0;
    $$(".q-tile").forEach((t) => { t.addEventListener("pointerenter", () => cur.classList.add("is-on")); t.addEventListener("pointerleave", () => cur.classList.remove("is-on")); });
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });
    (function loop() { x += (tx - x) * 0.2; y += (ty - y) * 0.2; cur.style.left = x + "px"; cur.style.top = y + "px"; requestAnimationFrame(loop); })();
  }

  // parallax tiles (different speeds)
  const tiles = $$("[data-speed]");
  if (tiles.length && !reduce) {
    const run = () => { const vh = innerHeight; tiles.forEach((t) => { const r = t.getBoundingClientRect(); const mid = r.top + r.height / 2 - vh / 2; t.style.transform = `translate3d(0,${Math.max(-40, Math.min(40, -mid * +t.dataset.speed)).toFixed(1)}px,0)`; }); };
    addEventListener("scroll", () => requestAnimationFrame(run), { passive: true }); run();
  }

  // reveals
  const els = $$(".q-head, .q-svc, .q-band__grid > div, .q-tile, .q-faq__item, .q-talk__h, .q-talk__sub, .q-logos ul");
  if (!reduce && "IntersectionObserver" in window) {
    els.forEach((el, i) => { el.classList.add("q-reveal"); el.style.transitionDelay = (i % 3) * 80 + "ms"; });
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
    setTimeout(() => els.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); }), 1200);
  }
  const talk = $(".q-talk");
  if (talk) new IntersectionObserver((e) => { if (e[0].isIntersecting) talk.classList.add("is-in"); }, { threshold: 0.3 }).observe(talk);
})();
