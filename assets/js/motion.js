/* =====================================================================
   Royalcrown LeadPilot motion system (v17): expressive, scroll-aware animation
   for the current design. Everything respects "reduce motion".
   ===================================================================== */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  /* ---------- shared scroll velocity (px per frame, smoothed) ---------- */
  let lastY = scrollY, vel = 0;
  (function tick() { const y = scrollY; vel = vel * 0.88 + (y - lastY) * 0.12; lastY = y; requestAnimationFrame(tick); })();
  window.fcScrollVel = () => vel;

  /* ---------- skills marquee: always moving, speeds up and follows your scroll ---------- */
  $$("[data-mq]").forEach((row) => {
    const track = $(".x-mq__track", row); if (!track) return;
    const base = (+row.dataset.mq || 1) * (reduce ? 0 : 0.45);
    let x = 0, half = 0, hover = false, on = true;
    const measure = () => { half = track.scrollWidth / 2; };
    measure(); addEventListener("resize", measure); addEventListener("load", measure);
    row.addEventListener("pointerenter", () => (hover = true)); row.addEventListener("pointerleave", () => (hover = false));
    if ("IntersectionObserver" in window) new IntersectionObserver((e) => (on = e[0].isIntersecting)).observe(row);
    if (reduce) return;
    (function loop() {
      if (on && half) {
        const boost = Math.max(-14, Math.min(14, vel)) * 0.55;            // scrolling pushes the row along
        const speed = hover ? base * 0.15 : base + boost * Math.sign(base || 1);
        x -= speed; if (x <= -half) x += half; if (x > 0) x -= half;
        track.style.transform = `translate3d(${x}px,0,0)`;
        row.style.setProperty("--skew", (Math.max(-6, Math.min(6, vel * 0.25))).toFixed(2) + "deg");
      }
      requestAnimationFrame(loop);
    })();
  });

  /* ---------- certification slider (phones/tablets): swipe, dots, gentle auto-advance ---------- */
  $$("[data-slider]").forEach((sl) => {
    const cards = $$(".x-cert2", sl); if (cards.length < 2) return;
    const dots = document.createElement("div"); dots.className = "x-dots"; dots.setAttribute("role", "tablist");
    dots.innerHTML = cards.map((_, i) => `<button type="button" role="tab" aria-label="Certificate ${i + 1}" aria-selected="${i === 0}"></button>`).join("");
    sl.after(dots);
    const btns = $$("button", dots);
    const active = () => { const l = sl.scrollLeft, w = cards[0].getBoundingClientRect().width; return Math.round(l / (w + 16)); };
    const go = (i) => sl.scrollTo({ left: cards[i].offsetLeft - sl.offsetLeft - 4, behavior: reduce ? "auto" : "smooth" });
    let user = false, t;
    sl.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { const a = active(); btns.forEach((b, i) => b.setAttribute("aria-selected", String(i === a))); }, 60); }, { passive: true });
    ["pointerdown", "touchstart", "wheel"].forEach((ev) => sl.addEventListener(ev, () => (user = true), { passive: true }));
    btns.forEach((b, i) => b.addEventListener("click", () => { user = true; go(i); }));
    if (!reduce) setInterval(() => { if (user || sl.scrollWidth <= sl.clientWidth + 4 || document.hidden) return; const r = sl.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; go((active() + 1) % cards.length); }, 4500);
  });

  if (reduce) return;

  // the rest starts once the browser is idle, so the first view of the page is never delayed
  const boot = () => {
  /* ---------- headings reveal word by word ---------- */
  function splitWords(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = p; o.appendChild(i); frag.appendChild(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !/^(BR|SVG|IMG)$/i.test(n.tagName)) splitWords(n);
    });
  }
  const heads = $$(".x-h2, .x-h1--page, .x-promo h2, .x-founder2__quote");
  heads.forEach((h) => { splitWords(h); $$(".w > span", h).forEach((s, i) => s.style.setProperty("--i", i)); h.classList.add("x-words"); });
  const headIO = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); headIO.unobserve(en.target); } }), { rootMargin: "0px 0px -6% 0px" });
  heads.forEach((h) => headIO.observe(h));
  setTimeout(() => heads.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight) h.classList.add("is-in"); }), 1500);

  /* ---------- section labels decode in ---------- */
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function scramble(el) {
    const final = el.textContent; let f = 0; const total = 18;
    el.style.minWidth = el.offsetWidth + "px";
    const iv = setInterval(() => {
      el.textContent = final.split("").map((ch, i) => (ch === " " || i < (f / total) * final.length) ? ch : CH[(Math.random() * CH.length) | 0]).join("");
      if (++f > total) { clearInterval(iv); el.textContent = final; el.style.minWidth = ""; }
    }, 32);
  }
  const kicks = $$(".x-kicker");
  const kIO = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { scramble(en.target); kIO.unobserve(en.target); } }), { threshold: 0.8 });
  kicks.forEach((k) => kIO.observe(k));

  /* ---------- buttons gently follow the cursor ---------- */
  if (fine && G) $$(".btn, .x-hero__services a, .chat__launcher").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3.out" }); });
    b.addEventListener("pointerleave", () => G.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.45)" }));
  });

  /* ---------- hero: spotlight follows the pointer, portrait floats with scroll ---------- */
  $$(".x-hero").forEach((hero) => {
    if (fine) hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%"); hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%"); });
    const prof = $(".x-hero__profile", hero);
    if (prof && G && ST) G.to(prof, { yPercent: -10, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
    const copy = $(".x-hero__copy", hero);
    if (copy && G && ST) G.to(copy, { yPercent: -6, opacity: 0.35, ease: "none", scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: 0.6 } });
  });

  /* ---------- skill orbit turns with your scroll ---------- */
  $$(".orbit").forEach((orb) => {
    const prof = orb.closest(".profile"); let ang = 0, on = true, hover = false;
    orb.classList.add("is-driven");
    if (prof) { prof.addEventListener("pointerenter", () => (hover = true)); prof.addEventListener("pointerleave", () => (hover = false)); }
    new IntersectionObserver((e) => (on = e[0].isIntersecting)).observe(orb);
    (function loop() {
      if (on) { ang += (hover ? 0.02 : 0.14) + Math.min(6, Math.abs(vel)) * 0.35; orb.style.setProperty("--rot", (ang % 360).toFixed(2) + "deg"); }
      requestAnimationFrame(loop);
    })();
  });

  if (!G || !ST) return;

  /* ---------- cards rise in with depth ---------- */
  const CARDS = ".x-pillar, .x-pack, .x-post, .x-cert2, .x-feature, .x-num, .x-why__item, .x-proc li, .x-ind__tile, .x-steps > li, .x-book__points li, .x-founder2__points li, .x-promo__ideas li";
  $$(CARDS).forEach((el) => { if (el.getBoundingClientRect().top > innerHeight * 0.9) G.set(el, { transformPerspective: 1000, transformOrigin: "50% 100%", rotationX: 10 }); });

  /* ---------- images unveil, then drift with scroll ---------- */
  $$(".x-browser, .x-founder2__photo, .x-ind__tile").forEach((m) => {
    if (m.getBoundingClientRect().top > innerHeight) {
      G.fromTo(m, { clipPath: "inset(10% 8% 10% 8% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: m, start: "top 88%", once: true } });
    }
    const img = $("img", m);
    if (img) G.fromTo(img, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: "none", scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- process timeline draws itself as you scroll ---------- */
  $$(".x-proc").forEach((ol) => {
    const line = document.createElement("span"); line.className = "x-proc__fill"; line.setAttribute("aria-hidden", "true"); ol.prepend(line);
    G.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ol, start: "top 70%", end: "bottom 60%", scrub: 0.5 } });
    $$("li", ol).forEach((li) => ST.create({ trigger: li, start: "top 68%", onEnter: () => li.classList.add("is-active"), onLeaveBack: () => li.classList.remove("is-active") }));
  });
  $$(".x-steps").forEach((ol) => $$(":scope > li", ol).forEach((li, i) => ST.create({ trigger: li, start: "top 80%", onEnter: () => setTimeout(() => li.classList.add("is-active"), i * 120) })));

  /* ---------- numbers pop when counted ---------- */
  $$(".x-num b").forEach((b) => ST.create({ trigger: b, start: "top 90%", once: true, onEnter: () => G.fromTo(b, { scale: 0.7 }, { scale: 1, duration: 0.9, ease: "back.out(2.2)" }) }));

  /* ---------- section backgrounds: soft glow drifts with scroll ---------- */
  $$(".x-sec--tint, .x-sec--dark, .x-founder2").forEach((s) => G.fromTo(s, { "--glow-y": "0%" }, { "--glow-y": "100%", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } }));

  setTimeout(() => ST.refresh(), 300);
  };
  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 1200 }); else setTimeout(boot, 250);
})();

