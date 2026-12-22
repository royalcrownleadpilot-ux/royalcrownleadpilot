/* =====================================================================
   Royalcrown LeadPilot live content (v24)
   The "Website …" tabs in your Google Sheet control parts of this site:
   settings, announcement bar, availability badge, portfolio, certificates,
   prices, reviews and blog posts. This file loads that content from the
   Apps Script web app (SITE.leadEndpoint) and applies it.

   Safe by design:
   - the built-in content shows first, so the page never waits for Google;
   - the last copy is remembered in the browser, so repeat visits show your
     latest content instantly, even if Google is slow or offline;
   - everything is inserted as text or checked links (no HTML from the sheet,
     except blog posts, which the script converts from Google Docs safely).
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SITE || (window.SITE = {});
  const EP = S.leadEndpoint || "";
  const KEY = "rcl-content-v1";
  const ORIG = { socials: Object.assign({}, S.socials || {}), whatsapp: S.whatsapp || "", email: S.email || "", booking: S.bookingUrl || "" };
  const DEFAULT_REPLY = "less than 1 hour";
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const yes = (v) => /^(yes|y|true|1|on|show)$/i.test(String(v || "").trim());
  const safeUrl = (u) => { const s = String(u || "").trim(); return /^(https:\/\/|\/(?!\/)|mailto:|#)/i.test(s) ? s : ""; };
  // images from this site are used as local paths, so they work on any domain and preview
  const local = (u) => { const s = safeUrl(u); const m = s.match(/^https:\/\/[^/]*royalcrownleadpilot[^/]*\.netlify\.app(\/assets\/.*)$/); return m ? m[1] : s; };
  const store = {
    get() { try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && o.data && Date.now() - o.at < 30 * 864e5 ? o.data : null; } catch (e) { return null; } },
    set(d) { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: d })); } catch (e) {} }
  };

  /* ---------- 1. data the other scripts read (applied before they run) ---------- */
  function applyData(d) {
    const st = d.settings || {};
    if (Array.isArray(d.portfolio) && d.portfolio.length) S.projects = d.portfolio.map((p) => Object.assign({}, p, { image: local(p.image) })).filter((p) => p.image && p.title);
    if (Array.isArray(d.reviews) && d.reviews.length) S.reviews = d.reviews.map((r) => Object.assign({}, r, { shot: local(r.shot) }));
    S.socials = S.socials || {};
    ["linkedin", "facebook", "instagram", "upwork", "tiktok"].forEach((k) => { if (k in st) S.socials[k] = safeUrl(st[k]); });
    if (/^\d{7,15}$/.test(String(st.whatsapp || "").replace(/\D/g, ""))) S.whatsapp = String(st.whatsapp).replace(/\D/g, "");
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.email || "")) S.email = st.email.trim();
    if (safeUrl(st.booking_link)) S.bookingUrl = safeUrl(st.booking_link);
  }
  const cached = store.get();
  if (cached) applyData(cached);
  window.FC_CONTENT = cached;

  /* ---------- 2. page updates ---------- */
  function textWalk(fn) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentNode && /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fn);
  }
  let replyNow = DEFAULT_REPLY;
  function replyTime(v) {
    v = String(v || "").trim(); if (!v || v === replyNow) return;
    const re = new RegExp("(" + replyNow.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "|under 1 hour)", "gi");
    textWalk((n) => { if (re.test(n.nodeValue)) { re.lastIndex = 0; n.nodeValue = n.nodeValue.replace(re, v); } re.lastIndex = 0; });
    document.querySelectorAll("[aria-label]").forEach((el) => { const a = el.getAttribute("aria-label"); if (re.test(a)) el.setAttribute("aria-label", a.replace(re, v)); re.lastIndex = 0; });
    const h = v.match(/(\d+)\s*(?:hours?|hrs?|h)\b/i), stat = document.querySelector('.x-num[href="/contact/"]');
    if (stat) { const n = stat.querySelector("[data-count]"), label = stat.querySelector("b + span");
      if (h && n) { n.dataset.count = h[1]; n.textContent = h[1]; }
      if (label) label.textContent = "Reply time: " + v + ", any day of the week"; }
    replyNow = v;
  }
  function swapLinks(from, to, test) {
    if (!from || from === to) return;
    document.querySelectorAll("a[href]").forEach((a) => { if (test ? test(a.getAttribute("href")) : a.getAttribute("href") === from) { if (to) { a.setAttribute("href", to); a.hidden = false; a.style.display = ""; } else a.style.display = "none"; } });
  }
  function contacts(st) {
    ["linkedin", "facebook", "instagram", "upwork", "tiktok"].forEach((k) => { if (k in st) { swapLinks(ORIG.socials[k], safeUrl(st[k])); ORIG.socials[k] = safeUrl(st[k]) || ORIG.socials[k]; } });
    const wa = String(st.whatsapp || "").replace(/\D/g, "");
    if (/^\d{7,15}$/.test(wa) && wa !== ORIG.whatsapp) {
      const old = ORIG.whatsapp;
      document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com"]').forEach((a) => a.setAttribute("href", a.getAttribute("href").replace(old, wa)));
      ORIG.whatsapp = wa;
    }
    const em = String(st.email || "").trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) && em !== ORIG.email) {
      const old = ORIG.email;
      document.querySelectorAll('a[href^="mailto:"]').forEach((a) => a.setAttribute("href", a.getAttribute("href").replace(old, em)));
      textWalk((n) => { if (n.nodeValue.indexOf(old) > -1) n.nodeValue = n.nodeValue.split(old).join(em); });
      ORIG.email = em;
    }
    const bk = safeUrl(st.booking_link);
    if (bk && bk !== ORIG.booking) { swapLinks(ORIG.booking, bk); ORIG.booking = bk; }
  }
  /* ---------- announcement bar: scrolling message at the top of every page ---------- */
  function announcement(st) {
    let bar = document.querySelector(".fc-ann");
    const on = yes(st.announcement_on) && st.announcement_text;
    const id = "fc-ann-x:" + (st.announcement_text || "");
    let closed = false; try { closed = sessionStorage.getItem(id) === "1"; } catch (e) {}
    const drop = () => { if (bar) bar.remove(); document.documentElement.classList.remove("has-ann"); document.documentElement.style.removeProperty("--ann-h"); };
    if (!on || closed) { drop(); return; }
    if (!bar) { bar = document.createElement("div"); bar.className = "fc-ann"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Announcement"); (document.querySelector(".header") || document.body).prepend(bar); }
    const link = safeUrl(st.announcement_link);
    const btn = link ? `<a class="fc-ann__btn" href="${esc(link)}">${esc(st.announcement_button || "Learn more")} →</a>` : "";
    const item = `<span class="fc-ann__item"><span class="fc-ann__dot" aria-hidden="true"></span>${esc(st.announcement_text)}${btn}</span>`;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    bar.innerHTML = `<div class="fc-ann__in">
        <div class="fc-ann__mq${reduce ? " is-static" : ""}"><div class="fc-ann__track">${item.repeat(reduce ? 1 : 4)}</div>${reduce ? "" : `<div class="fc-ann__track" aria-hidden="true">${item.repeat(4)}</div>`}</div>
        <button type="button" class="fc-ann__x" aria-label="Close announcement">×</button></div>`;
    bar.querySelector(".fc-ann__x").addEventListener("click", () => { try { sessionStorage.setItem(id, "1"); } catch (e) {} drop(); });
    document.documentElement.classList.add("has-ann");
    const fit = () => { if (bar.isConnected) document.documentElement.style.setProperty("--ann-h", bar.offsetHeight + "px"); };
    fit(); setTimeout(fit, 400);
    if (!window.__fcAnnFit) { window.__fcAnnFit = 1; addEventListener("resize", () => { const b = document.querySelector(".fc-ann"); if (b) document.documentElement.style.setProperty("--ann-h", b.offsetHeight + "px"); }); }
  }

  /* ---------- timed banner: appears once per visit, for visitors who missed the top bar ---------- */
  function timedBanner(st) {
    if (!yes(st.banner_on) || !st.banner_title) return;
    if (document.querySelector(".fc-pop") || window.__fcPop) return;
    const key = "fc-pop-x:" + String(st.banner_title).slice(0, 40);
    try { if (sessionStorage.getItem(key) === "1") return; } catch (e) {}
    const delay = Math.max(5, Math.min(600, parseInt(st.banner_delay_seconds, 10) || 60)) * 1000;
    /* Three ways in, whichever comes first: the timer, 55% of the page read, or the
       pointer leaving through the top of the window (desktop only, once per visit). */
    const open = () => {
      if (document.querySelector(".chat.is-open") || document.querySelector("dialog[open]")) return;   // never interrupt the chat
      const link = safeUrl(st.banner_link) || "/contact/#form";
      const wrap = document.createElement("div");
      wrap.className = "fc-pop"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-labelledby", "fc-pop-t");
      wrap.innerHTML = `<div class="fc-pop__box" role="document">
          <button type="button" class="fc-pop__x" aria-label="Close this message">×</button>
          ${st.banner_badge ? `<span class="fc-pop__badge">${esc(st.banner_badge)}</span>` : ""}
          <h2 id="fc-pop-t">${esc(st.banner_title)}</h2>
          ${st.banner_text ? `<p>${esc(st.banner_text)}</p>` : ""}
          <div class="fc-pop__cta"><a class="btn btn-lime" href="${esc(link)}">${esc(st.banner_button || "Work With Me")} →</a>
            <button type="button" class="btn btn-ghost fc-pop__later">Maybe later</button></div>
          ${st.banner_note ? `<small class="fc-pop__note">${esc(st.banner_note)}</small>` : ""}
        </div>`;
      document.body.appendChild(wrap);
      const prev = document.activeElement;
      document.documentElement.classList.add("pop-open");
      requestAnimationFrame(() => wrap.classList.add("is-on"));
      const close = () => {
        try { sessionStorage.setItem(key, "1"); } catch (e) {}
        wrap.classList.remove("is-on"); document.documentElement.classList.remove("pop-open");
        setTimeout(() => wrap.remove(), 300);
        removeEventListener("keydown", onKey);
        if (prev && prev.focus) try { prev.focus(); } catch (e) {}
      };
      const focusables = () => Array.from(wrap.querySelectorAll("a[href],button")).filter((x) => !x.disabled);
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        if (e.key !== "Tab") return;
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      addEventListener("keydown", onKey);
      wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
      wrap.querySelector(".fc-pop__x").addEventListener("click", close);
      wrap.querySelector(".fc-pop__later").addEventListener("click", close);
      wrap.querySelector(".fc-pop__cta .btn").focus();
    };
    let fired = false;
    const fire = () => {
      if (fired) return; fired = true;
      removeEventListener("scroll", onScroll); document.removeEventListener("mouseout", onExit);
      clearTimeout(window.__fcPopT); open();
    };
    function onScroll() {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && (scrollY / h) > 0.55) fire();
    }
    function onExit(e) {
      if (e.clientY > 8 || e.relatedTarget) return;
      const t = e.target;
      if (t && t.closest && t.closest("select,input,textarea")) return;
      if (matchMedia("(hover: none)").matches) return;
      fire();
    }
    window.__fcPopT = setTimeout(fire, delay);
    window.__fcPop = window.__fcPopT;
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onExit);
  }

  function availability(st) {
    const txt = String(st.availability_text || "").trim();
    const state = /book|full|closed/i.test(st.availability || "") ? "booked" : /limit|few/i.test(st.availability || "") ? "limited" : "open";
    const spots = [];
    const hero = document.querySelector(".x-hero__intro > div");
    if (hero) spots.push(hero);
    // every inner page carries the pill too, not just contact and booking:
    // a visitor who lands on a service page from search should see the same
    // availability the home page shows.
    const lead = document.querySelector(".x-phero .x-hero__lead");
    if (lead) spots.push(lead);
    spots.forEach((spot) => {
      let b = spot.parentNode.querySelector(":scope > .fc-avail") || spot.querySelector(":scope > .fc-avail");
      if (!txt) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement("span"); b.className = "fc-avail"; if (spot.classList.contains("x-hero__lead")) spot.after(b); else spot.appendChild(b); }
      b.dataset.state = state; b.innerHTML = `<i aria-hidden="true"></i>${esc(txt)}`;
    });
  }
  function offer(st) {
    const of = document.querySelector("#start-here .of"); if (!of) return;
    const h2 = of.querySelector("h2"), span = h2 && h2.querySelector("span");
    if (h2 && st.offer_title) { h2.firstChild.nodeValue = st.offer_title + " "; }
    if (span && "offer_highlight" in st) span.textContent = st.offer_highlight;
    const p = of.querySelector(".of__copy > p"); if (p && st.offer_text) p.textContent = st.offer_text;
    const btn = of.querySelector(".of__cta .btn"); if (btn && st.offer_button && btn.firstChild) btn.firstChild.nodeValue = st.offer_button + " ";
    const flag = of.querySelector(".of__flag"); if (flag && st.offer_flag && flag.lastChild) flag.lastChild.nodeValue = " " + st.offer_flag;
  }
  function prices(list) {
    if (!Array.isArray(list)) return;
    const by = {}; list.forEach((p) => { by[String(p.package || "").trim().toLowerCase()] = p; });
    document.querySelectorAll(".x-pack").forEach((card) => {
      const h = card.querySelector("h3"), p = h && by[h.textContent.trim().toLowerCase()];
      let el = card.querySelector(".x-pack__price");
      if (!p || !p.price) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement("p"); el.className = "x-pack__price"; h.after(el); }
      el.innerHTML = `<b>${esc(p.price)}</b>${p.note ? `<small>${esc(p.note)}</small>` : ""}`;
    });
    document.querySelectorAll("[data-fc-price]").forEach((el) => { const p = by[el.dataset.fcPrice.trim().toLowerCase()]; if (!el.dataset.fcDefault) el.dataset.fcDefault = el.textContent; el.textContent = p && p.price ? p.price + (p.note ? " · " + p.note : "") : el.dataset.fcDefault; });
    const table = document.querySelector("table.cmp");
    if (table) {
      const heads = [...table.querySelectorAll("thead th")].slice(1).map((th) => th.textContent.trim().toLowerCase());
      const row = [...table.querySelectorAll("tbody tr")].find((tr) => /^pricing$/i.test((tr.cells[0] || {}).textContent || ""));
      if (row) heads.forEach((n, i) => { const c = row.cells[i + 1]; if (c) c.textContent = (by[n] && by[n].price) || "Custom quote"; });
    }
  }
  function certificates(list) {
    if (!Array.isArray(list) || !list.length) return;
    document.querySelectorAll(".x-certs--img").forEach((box) => {
      const have = [...box.querySelectorAll("h3")].map((h) => h.textContent.trim()).join("|");
      if (have === list.map((c) => c.title).join("|") && box.querySelectorAll(".x-cert2").length === list.length) return;   // already up to date
      const big = box.classList.contains("x-certs--big");
      box.innerHTML = list.map((c) => {
        const img = local(c.image), valid = esc(c.from) + (c.until ? " - " + esc(c.until) : c.from ? " onwards" : "");
        const lb = img ? `data-lightbox="${esc(img)}" data-title="${esc(c.title)}${c.issuer ? " · " + esc(c.issuer) : ""}" data-desc="${valid ? "Valid " + valid : ""}${c.code ? " · Certification code " + esc(c.code) : ""}" data-alt="${esc(c.title)} certificate" data-nocta` : "";
        return `<article class="x-cert2 is-in">
          ${img ? `<a class="x-cert2__frame" href="${esc(img)}" ${lb} aria-label="View the ${esc(c.title)} certificate full size"><img src="${esc(img)}" alt="${esc(c.title)} certificate${c.issuer ? " issued by " + esc(c.issuer) : ""}" width="570" height="440" loading="lazy"></a>` : ""}
          <div class="x-cert2__body">${c.issuer ? `<span class="x-cert2__issuer">${esc(c.issuer)}</span>` : ""}<h3>${esc(c.title)}</h3>${big && c.description ? `<p class="x-cert2__desc">${esc(c.description)}</p>` : ""}
            <dl>${valid ? `<dt>Valid</dt><dd>${valid}</dd>` : ""}${big && c.code ? `<dt>Certification code</dt><dd><code>${esc(c.code)}</code></dd>` : ""}</dl>
            ${img ? `<a class="x-cert2__btn" href="${esc(img)}" ${lb}>View certificate</a>` : ""}</div></article>`;
      }).join("");
    });
  }
  function counts(d) {
    const setN = (sel, n) => { const el = document.querySelector(sel); if (el && n) { el.dataset.count = n; el.textContent = n; } };
    if (Array.isArray(d.portfolio) && d.portfolio.length) { setN('.x-num[href="/portfolio/"] [data-count]', d.portfolio.length); const t = document.querySelector('.pw__tile[href="/portfolio/"] b'); if (t) t.textContent = d.portfolio.length; }
    if (Array.isArray(d.certificates) && d.certificates.length) { setN('.x-num[href="/certifications/"] [data-count]', d.certificates.length); const t = document.querySelector('.pw__tile[href="/certifications/"] b'); if (t) t.textContent = d.certificates.length; }
    if (Array.isArray(d.certificates) && d.certificates.length) document.querySelectorAll("[data-cert-count]").forEach((el) => { el.textContent = d.certificates.length + " professional certification" + (d.certificates.length === 1 ? "" : "s"); });
    // any element can ask for a live figure with data-fc-count="portfolio|certificates|posts".
    // Add a row to that tab and the number moves on its own, wherever it appears.
    const N = { portfolio: d.portfolio, certificates: d.certificates, posts: d.posts };
    document.querySelectorAll("[data-fc-count]").forEach((el) => {
      const list = N[el.dataset.fcCount];
      if (Array.isArray(list) && list.length) { el.dataset.count = list.length; el.textContent = list.length; }
    });
  }

  /* ---------- Google Business Profile ----------
     Hidden until a link exists. Put the profile link, or the short
     g.page/r/.../review link, in Website Settings and the panel appears with
     no code change. Nothing about a rating or a review count is stated here,
     because this site does not hold that data and will not guess at it. */
  function googleBiz(st) {
    const box = document.querySelector("[data-gbp]");
    if (!box) return;
    const profile = safeUrl(st.google_business_url || S.googleBusinessUrl || "");
    const review = safeUrl(st.google_review_url || S.googleReviewUrl || "");
    if (!profile && !review) { box.hidden = true; return; }
    box.hidden = false;
    const links = [];
    if (profile) links.push(`<a class="btn btn-lime" href="${esc(profile)}" target="_blank" rel="noopener">Read the profile on Google</a>`);
    if (review) links.push(`<a class="btn btn-ghost" href="${esc(review)}" target="_blank" rel="noopener">Leave a Google review</a>`);
    const slot = box.querySelector("[data-gbp-links]");
    if (slot) slot.innerHTML = links.join("");
  }
  const postCard = (p) => `<a class="fc-post" href="/insights/post/?p=${encodeURIComponent(p.slug)}">
      ${local(p.cover) ? `<span class="fc-post__img"><img src="${esc(local(p.cover))}" alt="" loading="lazy"></span>` : `<span class="fc-post__img fc-post__img--blank" aria-hidden="true">${esc((p.category || "Insight").slice(0, 18))}</span>`}
      <span class="fc-post__body">${p.category ? `<small>${esc(p.category)}${p.date ? " · " + esc(p.date) : ""}</small>` : ""}<b>${esc(p.title)}</b>${p.summary ? `<span>${esc(p.summary)}</span>` : ""}<em>Read the post →</em></span></a>`;
  function posts(list) {
    if (document.body.dataset.page !== "insights" || location.pathname.indexOf("/insights/post") === 0) return;
    let sec = document.querySelector(".fc-posts-sec");
    if (!Array.isArray(list) || !list.length) { if (sec) sec.remove(); return; }
    if (!sec) { sec = document.createElement("section"); sec.className = "x-sec fc-posts-sec"; const first = document.querySelector("main > section"); if (first) first.after(sec); else document.querySelector("main").prepend(sec); }
    sec.innerHTML = `<div class="wrap"><div class="x-head"><div><span class="x-kicker">Latest posts</span><h2 class="x-h2">New from Royalcrown LeadPilot</h2></div></div><div class="fc-posts">${list.slice(0, 12).map(postCard).join("")}</div></div>`;
  }

  function applyDOM(d, fresh) {
    const st = d.settings || {};
    try { contacts(st); } catch (e) {}
    try { announcement(st); } catch (e) {}
    try { timedBanner(st); } catch (e) {}
    try { availability(st); } catch (e) {}
    try { offer(st); } catch (e) {}
    try { prices(d.prices); } catch (e) {}
    try { certificates(d.certificates); } catch (e) {}
    try { counts(d); } catch (e) {}
    try { googleBiz(st); } catch (e) {}
    try { posts(d.posts); } catch (e) {}
    try { replyTime(st.reply_time); } catch (e) {}
    if (fresh) {
      if (Array.isArray(d.reviews) && d.reviews.length && window.fcRenderReviews) window.fcRenderReviews(d.reviews);
      document.dispatchEvent(new CustomEvent("fc:content", { detail: d }));     // portfolio grid re-renders itself
    }
  }

  /* ---------- 3. blog post page (/insights/post/?p=page-name) ---------- */
  function postPage() {
    const slot = document.querySelector("[data-fc-post]"); if (!slot) return;
    const slug = new URLSearchParams(location.search).get("p") || "";
    const PK = "fc-post:" + slug;
    const show = (p) => {
      document.title = p.title + " | Royalcrown LeadPilot Insights";
      const md = document.querySelector('meta[name="description"]'); if (md && p.summary) md.setAttribute("content", p.summary);
      slot.innerHTML = `<header class="fc-article__head"><a class="link-arrow" href="/insights/">← All insights</a>${p.category ? `<span class="x-kicker">${esc(p.category)}</span>` : ""}
          <h1 class="x-h1 x-h1--page">${esc(p.title)}</h1>${p.date ? `<p class="muted">${esc(p.date)}</p>` : ""}</header>
        ${local(p.cover) ? `<img class="fc-article__cover" src="${esc(local(p.cover))}" alt="">` : ""}
        <div class="prose fc-article__body">${p.html}</div>
        <aside class="fc-article__cta"><b>Want this done for your CRM?</b><span>Tell me about your business and you'll get a personal reply in ${esc(replyNow)}.</span><a class="btn btn-lime" href="/contact/#form">Start a project →</a></aside>`;
    };
    let had = false;
    try { const c = JSON.parse(sessionStorage.getItem(PK) || "null"); if (c && c.ok) { show(c); had = true; } } catch (e) {}
    if (!slug || !EP) { if (!had) slot.innerHTML = '<p class="muted">This post could not be found. <a href="/insights/">See all insights →</a></p>'; return; }
    fetch(EP + "?action=post&slug=" + encodeURIComponent(slug)).then((r) => r.json()).then((p) => {
      if (p && p.ok) { show(p); try { sessionStorage.setItem(PK, JSON.stringify(p)); } catch (e) {} }
      else if (!had) slot.innerHTML = '<p class="muted">This post could not be found. <a href="/insights/">See all insights →</a></p>';
    }).catch(() => { if (!had) slot.innerHTML = '<p class="muted">This post is loading slowly. Please refresh the page in a moment.</p>'; });
  }

  /* ---------- 4. go ---------- */
  const ready = (fn) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn());
  // The sheet-driven parts of the page have to work before the sheet answers,
  // and on the visit where Google is slow or unreachable. SITE.defaults carries
  // the same keys the sheet uses, so the first paint is already correct and the
  // sheet only ever overrides it.
  const base = { ok: true, settings: Object.assign({}, S.defaults || {}) };
  const seed = cached
    ? { ok: true, settings: Object.assign({}, S.defaults || {}, cached.settings || {}),
        portfolio: cached.portfolio, reviews: cached.reviews, certificates: cached.certificates,
        posts: cached.posts, prices: cached.prices, counts: cached.counts }
    : base;

  ready(() => {
    applyDOM(seed, false);
    postPage();
    if (!EP || !window.fetch) return;
    const ctl = window.AbortController ? new AbortController() : null;
    const timer = setTimeout(() => ctl && ctl.abort(), 12000);
    fetch(EP + "?action=content", ctl ? { signal: ctl.signal } : {}).then((r) => r.json()).then((d) => {
      clearTimeout(timer);
      if (!d || !d.ok) return;
      const same = cached && JSON.stringify(Object.assign({}, cached, { updated: 0 })) === JSON.stringify(Object.assign({}, d, { updated: 0 }));
      store.set(d); window.FC_CONTENT = d;
      if (same) return;
      d.settings = Object.assign({}, S.defaults || {}, d.settings || {});
      applyData(d); applyDOM(d, true);
    }).catch(() => clearTimeout(timer));
  });
})();
