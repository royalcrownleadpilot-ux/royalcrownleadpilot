/* ==========================================================================
   Royalcrown LeadPilot - premium interactions: hero motion, tools, newsletter,
   cookie-free conversion counting. Loads after main.js and extras.js.
   ========================================================================== */
(function () {
  "use strict";
  const S = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const money = (v, d = 0) => (v < 0 ? "-$" : "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const val = (f, n) => { const el = f.elements[n]; if (!el) return 0; const v = parseFloat(String(el.value).replace(",", ".")); return isFinite(v) && v >= 0 ? v : 0; };
  const checked = (root, n) => $$(`input[name="${n}"]:checked`, root).map((i) => i.value);
  const radio = (root, n) => (checked(root, n)[0] || "");
  const inView = (el, fn, th = 0.3) => {
    if (reduce || !("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { fn(); io.disconnect(); } }), { threshold: th });
    io.observe(el);
  };

  /* ---------- Cookie-free conversion counting (anonymous; no IDs, no cookies) ---------- */
  const sent = new Set();
  function track(name) {
    if (!S.leadEndpoint || sent.has(name)) return;
    sent.add(name);
    let src = ""; try { src = (JSON.parse(sessionStorage.getItem("fc-src") || "{}").utm_source || "").slice(0, 60); } catch (_) {}
    const u = `${S.leadEndpoint}?action=event&n=${encodeURIComponent(name)}&p=${encodeURIComponent(location.pathname.slice(0, 100))}&s=${encodeURIComponent(src)}`;
    try { fetch(u, { method: "GET", mode: "no-cors", keepalive: true }); } catch (_) {}
  }
  window.fcTrack = track;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]"); if (!a) return;
    const h = a.getAttribute("href") || "";
    if (/wa\.me\//.test(h)) track("whatsapp_click");
    else if (/^mailto:/.test(h)) track("email_click");
    else if (/^\/store-audit\/?$/.test(h)) track("cta_audit_click");
    else if (/^\/contact\/.*#form$/.test(h) || /^\/contact\/#form/.test(h)) track("cta_quote_click");
    else if (/^\/tools\//.test(h)) track("tool_open");
  }, true);
  document.addEventListener("fc:sent", (e) => track("lead_" + ((e.detail || {}).form || "form")));

  /* ---------- Hero: line reveal, 3D dashboard, live order flow ---------- */
  const heroLines = $$(".hero-x h1 .ln > span");
  if (heroLines.length && hasGSAP && !reduce) {
    gsap.from(heroLines, { yPercent: 110, duration: 1.05, ease: "power4.out", stagger: 0.12, delay: 0.1 });
    gsap.from(".hero-x .lead, .hero-x__cta, .hero-x__trust, .hero-x__pill", { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.45 });
    gsap.from(".dash__panel", { opacity: 0, y: 40, z: -80, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.35 });
  }
  $$("[data-dash]").forEach((dash) => {
    inView(dash, () => {
      dash.classList.add("is-on");
      $$("[data-tick]", dash).forEach((b) => {
        const end = +b.dataset.tick, suf = b.dataset.suffix || "";
        if (reduce || !hasGSAP) { b.textContent = end + suf; return; }
        const o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", delay: 0.4, onUpdate: () => (b.textContent = Math.round(o.v) + suf) });
      });
      const steps = $$("[data-dash-steps] li", dash);
      if (reduce) { steps.forEach((s) => s.classList.add("on")); return; }
      let i = 1; const n = steps.length + 2;
      setInterval(() => { const c = i % n; steps.forEach((s, k) => s.classList.toggle("on", k < c)); i++; }, 900);
    });
    const stage = $(".dash__stage", dash);
    if (!reduce && stage && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      dash.addEventListener("mousemove", (e) => {
        const r = dash.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        stage.style.transform = `rotateX(${10 - y * 10}deg) rotateY(${-16 + x * 16}deg) rotateZ(1deg)`;
      });
      dash.addEventListener("mouseleave", () => (stage.style.transform = ""));
    }
  });


  /* ---------- v12: hero headline reveal ---------- */
  const xLines = $$(".x-h1 .ln > span");
  if (xLines.length && hasGSAP && !reduce) {
    gsap.from(xLines, { yPercent: 110, rotate: 2, duration: 0.95, ease: "power4.out", stagger: 0.11 });
    gsap.from(".x-hero__kicker, .x-hero__lead, .x-hero__cta, .x-hero__trust", { opacity: 0, y: 14, duration: 0.5, ease: "power3.out", stagger: 0.04, delay: 0.12 });
    gsap.from(".x-hero__profile", { opacity: 0, scale: 0.96, duration: 0.7, ease: "power3.out", delay: 0.05 });
    gsap.from(".x-hero__services li", { opacity: 0, y: 10, duration: 0.4, ease: "power3.out", stagger: 0.05, delay: 0.2 });
  }

  /* ---------- v12: how our solutions work together ---------- */
  $$("[data-together]").forEach((root) => {
    const btns = $$("[data-stage]", root), panels = $$("[data-stage-panel]", root), line = $(".x-together__line i", root);
    let i = 0, timer = null;
    const show = (k, focus) => {
      i = k; btns.forEach((b, n) => b.setAttribute("aria-selected", String(n === k)));
      panels.forEach((pn, n) => (pn.hidden = n !== k));
      if (line) line.style.setProperty("--p", (k / (btns.length - 1)) * 100 + "%");
      if (focus) btns[k].focus();
    };
    btns.forEach((b, n) => {
      b.addEventListener("click", () => { clearInterval(timer); show(n); track("together_stage"); });
      b.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); clearInterval(timer); show((i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length, true); } });
    });
    show(0);
    if (!reduce) inView(root, () => { timer = setInterval(() => show((i + 1) % btns.length), 4200); });
  });

  /* ---------- v14: animated network behind the hero (connected systems) ---------- */
  $$(".x-hero").forEach((hero) => {
    const cv = document.createElement("canvas"); cv.className = "x-hero__net"; cv.setAttribute("aria-hidden", "true"); hero.prepend(cv);
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let W = 0, H = 0, pts = [], run = true, raf = 0, mx = -999, my = -999;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = () => { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, Math.max(26, (W * H) / 26000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: 1.2 + Math.random() * 1.6 })); };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20; }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(109,74,255,${(1 - d / 130) * 0.16})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      for (const p of pts) { const near = Math.hypot(p.x - mx, p.y - my) < 140; ctx.fillStyle = near ? "rgba(109,74,255,.75)" : "rgba(109,74,255,.32)"; ctx.beginPath(); ctx.arc(p.x, p.y, near ? p.r + 1.2 : p.r, 0, Math.PI * 2); ctx.fill(); }
    };
    const loop = () => { draw(); if (run && !reduce) raf = requestAnimationFrame(loop); };
    size(); draw();
    if (!reduce) {
      new IntersectionObserver((es) => es.forEach((en) => { run = en.isIntersecting && !document.hidden; cancelAnimationFrame(raf); if (run) loop(); })).observe(hero);
      document.addEventListener("visibilitychange", () => { run = !document.hidden; cancelAnimationFrame(raf); if (run) loop(); });
      hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
      hero.addEventListener("pointerleave", () => { mx = my = -999; });
    }
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(); }, 200); });
  });

  /* ---------- v14: promotion countdown (Black Friday → Cyber Monday), hides itself afterwards ---------- */
  $$("[data-promo]").forEach((el) => {
    const t = (k) => new Date(el.dataset[k]).getTime();
    const start = t("start"), bf = t("bf"), end = t("end");
    const lab = $("[data-cd-label]", el), cells = { d: $('[data-cd="d"]', el), h: $('[data-cd="h"]', el), m: $('[data-cd="m"]', el), s: $('[data-cd="s"]', el) };
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = Date.now();
      if (now >= end || now < start) { el.hidden = true; return false; }
      const target = now < bf ? bf : end;
      if (lab) lab.textContent = now < bf ? "Black Friday starts in" : "Cyber Monday deals end in";
      let s = Math.max(0, Math.floor((target - now) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
      cells.d.textContent = pad(d); cells.h.textContent = pad(h); cells.m.textContent = pad(m); cells.s.textContent = pad(s);
      return true;
    };
    if (tick()) setInterval(tick, 1000);
  });

  /* ---------- v14: Insights series filter + search ---------- */
  $$("[data-insights]").forEach((root) => {
    const q = $("[data-ins-search]"), chips = $$("[data-sf]"), feat = $("[data-ins-featured]"), empty = $("[data-ins-empty]", root);
    let series = (location.hash || "").slice(1);
    if (!chips.some((c) => c.dataset.sf === series)) series = "";
    const apply = () => {
      const term = (q ? q.value : "").trim().toLowerCase(); let shown = 0;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.sf === series)));
      $$("[data-series-block]", root).forEach((sec) => {
        let n = 0;
        $$(".x-post", sec).forEach((p) => { const okT = !term || term.split(/\s+/).every((w) => p.dataset.text.includes(w)); p.hidden = !okT; if (okT) n++; });
        sec.hidden = (series && sec.dataset.seriesBlock !== series) || n === 0; if (!sec.hidden) shown += n;
      });
      if (feat) feat.hidden = !!(term || series);
      if (empty) empty.hidden = shown > 0;
    };
    chips.forEach((c) => c.addEventListener("click", () => { series = c.dataset.sf; history.replaceState(null, "", series ? "#" + series : location.pathname); apply(); if (series) root.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }));
    if (q) q.addEventListener("input", apply);
    addEventListener("hashchange", () => { const h = location.hash.slice(1); series = chips.some((c) => c.dataset.sf === h) ? h : ""; apply(); });
    apply();
  });

  /* ---------- v15: no lone card on the last row of a card grid ---------- */
  (function () {
    const SKIP = ".x-head, .x-toolwall, .x-toolgrp__list, form, .x-form, .bento, .gallery, .gallery__grid, .x-hero__grid, .x-split, .x-wp, .x-book, .x-trust, .x-promo__box, .x-news, .x-certs, .x-series__head, .footer__grid, .x-thanks__steps, .tg, .ad__flow, .svc-tiles, .fw__grid, .cways, .pwall, .art-done, .ld, .ld__steps, .fp, .fp__panel, .of__list, .pw__grid";
    const grids = $$("main *").filter((g) => { if (g.closest(SKIP)) return false; const cs = getComputedStyle(g); return cs.display === "grid" && g.children.length >= 3; });
    const fix = () => grids.forEach((g) => {
      const kids = [...g.children].filter((k) => getComputedStyle(k).display !== "none" && !k.hidden);
      kids.forEach((k) => { if (k.dataset.orphan) { k.style.gridColumn = ""; delete k.dataset.orphan; } });
      const cols = getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length;
      if (cols > 1 && kids.length % cols === 1) { const last = kids[kids.length - 1]; last.style.gridColumn = "1 / -1"; last.dataset.orphan = "1"; }
    });
    fix(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fix, 150); });
    document.addEventListener("click", (e) => { if (e.target.closest("[data-sf], [data-g], .pf-tools, .gallery__more")) setTimeout(fix, 60); });
    document.addEventListener("input", (e) => { if (e.target.closest("[data-ins-search], .pf-tools")) setTimeout(fix, 60); });
    window.fcFixGrids = fix;
  })();
  /* ---------- Range outputs ---------- */
  $$("input[type=range]").forEach((r) => {
    const out = $(`[data-o="${r.name}"]`, r.closest("[data-cost],[data-roi],[data-score],[data-play]") || document);
    const PCT = ["uplift", "aovup", "lift", "fast", "close"];
    const show = () => { if (out) out.textContent = PCT.indexOf(r.name) > -1 ? r.value + "%" : Number(r.value).toLocaleString("en-US"); };
    r.addEventListener("input", show); show();
  });

  /* ---------- 1. Project cost calculator ---------- */
  // Floors kept deliberately low. A small team with a small budget should see a
  // number they can say yes to, and scope up later, rather than close the tab.
  const BASE = { setup: [150, 1800, "CRM Setup & Automation", 3], capture: [120, 1200, "Lead Capture & Integration", 3], relaunch: [120, 1500, "Old Lead Reactivation", 3],
    automation: [80, 1200, "SMS, Email & Follow-up", 2], audit: [0, 250, "Lead Leak Audit", 1], manage: [60, 400, "Care Plan", 0] };
  const EXTRA = { design: [180, 900, "Custom pipeline design"], upload: [90, 450, "Data import & field mapping"], portals: [90, 450, "Portal lead connections"], migration: [200, 900, "CRM migration"], ai: [200, 900, "AI lead qualification"], followups: [80, 350, "SMS & email sequences"] };
  $$("[data-cost]").forEach((root) => {
    const f = { elements: {} }; $$("input,select", root).forEach((i) => { if (i.name && i.type !== "radio" && i.type !== "checkbox") f.elements[i.name] = i; });
    const round = (v) => Math.max(0, Math.round(v / 25) * 25);
    function calc(ev) {
      const t = radio(root, "ptype") || "store", b = BASE[t], rows = [];
      let lo = b[0], hi = b[1];
      rows.push([$$(`input[name=ptype]`, root).find((i) => i.checked).nextElementSibling.textContent, money(b[0]) + " - " + money(b[1])]);
      const p = val(f, "products");
      if (t !== "automation") { const pl = p > 250 ? [250, 900] : p > 50 ? [80, 350] : [0, 0]; if (pl[1]) { lo += pl[0]; hi += pl[1]; rows.push([p.toLocaleString() + " contacts in the CRM", "+" + money(pl[0]) + " to " + money(pl[1])]); } }
      const ints = val(f, "integrations"), flows = val(f, "workflows");
      if (ints) { lo += ints * 60; hi += ints * 280; rows.push([ints + " integration" + (ints > 1 ? "s" : ""), "+" + money(ints * 60) + " to " + money(ints * 280)]); }
      if (flows) { lo += flows * 60; hi += flows * 240; rows.push([flows + " automated workflow" + (flows > 1 ? "s" : ""), "+" + money(flows * 60) + " to " + money(flows * 240)]); }
      checked(root, "extras").forEach((x) => { lo += EXTRA[x][0]; hi += EXTRA[x][1]; rows.push([EXTRA[x][2], "+" + money(EXTRA[x][0]) + " - " + money(EXTRA[x][1])]); });
      if (radio(root, "speed") === "rush") { lo *= 1.25; hi *= 1.25; rows.push(["Rush timeline", "+25%"]); }
      lo = round(lo); hi = round(hi);
      $("[data-out=range]", root).textContent = money(lo) + " - " + money(hi) + (t === "manage" ? " /month" : "");
      $("[data-out=per]", root).textContent = t === "manage" ? "Monthly, cancel any time" : "One-off project";
      $("[data-out=rows]", root).innerHTML = rows.map((r) => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("");
      const summary = `Project cost estimate: ${money(lo)} - ${money(hi)}${t === "manage" ? " per month" : ""}\n` + rows.map((r) => `• ${r[0]}: ${r[1]}`).join("\n") + `\nPlatform: ${f.elements.platform.value}`;
      const q = $("[data-quote]", root); q.href = `/contact/?service=${encodeURIComponent(b[2])}#form`;
      q.onclick = () => { try { sessionStorage.setItem("fc-prefill", summary); } catch (_) {} };
      if (ev) track("tool_cost_calculator");
    }
    root.addEventListener("input", calc); root.addEventListener("change", calc); calc();
  });

  /* ---------- 2. Lead leak calculator (real estate: your own numbers only) ---------- */
  $$("[data-roi]").forEach((root) => {
    const f = { elements: {} }; $$("input,select", root).forEach((i) => { if (i.name) f.elements[i.name] = i; });
    const n0 = (v) => Math.round(v).toLocaleString("en-US");
    function calc(ev) {
      const leads = val(f, "leads"), fast = Math.min(100, val(f, "fast")) / 100, close = Math.min(100, val(f, "close")) / 100;
      const comm = val(f, "comm"), db = val(f, "db"), lift = val(f, "lift") / 100, react = val(f, "react");
      const slow = leads * (1 - fast);                       // leads with no reply inside 5 minutes
      const dealsNow = leads * close, revNow = dealsNow * comm;
      const closeUp = Math.min(1, close * (1 + lift));        // their own assumed improvement
      const dealsUp = leads * closeUp, revUp = dealsUp * comm;
      const gain = revUp - revNow;
      const reDeals = react;                                 // deals you expect from one reactivation campaign
      const reRev = reDeals * comm;
      $("[data-out=now]", root).textContent = money(gain * 12 + reRev);
      $("[data-out=rows]", root).innerHTML = [
        ["Leads per month", n0(leads)],
        ["No reply inside 5 minutes", n0(slow) + " per month"],
        ["Deals per month today", dealsNow.toFixed(1)],
        ["Revenue per month today", money(revNow)],
        ["Deals per month at your assumed close rate", dealsUp.toFixed(1)],
        ["Extra deals per month", (dealsUp - dealsNow).toFixed(1)],
        ["Extra revenue per month", (gain >= 0 ? "+" : "") + money(gain)],
        ["Extra revenue per year", (gain >= 0 ? "+" : "") + money(gain * 12)],
        ["Old leads in the database", n0(db)],
        ["Deals you expect from one reactivation campaign", n0(reDeals) + " (" + money(reRev) + ")"]
      ].map((r) => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("");
      if (ev) track("tool_lead_leak_calculator");
    }
    root.addEventListener("input", calc); root.addEventListener("change", calc); calc();
  });

  /* ---------- 2b. CRM health scorecard ---------- */
  const SCORE_Q = [
    ["capture", "Every lead source drops straight into one CRM"],
    ["speed", "A new lead gets an automatic first reply within 5 minutes"],
    ["owner", "Every lead has one named owner from the moment it arrives"],
    ["source", "The lead source is recorded on every record"],
    ["nurture", "Follow-up keeps running past the first week until the lead replies"],
    ["dupes", "Duplicates are merged and fields and tags are consistent"],
    ["optin", "Marketing consent and opt-outs are tracked on the record"],
    ["revive", "Old leads are re-contacted on a schedule, not ad hoc"],
    ["report", "You can see which source produces deals, not only leads"],
    ["docs", "The workflows are documented so the team can maintain them"]
  ];
  $$("[data-score]").forEach((root) => {
    const list = $("[data-score-list]", root);
    if (list && !list.children.length) {
      list.innerHTML = SCORE_Q.map(([k, q], i) =>
        `<div class="fx-field">${esc(q)}<div class="seg" role="group">` +
        `<label><input type="radio" name="q_${k}" value="2"><span>Yes</span></label>` +
        `<label><input type="radio" name="q_${k}" value="1"><span>Partly</span></label>` +
        `<label><input type="radio" name="q_${k}" value="0" checked><span>No</span></label>` +
        `</div></div>`).join("");
    }
    function calc(ev) {
      let got = 0; const weak = [];
      SCORE_Q.forEach(([k, q]) => {
        const picked = $(`input[name="q_${k}"]:checked`, root);
        const v = picked ? Number(picked.value) : 0;
        got += v; if (v < 2) weak.push(q);
      });
      const pct = Math.round((got / (SCORE_Q.length * 2)) * 100);
      const band = pct >= 80 ? "Healthy" : pct >= 55 ? "Workable" : pct >= 30 ? "Leaking" : "Starting from scratch";
      $("[data-out=now]", root).textContent = pct + " / 100";
      $("[data-out=per]", root).textContent = band;
      $("[data-out=rows]", root).innerHTML =
        [["Where that puts you", band],
         ["Fully in place", (SCORE_Q.length - weak.length) + " of " + SCORE_Q.length + " checks"],
         ["Needs work", weak.length + " of " + SCORE_Q.length + " checks"]]
          .map((r) => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("") +
        (weak.length ? `<div><span>Fix first</span><b>${esc(weak.slice(0, 3).join("; "))}</b></div>` : "");
      if (ev) track("tool_crm_scorecard");
    }
    root.addEventListener("input", calc); root.addEventListener("change", calc); calc();
  });

  /* ---------- 3. Project brief generator (sends to the CRM as form "brief") ---------- */
  $$("[data-wizard]").forEach((root) => {
    const form = $("form", root), steps = $$(".wiz__step", root), prev = $("[data-prev]", root), next = $("[data-next]", root), bar = $(".wiz__bar i", root), count = $("[data-wiz-count]", root);
    let at = 0, sid = (crypto.randomUUID ? crypto.randomUUID() : "b" + Date.now().toString(36) + Math.random().toString(36).slice(2)), busy = false;
    const v = (n) => (form.elements[n] && form.elements[n].value || "").trim();
    function brief() {
      const feats = checked(form, "features");
      return [`PROJECT BRIEF · Royalcrown LeadPilot`, ``, `Goal: ${radio(form, "goal")}`, `Business stage: ${radio(form, "stage")}`, `Main area: ${radio(form, "service")}`,
        `Platform: ${v("platform") || "Not specified"}`, `Contacts in the CRM: ${v("products") || "Not specified"}`, ``, `Must-haves:`, ...(feats.length ? feats.map((x) => `• ${x}`) : ["• Not specified"]),
        ``, `Notes: ${v("notes") || "-"}`, ``, `Ideal start: ${v("start_date") || "Not specified"}`, `Budget: ${v("budget") || "Not specified"}`].join("\n");
    }
    function show(i) {
      at = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach((s, k) => (s.hidden = k !== at));
      prev.hidden = at === 0; next.hidden = at === steps.length - 1;
      bar.style.setProperty("--p", ((at + 1) / steps.length) * 100 + "%"); bar.style.width = ((at + 1) / steps.length) * 100 + "%";
      count.textContent = `Step ${at + 1} of ${steps.length}`;
      if (at === steps.length - 1) { $("[data-brief-out]", root).textContent = brief(); track("tool_brief_generator"); }
      const first = $("input,select,textarea", steps[at]); if (first && at > 0) first.focus({ preventScroll: true });
    }
    next.addEventListener("click", () => show(at + 1)); prev.addEventListener("click", () => show(at - 1));
    $("[data-copy]", root).addEventListener("click", async (e) => { try { await navigator.clipboard.writeText(brief()); e.target.textContent = "Copied ✓"; } catch (_) { e.target.textContent = "Select the text to copy"; } });
    $("[data-download]", root).addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([brief()], { type: "text/plain" })); a.download = "royalcrown-leadpilot-brief.txt"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); if (busy) return;
      const st = $(".form__status", form), btn = $("button[type=submit]", form);
      const email = form.elements.email;
      email.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) || !email.value.trim() ? "" : "Please enter a valid email address");
      if (!form.elements.name.checkValidity() || !email.checkValidity()) { (form.elements.name.checkValidity() ? email : form.elements.name).reportValidity(); return; }
      let site = v("website"); if (site && !/^https?:\/\//i.test(site)) site = "https://" + site;
      busy = true; const label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Sending…'; st.className = "form__status"; st.textContent = "Sending your brief…";
      try {
        const data = await window.fcSubmitLead({ pairs: [["form_name", "brief"], ["website_hp", v("website_hp")], ["name", v("name")], ["email", v("email")], ["company", v("company")], ["website", site],
          ["platform", v("platform")], ["service", radio(form, "service")], ["budget", v("budget")], ["start_date", v("start_date")], ["goal", radio(form, "goal")], ["business_stage", radio(form, "stage")],
          ["products", v("products")], ["message", brief()], ["submission_id", sid]] });
        steps[at].innerHTML = window.fcThanks ? window.fcThanks(data, { name: v("name"), email: v("email") }).replace("Your inquiry has been received", "Your brief has been received") : `<div class="form__thanks" role="status" tabindex="-1"><p><b>Thank you. Your brief has been received.</b></p><p>Your reference is <b class="form__ref">${esc(data.reference)}</b>.</p></div>`;
        prev.hidden = true; const t = $(".form__thanks", root); t && t.focus({ preventScroll: true });
        document.dispatchEvent(new CustomEvent("fc:sent", { detail: { form: "brief", reference: data.reference } }));
      } catch (err) {
        st.className = "form__status err"; st.innerHTML = (err.code === "rate_limited" ? "I've received several inquiries from this email recently. Please wait a few minutes." : err.code === "network" ? "I couldn't reach the server. Check your connection and try again; your brief is still here." : "Your brief wasn't sent. Please try again.") + ` You can also email <a href="mailto:${S.email}">${S.email}</a>.`;
        btn.disabled = false; btn.innerHTML = label; busy = false;
      }
    });
    show(0);
  });

  /* ---------- 4. Automation playground (demo: nothing is sent) ---------- */
  const FLOWS = {
    order: { t: "\ud83d\udce9 A new lead arrives", a: [["\ud83d\uddc2\ufe0f", "Create the lead in your CRM", "With source, tags and full details"], ["\u26a1", "Send an instant first reply", "By text and email, inside a minute"], ["\ud83c\udfaf", "Assign it to the right agent", "Round-robin or by area and price band"], ["\u23f0", "Create a follow-up task", "Due in 15 minutes, not tomorrow"], ["\ud83d\udd14", "Escalate if nobody responds", "So it never sits unanswered"]] },
    cart: { t: "\ud83d\udc40 A lead goes quiet", a: [["\u23f1\ufe0f", "Wait two days", "Gives them room to reply"], ["\ud83d\udcac", "Send a short check-in text", "Referencing what they looked at"], ["\ud83d\udd01", "Keep the sequence running for months", "Most buyers take far longer than two touches"], ["\ud83c\udff7\ufe0f", "Tag them for long-term nurture", "Stops the moment they reply"]] },
    lead: { t: "\ud83c\udfe0 A showing is requested", a: [["\ud83d\udcc5", "Offer available times", "Straight from the agent's calendar"], ["\u2705", "Confirm the booking", "With the address and directions"], ["\ud83d\udd14", "Notify the agent", "With everything the lead has told us"], ["\u23f0", "Send a reminder the day before", "Cuts no-shows"]] },
    stock: { t: "\ud83d\udcc9 Old leads go stale", a: [["\ud83d\udd0e", "Segment by age, source and last contact", "Find who is worth working"], ["\ud83d\udcac", "Run a reactivation sequence", "Across text and email"], ["\ud83d\udccb", "Hand replies to an agent fast", "While the interest is live"]] },
    delivered: { t: "\ud83c\udf89 A deal closes", a: [["\ud83d\udcd8", "Send the next-steps guide", "Fewer questions after closing"], ["\u2b50", "Ask for a review", "At the right moment"], ["\ud83c\udf81", "Start the long-term stay-in-touch plan", "Referrals come from here"]] }
  };

  $$("[data-play]").forEach((root) => {
    const tw = $("[data-triggers]", root), aw = $("[data-actions]", root), nodes = $("[data-nodes]", root), runBtn = $("[data-run]", root);
    tw.innerHTML = Object.entries(FLOWS).map(([k, f], i) => `<label><input type="radio" name="trigger" value="${k}"${i ? "" : " checked"}><span>${window.fcEmo ? fcEmo(esc(f.t)) : esc(f.t)}</span></label>`).join("");
    let timers = [];
    function drawActions() {
      const f = FLOWS[radio(root, "trigger")];
      aw.innerHTML = f.a.map((a, i) => `<label><input type="checkbox" name="action" value="${i}" checked><span>${window.fcEmo ? fcEmo(esc(a[0] + " " + a[1])) : esc(a[0] + " " + a[1])}</span></label>`).join("");
      draw(false);
    }
    function draw(run) {
      timers.forEach(clearTimeout); timers = [];
      const f = FLOWS[radio(root, "trigger")], picks = checked(root, "action").map(Number);
      const list = [["⚡", f.t.replace(/^\S+\s/, ""), "Trigger"]].concat(picks.map((i) => f.a[i]));
      nodes.innerHTML = list.map((n, i) => (i ? '<div class="plink"></div>' : "") + `<div class="pnode"><i aria-hidden="true">${window.fcEmo ? fcEmo(n[0]) : n[0]}</i><span><b>${esc(n[1])}</b><small>${esc(n[2])}</small></span><span class="pnode__t">${i ? "+" + i * 2 + "s" : "start"}</span></div>`).join("");
      const vol = +$("[name=volume]", root).value, mins = +$("[name=minutes]", root).value, hours = (vol * picks.length * mins) / 60;
      $("[data-o=steps]", root).textContent = picks.length;
      $("[data-o=saved]", root).textContent = (hours >= 10 ? Math.round(hours) : hours.toFixed(1)) + " hours/month";
      const ns = $$(".pnode", nodes), ls = $$(".plink", nodes);
      if (!run || reduce) { ns.forEach((n) => n.classList.add("is-done")); ls.forEach((l) => l.classList.add("is-done")); return; }
      ns.forEach((n, i) => timers.push(setTimeout(() => { ns.forEach((x) => x.classList.remove("is-run")); n.classList.add("is-run", "is-done"); if (ls[i - 1]) ls[i - 1].classList.add("is-done"); }, i * 650)));
      timers.push(setTimeout(() => ns.forEach((x) => x.classList.remove("is-run")), ns.length * 650));
      track("tool_automation_playground");
    }
    tw.addEventListener("change", drawActions); aw.addEventListener("change", () => draw(false));
    $$("input[type=range]", root).forEach((r) => r.addEventListener("input", () => draw(false)));
    runBtn.addEventListener("click", () => draw(true));
    drawActions();
  });

  /* ---------- 5. Delivery timeline ---------- */
  const PHASES = { setup: [["Discovery & strategy", 0.5], ["Pipeline & stage design", 0.5], ["CRM configuration", 1], ["Lead sources & field mapping", 1.5], ["Follow-up sequences & integrations", 0.5], ["Testing", 0.5], ["Go live", 0.25]],
    capture: [["Discovery & source review", 1], ["Lead source connections", 0.75], ["Routing & assignment rules", 1.25], ["Speed-to-lead automation", 0.5], ["Testing", 0.5], ["Go live", 0.25]],
    relaunch: [["Database health check", 0.5], ["Segmentation & clean-up", 1.25], ["Reactivation sequences", 0.75], ["Deliverability & opt-out checks", 0.5], ["Testing", 0.5], ["Launch", 0.25]],
    automation: [["Process mapping", 0.5], ["Workflow build", 1], ["Connections & testing", 0.5], ["Handover & documentation", 0.25]],
    audit: [["Lead journey review", 0.5], ["Priority fixes", 1], ["Re-test", 0.25]] };
  $$("[data-timeline]").forEach((root) => {
    function calc(ev) {
      const t = radio(root, "ptype") || "setup", c = { ready: 1, partly: 1.2, none: 1.45 }[radio(root, "content")] || 1.2, fb = { fast: 0.9, normal: 1, slow: 1.3 }[radio(root, "feedback")] || 1;
      let start = 0; const rows = PHASES[t].map(([n, w], i) => { const ww = Math.max(0.25, w * (i === 0 ? 1 : c * fb)); const r = { n, s: start, w: ww }; start += ww * (i > 0 && i < PHASES[t].length - 1 ? 0.85 : 1); return r; });
      const total = Math.max(...rows.map((r) => r.s + r.w)), weeks = Math.ceil(total * 2) / 2;
      const launch = new Date(Date.now() + weeks * 7 * 86400000).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
      $("[data-out=summary]", root).innerHTML = `About <b>${weeks} weeks</b> from kick-off. Starting this week, you could launch around <b>${launch}</b>.`;
      $("[data-out=axis]", root).innerHTML = Array.from({ length: Math.ceil(total) + 1 }, (_, i) => `<span>Wk ${i}</span>`).join("");
      $("[data-out=gantt]", root).innerHTML = rows.map((r, i) => `<div class="gantt__row"><b>${esc(r.n)}</b><div class="gantt__track"><span class="gantt__bar" style="--s:${(r.s / Math.ceil(total)) * 100}%;--w:${Math.max(6, (r.w / Math.ceil(total)) * 100)}%;--i:${i}">${r.w < 1 ? Math.round(r.w * 7) + " days" : r.w + " wk"}</span></div></div>`).join("");
      const q = $("[data-quote]", root); q.onclick = () => { try { sessionStorage.setItem("fc-prefill", `Timeline estimate: about ${weeks} weeks (${t}). Content: ${radio(root, "content")}, feedback: ${radio(root, "feedback")}.`); } catch (_) {} };
      if (ev) track("tool_delivery_timeline");
    }
    root.addEventListener("change", calc); calc();
  });

  /* ---------- Compare packages: highlight + "which package fits?" ---------- */
  $$(".cmp-pick").forEach((c) => c.addEventListener("change", () => c.closest("tr").classList.toggle("is-hl", c.checked)));
  $$("[data-fit]").forEach((root) => {
    const out = $("[data-fit-out]", root);
    const calc = () => {
      const has = radio(root, "has"), need = radio(root, "need");
      const pick = has === "no" ? "Speed-to-Lead Launch" : { sell: "Lead Capture & Integration", time: "Follow-up Automation", volume: "Complete CRM Build", care: "Care Plan" }[need] || "Follow-up Automation";
      out.innerHTML = `I'd suggest <b>${pick}</b>. <a href="/contact/?package=${encodeURIComponent(pick)}#form">Request a project quote for ${pick} →</a>`;
      $$(".cmp thead th").forEach((th) => th.style.color = th.textContent === pick ? "var(--accent)" : "");
    };
    root.addEventListener("change", calc); calc();
  });

  /* ---------- Checklists: live progress ---------- */
  $$("[data-checklist]").forEach((root) => {
    const total = +root.dataset.total, out = $("[data-check-count]", root);
    root.addEventListener("change", () => { out.textContent = `${$$("input:checked", root).length} of ${total}`; });
  });

  /* ---------- Contact form prefill from tools ---------- */
  (function prefill() {
    let txt = ""; try { txt = sessionStorage.getItem("fc-prefill") || ""; } catch (_) {}
    const msg = $("#f-msg"); if (!txt || !msg) return;
    if (!msg.value.trim()) msg.value = txt + "\n\n";
    try { sessionStorage.removeItem("fc-prefill"); } catch (_) {}
  })();

  /* ---------- Newsletter (double opt-in, saved in the CRM) ---------- */
  $$("[data-newsletter]").forEach((form) => {
    let busy = false; const sid = crypto.randomUUID ? crypto.randomUUID() : "n" + Date.now().toString(36) + Math.random().toString(36).slice(2);
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); if (busy) return;
      const st = $(".form__status", form), btn = $("button[type=submit]", form), email = form.elements.email;
      email.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? "" : "Please enter a valid email address");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      busy = true; btn.disabled = true; const label = btn.textContent; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Subscribing…';
      try {
        let data;
        try { data = await window.fcSubmitLead({ pairs: [["form_name", "newsletter"], ["website_hp", form.elements.website_hp.value], ["email", email.value.trim()], ["name", form.elements.name.value.trim()], ["consent", "yes"], ["submission_id", sid]] }); }
        catch (err) {
          // An older CRM script (before 2.2) doesn't know the newsletter form: save the signup as a contact lead instead, so it is never lost.
          if (err.code !== "validation" || !(err.fields || []).includes("message")) throw err;
          data = await window.fcSubmitLead({ pairs: [["form_name", "contact"], ["website_hp", form.elements.website_hp.value], ["email", email.value.trim()], ["name", form.elements.name.value.trim() || "Newsletter subscriber"],
            ["service", "Newsletter signup"], ["message", "Newsletter signup from " + location.pathname + " (consent given)."], ["submission_id", sid + "-nl"]] });
          data.legacy = true;
        }
        form.innerHTML = `<div class="form__thanks x-thanks x-thanks--sm" role="status"><span class="x-thanks__check" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><h3>${data.already ? "You're already subscribed. Thank you!" : data.pending ? "Almost done: check your inbox." : data.legacy ? "You're on the list. Thank you!" : "Thank you for subscribing!"}</h3><p>${data.already ? "There's nothing else to do." : data.pending ? "I've sent a confirmation link to <b>" + esc(email.value.trim()) + "</b>. Click it to start receiving the newsletter." : data.legacy ? "I've saved your email. You'll receive the next issue of the newsletter." : "You're in. A welcome email is on its way to <b>" + esc(email.value.trim()) + "</b>."}</p></div>`;
        track("newsletter_signup");
      } catch (err) {
        st.className = "form__status err"; st.textContent = err.code === "network" ? "I couldn't reach the server. Please try again." : "That didn't work. Please try again in a moment.";
        btn.disabled = false; btn.textContent = label; busy = false;
      }
    });
  });

  /* ---------- Section motion: subtle depth on scroll ---------- */
  if (hasGSAP && window.ScrollTrigger && !reduce) {
    $$(".bento > *, .pillars--bento > *").forEach((el, i) => gsap.from(el, { y: 40, opacity: 0, rotateX: 6, transformPerspective: 900, duration: 0.9, ease: "power3.out", delay: (i % 3) * 0.06, scrollTrigger: { trigger: el, start: "top 90%" } }));
    $$(".gantt").forEach((g) => ScrollTrigger.create({ trigger: g, start: "top 85%", once: true, onEnter: () => g.classList.add("is-on") }));
  }
})();