/* ===== v22: hero scroll motion (parallax out, scroll cue) ===== */
(function () {
  "use strict";
  const hero = document.querySelector(".x-hero--founder"); if (!hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const next = hero.nextElementSibling;
  if (next) {
    if (!next.id) next.id = "after-hero";
    const cue = document.createElement("a");
    cue.className = "x-scrollcue"; cue.href = "#" + next.id; cue.setAttribute("aria-label", "Scroll to the next section");
    cue.innerHTML = '<i aria-hidden="true"></i><span aria-hidden="true">Scroll</span>';
    hero.appendChild(cue);
  }
  if (reduce) return;
  const copy = hero.querySelector(".x-hero__copy"), prof = hero.querySelector(".x-hero__profile, .hv"), cueEl = hero.querySelector(".x-scrollcue");
  const desk = matchMedia("(min-width: 981px)");
  let ticking = false;
  const apply = () => {
    ticking = false;
    const h = hero.offsetHeight || 1, p = Math.min(1, Math.max(0, scrollY / h));
    if (!desk.matches) { if (copy) copy.style.transform = ""; if (prof) prof.style.transform = ""; return; }
    if (copy) { copy.style.transform = `translate3d(0,${(p * -70).toFixed(1)}px,0)`; copy.style.opacity = String(1 - p * 0.55); }
    if (prof) prof.style.transform = `translate3d(0,${(p * 60).toFixed(1)}px,0) scale(${(1 - p * 0.06).toFixed(3)}) rotate(${(p * -3).toFixed(2)}deg)`;
    if (cueEl) cueEl.style.opacity = String(Math.max(0, 1 - p * 4));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }, { passive: true });
  addEventListener("resize", apply); apply();
})();
