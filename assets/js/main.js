/* ==========================================================================
   Royalcrown LeadPilot - site behavior
   Libraries: GSAP + ScrollTrigger (animation), Lenis (smooth scroll)
   ========================================================================== */
(function () {
  "use strict";
  const S = window.SITE || {};
  const doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const page = document.body.dataset.page || "home";

  /* ---------- Icons ---------- */
  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.7 4.8 6.1V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
    upwork: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.56 13.04c-1.13 0-2.18-.48-3.14-1.26l.24-1.08.01-.04c.21-1.15.85-3.08 2.89-3.08a2.73 2.73 0 0 1 0 5.46zm0-8.2c-2.6 0-4.62 1.69-5.44 4.48-1.25-1.88-2.2-4.13-2.75-6.03H7.57v7.28a2.55 2.55 0 1 1-5.1 0V3.29H-.33v7.28a5.35 5.35 0 0 0 10.7 0V9.35c.51 1.06 1.13 2.13 1.89 3.08l-1.6 7.55h2.84l1.16-5.47c1.02.65 2.19 1.06 3.53 1.06a5.52 5.52 0 0 0 .37-11.03z" transform="translate(.6 0) scale(.96)"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1a7.5 7.5 0 0 1-3.7-3.2c-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.6 3.6 0 0 0-1.1 2.6 6.2 6.2 0 0 0 1.3 3.3 14.2 14.2 0 0 0 5.4 4.8c2 .9 2.8 1 3.8.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg>'
  };
  window.ICONS = I;

  /* ---------- Links ---------- */
  const mailto = (subject) => `mailto:${S.email}?subject=${encodeURIComponent(subject || "Project inquiry - " + S.brand)}`;
  const bookHref = "/book-a-call/";   // the on-site picker, which writes to the sheet
  const nav = [
    ["/", "Home", "home"],
    ["/about/", "About", "about|certifications|how", [["/about/", "About Royalcrown LeadPilot"], ["/certifications/", "Certifications"], ["/how-it-works/", "How It Works"]]],
    ["/services/", "Services", "services|tools", [["/services/crm-setup-automation/", "CRM Setup & Automation"], ["/services/lead-capture-integration/", "Lead Capture & Integration"], ["/services/sms-email-follow-up/", "SMS, Email & Follow-up"], ["/services/", "All services"], ["/tools/", "Free tools"]]],
    ["/see-it-work/", "See It Work", "see-it-work"],
    ["/portfolio/", "Portfolio", "portfolio"],
    ["/insights/", "Insights", "insights"],
    ["/pricing/", "Pricing", "pricing"],
    ["/contact/", "Contact", "contact|audit"]
  ];
  const section = document.body.dataset.section || page;
  const socialList = [
    ["linkedin", "LinkedIn"], ["upwork", "Upwork"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"]
  ].filter(([k]) => S.socials && S.socials[k]);
  const socialsHTML = socialList
    .map(([k, n]) => `<a href="${S.socials[k]}" target="_blank" rel="noopener" aria-label="${n}" title="${n}" class="s-${k}">${I[k]}</a>`)
    .join("");
  const logoHTML = `<a class="logo" href="/" aria-label="${S.brand} home"><img class="logo__mark" src="/assets/img/brand/logo-mark-180.png?v=ce52a8e7d6" alt="" width="46" height="46"><span class="logo__txt"><span>ROYALCROWN LEADPILOT</span><small>Capture &middot; Nurture &middot; Convert</small></span></a>`;

  /* ---------- Theme (dark / light / system) ---------- */
  const themeIcons = {
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'
  };
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const themeHTML = `<div class="theme-switch" role="group" aria-label="Color theme">${["dark", "light", "system"].map((t) => `<button type="button" data-theme-set="${t}" aria-label="${cap(t)} theme" title="${cap(t)}">${themeIcons[t]}</button>`).join("")}</div>`;
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const getPref = () => { try { return localStorage.getItem("fc-theme") || "light"; } catch (_) { return "light"; } };
  function applyTheme(pref) {
    const mode = pref === "system" ? (mq.matches ? "light" : "dark") : pref;
    doc.dataset.theme = mode;
    $$("[data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.themeSet === pref));
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = mode === "light" ? "#ffffff" : "#0f171d";
  }
  if (mq.addEventListener) mq.addEventListener("change", () => { if (getPref() === "system") applyTheme("system"); });

  /* ---------- Header ---------- */
  const headerSlot = $("#site-header");
  if (headerSlot) {
    const cur = (k) => (k.split("|").includes(section) ? ' aria-current="page"' : "");
    const links = nav.map(([h, t, k, sub]) => sub
      ? `<div class="nav__drop"><a href="${h}"${cur(k)} aria-haspopup="true">${t}<svg class="nav__caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></a><div class="nav__menu">${sub.map(([sh, st]) => `<a href="${sh}">${st}</a>`).join("")}</div></div>`
      : `<a href="${h}"${cur(k)}>${t}</a>`).join("");
    const mlinks = nav.map(([h, t, k, sub]) => `<a href="${h}"${cur(k)}>${t}</a>` + (sub ? sub.map(([sh, st]) => `<a class="mobile-menu__sub" href="${sh}">${st}</a>`).join("") : "")).join("");
    headerSlot.outerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <header class="header" id="header">
        <div class="wrap header__in">
          ${logoHTML}
          <nav class="nav" aria-label="Primary">${links}</nav>
          <div class="header__cta">
            <div class="lang" translate="no"><button class="lang__btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Choose language"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg><span class="lang__cur">EN</span></button><ul class="lang__menu" role="menu" hidden><li><button type="button" role="menuitem" data-lang="en">English</button></li><li><button type="button" role="menuitem" data-lang="fr">Français</button></li><li><button type="button" role="menuitem" data-lang="es">Español</button></li><li><button type="button" role="menuitem" data-lang="de">Deutsch</button></li></ul></div>
            <a class="btn btn-lime" href="/contact/#form">Work With Me ${I.arrow}</a>
            <button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span><span></span></button>
          </div>
        </div>
      </header>
      <div class="mobile-menu" id="mobile-menu">
        <nav aria-label="Mobile">${mlinks}</nav>
        <div>
          <a class="btn btn-lime" href="/contact/#form">Work With Me ${I.arrow}</a>
          <a class="btn btn-ghost" href="/lead-audit/" style="margin-top:10px">Request a Free Lead Audit</a>
          <p class="muted" style="margin:24px 0 14px">${S.email}</p>
          <div class="socials">${socialsHTML}</div>
          ${themeHTML}
        </div>
      </div>`;
  }

  /* ---------- Footer (with big "Let's talk") ---------- */
  const footerSlot = $("#site-footer");
  if (footerSlot) {
    const year = new Date().getFullYear();
    const waHref = S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent("Hi Royalcrown LeadPilot, I found your website and I'd like to talk about my real estate lead follow-up.")}` : "";
    const g = S.google || {};
    // A letter chip in each platform's own color, not its logo. It gives the
    // visual cue the owner wanted without shipping another company's trademark
    // or implying a partnership that does not exist.
    const PLATFORMS = [
      ["FB", "#30BAA4", "Follow Up Boss", "/services/crm-setup-automation/"],
      ["L",  "#2F6BFF", "Lofty", "/services/crm-setup-automation/"],
      ["BT", "#143A6B", "BoldTrail", "/services/crm-setup-automation/"],
      ["GH", "#188BF6", "GoHighLevel", "/services/crm-setup-automation/"],
      ["HS", "#FF7A59", "HubSpot", "/services/crm-setup-automation/"],
      ["M",  "#6D00CC", "Make.com", "/services/lead-capture-integration/"],
      ["n8", "#EA4B71", "n8n", "/services/lead-capture-integration/"],
      ["Z",  "#FF4F00", "Zapier", "/services/lead-capture-integration/"],
      ["Tw", "#F22F46", "Twilio", "/services/sms-email-follow-up/"]
    ];
    const platformsHTML = PLATFORMS.map(([ab, c, name, href]) =>
      `<li><a href="${href}"><span class="x-plat__ic" style="--pc:${c}" aria-hidden="true">${ab}</span>${name}</a></li>`
    ).join("");
    footerSlot.outerHTML = `
      <footer class="footer x-footer">
        <div class="wrap">
          <div class="x-footer__news x-news">
            <span class="x-news__glow" aria-hidden="true"></span>
            <div class="x-news__copy"><span class="x-news__tag">The LeadPilot Letter</span>
              <h2>One email, twice a month, on getting back to leads faster</h2>
              <p class="x-news__sub">What I changed for a team that week, why it worked, and the
                setting you can copy in your own CRM this afternoon. No pitch in it.</p></div>
            <form data-newsletter novalidate>
              <input type="text" name="website_hp" value="" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp-field">
              <input type="hidden" name="name" value="">
              <label class="x-news__label" for="ft-email">Your email address</label>
              <div class="x-news__row"><input id="ft-email" class="input" name="email" type="email" required placeholder="you@yourbrokerage.com" autocomplete="email" inputmode="email" spellcheck="false">
              <button class="btn btn-lime" type="submit">Subscribe free</button></div>
              <label class="consent-line"><input type="checkbox" name="consent" value="yes" required> <span>Yes, send me the letter. One click unsubscribes, and the address goes nowhere else.</span></label>
              <p class="form__status" role="status" aria-live="polite"></p>
            </form>
          </div>
          <div class="footer__grid x-footer__grid">
            <div class="x-footer__brand">
              <a href="/" class="footer__badge" aria-label="${S.brand} home"><img src="/assets/img/brand/logo-badge.webp?v=0e742776a8" alt="Royalcrown LeadPilot logo" width="80" height="80" loading="lazy"></a>
              <p class="muted x-footer__blurb">Real estate CRM automation and lead follow-up systems, built by one person you can actually reach.</p>
              <ul class="x-footer__contact">
                <li>${I.wa || ""}<a href="tel:${S.phoneIntl || S.phone || ""}">${S.phone || ""}</a> <small>direct line</small></li>
                <li><a href="${mailto()}">${S.email}</a></li>
                <li><span class="x-footer__dot" aria-hidden="true"></span>Reply in under 1 hour, any day of the week</li>
              </ul>
              ${waHref ? `<a class="btn btn-wa footer__wa" href="${waHref}" target="_blank" rel="noopener">${I.wa} Chat on WhatsApp</a>` : ""}
              <div class="socials" style="margin-top:18px">${socialsHTML}</div>
              <div style="margin-top:14px">${themeHTML}</div>
            </div>
            <div><h4>What I do</h4><ul>
              <li><a href="/services/crm-setup-automation/">CRM setup &amp; automation</a></li>
              <li><a href="/services/lead-capture-integration/">Lead capture &amp; integration</a></li>
              <li><a href="/services/sms-email-follow-up/">SMS, email &amp; follow-up</a></li>
              <li><a href="/services/old-lead-reactivation/">Old lead reactivation</a></li>
              <li><a href="/pricing/">Pricing</a></li>
              <li><a href="/lead-audit/"><b>Free lead audit</b></a></li></ul></div>
            <div><h4>See the work</h4><ul>
              <li><a href="/portfolio/">Portfolio</a></li>
              <li><a href="/see-it-work/">Try a live demo</a></li>
              <li><a href="/certifications/">Certifications</a></li>
              <li><a href="/insights/">Insights &amp; guides</a></li>
              <li><a href="/tools/">Free calculators</a></li>
              <li><a href="/how-it-works/">How it works</a></li></ul></div>
            <div><h4>Platforms I set up</h4><ul class="x-footer__plat">${platformsHTML}</ul></div>
            <div><h4>Company</h4><ul>
              <li><a href="/about/">About me</a></li>
              <li><a href="/contact/">Contact</a></li>
              <li><a href="/book-a-call/">Book a call</a></li>
              <li><a href="/trust/">Trust &amp; honesty</a></li>
              ${g.reviewUrl ? `<li><a href="${g.reviewUrl}" target="_blank" rel="noopener">Leave a Google review ↗</a></li>` : ""}
              ${g.profileUrl ? `<li><a href="${g.profileUrl}" target="_blank" rel="noopener">Google Business Profile ↗</a></li>` : ""}
              <li><a href="/privacy-policy/">Privacy policy</a></li></ul></div>
          </div>
          <div class="footer__bottom">
            <span>© ${year} ${S.brand}. All rights reserved. · Founded by ${S.owner}</span>
            <span><a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms-of-service/">Terms of Service</a></span>
          </div>
        </div>
      </footer>
      <a class="to-top" href="#main" aria-label="Back to top">
        <svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="25" stroke="#d6d9df"/><circle class="ring__bar" cx="27" cy="27" r="25" stroke="#7C5CFF" stroke-dasharray="157" stroke-dashoffset="157"/></svg>
        <span class="arrow">${I.up}</span>
      </a>
      <div class="modal" id="video-modal" role="dialog" aria-modal="true" aria-label="Intro video"><button class="lightbox__close" data-close aria-label="Close">${I.close}</button><div class="modal__in"></div></div>`;
  }

  /* theme buttons */
  applyTheme(getPref());
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-theme-set]");
    if (!b) return;
    try { localStorage.setItem("fc-theme", b.dataset.themeSet); } catch (_) {}
    applyTheme(b.dataset.themeSet);
  });

  /* ---------- Reviews: real reviews only (SITE.reviews + live Google reviews) ---------- */
  const stackSlot = $(".testi__stack");
  const escR = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const SRC_ICON = { WhatsApp: '<svg viewBox="0 0 24 24" fill="currentColor" class="rsrc-ic" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.17L2 22l4.95-1.6A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.2 15.03l-.3-.18-2.93.95.95-2.86-.2-.3A8.1 8.1 0 0 1 12.04 3.8zm4.5 10.1c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.37-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.01-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.56.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28z"/></svg>',
    Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="rsrc-ic" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor"/></svg>',
    Email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" class="rsrc-ic" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.6 6.8 8.4 6 8.4-6"/></svg>' };
  SRC_ICON["Direct message"] = SRC_ICON.WhatsApp;
  const DIRECT = ["WhatsApp", "Email", "Direct message", "Other", "Instagram", "Facebook"];
  const srcLabel = (r) => { const pf = r.platform || ""; if (!pf) return ""; return DIRECT.indexOf(pf) > -1 ? `${SRC_ICON[pf] || ""} Shared with me on ${escR(pf === "Direct message" ? "direct message" : pf)}` : (r.url ? `via ${escR(pf)}` : `via ${escR(pf)}`); };
  const G_ICON = '<svg class="g-icon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>';
  function initStack() {
    const cards = $$(".tcard", stackSlot);
    clearInterval(stackSlot._timer);
    if (!cards.length) return;
    let i = 0;
    const paint = () => cards.forEach((c, k) => {
      const pos = (k - i + cards.length) % cards.length;
      c.dataset.pos = pos > 2 ? "hidden" : pos;
      c.style.zIndex = cards.length - pos;
      c.setAttribute("aria-hidden", pos !== 0);
    });
    stackSlot._go = (d) => { i = (i + d + cards.length) % cards.length; paint(); };
    if (!stackSlot._bound) {
      stackSlot._bound = true;
      $(".js-next") && $(".js-next").addEventListener("click", () => stackSlot._go && stackSlot._go(1));
      $(".js-prev") && $(".js-prev").addEventListener("click", () => stackSlot._go && stackSlot._go(-1));
      stackSlot.addEventListener("mouseenter", () => clearInterval(stackSlot._timer));
      stackSlot.addEventListener("mouseleave", () => { clearInterval(stackSlot._timer); if (cards.length > 1) stackSlot._timer = setInterval(() => stackSlot._go(1), 6000); });
    }
    if (cards.length > 1) stackSlot._timer = setInterval(() => stackSlot._go(1), 6000);
    paint();
  }
  // animated multi-row review wall (shown from 3 reviews up)
  function renderWall(reviews) {
    const wall = $("[data-review-wall]");
    if (!wall) return;
    if (reviews.length < 3) { wall.hidden = true; wall.innerHTML = ""; return; }
    const card = (r) => {
      const rating = Math.max(1, Math.min(5, Number(r.rating || 5)));
      const src = r.platform === "Google" ? `${G_ICON} Google` : (DIRECT.indexOf(r.platform) > -1 ? `${SRC_ICON[r.platform] || ""} ${escR(r.platform)}` : escR(r.platform || ""));
      return `<figure class="rw-card"><div class="rw-card__top"><span class="rw-stars" aria-label="${rating} out of 5">${"★".repeat(Math.round(rating))}</span>${src ? `<span class="rw-src">${src}</span>` : ""}</div>
        ${r.title ? `<b class="rw-title">${escR(r.title)}</b>` : ""}<blockquote>${escR(r.text.length > 220 ? r.text.slice(0, 217) + "…" : r.text)}</blockquote>
        <figcaption><span class="avatar avatar--lime">${escR((r.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase())}</span><span><b>${escR(r.name)}</b><small>${escR(r.role || "")}</small></span></figcaption></figure>`;
    };
    const rowsN = reviews.length >= 12 ? 3 : 2;
    const rows = Array.from({ length: rowsN }, () => []);
    reviews.forEach((r, k) => rows[k % rowsN].push(r));
    wall.innerHTML = rows.map((row, k) => {
      const html = row.map(card).join("");
      const dur = Math.max(28, row.length * 9);
      return `<div class="rw-row${k % 2 ? " rw-row--rev" : ""}" style="--dur:${dur}s"><div class="rw-track">${html}<span class="rw-dup" aria-hidden="true">${html}</span></div></div>`;
    }).join("");
    wall.hidden = false;
  }
  window.fcRenderReviews = function (list) {
    if (!stackSlot) return;
    const reviews = (list || []).filter((r) => r && r.text).slice(0, 30);
    const tnav = $(".testi__nav");
    if (reviews.length) {
      stackSlot.className = "testi__stack";
      stackSlot.innerHTML = reviews.map((r) => {
        const rating = Math.max(1, Math.min(5, Number(r.rating || 5)));
        const initials = escR((r.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase());
        const avatar = r.photo ? `<img class="avatar" src="${escR(r.photo)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer">` : `<span class="avatar avatar--lime" style="margin:0">${initials}</span>`;
        const src = r.platform === "Google" ? `${G_ICON} Google review${r.when ? " · " + escR(r.when) : ""}` : srcLabel(r) + (r.when ? " · " + escR(r.when) : "");
        const shot = r.shot ? `<a class="tcard__shot" href="${escR(r.shot)}" data-lightbox="${escR(r.shot)}" data-title="Review from ${escR(r.name)}" data-desc="Screenshot shared by the client${r.platform ? " on " + escR(r.platform) : ""}" data-nocta>View the original message</a>` : "";
        const name = r.url ? `<a href="${escR(r.url)}" target="_blank" rel="noopener">${escR(r.name)}</a>` : escR(r.name);
        return `<article class="tcard"><div class="tcard__rate">${rating.toFixed(1)} <span>${"★".repeat(Math.round(rating))}</span></div><div class="tcard__src">${src}</div><blockquote>"${escR(r.text.length > 320 ? r.text.slice(0, 317) + "…" : r.text)}"</blockquote><div class="tcard__who">${avatar}<div><b>${name}</b><small>${escR(r.role || "")}</small></div></div>${shot}<span class="tcard__q">”</span></article>`;
      }).join("");
      if (tnav) tnav.hidden = reviews.length < 2;
      renderWall(reviews);
      initStack();
      const intro = document.querySelector(".x-reviews__intro");
      if (intro) {   // real client reviews exist: lead with them, keep the verify-at-source links below
        const k = intro.querySelector(".x-kicker"), h = intro.querySelector("h2"), lead = intro.querySelector(".x-lead");
        if (k) k.textContent = "Client feedback";
        if (h) h.textContent = reviews.length === 1 ? "What a client said" : "What my clients say";
        if (lead) lead.innerHTML = `Real feedback from people I've worked with${reviews.some((r) => DIRECT.indexOf(r.platform) > -1) ? ", shared directly with me or posted on the platforms below" : ", posted on the platforms below"}. Nothing here is written by me.`;
      }
      const links = document.querySelector(".review-links--after");
      if (links) links.hidden = false;
    } else {
      if (tnav) tnav.hidden = true;
      renderWall([]);
      stackSlot.className = "review-links";
      stackSlot.innerHTML = linksHTML();
    }
    const after = document.querySelector(".review-links--after");
    if (after) { after.innerHTML = reviews.length ? '<p class="review-links__t">You can also read feedback on my verified profiles:</p>' + linksHTML() : ""; after.hidden = !reviews.length; }
  };
  function linksHTML() {
      const g = S.google || {};
    // A letter chip in each platform's own color, not its logo. It gives the
    // visual cue the owner wanted without shipping another company's trademark
    // or implying a partnership that does not exist.
    const PLATFORMS = [
      ["FB", "#30BAA4", "Follow Up Boss", "/services/crm-setup-automation/"],
      ["L",  "#2F6BFF", "Lofty", "/services/crm-setup-automation/"],
      ["BT", "#143A6B", "BoldTrail", "/services/crm-setup-automation/"],
      ["GH", "#188BF6", "GoHighLevel", "/services/crm-setup-automation/"],
      ["HS", "#FF7A59", "HubSpot", "/services/crm-setup-automation/"],
      ["M",  "#6D00CC", "Make.com", "/services/lead-capture-integration/"],
      ["n8", "#EA4B71", "n8n", "/services/lead-capture-integration/"],
      ["Z",  "#FF4F00", "Zapier", "/services/lead-capture-integration/"],
      ["Tw", "#F22F46", "Twilio", "/services/sms-email-follow-up/"]
    ];
    const platformsHTML = PLATFORMS.map(([ab, c, name, href]) =>
      `<li><a href="${href}"><span class="x-plat__ic" style="--pc:${c}" aria-hidden="true">${ab}</span>${name}</a></li>`
    ).join("");
      const links = [];
      if (g.profileUrl) links.push(`<a class="review-link" href="${escR(g.profileUrl)}" target="_blank" rel="noopener"><span class="ccard__ic">${G_ICON}</span><span><span class="rl-verified">Verified profile</span><b>Google</b><small>See my Google Business Profile ↗</small></span></a>`);
      if (S.socials && S.socials.upwork) links.push(`<a class="review-link" href="${S.socials.upwork}" target="_blank" rel="noopener"><span class="ccard__ic ccard__ic--upwork">${I.upwork}</span><span><span class="rl-verified">Verified profile</span><b>Upwork</b><small>See my Upwork profile and client feedback ↗</small></span></a>`);
      return links.join("");
  }
  if (stackSlot) window.fcRenderReviews(S.reviews || []);

  /* social icon rows placed inside pages (founder section, contact page) */
  $$("[data-socials]").forEach((el) => {
    el.classList.add("socials", "socials--brand");
    el.innerHTML = socialList.map(([k, n]) => `<a href="${S.socials[k]}" target="_blank" rel="noopener" aria-label="${n}" title="${n}" class="s-${k}">${I[k]}</a>`).join("");
  });

  /* fill data-* placeholders inside pages */
  $$("[data-href]").forEach((a) => {
    const k = a.dataset.href;
    if (k === "book") a.href = bookHref;
    else if (k === "email") a.href = mailto(a.dataset.subject);
    else if (k === "whatsapp") {
      if (!S.whatsapp) { a.hidden = true; return; }
      a.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent("Hi Royalcrown LeadPilot, I have a question about my real estate lead follow-up.")}`;
      a.target = "_blank"; a.rel = "noopener";
    }
    else if (S.socials && S.socials[k]) { a.href = S.socials[k]; a.target = "_blank"; a.rel = "noopener"; }
  });
  $$("[data-text]").forEach((el) => { const v = S[el.dataset.text]; if (v) el.textContent = v; });
  $$("[data-icon]").forEach((el) => { el.insertAdjacentHTML(el.dataset.iconPos === "start" ? "afterbegin" : "beforeend", I[el.dataset.icon] || ""); });
  $$(".js-book").forEach((a) => { if (!a.getAttribute("href")) a.href = "/book-a-call/"; });

  /* ---------- Intro text: wrap words for the scroll highlight ---------- */
  $$(".intro__text").forEach((el) => {
    el.innerHTML = el.innerHTML.replace(/(<em>)?([^\s<]+)(<\/em>)?([^\s<]*)/g, (m, a, w, b, t) => `<span class="w${a ? " accent" : ""}">${w}${t}</span>`);
  });

  /* ---------- Mobile menu ---------- */
  const burger = $(".burger");
  burger && burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    lenis && (open ? lenis.stop() : lenis.start());
  });
  $$(".mobile-menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  const hasGSAP = typeof window.gsap !== "undefined";
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2 || a.hasAttribute("data-lightbox")) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(t, { offset: -90 }) : t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

  /* ---------- Mobile sticky audit button: never covers a form or the footer ---------- */
  const sticky = $(".sticky-audit");
  if (sticky && "IntersectionObserver" in window) {
    const blockers = new Set();
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => (en.isIntersecting ? blockers.add(en.target) : blockers.delete(en.target)));
      sticky.classList.toggle("is-hidden", blockers.size > 0 || scrollY < 400);
    }, { rootMargin: "0px 0px 80px 0px" });
    $$("form, .footer, .talk, .calc").forEach((el) => io.observe(el));
    addEventListener("scroll", () => sticky.classList.toggle("is-hidden", blockers.size > 0 || scrollY < 400), { passive: true });
    sticky.classList.add("is-hidden");
  }

  /* ---------- Header hide/show + back-to-top ring ---------- */
  const header = $("#header"), toTop = $(".to-top"), ring = $(".ring__bar");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (header) {
      header.classList.toggle("is-scrolled", y > 30);
      header.classList.toggle("is-hidden", y > lastY && y > 400 && !document.body.classList.contains("menu-open"));
    }
    if (toTop) {
      toTop.classList.toggle("is-on", y > 600);
      ring && (ring.style.strokeDashoffset = 157 - 157 * Math.min(1, y / (max || 1)));
    }
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Split text helper ---------- */
  function splitLines(el) {
    // splits on <br> into masked lines; keeps inline markup
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p) => `<span class="split-line"><span>${p.trim()}</span></span>`).join("");
    return $$(".split-line > span", el);
  }

  /* ---------- Animations ---------- */
  function animate() {
    if (!hasGSAP || reduce) {
      doc.classList.add("reveal-ready");
      $$("[data-reveal]").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
      $$(".intro__text .w").forEach((w) => w.classList.add("on"));
      $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
      $$(".skill__bar span").forEach((b) => (b.style.width = b.dataset.w));
      return;
    }

    // hero title lines
    const heroLines = $$(".hero__title .line > span, .page-hero .js-hero-line > span");
    if (heroLines.length) gsap.from(heroLines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, delay: 0.1 });
    gsap.from(".hero__visual, .page-hero__row", { opacity: 0, y: 40, duration: 1.2, ease: "power3.out", delay: 0.35 });
    gsap.from(".node", { scale: 0.6, opacity: 0, duration: 0.8, ease: "back.out(1.8)", stagger: 0.12, delay: 0.7 });

    // split headings on scroll
    // split headings: animate when visible (IntersectionObserver works in every browser, including in-app browsers)
    const splitIO = new IntersectionObserver((ents) => ents.forEach((en) => { if (!en.isIntersecting) return; splitIO.unobserve(en.target);
      gsap.fromTo($$(".split-line > span", en.target), { yPercent: 110 }, { yPercent: 0, duration: 0.65, ease: "power4.out", stagger: 0.05 }); }), { rootMargin: "0px 0px 6% 0px" });
    $$("[data-split]").forEach((el) => { splitLines(el); const r = el.getBoundingClientRect(); if (r.top < innerHeight) return; gsap.set($$(".split-line > span", el), { yPercent: 110 }); splitIO.observe(el); });

    // generic reveals (batched)
    // section reveals: fade in as they come into view; a safety sweep shows anything already on screen or scrolled past
    const showEls = (els, d) => { if (els.length) gsap.to(els, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: d || 0.7, ease: "power3.out", stagger: 0.07, overwrite: true }); };
    const revealIO = new IntersectionObserver((ents) => { const vis = ents.filter((en) => en.isIntersecting).map((en) => en.target); vis.forEach((el) => revealIO.unobserve(el)); showEls(vis); }, { rootMargin: "0px 0px 8% 0px", threshold: 0.01 });
    $$("[data-reveal]").forEach((el) => revealIO.observe(el));
    const sweep = () => { const lim = innerHeight * 1.05, late = $$("[data-reveal]").filter((el) => +getComputedStyle(el).opacity < 0.05 && el.getBoundingClientRect().top < lim); late.forEach((el) => revealIO.unobserve(el)); showEls(late, 0.35); };
    let sweepT; addEventListener("scroll", () => { clearTimeout(sweepT); sweepT = setTimeout(sweep, 140); }, { passive: true });
    addEventListener("load", sweep); setTimeout(sweep, 1200);
    doc.classList.add("reveal-ready");

    // intro word-by-word highlight (scrubbed)
    const intro = $(".intro__text");
    if (intro) {
      const words = $$(".w", intro);
      ScrollTrigger.create({
        trigger: intro, start: "top 80%", end: "bottom 45%", scrub: true,
        onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)); }
      });
    }

    // counters
    $$("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count), o = { v: 0 };
      gsap.to(o, { v: end, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => (el.textContent = Math.round(end ? (o.v / end) * (parseFloat(el.dataset.count) || end) : 0)) });   // follows live updates of data-count
    });

    // skill bars
    $$(".skill__bar span").forEach((b) => ScrollTrigger.create({ trigger: b, start: "top 92%", once: true, onEnter: () => (b.style.width = b.dataset.w) }));

    // parallax images
    $$(".parallax img, [data-parallax]").forEach((img) => {
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$(".work__media img").forEach((img) => {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: img.closest(".work"), start: "top bottom", end: "bottom top", scrub: true } });
    });

    // ghost word drift
    $$(".page-hero__ghost").forEach((g) => gsap.to(g, { xPercent: -12, ease: "none", scrollTrigger: { trigger: g.parentElement, start: "top top", end: "bottom top", scrub: true } }));

    // CTA swoosh draw
    $$(".cta-box__swoosh path").forEach((p) => {
      const len = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power3.inOut", scrollTrigger: { trigger: p.closest(".cta-box"), start: "top 75%" } });
    });

    // marquee speeds up with scroll velocity
    const tracks = $$(".marquee__track");
    if (tracks.length) {
      ScrollTrigger.create({ onUpdate: (st) => {
        const v = Math.min(4, 1 + Math.abs(st.getVelocity()) / 900);
        tracks.forEach((t) => t.style.animationDuration = (38 / v) + "s");
      }});
    }
  }

  /* ---------- Preloader ---------- */
  const pre = $(".preloader");
  let seen = doc.classList.contains("pre-seen") || doc.classList.contains("net-slow");
  try { seen = seen || !!sessionStorage.getItem("fa_seen") || !!localStorage.getItem("fa_seen"); } catch (_) {}
  function finishLoad() { doc.classList.add("loaded"); animate(); }
  if (pre && hasGSAP && !reduce && !seen) {
    try { sessionStorage.setItem("fa_seen", "1"); localStorage.setItem("fa_seen", "1"); } catch (_) {}
    // 0.5 seconds in total: letters in, bar fills, screen slides away
    const tl = gsap.timeline({ onComplete: () => { pre.remove(); finishLoad(); } });
    tl.fromTo(".preloader__word span", { yPercent: 110 }, { yPercent: 0, duration: 0.14, ease: "power3.out", stagger: 0.006 })
      .to(".preloader__bar", { width: "100%", duration: 0.2, ease: "power2.inOut" }, 0)
      .to(pre, { yPercent: -100, duration: 0.12, ease: "power3.in" }, 0.2);
  } else {
    pre && pre.remove();
    finishLoad();
  }

  /* ---------- Cursor + "Case study" follower ---------- */
  const cur = $(".cursor"), lab = $(".cursor-label");
  if (cur && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let mx = innerWidth / 2, my = innerHeight / 2, lx = mx, ly = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; cur.style.transform = `translate(${mx}px,${my}px)`; });
    (function loop() { lx += (mx - lx) * 0.16; ly += (my - ly) * 0.16; lab.style.left = lx + "px"; lab.style.top = ly + "px"; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", (e) => {
      const caseEl = e.target.closest("[data-cursor]");
      lab.classList.toggle("is-on", !!caseEl);
      if (caseEl) lab.textContent = caseEl.dataset.cursor;
      cur.style.opacity = caseEl ? 0 : 1;
      cur.classList.toggle("is-hover", !caseEl && !!e.target.closest("a,button,summary,input,select,textarea,label"));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- Services row image reveal ---------- */
  const rev = $(".svc-reveal");
  if (rev && matchMedia("(hover:hover)").matches) {
    const img = $("img", rev);
    let rx = 0, ry = 0, tx = 0, ty = 0;
    $$(".svc[data-img]").forEach((row) => {
      row.addEventListener("mouseenter", () => { img.src = row.dataset.img; rev.classList.add("is-on"); });
      row.addEventListener("mouseleave", () => rev.classList.remove("is-on"));
    });
    addEventListener("mousemove", (e) => { tx = e.clientX + 30; ty = e.clientY - 100; });
    (function loop() { rx += (tx - rx) * 0.12; ry += (ty - ry) * 0.12; rev.style.left = rx + "px"; rev.style.top = ry + "px"; requestAnimationFrame(loop); })();
  }

  /* testimonials carousel lives in fcRenderReviews/initStack above */

  /* ---------- Portfolio filters ---------- */
  const filterBtns = $$(".filters button");
  filterBtns.forEach((b) => b.addEventListener("click", () => {
    filterBtns.forEach((x) => x.setAttribute("aria-pressed", x === b));
    const f = b.dataset.filter;
    $$(".work-grid .work").forEach((w) => w.classList.toggle("is-out", f !== "all" && !w.dataset.cat.split(" ").includes(f)));
    hasGSAP && !reduce && gsap.fromTo(".work-grid .work:not(.is-out)", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" });
    hasGSAP && ScrollTrigger.refresh();
  }));

  /* ---------- Lightbox ---------- */
  const lb = $(".lightbox");
  if (lb) {
    const lbImg = $("img", lb), lbT = $("h3", lb), lbP = $("p", lb);
    let lastFocus = null;
    const close = () => { lb.classList.remove("is-open"); lenis && lenis.start(); lastFocus && lastFocus.focus(); };
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-lightbox]");
      if (!a) return;
      e.preventDefault();
      lastFocus = a;
      lbImg.src = a.dataset.lightbox; lbImg.alt = a.dataset.alt || ((a.dataset.title || "CRM build") + ": screen from a build by Royalcrown LeadPilot");
      const lbCta = $(".lightbox__cap .btn", lb); if (lbCta) lbCta.hidden = a.hasAttribute("data-nocta"); lb.classList.toggle("is-cert", a.hasAttribute("data-nocta"));
      lbT.textContent = a.dataset.title || ""; lbP.textContent = a.dataset.desc || "";
      lb.classList.add("is-open"); lenis && lenis.stop();
      $(".lightbox__close", lb).focus();
    });
    $(".lightbox__close", lb).addEventListener("click", close);
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("is-open")) close(); });
  }

  /* ---------- Intro video modal ---------- */
  const vm = $("#video-modal");
  $$(".js-video").forEach((b) => b.addEventListener("click", (e) => {
    if (!S.introVideoUrl) return; // falls through to href (portfolio)
    e.preventDefault();
    $(".modal__in", vm).innerHTML = `<iframe src="${S.introVideoUrl}" allow="autoplay; fullscreen" allowfullscreen title="Intro video"></iframe>`;
    vm.classList.add("is-open");
  }));
  if (vm) {
    const closeV = () => { vm.classList.remove("is-open"); $(".modal__in", vm).innerHTML = ""; };
    $("[data-close]", vm).addEventListener("click", closeV);
    vm.addEventListener("click", (e) => { if (e.target === vm) closeV(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeV(); });
  }

  /* ---------- ROI calculator ---------- */
  const roi = $(".roi");
  if (roi) {
    const ins = $$("input[type=range]", roi);
    const calc = () => {
      const v = {};
      ins.forEach((r) => { v[r.name] = +r.value; $(`output[for=${r.id}]`).textContent = (r.dataset.prefix || "") + r.value + (r.dataset.suffix || ""); });
      const hoursYear = v.hours * v.people * 48 * 0.7; // assume 70% of repetitive work can be automated
      const money = hoursYear * v.rate;
      $(".js-hours").textContent = Math.round(hoursYear).toLocaleString();
      $(".js-money").textContent = "$" + Math.round(money).toLocaleString();
      $(".js-days").textContent = Math.round(hoursYear / 8).toLocaleString();
    };
    ins.forEach((r) => r.addEventListener("input", calc));
    calc();
  }

  /* ---------- Booking embed (Google Calendar appointment schedule) ---------- */
  const bookSlot = $("#booking-slot");
  if (bookSlot && (S.bookingEmbed || S.bookingUrl) && !bookSlot.querySelector("iframe")) {
    const url = S.bookingEmbed || (S.bookingUrl + (S.bookingUrl.includes("?") ? "&" : "?") + "gv=true");
    bookSlot.innerHTML = `<div class="booking"><iframe src="${url}" title="Book a call with ${S.owner}" loading="lazy"></iframe></div>`;
  }

  /* ---------- Forms → Royalcrown LeadPilot CRM (Google Apps Script) ----------
     • success is shown only after the CRM confirms the save (it returns a reference)
     • one submission ID per inquiry, so double clicks and retries never create duplicates
     • source details (page, landing page, referrer, UTM tags) are kept for this visit only:
       no cookies, no tracking, nothing sent until the visitor submits a form */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const SRC_KEY = "fc-src";
  (function captureSource() {
    try {
      if (sessionStorage.getItem(SRC_KEY)) return;
      const qs = new URLSearchParams(location.search);
      const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : "";
      sessionStorage.setItem(SRC_KEY, JSON.stringify({ landing_page: location.href.split("#")[0].slice(0, 400), referrer: ref.slice(0, 400),
        utm_source: (qs.get("utm_source") || "").slice(0, 100), utm_medium: (qs.get("utm_medium") || "").slice(0, 100), utm_campaign: (qs.get("utm_campaign") || "").slice(0, 100) }));
    } catch (_) {}
  })();
  const sourceFields = () => {
    let s = {}; try { s = JSON.parse(sessionStorage.getItem(SRC_KEY) || "{}"); } catch (_) {}
    return Object.assign({ page_url: location.href.split("#")[0].slice(0, 400), submitted_at: new Date().toISOString() }, s);
  };
  const newId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  const ERRORS = {
    validation: "Please check the highlighted fields and try again.",
    rate_limited: "I've received several inquiries from this email in a short time. Please wait a few minutes, or email me directly.",
    busy: "The system is busy right now. Please try again in a moment; your details are still here.",
    network: "I couldn't reach the server. Please check your connection and try again; your details are still here.",
    config: "Online inquiries are temporarily unavailable.",
    server: "Something went wrong on my side and your inquiry wasn't saved. Please try again; your details are still here."
  };
  const fallbackLinks = () => ` You can also email <a href="mailto:${S.email}">${S.email}</a>${S.whatsapp ? ` or <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">message me on WhatsApp</a>` : ""}.`;

  // Sends one inquiry. Resolves with the CRM's JSON reply; rejects with an Error whose .code is one of ERRORS.
  // If the connection drops or is slow, it asks the CRM whether this submission was already saved before reporting an error,
  // and a "busy" reply is retried once automatically. The same submission ID is used throughout, so nothing is ever saved twice.
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function checkSaved(sid) {
    if (!sid || !S.leadEndpoint) return null;
    for (const ms of [1200, 2500, 4000]) {
      await wait(ms);
      try {
        const r = await fetch(S.leadEndpoint + "?action=status&sid=" + encodeURIComponent(sid), { redirect: "follow", cache: "no-store" });
        const d = await r.json();
        if (d && d.ok && d.reference) return d;
      } catch (_) { /* old script or still offline: keep trying */ }
    }
    return null;
  }
  async function postOnce(body) {
    const ctrl = "AbortController" in window ? new AbortController() : null;
    const timer = setTimeout(() => ctrl && ctrl.abort(), 45000);
    let res;
    try {
      // URL-encoded form data: a "simple" request, so Apps Script's redirect is followed and its JSON reply can be read
      res = await fetch(S.leadEndpoint, { method: "POST", body, redirect: "follow", signal: ctrl ? ctrl.signal : undefined });
    } catch (_) { const er = new Error("network"); er.code = "network"; throw er; }
    finally { clearTimeout(timer); }
    try { return await res.json(); } catch (_) { const er = new Error("bad reply"); er.code = "server"; throw er; }
  }
  window.fcSubmitLead = async function (params) {
    if (!S.leadEndpoint) { const er = new Error("no endpoint"); er.code = "config"; throw er; }
    const body = new URLSearchParams();
    Object.entries(sourceFields()).forEach(([k, v]) => body.append(k, v));
    (params.pairs || []).forEach(([k, v]) => { if (v !== "" && v != null) body.append(k, v); });
    const sid = body.get("submission_id");
    let data;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try { data = await postOnce(body); }
      catch (err) { const saved = await checkSaved(sid); if (saved) return Object.assign({ recovered: true }, saved); throw err; }
      if (data && data.error === "busy" && attempt === 1) { await wait(2500); continue; }
      break;
    }
    if (!data || !data.ok) { const er = new Error((data && data.error) || "server"); er.code = ERRORS[data && data.error] ? data.error : "server"; er.fields = (data && data.fields) || []; throw er; }
    return data;
  };
  // Shared "it worked" panel for every website form.
  window.fcThanks = function (data, opts) {
    opts = opts || {};
    const first = (opts.name || "").trim().split(/\s+/)[0];
    const book = `<a class="btn btn-lime" href="/book-a-call/">Book a call ${I.arrow}</a>`;
    const wa = S.whatsapp ? `<a class="btn btn-ghost" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent("Hi Royalcrown LeadPilot, my reference is " + data.reference + ".")}" target="_blank" rel="noopener">Chat on WhatsApp</a>` : "";
    return `<div class="form__thanks x-thanks" role="status" tabindex="-1">
      <span class="x-thanks__check" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>
      <h3>Thank you${first ? ", " + escH(first) : ""}! Your inquiry has been received.</h3>
      <p class="x-thanks__ref">Your reference number <b class="form__ref">${escH(data.reference)}</b></p>
      <ol class="x-thanks__steps">
        <li><b>Now</b><span>A confirmation email is on its way${opts.email ? " to " + escH(opts.email) : ""}. Please check your spam folder if you don't see it.</span></li>
        <li><b>In under 1 hour</b><span>Oluwafemi reviews your details and replies personally (any day of the week).</span></li>
        <li><b>Next</b><span>I agree on the right plan and next steps for your business.</span></li>
      </ol>
      ${book || wa ? `<div class="x-thanks__cta">${book}${wa}</div>` : ""}
    </div>`;
  };
  const escH = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Chat assistant helper: fields = [[name, value], ...]
  window.fcSendLead = (fields) => window.fcSubmitLead({ pairs: fields });

  $$("form[data-fc-form]").forEach((form) => {
    const q = new URLSearchParams(location.search).get("service");
    if (q) {
      const ALIAS = { "CRM Setup": "CRM Setup & Automation", "Lead Capture": "Lead Capture & Integration", "Follow-up": "SMS, Email & Follow-up", "Reactivation": "Old Lead Reactivation", "Audit": "Lead Leak Audit", "Launch": "Speed-to-Lead Launch", "Grow": "Lead Capture & Integration", "Scale": "Complete CRM Build", "Manage": "Care Plan" };
      const want = ALIAS[q] || q;
      const c = form.querySelector(`input[value="${CSS.escape(want)}"]`); if (c) c.checked = true;
      const opt = [...form.querySelectorAll("option")].find((o) => o.value === want); if (opt) opt.selected = true;
    }
    const pk = new URLSearchParams(location.search).get("package");
    if (pk) {   // ?package=Store%20Launch (old names still work)
      const PK = { "Launch": "Speed-to-Lead Launch", "Grow": "Lead Capture & Integration", "Scale": "Complete CRM Build", "Manage": "Care Plan" };
      const wantPk = PK[pk] || pk, po = [...form.querySelectorAll('select[name="package"] option')].find((o) => o.value === wantPk);
      if (po) po.selected = true;
    }
    const topic = new URLSearchParams(location.search).get("topic");
    const msgBox = form.querySelector('textarea[name="message"]');
    if (topic === "similar-project" && msgBox && !msgBox.value) msgBox.value = "I saw one of your case studies and I'd like a similar project for my business.";
    if (topic === "speed-to-lead" && msgBox && !msgBox.value) msgBox.value = "I'm interested in the Speed-to-Lead Launch package.";
    if ((topic === "reactivation" || topic === "old-leads") && msgBox && !msgBox.value) msgBox.value = "I'd like to run a reactivation campaign across the leads already sitting in my CRM.";
    let submissionId = newId(), sending = false;
    form.addEventListener("input", (ev) => { const f = ev.target.closest(".is-invalid"); if (f) f.classList.remove("is-invalid"); });
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (sending) return;                                                       // ignore double clicks while sending
      const status = form.querySelector(".form__status");
      const say = (cls, html) => { if (status) { status.className = "form__status " + cls; status.innerHTML = html; } };
      $$(".is-invalid", form).forEach((x) => x.classList.remove("is-invalid"));
      const email = form.querySelector('[name="email"]');
      if (email && email.value.trim() && !EMAIL_RE.test(email.value.trim())) email.setCustomValidity("Please enter a valid email address, like name@business.com");
      else if (email) email.setCustomValidity("");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const grp = form.querySelector("[data-require-one]");
      if (grp && !grp.querySelector("input:checked")) { grp.classList.add("is-invalid"); say("err", "Please choose at least one option."); return; }
      const site = form.querySelector('[name="website"]');
      if (site && site.value.trim() && !/^https?:\/\//i.test(site.value.trim())) site.value = "https://" + site.value.trim();

      const button = form.querySelector('button[type="submit"]');
      const label = button ? button.innerHTML : "";
      sending = true; form.setAttribute("aria-busy", "true"); form.classList.add("is-sending");
      if (button) { button.disabled = true; button.innerHTML = '<span class="spin" aria-hidden="true"></span> Sending…'; }
      say("x-progress", '<span class="x-progress__bar" aria-hidden="true"><i></i></span><span class="x-progress__msg">Sending your details securely…</span>');
      const steps = [[2200, "Saving your inquiry to the system…"], [6000, "Almost done. Thank you for waiting…"], [14000, "Still working: please keep this page open…"]];
      const stepTimers = steps.map(([ms, msg]) => setTimeout(() => { const m = form.querySelector(".x-progress__msg"); if (m) m.textContent = msg; }, ms));
      const pairs = []; new FormData(form).forEach((v, k) => { if (typeof v === "string") pairs.push([k, v.trim()]); });
      pairs.push(["submission_id", submissionId]);
      try {
        const data = await window.fcSubmitLead({ pairs });
        stepTimers.forEach(clearTimeout);
        const kind = form.dataset.fcForm;
        const nm = form.querySelector('[name="name"]'), em = form.querySelector('[name="email"]');
        form.classList.remove("is-sending"); form.removeAttribute("aria-busy");
        form.innerHTML = window.fcThanks(data, { name: nm ? nm.value : "", email: em ? em.value.trim() : "" });
        const t = form.querySelector(".form__thanks"); if (t) { t.focus({ preventScroll: true }); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
        document.dispatchEvent(new CustomEvent("fc:sent", { detail: { form: kind, reference: data.reference } }));
        window.dispatchEvent(new CustomEvent("fc:lead", { detail: { type: kind } }));
      } catch (err) {
        // keep everything the visitor typed; the same submission ID is reused so a retry can't duplicate
        (err.fields || []).forEach((n) => { const f = form.querySelector(`[name="${n}"]`); if (f) (f.closest("div,fieldset") || f).classList.add("is-invalid"); });
        stepTimers.forEach(clearTimeout); form.classList.remove("is-sending");
        say("err", (ERRORS[err.code] || ERRORS.server) + fallbackLinks());
        if (button) { button.disabled = false; button.innerHTML = label; }
        sending = false; form.removeAttribute("aria-busy");
      }
    });
  });

})();

/* ---------- Language translator (EN / FR / ES / DE). Google Translate loads ONLY after a visitor picks a language. ---------- */
(function () {
  "use strict";
  const LANGS = ["en", "fr", "es", "de"];
  const cur = () => { const m = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([a-z]{2})/); return m && LANGS.includes(m[1]) ? m[1] : "en"; };
  const setCookie = (val) => {
    const host = location.hostname, exp = val ? "" : ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
    const v = val ? "/en/" + val : "";
    document.cookie = `googtrans=${v};path=/${exp}`;
    if (host.includes(".")) { document.cookie = `googtrans=${v};path=/;domain=${host}${exp}`; document.cookie = `googtrans=${v};path=/;domain=.${host}${exp}`; }
  };
  const load = () => {
    if (window.__fcGT) return; window.__fcGT = 1;
    const box = document.createElement("div"); box.id = "google_translate_element"; box.hidden = true; document.body.appendChild(box);
    window.fcGTInit = () => { try { new google.translate.TranslateElement({ pageLanguage: "en", includedLanguages: "en,fr,es,de", autoDisplay: false }, "google_translate_element"); } catch (_) {} };
    const s = document.createElement("script"); s.src = "https://translate.google.com/translate_a/element.js?cb=fcGTInit"; s.async = true; document.head.appendChild(s);
  };
  const lang = cur();
  if (lang !== "en") { document.documentElement.classList.add("is-translated"); load(); }
  document.querySelectorAll(".lang").forEach((w) => {
    const btn = w.querySelector(".lang__btn"), menu = w.querySelector(".lang__menu");
    w.querySelector(".lang__cur").textContent = lang.toUpperCase();
    w.querySelectorAll("[data-lang]").forEach((b) => { if (b.dataset.lang === lang) b.setAttribute("aria-current", "true"); });
    const close = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); const open = menu.hidden; document.querySelectorAll(".lang__menu").forEach((m) => (m.hidden = true)); menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) menu.querySelector("button").focus(); });
    menu.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lang]"); if (!b) return;
      const to = b.dataset.lang; close();
      if (to === cur()) return;
      setCookie(to === "en" ? "" : to);
      location.reload();
    });
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); btn.focus(); } });
    document.addEventListener("click", (e) => { if (!w.contains(e.target)) close(); });
  });
})();
