/* ==========================================================================
   Royalcrown LeadPilot, extras: welcome sound, chatbot assistant, extra animations
   Loads after main.js. Chat inquiries go to the same Google Sheet endpoint
   as the forms. No cookies, analytics or tracking pixels.
   ========================================================================== */
(function () {
  "use strict";
  const S = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && window.ScrollTrigger;
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
    sget: (k) => { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    sset: (k, v) => { try { sessionStorage.setItem(k, v); } catch (_) {} }
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (text) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;

  /* =====================================================================
     1. WELCOME MESSAGE (silent) + RENDERERS: toolkit, certifications, skill orbit
     ===================================================================== */
  const play = () => {}; // sound removed by request

  if (false) {   // welcome pop-up removed: no unnecessary floating elements
    store.sset("fc-welcomed", "1");
    setTimeout(() => {
      const t = document.createElement("div");
      t.className = "welcome-toast"; t.setAttribute("role", "status");
      t.innerHTML = `<span class="welcome-toast__logo">ROYAL<b>CROWN</b></span><span><b>Welcome!</b> Real estate CRM &amp; lead automation.</span>`;
      document.body.appendChild(t);
      requestAnimationFrame(() => t.classList.add("is-on"));
      setTimeout(() => { t.classList.remove("is-on"); setTimeout(() => t.remove(), 600); }, 4000);
    }, 1400);
  }

  // ---- Skills orbiting the profile photo (click = pitch popover) ----
  $$("[data-orbit]").forEach((orbit) => {
    const skills = (S.orbitSkills || []);
    const n = skills.length;
    orbit.innerHTML = skills.map((sk, i) => `
      <span class="orbit__item" style="--a:${(360 / n) * i}deg"><button type="button" class="orbit__chip" data-skill="${i}" aria-haspopup="dialog" aria-label="${esc(sk.name)}: learn more"><i>${window.fcEmo ? fcEmo(esc(sk.icon)) : esc(sk.icon)}</i>${esc(sk.name)}</button></span>`).join("");
  });
  const pop = document.createElement("div");
  pop.className = "skill-pop"; pop.hidden = true;
  pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true"); pop.setAttribute("aria-labelledby", "skill-pop-title");
  document.body.appendChild(pop);
  let popReturn = null;
  function openSkill(i, from) {
    const sk = (S.orbitSkills || [])[i]; if (!sk) return;
    popReturn = from;
    pop.innerHTML = `<div class="skill-pop__card">
        <button type="button" class="skill-pop__x" aria-label="Close">×</button>
        <span class="skill-pop__ic">${window.fcEmo ? fcEmo(esc(sk.icon)) : esc(sk.icon)}</span>
        <small class="skill-pop__kicker">What you get</small>
        <h3 id="skill-pop-title">${esc(sk.name)}</h3>
        <p class="skill-pop__pitch">${esc(sk.pitch || "")}</p>
        ${(sk.points || []).length ? `<ul>${sk.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>` : ""}
        <div class="skill-pop__actions">
          <a class="btn btn-lime" href="/contact/?service=${encodeURIComponent(sk.link || sk.name)}#form">Request a Custom Quote →</a>
          <button type="button" class="btn btn-ghost" data-pop-chat>Ask a question</button>
        </div>
      </div>`;
    pop.hidden = false;
    requestAnimationFrame(() => pop.classList.add("is-on"));
    $(".skill-pop__x", pop).focus();
  }
  function closeSkill() {
    pop.classList.remove("is-on");
    setTimeout(() => { pop.hidden = true; }, 250);
    popReturn && popReturn.focus && popReturn.focus();
  }
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".orbit__chip[data-skill]");
    if (chip) { e.preventDefault(); openSkill(+chip.dataset.skill, chip); return; }
    if (pop.hidden) return;
    if (e.target.closest(".skill-pop__x") || e.target === pop) closeSkill();
    else if (e.target.closest("[data-pop-chat]")) { closeSkill(); setTimeout(() => { const l = $(".chat__launcher"); if (l && !document.querySelector(".chat.is-open")) l.click(); }, 260); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) closeSkill(); });

  // ---- Portfolio gallery with advanced filtering (from SITE.projects) ----
  const fcProjects = (slot) => {
    if (slot._ac) slot._ac.abort();
    const sig = window.AbortController ? { signal: (slot._ac = new AbortController()).signal } : undefined;
    const preset = (slot.dataset.filter || "").toLowerCase();
    const GROUPS = ["Follow Up Boss", "Lofty", "BoldTrail", "GoHighLevel", "Automation & dashboards"];
    const groupOf = (p) => { const c = [p.title, p.category, p.type].join(" ").toLowerCase();
      return /follow ?up ?boss|fub/.test(c) ? "Follow Up Boss" : /lofty|chime/.test(c) ? "Lofty" : /kvcore|boldtrail/.test(c) ? "BoldTrail" : /gohighlevel|ghl/.test(c) ? "GoHighLevel" : "Automation & dashboards"; };
    const FEAT = { "Follow Up Boss": ["Action plans by lead source", "Lead routing and assignment", "Smart lists and tags"],
      "Lofty": ["Smart plans with auto-apply rules", "Lead scoring and web activity", "Task boards and listing alerts"],
      "BoldTrail": ["Ponds and saved filters", "Vital scoring", "Standardized fields and tags"],
      "GoHighLevel": ["Pipelines and opportunity stages", "SMS and email workflows", "Calendars and forms"],
      "Automation & dashboards": ["Connected apps and triggers", "Conditional routing", "Logging, alerts and reporting"] };
    const objectiveOf = (p) => p.solved || `Set up ${groupOf(p)} so this part of the lead process runs without anyone having to remember it.`;
    let group = new URLSearchParams(location.search).get("group") || "";
    const all = (S.projects || []).filter((p) => !preset || (p.category || "").toLowerCase().includes(preset) || (p.type || "").toLowerCase().includes(preset));
    const PAGE = +slot.dataset.page || 12;
    const kind = (p) => /client/i.test(p.label || "") ? "Client build" : "My own build";
    const cats = [...new Set(all.map((p) => p.category).filter(Boolean))].sort();
    const kinds = [...new Set(all.map(kind))];
    let shown = PAGE;
    if (!all.length) { slot.innerHTML = '<p class="pf-empty">New projects for this category are on the way. <a href="/portfolio/">See the full portfolio →</a></p>'; return; }
    slot.innerHTML = `
      ${slot.dataset.groups !== undefined ? `<div class="pf-groups" role="toolbar" aria-label="Portfolio categories">${["", ...GROUPS].map((gname) => `<button type="button" data-g="${esc(gname)}" aria-pressed="${gname === group}">${gname || "All"} <small>(${(gname ? all.filter((p) => groupOf(p) === gname) : all).length})</small></button>`).join("")}</div>` : ""}
      ${preset ? "" : `<div class="pf-tools" role="search">
        <label class="sr-only" for="pf-q">Search projects</label><input type="search" id="pf-q" placeholder="Search builds, e.g. smart plan, ponds, tasks…" data-pf="q">
        <label class="sr-only" for="pf-c">Category</label><select id="pf-c" data-pf="c"><option value="">All categories</option>${cats.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
        <label class="sr-only" for="pf-k">Project type</label><select id="pf-k" data-pf="k"><option value="">All project types</option>${kinds.map((k) => `<option>${esc(k)}</option>`).join("")}</select>
        <label class="sr-only" for="pf-s">Sort</label><select id="pf-s" data-pf="s"><option value="">Featured first</option><option value="az">A-Z</option></select>
      </div>`}
      <p class="pf-count" aria-live="polite"></p>
      <div class="gallery"></div>
      <div class="gallery__more"><button type="button" class="btn btn-ghost">Load more projects</button></div>`;
    const grid = $(".gallery", slot), moreWrap = $(".gallery__more", slot), countEl = $(".pf-count", slot);
    const ctl = (k) => { const el = $(`[data-pf="${k}"]`, slot); return el ? el.value : ""; };
    const labelHTML = (p) => { const k = kind(p); return `<span class="glabel${k === "Client build" ? " glabel--client" : ""}">${esc(k)}</span>`; };
    function list() {
      const q = ctl("q").trim().toLowerCase(), c = ctl("c"), k = ctl("k");
      let l = all.filter((p) => (!group || groupOf(p) === group) && (!c || p.category === c) && (!k || kind(p) === k) && (!q || [p.title, p.category, p.type, p.inspiredBy].join(" ").toLowerCase().includes(q)));
      if (ctl("s") === "az") l = l.slice().sort((a, b) => a.title.localeCompare(b.title));
      return l;
    }
    function draw(animate) {
      const l = list();
      countEl.textContent = l.length ? `Showing ${Math.min(shown, l.length)} of ${l.length} project${l.length === 1 ? "" : "s"}` : "";
      grid.innerHTML = l.length ? l.slice(0, shown).map((p) => {
        const desc = `${p.solved || p.type || ""}`;
        return `<article class="gcard">
          <a class="gcard__media" href="#" data-lightbox="${esc(p.image)}" data-title="${esc(p.title)}" data-desc="${esc(desc)}" data-cursor="View" aria-label="View ${esc(p.title)} full size">
            <img src="${esc(p.image)}" alt="${esc(p.title)}: ${esc((p.type || "CRM build").toLowerCase())}" loading="lazy">
          </a>
          <div class="gcard__body">${labelHTML(p)}<h3>${esc(p.title)}</h3><p>${esc(p.solved || p.type || p.category || "")}</p>
            ${p.inspiredBy ? `<small class="gcard__note">Inspired by ${esc(p.inspiredBy)}'s website · not affiliated</small>` : ""}
            <details class="gcard__more"><summary>Project details</summary><dl><dt>Platform</dt><dd>${esc(groupOf(p))} · ${esc(p.category || "")}</dd><dt>Problem solved</dt><dd>${esc(objectiveOf(p))}</dd>
              <dt>What is on screen</dt><dd>${esc(p.type || "CRM configuration")}</dd><dt>Features</dt><dd>${esc(FEAT[groupOf(p)].join(" · "))}</dd></dl></details>
            ${p.caseUrl ? `<a class="gcard__case" href="${esc(p.caseUrl)}">Read case study →</a>` : p.case && ["bcode", "house-of-coco", "auren-living"].includes(p.case) ? `<a class="gcard__case" href="/portfolio/${esc(p.case)}/">Read case study →</a>` : ""}${p.demo ? `<a class="gcard__case gcard__demo" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}</div>
        </article>`;
      }).join("") : '<p class="pf-empty">No projects match. Try another search or category.</p>';
      moreWrap.hidden = l.length <= shown;
      if (animate && hasGSAP && !reduce) gsap.from($$(".gcard", grid).slice(-PAGE), { y: 30, opacity: 0, duration: .55, stagger: .04, ease: "power3.out", clearProps: "all" });
      if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
    }
    let t;
    slot.addEventListener("input", (e) => { if (e.target.matches("[data-pf]")) { clearTimeout(t); t = setTimeout(() => { shown = PAGE; draw(true); }, 160); } }, sig);
    slot.addEventListener("change", (e) => { if (e.target.matches("select[data-pf]")) { shown = PAGE; draw(true); } }, sig);
    slot.addEventListener("click", (e) => {
      if (e.target.closest(".gallery__more button")) { shown += PAGE; draw(true); }
      const gb = e.target.closest("[data-g]");
      if (gb) { group = gb.dataset.g; shown = PAGE; $$("[data-g]", slot).forEach((b) => b.setAttribute("aria-pressed", String(b === gb))); draw(true); }
    }, sig);
    draw(false);
  };
  $$("[data-projects]").forEach(fcProjects);
  document.addEventListener("fc:content", () => $$("[data-projects]").forEach(fcProjects));

  /* =====================================================================
     2. CHATBOT, Royalcrown LeadPilot Assistant (rule-based, answers from the business scope)
     ===================================================================== */
  const KB = [
    { id: "greet", k: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "howdy"], a: () => `Hi there! I'm the Royalcrown LeadPilot assistant. We build <b>CRM automation and lead follow-up systems</b> for real estate agents, teams and brokerages. Ask me about your CRM, lead capture or follow-up.`, q: ["What do you do?", "Which CRMs?", "Free lead audit", "How much does it cost?"] },
    { id: "about", k: ["what is royalcrown", "royalcrown", "leadpilot", "lead pilot", "who are you", "about", "what do you do", "freelance", "freelancer", "agency", "company", "expertise", "specialize", "specialize"], a: () => `<b>Royalcrown LeadPilot</b> helps real estate agents, teams and brokerages manage inquiries properly. The focus is not just setting up a CRM. The point is making sure your lead process works from the moment an inquiry arrives.<br><br>Three areas:<br><b>CRM setup &amp; automation</b><br><b>Lead capture &amp; integration</b><br><b>SMS, email &amp; follow-up automation</b>`, q: ["Which CRMs?", "Lead capture", "Follow-up automation", "Free lead audit"] },
    { id: "services", k: ["services", "what can you do", "offer", "help with", "list of services", "all services"], a: () => `Here is what gets built:<br><br>• <b>CRM setup &amp; automation</b>: action plans, lead routing, pipeline stages, tags, smart lists, tasks and reminders<br>• <b>Lead capture &amp; integration</b>: website forms, Facebook and Instagram lead forms, Google Ads, Zillow, Realtor.com, open house inquiries, APIs and webhooks<br>• <b>SMS, email &amp; follow-up</b>: automated responses, buyer and seller sequences, escalation, booking reminders, long-term nurturing and reactivation<br><br><a href="/services/">See all services →</a>`, q: ["CRM setup", "Lead capture", "Follow-up automation", "Free lead audit"] },
    { id: "crms", k: ["crm", "crms", "which crm", "platform", "platforms", "follow up boss", "followupboss", "fub", "lofty", "gohighlevel", "ghl", "boldtrail", "kvcore", "chime", "which platform"], a: () => `The work is centered on <b>Follow Up Boss</b>, <b>Lofty</b> and <b>GoHighLevel</b>. Builds in Lofty, Follow Up Boss and BoldTrail are shown on the <a href="/portfolio/">portfolio</a>.<br><br>You usually do <b>not</b> need a new CRM. More often the one you have simply needs to work properly.`, q: ["See the portfolio", "CRM setup", "Do I need a new CRM?", "Free lead audit"] },
    { id: "tools", k: ["tools", "integration tools", "make.com", "make", "n8n", "zapier", "twilio", "api", "apis", "webhook", "webhooks", "automation tool"], a: () => `Alongside the CRMs: <b>Make.com</b>, <b>n8n</b>, <b>Zapier</b>, <b>Twilio</b>, plus direct <b>APIs and webhooks</b> where a native integration does not exist.<br><br>Where it fits, AI-assisted lead qualification, initial inquiry handling, appointment workflows and human handoff can be added.`, q: ["Lead capture", "AI qualification", "Free lead audit"] },
    { id: "crmsetup", k: ["crm setup", "set up my crm", "configure", "configuration", "action plan", "action plans", "pipeline", "stages", "tags", "custom fields", "smart list", "smart lists", "segmentation", "routing", "round robin", "round-robin", "assignment", "notifications"], a: () => `<b>CRM setup &amp; automation</b> covers:<br>• Follow Up Boss setup, action plans, lead routing and automation<br>• Lead assignment, round-robin distribution and agent notifications<br>• Pipeline stages, tags, custom fields, smart lists and contact segmentation<br>• Follow-up tasks, reminders and workflow automation<br>• CRM cleanup, data imports and migration support<br>• Lead source tracking and pipeline organization<br><br><a href="/services/crm-setup-automation/">CRM setup &amp; automation →</a>`, q: ["Lead capture", "CRM cleanup", "How much does it cost?"] },
    { id: "capture", k: ["lead capture", "capture", "integration", "integrations", "connect", "portal", "portals", "landing page", "website form", "forms"], a: () => `<b>Lead capture &amp; integration</b> connects your sources so inquiries reach the right place:<br>• Website forms and landing pages<br>• Facebook and Instagram lead forms<br>• Google Ads inquiries<br>• Zillow, Realtor.com and other supported property portals<br>• Open house and property inquiries<br>• API integrations, webhooks and automated data transfer<br><br><a href="/services/lead-capture-integration/">Lead capture &amp; integration →</a>`, q: ["CRM setup", "Follow-up automation", "Free lead audit"] },
    { id: "followup", k: ["follow up", "follow-up", "followup", "sms", "text", "texting", "email automation", "sequence", "sequences", "drip", "nurture", "nurturing", "escalation", "reminder", "reminders", "appointment", "booking"], a: () => `<b>SMS, email &amp; follow-up automation</b> keeps your team consistent:<br>• Automated SMS and email responses<br>• Buyer and seller follow-up sequences<br>• Lead notifications and escalation workflows<br>• Appointment booking and reminders<br>• Long-term lead nurturing<br>• Old lead reactivation workflows<br><br><a href="/services/sms-email-follow-up/">Follow-up automation →</a>`, q: ["Old lead reactivation", "Is automated texting allowed?", "Free lead audit"] },
    { id: "reactivation", k: ["reactivation", "reactivate", "old leads", "dead leads", "cold leads", "database", "old database", "past leads", "revive"], a: () => `<b>Old lead reactivation</b> works the database you already paid for: segmentation by age, source and last contact, a reactivation sequence across text and email, reply handling with fast handoff to an agent, and opt-outs honoured and recorded.<br><br><a href="/services/old-lead-reactivation/">Old lead reactivation →</a>`, q: ["Follow-up automation", "How much does it cost?", "Free lead audit"] },
    { id: "cleanup", k: ["cleanup", "clean up", "duplicate", "duplicates", "messy", "migration", "migrate", "import", "data import", "move crm", "switch crm", "dirty data"], a: () => `<b>CRM cleanup and migration</b>: duplicate detection and merging, tag, stage and source structure rebuilt and documented, stale records separated out, field mapping with a test migration first, then a verification pass after the move.`, q: ["CRM setup", "Do I need a new CRM?", "Free lead audit"] },
    { id: "newcrm", k: ["do i need a new crm", "need a new crm", "should i switch", "change crm", "replace my crm"], a: () => `Usually not. You do not necessarily need a new CRM. More often you need your existing system to work better. A migration only makes sense when the platform you have genuinely cannot do the job, and only if you ask for it.`, q: ["Which CRMs?", "CRM cleanup", "Free lead audit"] },
    { id: "ai", k: ["ai", "artificial intelligence", "ai agent", "voice agent", "chatbot", "qualification", "qualify", "qualifying", "handoff", "hand off"], a: () => `Where appropriate, AI-assisted <b>lead qualification</b>, <b>initial inquiry handling</b>, <b>appointment workflows</b> and <b>human handoff</b> can be implemented, so a lead gets an answer quickly and a person takes over at the right moment.<br><br>Any automated first responder is clearly disclosed as automated.`, q: ["Follow-up automation", "Is automated texting allowed?", "Free lead audit"] },
    { id: "audit", k: ["audit", "free audit", "lead audit", "lead leak", "review my crm", "whats wrong", "what's wrong", "check my setup"], a: () => `The <b>free lead audit</b> reviews how your inquiries arrive, who they are assigned to, what happens after a new inquiry, and where follow-up stops. You get written findings and a prioritized fix list, yours whether or not you go ahead.<br><br><a href="/lead-audit/">Request the free lead audit →</a>`, q: ["How do you work?", "How much does it cost?", "Book a call"] },
    { id: "process", k: ["how do you work", "process", "steps", "approach", "what happens next", "timeline", "how long", "how fast"], a: () => `Six steps:<br>1. Understand your current CRM, lead sources and follow-up process<br>2. Identify gaps, missed actions and opportunities to improve<br>3. Map out the automation before implementation<br>4. Configure the CRM and connect the required tools<br>5. Test lead capture, routing, messages and handoffs<br>6. Provide clear documentation and a practical handover<br><br><a href="/how-it-works/">How it works →</a>`, q: ["Free lead audit", "How much does it cost?", "Book a call"] },
    { id: "price", k: ["price", "pricing", "cost", "how much", "budget", "quote", "rate", "fee", "charge", "expensive"], a: () => `Work is quoted <b>per project</b> after the free audit, because the right scope depends on what the audit finds. There is no commission share and no mark-up on software. You pay your CRM and messaging providers directly, in your own accounts.<br><br><a href="/pricing/">See the packages →</a>`, q: ["Packages", "Free lead audit", "Request a custom quote"] },
    { id: "packages", k: ["packages", "package", "plans", "plan", "what do you offer", "options"], a: () => `Five packages:<br>1. <b>Lead Leak Audit</b> .  free, written findings<br>2. <b>Speed-to-Lead Launch</b> .  capture, routing and the follow-up sequence<br>3. <b>Reactivation Sprint</b> .  work the database you already have<br>4. <b>CRM Cleanup &amp; Migration</b><br>5. <b>Care Plan</b> .  ongoing monitoring and changes<br><br><a href="/pricing/">See what is included →</a>`, q: ["How much does it cost?", "Free lead audit", "Book a call"] },
    { id: "portfolio", k: ["portfolio", "case study", "case studies", "examples", "work", "previous work", "show me", "proof", "screenshots"], a: () => `The <a href="/portfolio/">portfolio</a> shows three builds: <b>Lofty</b> (smart plans, lead scoring, task routing), <b>Follow Up Boss</b> (lead records, action plans, task flow) and <b>BoldTrail</b> (contact operations and listing workflows).<br><br>Every screen is from an environment built and configured in-house .  not a client account, and not presented as paid client work.`, q: ["Which CRMs?", "Free lead audit", "Book a call"] },
    { id: "compliance", k: ["compliance", "compliant", "tcpa", "10dlc", "legal", "consent", "opt out", "opt-out", "unsubscribe", "quiet hours", "is texting allowed", "allowed", "spam", "regulation"], a: () => `Automated text, email and voice outreach is regulated. Builds include consent capture stored against the record, opt-out handling that stops everything, quiet hours per market, and TCPA considerations plus 10DLC registration as part of the scope discussion.<br><br>No build is ever described as "fully compliant" .  nobody can promise that on your behalf. <b>This is not legal advice</b>; take advice for your own jurisdiction.<br><br><a href="/trust/">How compliance is handled →</a>`, q: ["Follow-up automation", "Free lead audit", "Book a call"] },
    { id: "who", k: ["who do you work with", "clients", "agents", "teams", "brokerage", "brokerages", "team lead", "solo agent", "investor", "property manager"], a: () => `Residential real estate <b>agents</b>, <b>teams</b> and <b>brokerages</b>. A solo agent with one lead source and a brokerage with nine are different builds, which is why everything is quoted after the audit.`, q: ["Free lead audit", "Packages", "Book a call"] },
    { id: "ownership", k: ["ownership", "own", "who owns", "lock in", "lock-in", "keep", "if we stop", "cancel", "leave"], a: () => `Everything is built inside accounts <b>you own</b>, under your own logins, and you get written documentation of every workflow. There is no agency account in the middle and nothing stops working if we stop working together.`, q: ["How do you work?", "Free lead audit", "Book a call"] },
    { id: "certs", k: ["certification", "certifications", "certificate", "qualified", "credentials", "hubspot"], a: () => `Certificates actually held are listed on the <a href="/certifications/">certifications page</a>. Several real estate CRMs do not issue public certificates at all .  where that is the case, a screen share of the work is more useful than a badge.`, q: ["See the portfolio", "Free lead audit", "Book a call"] },
    { id: "book", k: ["book", "call", "strategy call", "meeting", "schedule", "appointment", "talk", "speak"], a: () => `Happy to talk. <a href="/book-a-call/">Book a call →</a><br><br>Bring: roughly how many leads you get a month and from where, who answers them first, and what currently happens after a new inquiry arrives.`, q: ["Free lead audit", "Contact details", "Request a custom quote"] },
    { id: "phone", k: ["call you", "phone number", "your number", "can i call", "ring you", "telephone", "direct line", "mobile number"], a: () => `Yes, call me on <a href="tel:${(window.SITE||{}).phoneIntl||""}">${(window.SITE||{}).phone||""}</a>. If I am on another call, leave a message or send the same question on <a href="${wa("Hi Royalcrown LeadPilot, I tried calling.")}" target="_blank" rel="noopener">WhatsApp</a> and you get an answer inside the hour.`, q: ["Book a call", "Free lead audit", "What do you do?"] },
    { id: "contact", k: ["contact", "email", "whatsapp", "reach", "get in touch", "message"], a: () => `<a href="tel:${(window.SITE||{}).phoneIntl||""}">${(window.SITE||{}).phone||""}</a> is the direct line<br><a href="mailto:${(window.SITE||{}).email}">${(window.SITE||{}).email}</a><br><a href="${wa("Hi Royalcrown LeadPilot, I'd like to talk about my real estate lead follow-up.")}" target="_blank" rel="noopener">WhatsApp</a> for quick questions<br><a href="/book-a-call/">Book a call</a><br><br>Replies in under 1 hour, any day of the week.`, q: ["Book a call", "Free lead audit", "Request a custom quote"] },
    { id: "quote", k: ["quote", "custom quote", "proposal", "estimate", "send me a quote"], a: () => `Tell me three things and a quote follows the audit: your <b>CRM platform</b>, <b>where your leads come from</b>, and <b>what currently happens after a new inquiry arrives</b>.<br><br>Start here: <a href="/contact/#form">send an inquiry</a> or <a href="/lead-audit/">request the free audit</a>.`, q: ["Free lead audit", "How much does it cost?", "Book a call"] },
    { id: "outofscope", k: ["website design", "build me a website", "logo", "branding", "seo", "run my ads", "ads management", "google ads management", "social media manager", "mobile app", "photography"], a: () => `The focus is <b>real estate CRM systems and lead operations</b>: capture, routing, follow-up and clean data. Ad management, listing photography, branding and standalone app development are outside that .  happy to say so rather than take work that is not the specialism.`, q: ["What do you do?", "Free lead audit", "Book a call"] },
    { id: "speed", k: ["speed to lead", "response time", "how fast", "first five minutes", "5 minutes", "reply fast", "instant reply", "respond quickly", "react quickly"], a: () => `<b>Speed to lead</b> is the single biggest fix in most setups. A new inquiry gets an automatic acknowledgement within seconds, carrying the agent's name, then a call task is raised for the owner with an escalation if nobody picks it up.<br><br><a href="/insights/speed-to-lead-real-estate/">Read the guide &rarr;</a>`, q: ["Follow-up automation", "Free lead audit", "Book a call"] },
    { id: "missedcalls", k: ["missed call", "missed calls", "no answer", "call back", "nobody answers", "phone rings out"], a: () => `A missed call can trigger an automatic text within seconds: "Sorry I missed you, I'm with a client .  is this about a property?" It keeps the conversation open and puts the lead back in the CRM instead of in a call log nobody reads.`, q: ["Follow-up automation", "Free lead audit", "Book a call"] },
    { id: "afterhours", k: ["after hours", "night", "nights", "weekend", "weekends", "sunday", "out of office", "holiday", "evening", "overnight"], a: () => `Most portal leads arrive in the evening and at weekends, which is exactly when nobody is watching. The automation covers that window: instant acknowledgement, a holding message that sets an honest expectation, and the call task waiting at the top of the list in the morning.`, q: ["Speed to lead", "Follow-up automation", "Free lead audit"] },
    { id: "zillow", k: ["zillow", "zillow premier", "zillow flex"], a: () => `Zillow inquiries can be routed into your CRM with the source recorded, so the follow-up starts automatically and you can judge the spend later. What is possible depends on your Zillow product and what your CRM supports .  that gets checked before anything is promised.`, q: ["Lead capture", "Which CRMs?", "Free lead audit"] },
    { id: "realtordotcom", k: ["realtor.com", "realtor com", "move inc", "connections plus"], a: () => `Realtor.com leads are handled the same way as other portals: into the CRM with the source tagged, routed to an owner, and the first message out immediately. Exactly how they arrive depends on your subscription, so that is confirmed first.`, q: ["Lead capture", "Zillow", "Free lead audit"] },
    { id: "facebookads", k: ["facebook lead", "facebook ads", "instagram lead", "meta lead", "lead form", "lead ads", "fb leads"], a: () => `Facebook and Instagram lead forms can push straight into the CRM in real time instead of sitting in a CSV. Campaign, ad set and form are recorded on the lead, so the reporting can later tell you which campaign produced closings, not just which produced cheap leads.<br><br><a href="/insights/facebook-and-google-ads-lead-sync/">Read the guide &rarr;</a>`, q: ["Lead capture", "Reporting", "Free lead audit"] },
    { id: "googleads2", k: ["google ads lead", "google lead form", "ppc", "adwords", "search ads"], a: () => `Google lead form extensions and landing page forms both connect the same way: straight into the CRM with the campaign recorded. Ad management itself is not something I take on .  I handle what happens to the lead after the click.`, q: ["Lead capture", "What do you do?", "Free lead audit"] },
    { id: "openhouse2", k: ["open house", "sign in sheet", "sign-in", "qr code", "visitor"], a: () => `Open house visitors can sign in on a tablet or by QR code, straight into the CRM tagged with the property, with consent captured at the door. The follow-up goes out the same evening while they still remember which house was which.<br><br><a href="/insights/open-house-follow-up/">Read the guide &rarr;</a>`, q: ["Lead capture", "Follow-up automation", "Free lead audit"] },
    { id: "idx", k: ["idx", "website lead", "site lead", "property search", "saved search", "home valuation", "valuation form", "cma request"], a: () => `Website and IDX leads are often the best ones and the worst handled. Forms get mapped to the CRM stage they should create, with the page they came from recorded, and the valuation or search request attached to the record so the first reply can reference it.<br><br><a href="/insights/website-forms-that-convert/">Read the guide &rarr;</a>`, q: ["Lead capture", "Speed to lead", "Free lead audit"] },
    { id: "signcall", k: ["sign call", "call tracking", "tracking number", "callrail", "yard sign"], a: () => `Call tracking numbers can be wired so every sign call creates or updates a CRM record with the property attached. That turns the phone into a measurable lead source instead of a blind spot.`, q: ["Lead capture", "Reporting", "Free lead audit"] },
    { id: "referral2", k: ["referral", "referrals", "past client", "past clients", "repeat business", "sphere", "sphere of influence", "database of past clients"], a: () => `Past clients are the cheapest source of business and the easiest to neglect. A light-touch track handles closing anniversaries, property value updates for the address they bought, and one well-timed referral ask .  all from the closing date on the record.<br><br><a href="/insights/referral-and-past-client-automation/">Read the guide &rarr;</a>`, q: ["Old lead reactivation", "Follow-up automation", "Free lead audit"] },
    { id: "sellerleads", k: ["seller lead", "seller leads", "listing lead", "vendor", "homeowner", "seller nurture"], a: () => `Seller leads move on a different clock: most are a year or more from listing, and the trigger is usually something outside your control. The nurture track is slower and tied to their own address .  value updates, street-level sales, and one direct question every six months.<br><br><a href="/insights/seller-lead-nurture/">Read the guide &rarr;</a>`, q: ["Follow-up automation", "Buyer leads", "Free lead audit"] },
    { id: "buyerleads", k: ["buyer lead", "buyer leads", "first time buyer", "buyer nurture", "buyer guide"], a: () => `Buyer leads need criteria captured early and listing matches that actually match. The sequence asks one question in the first message, sorts the ready from the curious, and keeps the rest on a monthly track that stays useful rather than pestering.<br><br><a href="/insights/buyer-guide-automation/">Read the guide &rarr;</a>`, q: ["Follow-up automation", "Seller leads", "Free lead audit"] },
    { id: "investorleads", k: ["investor", "investors", "flipper", "cash buyer", "portfolio buyer"], a: () => `Investor leads qualify on numbers rather than emotion, so the capture asks different questions: target return, financing, and how many units they already hold. Those become fields, which means the follow-up can be specific instead of generic.`, q: ["Lead capture", "CRM setup", "Free lead audit"] },
    { id: "rentals", k: ["rental", "rentals", "tenant", "letting", "property management", "landlord"], a: () => `Property management inquiries can run on the same stack: capture, routing, acknowledgement and follow-up. The fields and the sequence differ from sales, and that gets set up for how you actually work rather than forced into a sales pipeline.`, q: ["CRM setup", "Who do you work with?", "Free lead audit"] },
    { id: "newdev", k: ["new development", "new build", "off plan", "off-plan", "developer", "pre construction"], a: () => `New development inquiries usually need a longer nurture and a reservation pipeline rather than a normal buyer pipeline. Both can live in one CRM with separate stages, so reporting stays honest.`, q: ["CRM setup", "Pipeline stages", "Free lead audit"] },
    { id: "commercial", k: ["commercial", "office space", "retail space", "industrial", "land"], a: () => `Commercial inquiries are lower volume and much higher value, so the win is accurate capture and disciplined follow-up rather than heavy automation. The same CRM work applies, with a shorter and more personal sequence.`, q: ["CRM setup", "Who do you work with?", "Free lead audit"] },
    { id: "luxury", k: ["luxury", "high end", "prestige", "million dollar"], a: () => `At the top of the market, an obviously automated text does more harm than good. The automation sits behind the scenes: tasks, reminders, timing and data, with the messages still written and sent by a person.`, q: ["Follow-up automation", "Who do you work with?", "Free lead audit"] },
    { id: "soloagent", k: ["solo agent", "just me", "one person", "single agent", "i work alone", "individual agent"], a: () => `A solo agent usually needs three things and nothing more: an instant acknowledgement, a daily call list, and a follow-up sequence that stops when somebody replies. That is a small build, and it is quoted as one.`, q: ["How much does it cost?", "Free lead audit", "Book a call"] },
    { id: "brokerage2", k: ["brokerage", "broker", "many agents", "team of", "agents on my team", "multiple agents", "office"], a: () => `With several agents the questions change: who owns a lead, what happens if they do not act, and what the owner can see. That means routing rules, escalation, and reporting that compares like with like.<br><br><a href="/insights/lead-routing-rules/">Read the guide &rarr;</a>`, q: ["Lead routing", "Reporting", "Free lead audit"] },
    { id: "isa", k: ["isa", "inside sales", "appointment setter", "call center", "va", "virtual assistant"], a: () => `If you have an ISA or a VA, the automation should hand them a prioritized list rather than replace them. Routing, task creation and escalation make their day predictable; the conversation is still theirs.`, q: ["Lead routing", "CRM setup", "Free lead audit"] },
    { id: "adoption", k: ["adoption", "agents won't use", "agents refuse", "wont use the crm", "nobody uses", "get agents to use", "training the team", "buy in"], a: () => `Adoption usually fails for mechanical reasons: too many required fields, logging a call takes four clicks, and the CRM gives the agent nothing back. The build cuts required fields to the minimum and hands them a daily call list worth opening.<br><br><a href="/insights/crm-adoption-with-agents/">Read the guide &rarr;</a>`, q: ["CRM setup", "Training", "Free lead audit"] },
    { id: "hubspot2", k: ["hubspot", "hub spot"], a: () => `HubSpot works well for real estate when the properties and criteria are modelled properly. It is also where my own certificates are held .  those are listed on the <a href="/certifications/">certifications page</a>.`, q: ["Which CRMs?", "Certifications", "Free lead audit"] },
    { id: "sierra", k: ["sierra", "sierra interactive"], a: () => `Sierra Interactive site and CRM integrations are part of the work shown on the <a href="/portfolio/">portfolio</a>: website forms and widgets mapped to CRM stages with a sync log so a failure is visible the same hour.`, q: ["See the portfolio", "Lead capture", "Free lead audit"] },
    { id: "realgeeks", k: ["real geeks", "realgeeks", "ylopo", "cinc", "commissions inc", "propertybase", "brivity", "wise agent", "top producer", "liondesk"], a: () => `Most real estate CRMs can be made to work properly .  the question is what yours supports natively and what needs a webhook. Tell me which one you are on and I will say plainly whether it can do what you want.`, q: ["Which CRMs?", "Do I need a new CRM?", "Free lead audit"] },
    { id: "sheets", k: ["google sheet", "google sheets", "spreadsheet", "excel", "airtable", "notion"], a: () => `Plenty of small teams run on a spreadsheet, and that is fine until two people edit it at once. A sheet can stay as the reporting layer while the CRM does the work, which keeps the view you are used to without the version problem.`, q: ["CRM setup", "Reporting", "Free lead audit"] },
    { id: "dialer", k: ["dialer", "power dialer", "auto dialer", "phone system", "voip", "ringcentral", "openphone", "aircall"], a: () => `Phone systems can be connected so calls log themselves against the record and a missed call triggers a text. Which features are available depends on the provider, and that gets checked before it is quoted.`, q: ["Lead capture", "Missed calls", "Free lead audit"] },
    { id: "rvm", k: ["ringless", "voicemail drop", "rvm", "voice broadcast"], a: () => `Ringless voicemail and voice broadcasting sit in a grey area in several markets and can damage a number's reputation. I will build it if you ask, with the risks stated in writing, but it is not what I recommend first. <b>This is not legal advice.</b>`, q: ["Is automated texting allowed?", "Follow-up automation", "Book a call"] },
    { id: "deliverability", k: ["deliverability", "spam folder", "going to spam", "not delivered", "emails not arriving", "bounce", "bounces", "open rate"], a: () => `Low open rates are usually a delivery problem, not a content one. SPF, DKIM and DMARC on your sending domain, a proper sending address rather than a free mailbox, and bounce suppression fix most of it.<br><br><a href="/insights/email-deliverability-for-agents/">Read the guide &rarr;</a>`, q: ["Follow-up automation", "Is automated texting allowed?", "Free lead audit"] },
    { id: "smsoremail", k: ["sms or email", "text or email", "which channel", "better than email", "should i text"], a: () => `Text for acknowledgement, confirmation, a single question and anything time-sensitive. Email for guides, listings with photos and anything they will refer back to. Using the wrong one at the wrong moment is why follow-up gets ignored.<br><br><a href="/insights/sms-vs-email-real-estate/">Read the guide &rarr;</a>`, q: ["Follow-up automation", "Deliverability", "Free lead audit"] },
    { id: "a2p", k: ["10dlc", "a2p", "campaign registration", "brand registration", "twilio registration", "number registration"], a: () => `Automated texting in the US needs the sending number registered, which takes paperwork and a few days. It is raised at scoping rather than discovered after launch, and the registration is done in your own account so you keep it.`, q: ["Is automated texting allowed?", "Follow-up automation", "Book a call"] },
    { id: "quiethours", k: ["quiet hours", "too early", "too late", "what time", "time of day", "timezone rules"], a: () => `Quiet hours are set per market, based on the lead's own location rather than yours, and the sequence holds messages until the window opens. It is a small setting that avoids a large problem.`, q: ["Is automated texting allowed?", "Follow-up automation", "Free lead audit"] },
    { id: "optin", k: ["opt in", "opt-in", "consent", "permission", "did they agree", "consent capture"], a: () => `Consent is captured at the point of entry, with the wording visible on the form, and stored against the record with a timestamp and the source. That record is what matters later, and it is tracked per channel rather than assumed.`, q: ["Is automated texting allowed?", "CRM setup", "Free lead audit"] },
    { id: "dnc", k: ["do not call", "dnc", "suppression", "blacklist", "unsubscribed", "stopped"], a: () => `An opt-out stops everything, across every channel and every sequence, and it is recorded on the record rather than just removed from one list. Suppression is checked before any reactivation campaign goes out.`, q: ["Old lead reactivation", "Is automated texting allowed?", "Free lead audit"] },
    { id: "privacy", k: ["gdpr", "casl", "privacy law", "data protection", "outside the us", "canada", "uk law", "europe"], a: () => `Rules differ by market, and I will not pretend otherwise. Consent capture, opt-out handling and keeping only the data you need are built in; the specific legal position for your jurisdiction is something to take advice on. <b>This is not legal advice.</b>`, q: ["Is automated texting allowed?", "How is my data handled?", "Book a call"] },
    { id: "templates", k: ["message templates", "copy", "copywriting", "what do the messages say", "scripts", "wording", "write the messages"], a: () => `Draft messages come with the build and you approve every one before it sends. They are written to sound like you, not like a system, and they are plain text rather than branded HTML, because that is what gets replies.`, q: ["Follow-up automation", "AI qualification", "Free lead audit"] },
    { id: "aiwriting", k: ["ai written", "ai messages", "chatgpt", "written by ai", "sound robotic", "robotic"], a: () => `If a lead can tell a machine wrote it, it has failed. Messages are short, specific and in your voice; where AI helps is sorting and qualifying, not pretending to be you.`, q: ["AI qualification", "Follow-up automation", "Free lead audit"] },
    { id: "sitechat", k: ["chatbot for my site", "chat widget", "live chat", "website chatbot", "bot on my site"], a: () => `A website chat widget can qualify, answer common questions and write straight into the CRM .  much like this one. It is disclosed as automated, and it hands over to a person at the point that matters.`, q: ["AI qualification", "Lead capture", "Free lead audit"] },
    { id: "reporting", k: ["reporting", "dashboard", "dashboards", "kpi", "metrics", "numbers", "report", "analytics", "visibility"], a: () => `Reporting is built last, on data that is finally clean. The useful version is one page: lead volume and cost by source, median response time per agent, the two conversion ratios, and deals closed against the same month last year.<br><br><a href="/insights/agent-performance-reporting/">Read the guide &rarr;</a>`, q: ["Attribution", "CRM setup", "Free lead audit"] },
    { id: "attribution", k: ["attribution", "which source", "where leads come from", "source tracking", "utm", "campaign tracking"], a: () => `Source is recorded at the point the lead enters, not typed in later, and both first and latest touch are kept. Without that, every conversation about ad spend is guesswork.<br><br><a href="/insights/which-lead-source-produces-deals/">Read the guide &rarr;</a>`, q: ["Reporting", "Lead capture", "Free lead audit"] },
    { id: "roi", k: ["roi", "worth it", "return", "pay for itself", "payback", "justify"], a: () => `The honest answer is that it depends on your numbers, which is why there is a <a href="/tools/lead-leak-calculator/">free calculator</a> that uses your own leads, contact rate, close rate and commission rather than mine. No promised percentages, no borrowed case study figures.`, q: ["Free tools", "How much does it cost?", "Free lead audit"] },
    { id: "softwarecost", k: ["software cost", "subscription", "monthly fee", "who pays for", "twilio cost", "license cost", "license cost", "extra costs"], a: () => `You pay your CRM and messaging providers directly, in your own accounts, at their own prices. There is no mark-up and no reselling. The only thing you pay me is the project fee.`, q: ["How much does it cost?", "Ownership", "Free lead audit"] },
    { id: "contract", k: ["contract", "agreement", "terms", "paperwork", "sow", "scope document"], a: () => `Every project starts with a written scope: what is being built, what it depends on from you, and what is not included. The price in it does not move unless the scope does.`, q: ["How do you work?", "How much does it cost?", "Book a call"] },
    { id: "payment", k: ["payment", "deposit", "invoice", "pay", "milestone", "upfront", "installment"], a: () => `Projects are normally split into a deposit and a balance on handover, with larger builds broken into milestones. The exact terms are set out in the written scope before anything starts.`, q: ["Contract", "How much does it cost?", "Book a call"] },
    { id: "nda", k: ["nda", "confidential", "non disclosure", "privacy agreement"], a: () => `Happy to sign an NDA. Client names and client data are not published, and anything shown on this site either carries no client details or has them redacted.`, q: ["How is my data handled?", "Contract", "Book a call"] },
    { id: "revisions", k: ["revision", "revisions", "changes", "tweaks", "amend", "adjust after"], a: () => `Changes inside the agreed scope are part of the build, and testing continues until the flows do what the scope says. New things you think of afterwards are quoted separately so you can decide whether they are worth it.`, q: ["Contract", "Support after handover", "Book a call"] },
    { id: "support", k: ["support", "after handover", "maintenance", "ongoing", "aftercare", "warranty", "if something breaks"], a: () => `Every build is followed by a settling-in period where anything not behaving as specified gets fixed. Beyond that there is an optional care plan for monitoring and changes .  optional, not a condition of the build working.`, q: ["Packages", "Ownership", "Book a call"] },
    { id: "training", k: ["training", "teach", "show my team", "handover session", "walkthrough", "onboarding"], a: () => `Handover includes a recorded walkthrough and written documentation of every workflow, so a new agent can be brought up to speed without me. A live session with the team can be included too.`, q: ["Documentation", "How do you work?", "Book a call"] },
    { id: "docs", k: ["documentation", "documented", "write it down", "manual", "how do i know what it does"], a: () => `Every workflow is documented: what triggers it, what it sends, what stops it, and who owns it. That document is the difference between a system you own and one only I understand.<br><br><a href="/insights/crm-handover-documentation/">Read the guide &rarr;</a>`, q: ["Training", "Ownership", "Free lead audit"] },
    { id: "howlong", k: ["how long does it take", "lead time", "when can you start", "delivery time", "turnaround", "build time"], a: () => `A focused speed-to-lead build is usually a matter of days. A full CRM rebuild with migration is weeks, mostly spent on data rather than configuration. You get a timeline in the written scope rather than a guess in a chat.`, q: ["How do you work?", "Rush work", "Book a call"] },
    { id: "rush", k: ["rush", "urgent", "asap", "need it now", "this week", "emergency"], a: () => `Rush work is possible and is priced accordingly, because it means reordering other commitments. Say what the deadline is driven by and I will tell you honestly whether it is realistic.`, q: ["How long does it take?", "How much does it cost?", "Book a call"] },
    { id: "timezone", k: ["time zone", "timezone", "working hours", "what hours", "available", "based in", "where are you"], a: () => `I work with teams across time zones and answer messages any day of the week, with replies in under an hour. Calls are booked at a time that suits your day, not mine.`, q: ["Book a call", "Contact details", "Free lead audit"] },
    { id: "access", k: ["what access", "access do you need", "login", "logins", "admin access", "permissions", "credentials"], a: () => `Admin access to the CRM and to the specific tools being connected, created as your own user for me rather than shared passwords. Access is removed at handover unless you keep a care plan.`, q: ["How is my data handled?", "Ownership", "Book a call"] },
    { id: "security", k: ["security", "data handled", "my data", "safe", "store my data", "who sees"], a: () => `Your data stays in your accounts. Nothing is copied into a system of mine, credentials are never shared in plain text, and anything exported during a migration is deleted once the move is verified.<br><br><a href="/trust/">How data is handled &rarr;</a>`, q: ["Ownership", "NDA", "Book a call"] },
    { id: "testing", k: ["testing", "how do you test", "qa", "test leads", "before go live", "go live"], a: () => `Every flow is tested with real submissions through the real forms before launch: capture, routing, the first message, the stop conditions and the escalation. Test records are then cleared out so your reporting starts clean.`, q: ["How do you work?", "Documentation", "Free lead audit"] },
    { id: "guarantee", k: ["guarantee", "promise", "results", "more deals", "increase sales", "how many deals", "roi guarantee", "guaranteed"], a: () => `No. Nobody can honestly guarantee deals, because closing depends on your market, your pricing and your conversations. What is guaranteed is that the system does what the written scope says, and that you can see what it is doing.`, q: ["ROI", "Free tools", "Free lead audit"] },
    { id: "refund", k: ["refund", "money back", "if i'm not happy", "not satisfied"], a: () => `If a build does not do what the scope says, it gets fixed. Terms around deposits and cancellation are written into the scope before you commit, so neither of us is guessing later.`, q: ["Contract", "Payment terms", "Book a call"] },
    { id: "diy", k: ["can i do it myself", "do it myself", "do this myself", "diy", "learn it", "why not do it myself", "course", "tutorial"], a: () => `Honestly, a lot of it you can. The guides on this site are written so you can. Where it usually goes wrong is when one change touches three systems and a quiet failure loses leads for months before anyone notices.<br><br><a href="/insights/">Read the guides &rarr;</a>`, q: ["Insights", "Free tools", "Free lead audit"] },
    { id: "whynotva", k: ["why not a va", "hire a va", "in house", "assistant instead", "why not an agency", "big agency"], a: () => `A VA can work a list; they cannot build the routing that creates the list. An agency will often put your leads in their own account. This is a founder-led build inside accounts you own, documented so anyone can take it over.`, q: ["Ownership", "Who do you work with?", "Free lead audit"] },
    { id: "experience", k: ["how long have you", "experience", "years", "background", "track record", "how many clients"], a: () => `The work shown on this site is real build work in Lofty, Follow Up Boss, BoldTrail, GoHighLevel and HubSpot, with the screens to go with it. There are no invented numbers or borrowed case studies anywhere on the site, which is deliberate.`, q: ["See the portfolio", "Certifications", "Free lead audit"] },
    { id: "whyme", k: ["why you", "why should i", "what makes you different", "competitors", "others"], a: () => `Three things: you work with me directly rather than an account manager, everything is built in accounts you own and documented, and nothing on this site claims a result it cannot show.`, q: ["See the portfolio", "Ownership", "Free lead audit"] },
    { id: "insights", k: ["blog", "insights", "articles", "guides", "read", "posts", "resources"], a: () => `There are thirty guides on the site covering speed to lead, CRM setup, follow-up sequences, database reactivation, consent and reporting. Nothing gated and no email required.<br><br><a href="/insights/">Read the insights &rarr;</a>`, q: ["Free tools", "Free lead audit", "Book a call"] },
    { id: "freetools", k: ["free tool", "free tools", "calculator", "scorecard", "estimate my", "work it out"], a: () => `Three free calculators, all running in your browser with nothing stored: a <a href="/tools/lead-leak-calculator/">lead leak calculator</a>, a <a href="/tools/crm-scorecard/">CRM health scorecard</a> and a <a href="/tools/project-cost-calculator/">project cost calculator</a>.`, q: ["Free lead audit", "How much does it cost?", "Book a call"] },
    { id: "demo", k: ["demo", "see it work", "show me how", "example", "try it", "walkthrough", "simulation"], a: () => `The <a href="/see-it-work/">See It Work</a> page runs nine small demos of the things I build: speed to lead, routing, reactivation, qualification and more. Every one uses sample data and says so.`, q: ["See the portfolio", "Free lead audit", "Book a call"] },
    { id: "tiktokq", k: ["tiktok", "social", "instagram", "linkedin", "youtube", "follow you"], a: () => `You can see the work in short form on TikTok at <a href="https://www.tiktok.com/@royalcrownleadpilot" target="_blank" rel="noopener">@royalcrownleadpilot</a>, and the profile is embedded further down the home page.`, q: ["See the portfolio", "Free lead audit", "Book a call"] },
    { id: "founder", k: ["who is behind", "your name", "founder", "owner", "who am i speaking to", "real person"], a: () => `Royalcrown LeadPilot is run by Oluwafemi Abodunrin. You deal with him directly on every project .  there is no account manager in between. <a href="/about/">More about the work &rarr;</a>`, q: ["Why you?", "Certifications", "Book a call"] },
    { id: "human", k: ["human", "real person", "speak to someone", "talk to a human", "agent please", "not a bot"], a: () => `Of course. The quickest route is WhatsApp, or leave your details here and you get a personal reply in under an hour, any day of the week.`, q: ["Start an inquiry", "Contact details", "Book a call"] },
    { id: "thanks", k: ["thanks", "thank you", "cheers", "appreciate it", "great", "perfect", "awesome"], a: () => `Glad that helped. Anything else you want to dig into?`, q: ["Start an inquiry", "Free lead audit", "Insights"] },
    { id: "bye", k: ["bye", "goodbye", "see you", "later", "that's all", "thats all", "nothing else"], a: () => `Thanks for stopping by. The <a href="/tools/">free tools</a> and the <a href="/insights/">guides</a> are there whenever you want them, and the door is open.`, q: ["Free lead audit", "Book a call"] }
  ];
  const QUICK = {
    "What do you do?": "about", "Services": "services", "Which CRMs?": "crms", "CRM setup": "crmsetup",
    "Lead capture": "capture", "Follow-up automation": "followup", "Old lead reactivation": "reactivation",
    "CRM cleanup": "cleanup", "Do I need a new CRM?": "newcrm", "AI qualification": "ai",
    "Free lead audit": "audit", "How do you work?": "process", "How much does it cost?": "price",
    "Packages": "packages", "See the portfolio": "portfolio", "Case studies": "portfolio",
    "Is automated texting allowed?": "compliance", "Certifications": "certs",
    "Book a call": "book", "Contact details": "contact", "Request a custom quote": "quote",
    "Speed to lead": "speed", "Missed calls": "missedcalls", "After hours": "afterhours",
    "Zillow": "zillow", "Buyer leads": "buyerleads", "Seller leads": "sellerleads",
    "Lead routing": "brokerage2", "Who do you work with?": "who", "Pipeline stages": "crmsetup",
    "Reporting": "reporting", "Attribution": "attribution", "ROI": "roi",
    "Free tools": "freetools", "Insights": "insights", "Read the guides": "insights",
    "Deliverability": "deliverability", "Training": "training", "Documentation": "docs",
    "Contract": "contract", "Payment terms": "payment", "NDA": "nda",
    "Support after handover": "support", "Ownership": "ownership",
    "How long does it take?": "howlong", "Rush work": "rush",
    "How is my data handled?": "security", "Why you?": "whyme",
    "HubSpot": "hubspot2", "Talk to a human": "human"
  };

  const norm = (t) => " " + t.toLowerCase().replace(/[^a-z0-9\s\-.]/g, " ").replace(/\s+/g, " ").trim() + " ";
  // words so common across intents that matching one proves almost nothing on its own
  const GENERIC = new Set(["agents", "about", "work", "connect", "help with", "offer", "crm", "crms", "email",
    "call", "book", "plan", "plans", "plan", "options", "great", "perfect", "awesome", "message",
    "platform", "platforms", "services", "tools", "read", "posts", "numbers", "report", "changes",
    "pay", "terms", "access", "available", "based in", "support", "ongoing", "training", "testing",
    "qa", "contract", "results", "guaranteed", "experience", "years", "others", "demo", "social"]);
  function match(text) {
    const t = norm(text);
    let best = null, score = 0;
    KB.forEach((it) => {
      let top = 0, extra = 0;
      it.k.forEach((k) => {
        const hit = t.includes(" " + k + " ") || (k.length > 4 && t.includes(k));
        if (!hit) return;
        const weight = GENERIC.has(k) ? 1 : k.length + 4 * (k.split(" ").length - 1);
        if (weight > top) { extra += top ? 1 : 0; top = weight; } else extra += 1;
      });
      const s2 = top + extra;
      if (s2 > score) { score = s2; best = it; }
    });
    return score > 0 ? best : null;
  }

  // ---- UI ----
  const BOT_AVATAR = '<span class="chat__avatar" aria-hidden="true">R<b>C</b></span>';
  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <div class="chat__nudge" hidden><button class="chat__nudge-x" aria-label="Dismiss">×</button><b>Leads slipping through the cracks?</b><span>Ask me anything about your CRM and follow-up, or book a free lead audit.</span></div>
    <button class="chat__launcher" aria-label="Open chat with Royalcrown LeadPilot assistant" aria-expanded="false" aria-controls="chat-panel">
      <svg class="i-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>
      <svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      <span class="chat__badge">1</span>
    </button>
    <section class="chat__panel" id="chat-panel" role="dialog" aria-label="Royalcrown LeadPilot assistant" hidden>
      <header class="chat__head">
        ${BOT_AVATAR}
        <div><b>Royalcrown LeadPilot Assistant</b><small><i class="chat__live"></i> Online · replies instantly</small></div>
        <a class="chat__wa" href="${wa("Hi Royalcrown LeadPilot, I came from your website chat.")}" target="_blank" rel="noopener" aria-label="Continue on WhatsApp" title="Continue on WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1a7.5 7.5 0 0 1-3.7-3.2c-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.6 3.6 0 0 0-1.1 2.6 6.2 6.2 0 0 0 1.3 3.3 14.2 14.2 0 0 0 5.4 4.8c2 .9 2.8 1 3.8.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg></a>
        <button class="chat__x" aria-label="Close chat">×</button>
      </header>
      <div class="chat__log" aria-live="polite"></div>
      <div class="chat__quick"></div>
      <form class="chat__form" autocomplete="off">
        <input class="chat__input" type="text" placeholder="Ask about CRMs, follow-up, pricing…" aria-label="Type your message" maxlength="1500">
        <button class="chat__send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button>
      </form>
      <p class="chat__foot">Automated assistant · <a href="${wa("Hi Royalcrown LeadPilot, I'd like to speak with someone.")}" target="_blank" rel="noopener">talk to a human</a></p>
    </section>`;
  document.body.appendChild(root);
  const panel = $(".chat__panel", root), log = $(".chat__log", root), quick = $(".chat__quick", root);
  const launcher = $(".chat__launcher", root), input = $(".chat__input", root), nudge = $(".chat__nudge", root);
  const transcript = [];
  let started = false, leadStep = null, lead = {};
  let restored = false;
  try { const saved = store.sget("fc-chat-log"); if (saved) { log.innerHTML = saved; started = true; restored = true; setQuick(["Start an inquiry", "Book a call", "Services"]); } } catch (_) {}

  function addMsg(html, who) {
    if (window.fcEmo && who === "bot") html = fcEmo(html);
    const m = document.createElement("div");
    m.className = "chat__msg chat__msg--" + who;
    m.innerHTML = who === "bot" ? BOT_AVATAR + `<div class="chat__bubble">${html}</div>` : `<div class="chat__bubble">${html}</div>`;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    try { const keep = [...log.querySelectorAll(".chat__msg:not(.chat__msg--typing)")].slice(-40).map((n) => n.outerHTML).join(""); store.sset("fc-chat-log", keep); } catch (_) {}
    transcript.push((who === "bot" ? "Bot: " : "Visitor: ") + html.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"));
  }
  function setQuick(list) {
    quick.innerHTML = (list || []).map((q) => `<button type="button">${esc(q)}</button>`).join("");
  }
  function botSay(html, q, delay) {
    const typing = document.createElement("div");
    typing.className = "chat__msg chat__msg--bot";
    typing.innerHTML = BOT_AVATAR + '<div class="chat__bubble chat__typing"><i></i><i></i><i></i></div>';
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setQuick([]);
    setTimeout(() => { typing.remove(); addMsg(html, "bot"); setQuick(q); log.scrollTop = log.scrollHeight; play("pop"); }, delay || Math.min(1400, 450 + html.length * 2));
  }

  // Full inquiry flow: the same questions as the contact form, one at a time → Google Sheet (form_name=chat)
  const SKIP = "Skip";
  const STEPS = [
    { k: "name", q: "Happy to help. I'll ask a few short questions, the same as the inquiry form, and pass them straight to Royalcrown LeadPilot.<br><br>First, what's your <b>name</b>?", ph: "Your name", req: true },
    { k: "email", q: (l) => `Thanks, ${esc(l.name)}. What's the best <b>email</b> for a reply?`, ph: "you@company.com", req: true, email: true },
    { k: "company", q: "What's your <b>team or brokerage name</b>?", ph: "Team or brokerage", opts: [SKIP] },
    { k: "website", q: "Do you have a <b>website link</b>? This is optional.", ph: "https://yoursite.com", opts: ["I don't have one yet", SKIP] },
    { k: "platform", q: "Which <b>CRM</b> are you using right now?", opts: ["Follow Up Boss", "Lofty", "GoHighLevel", "kvCORE / BoldTrail", "Another CRM", "No CRM yet", "Not sure"] },
    { k: "service", q: "Which area do you need help with most?", opts: ["CRM setup & automation", "Lead capture & integration", "SMS, email & follow-up", "Old lead reactivation", "CRM cleanup or migration", "Free lead audit"] },
    { k: "leads", q: "Roughly how many <b>leads</b> do you get a month?", opts: ["Under 25", "25 to 100", "100 to 300", "300 to 1,000", "Over 1,000", "Not sure"] },
    { k: "start", q: "When would you like to <b>start</b>?", opts: ["As soon as possible", "Within 1 month", "1 to 3 months", "3 to 6 months", "Just exploring"] },
    { k: "message", q: "Last one: what currently happens after a new inquiry arrives?", ph: "A few sentences is perfect", req: true, long: true },
  ];
  const DEFAULT_PH = "Ask about CRMs, follow-up, pricing…";
  function ask() {
    const s = STEPS[leadStep];
    botSay(typeof s.q === "function" ? s.q(lead) : s.q, (s.opts || []).concat(["Cancel"]));
    input.placeholder = s.ph || "Tap an option or type your answer";
  }
  function startLead() { leadStep = 0; lead = {}; ask(); }
  function summary() {
    const rows = [["Name", lead.name], ["Email", lead.email], ["Business", lead.company], ["Website", lead.website], ["Platform", lead.platform],
      ["Service", lead.service], ["Budget", lead.budget], ["Start", lead.start]].filter((r) => r[1]);
    return rows.map((r) => `<b>${r[0]}:</b> ${esc(r[1])}`).join("<br>");
  }
  async function sendLead() {
    const msg = lead.message || "";
    lead.sid = lead.sid || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    const fields = [["form_name", "chat"], ["name", lead.name], ["email", lead.email], ["company", lead.company || ""],
      ["website", lead.website || ""], ["platform", lead.platform || ""], ["service", lead.service || ""],
      ["budget", lead.budget || ""], ["start_date", lead.start || ""], ["message", msg],
      ["transcript", transcript.slice(-30).join("\n")], ["submission_id", lead.sid]];
    const waText = `Hi Royalcrown LeadPilot, I'm ${lead.name}. ${lead.service ? lead.service + ". " : ""}${lead.message || ""}`;
    botSay("Sending your inquiry…", []);
    try {
      if (!window.fcSendLead) throw Object.assign(new Error("sender missing"), { code: "config" });
      const data = await window.fcSendLead(fields);
      lead.sent = true;
      window.dispatchEvent(new CustomEvent("fc:lead", { detail: { type: "chatbot" } }));
      botSay(`Thank you. Your inquiry has been received <br>Your reference number is <b>${esc(data.reference)}</b>.<br><br>${summary()}<br><br>A confirmation email is on its way to <b>${esc(lead.email)}</b>, and you'll get a personal reply in <b>less than 1 hour, any day</b>.<br><br>Something urgent? <a href="${wa(waText + " (ref " + data.reference + ")")}" target="_blank" rel="noopener">Message me on WhatsApp</a>.`, ["Free lead audit", "Request a custom quote"]);
    } catch (err) {
      const why = err.code === "rate_limited" ? "I've received several inquiries from this email in a short time." : err.code === "validation" ? "Some details look incomplete." : "That didn't go through.";
      botSay(`Sorry, ${why} Your answers are saved here, so you can try again. Or send them yourself by <a href="mailto:${S.email}?subject=${encodeURIComponent("Inquiry from " + lead.name)}&body=${encodeURIComponent(msg + "\n\n" + lead.name + " (" + lead.email + ")")}">email</a> or <a href="${wa(waText)}" target="_blank" rel="noopener">WhatsApp</a>.`, err.code === "validation" ? ["Start an inquiry"] : ["Try sending again", "Request a custom quote"]);
    }
  }
  function handleLead(text) {
    if (/^cancel$/i.test(text)) { leadStep = null; input.placeholder = DEFAULT_PH; botSay("No problem, I've cancelled that. Anything else I can help with?", ["Start an inquiry", "Services", "Free lead audit"]); return; }
    const s = STEPS[leadStep];
    let v = text.trim();
    if (v === SKIP || /^(skip|none|n\/a|no)$/i.test(v)) {
      if (s.req) { botSay("I'll need this one to get back to you. Could you add it?", ["Cancel"]); return; }
      v = "";
    }
    if (s.k === "website" && /don't have one/i.test(v)) v = "";
    if (s.req && !v) { botSay("Could you type an answer for this one?", ["Cancel"]); return; }
    if (s.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { botSay("That doesn't look like a valid email address. Could you check it?", ["Cancel"]); return; }
    if (s.k === "website" && v && !/^https?:\/\//i.test(v)) v = "https://" + v;
    lead[s.k] = v.slice(0, s.long ? 1500 : 200);
    leadStep++;
    if (leadStep < STEPS.length) { ask(); return; }
    leadStep = null; input.placeholder = DEFAULT_PH;
    sendLead();
  }


  let ARTS = null;
  async function findArticles(text) {
    try { if (!ARTS) ARTS = await (await fetch("/assets/data/articles.json")).json(); } catch (_) { ARTS = []; }
    const words = norm(text).split(" ").filter((w) => w.length > 3 && !["what", "with", "your", "that", "this", "have", "from", "about", "does", "much", "they", "their", "should", "would", "could", "there", "which", "where", "when", "help", "need", "want", "store"].includes(w));
    if (!words.length) return [];
    return ARTS.map((p) => { const hay = (p.title + " " + p.tags + " " + p.series).toLowerCase(); return [words.reduce((s, w) => s + (hay.includes(w) ? (p.title.toLowerCase().includes(w) ? 3 : 1) : 0), 0), p]; })
      .filter((x) => x[0] >= 3).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
  }
  // the assistant remembers the last topic, so "why?" or "tell me more" still makes sense
  // ---- small talk. People open with "hi", "wassup" or "how far" before they ask
  // anything, and a bot that answers those with a sales pitch feels like a wall.
  const HELLO = /\b(hi+|hey+|heya|hiya|hello+|helo|yo+|sup|wassup|whatsup|whats up|what'?s up|wagwan|how far|howdy|hola|greetings|good (morning|afternoon|evening|day)|gm|ga|ge|salut|bonjour|asalam|salam|peace)\b/i;
  const HOWRU = /\b(how are you|how r u|how you doing|how'?s it going|hows it going|how do you do|you good|u good|how you dey|hope you'?re well|how was your day)\b/i;
  const NAMEQ = /\b(what'?s your name|whats your name|who am i (talking|speaking) to|your name|who are you talking)\b/i;
  const BOTQ  = /\b(are you (a )?(bot|robot|real|human|ai|a person)|is this (a )?(bot|robot|real person|human)|am i talking to a (bot|robot|human|person))\b/i;
  const NIGHT = /\b(good ?night|goodnight|sleep well|talk tomorrow)\b/i;
  const SORRY = /\b(sorry|my bad|apolog|oops|my mistake)\b/i;
  const PRAISE= /\b(nice|cool|impressive|good job|well done|love (this|it)|looks good|beautiful site|lovely|amazing|brilliant)\b/i;
  const LOST  = /\b(i (don'?t|dont) know|not sure|no idea|confused|help me|i need help|where do i start|guide me|advise me|what should i do)\b/i;
  const ANYONE= /\b(can you help|do you help|would you help|are you available|you dey|available now)\b/i;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const partOfDay = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
  let greeted = false;

  const OPENERS = () => [
    `${partOfDay()}. I am the Royalcrown LeadPilot assistant, and I work with Laolu on the CRM and follow-up side of real estate.`,
    `Hey, good to see you. I am the assistant here at Royalcrown LeadPilot, and I know the CRM and lead follow-up side of this business pretty well.`,
    `Hi. You have reached Royalcrown LeadPilot, where we fix what happens to a real estate lead after it arrives.`
  ];
  const OPEN_Q = ["What do you do?", "Which CRMs?", "Free lead audit", "How much does it cost?"];

  // strips a leading greeting so "hi, how much do you charge" still answers the real question
  function stripHello(text) {
    // the trailing guard matters: without it "hi+" eats the "hi" out of "hiya"
    // and the assistant tries to answer a question called "ya".
    const body = HELLO.source.replace(/\\b/g, "");
    return text.replace(new RegExp("^[\\s,.!-]*(?:" + body + ")(?![a-z])[\\s,.!-]*", "i"), "").trim();
  }

  // returns a reply when the message is ONLY small talk, otherwise null
  function smallTalk(text) {
    const t = text.trim();
    const rest = stripHello(t);
    const bare = rest.replace(/[\s?.!,]/g, "") === "";
    const brief = t.split(/\s+/).length <= 6;   // short enough to be small talk, not a question

    if (BOTQ.test(t)) return { a: `I am an assistant on Laolu's site, so not a person, but everything I tell you is his own setup and his own pricing. Nothing here is invented. If you would rather talk to him directly, WhatsApp is the fastest route and he answers in under an hour, any day of the week.`, q: ["Chat on WhatsApp", "Book a call", "What do you do?"] };
    if (NAMEQ.test(t)) return { a: `I am the Royalcrown LeadPilot assistant. The person behind it is <b>Oluwafemi Abodunrin</b>, who goes by Laolu, and he builds the CRM and follow-up systems himself. Who am I speaking with?`, q: ["Start an inquiry", "What do you do?", "Book a call"] };
    if (HOWRU.test(t)) return { a: `${pick(["Doing well, thanks for asking.", "All good here.", "Pretty good, thank you."])} More to the point, how is your lead follow-up holding up? Most people land here because something between the inquiry arriving and someone replying has stopped working.`, q: ["Free lead audit", "Which CRMs?", "Follow-up automation"] };
    if (NIGHT.test(t)) return { a: `Good night. The <a href="/tools/">free tools</a> and the <a href="/insights/">guides</a> are here whenever you come back, and a message left on the <a href="/contact/#form">contact page</a> gets answered first thing.`, q: ["Free lead audit", "Book a call"] };
    if (brief && PRAISE.test(t) && !/\?/.test(t)) return { a: `Thank you, that is kind. ${pick(["Anything you want to look at properly?", "What brought you here today?", "Is there something specific you are trying to fix?"])}`, q: ["Which CRMs?", "Free lead audit", "How much does it cost?"] };
    if (brief && SORRY.test(t)) return { a: `No need to apologize. Ask it again however it comes out and I will work with it.`, q: ["What do you do?", "How much does it cost?"] };
    if (LOST.test(t)) return { a: `That is a fine place to start. Tell me one thing: when a new lead comes in, who replies first and roughly how long does it take? That one answer usually points at the whole problem. If you would rather I look at it properly, the <a href="/lead-audit/">free lead audit</a> gives you written findings either way.`, q: ["Free lead audit", "Nobody replies fast", "Which CRMs?"] };
    if (brief && ANYONE.test(t)) return { a: `Almost certainly, if your work touches real estate leads. Tell me what is going wrong, or pick one of these.`, q: ["Leads go cold", "Which CRMs?", "Free lead audit", "How much does it cost?"] };

    if (bare && HELLO.test(t)) {
      const a = greeted
        ? `Hello again. ${pick(["What would you like to look at?", "Where shall we pick up?", "Ask me anything about CRMs, lead capture or follow-up."])}`
        : `${pick(OPENERS())} What can I help you with?`;
      greeted = true;
      return { a, q: OPEN_Q };
    }
    return null;
  }

  let lastIntent = null, asked = [];
  const FOLLOWUP = /^(more|tell me more|go on|and\?|why|why\?|how|how\?|ok|okay|yes|yeah|sure|continue|what else|example|examples|really|explain|elaborate|such as|like what)[\s?.!]*$/i;
  function respond(text) {
    if (leadStep !== null) { handleLead(text); return; }
    if (FOLLOWUP.test(text.trim())) {
      if (lastIntent) {
        const onward = (lastIntent.q || []).filter((x) => QUICK[x]);
        botSay(`On <b>${esc((lastIntent.id || "that").replace(/[0-9]/g, ""))}</b> the next useful questions are usually these. Pick one, or ask me something specific and I will answer it directly.`, onward.length ? onward : ["Start an inquiry", "Free lead audit", "Book a call"]);
      } else {
        botSay(`Happy to go deeper. Which part? CRM setup, lead capture, follow-up, reactivation, reporting or pricing?`, ["CRM setup", "Lead capture", "Follow-up automation", "Reporting", "How much does it cost?"]);
      }
      return;
    }
    if (/^try sending again$/i.test(text) && lead && lead.email && !lead.sent) { sendLead(); return; }
    const chat = smallTalk(text);
    if (chat) { botSay(chat.a, chat.q); return; }
    if (HELLO.test(text) && stripHello(text)) { greeted = true; text = stripHello(text); }
    const t = text.toLowerCase();
    if (/leave my details|start an inquiry|start inquiry|send an inquiry|contact me|call me back|get in touch with me|hire you|get a quote|request a quote/.test(t)) { startLead(); return; }
    if (/chat on whatsapp/.test(t)) { window.open(wa("Hi Royalcrown LeadPilot, I came from your website chat."), "_blank", "noopener"); botSay("Opening WhatsApp for you.", ["Services"]); return; }
    if (/send a project brief/.test(t)) { botSay(`You can send a detailed brief on my <a href="/contact/#form">Contact page</a>, or answer a few quick questions right here.`, ["Start an inquiry"]); return; }
    const it = (QUICK[text] && KB.find((x) => x.id === QUICK[text])) || match(text);
    if (it) { lastIntent = it; if (asked.indexOf(it.id) < 0) asked.push(it.id); }
    const SKIP_GUIDES = ["greet", "thanks", "bye", "contact", "book", "reference", "human", "founder", "where", "certs"];
    if (it && it.id !== "insights") {
      if (SKIP_GUIDES.includes(it.id)) { botSay(it.a(), it.q); if (it.lead) setTimeout(startLead, 1600); return; }
      findArticles(text).then((arts) => {
        const more = arts.length ? `<br><br><b>Related guides</b><br>${arts.map((p) => `• <a href="/insights/${p.slug}/">${esc(p.title)}</a>`).join("<br>")}` : "";
        botSay(it.a() + more, it.q); if (it.lead) setTimeout(startLead, 1600);
      });
      return;
    }
    findArticles(text).then((arts) => {
      if (arts.length) { botSay(`These guides should help:<br>${arts.map((p) => `• <a href="/insights/${p.slug}/">${esc(p.title)}</a>`).join("<br>")}<br><br>Want me to look at your CRM too?`, ["Start an inquiry", "Book a call"]); return; }
      if (it) { botSay(it.a(), it.q); return; }
      const seen = asked.length ? ` So far we have covered ${asked.length} topic${asked.length === 1 ? "" : "s"}.` : "";
      botSay(`I do not have a ready answer for that one, and I would rather say so than guess.${seen} Two options: leave your question with your details and you get a real answer in under an hour, or ask it on <a href="${wa("Hi Royalcrown LeadPilot, I have a question: " + text)}" target="_blank" rel="noopener">WhatsApp</a>.`, ["Start an inquiry", "Services", "Book a call"]);
    });
  }
  function userSend(text) {
    text = text.trim(); if (!text) return;
    addMsg(esc(text), "user"); play("send"); respond(text);
  }

  function openChat() {
    panel.hidden = false; root.classList.add("is-open"); launcher.setAttribute("aria-expanded", "true");
    nudge.hidden = true; $(".chat__badge", root).hidden = true;
    if (!started) {
      started = true;
      botSay(`Hi! Welcome to <b>Royalcrown LeadPilot</b>. I help real estate agents, teams and brokerages capture, route and follow up every lead. What can I help you with?`, ["Start an inquiry", "Book a call", "Which CRMs?", "Lead capture", "Follow-up automation", "Free lead audit"], 700);
    }
    setTimeout(() => input.focus(), 250);
  }
  function closeChat() { panel.hidden = true; root.classList.remove("is-open"); launcher.setAttribute("aria-expanded", "false"); }
  launcher.addEventListener("click", () => (panel.hidden ? openChat() : closeChat()));
  $(".chat__x", root).addEventListener("click", closeChat);
  $(".chat__form", root).addEventListener("submit", (e) => { e.preventDefault(); userSend(input.value); input.value = ""; });
  quick.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) userSend(b.textContent); });
  nudge.addEventListener("click", (e) => { if (e.target.closest(".chat__nudge-x")) { nudge.hidden = true; store.sset("fc-nudge", "1"); } else openChat(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closeChat(); });
  $$("[data-open-chat]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openChat(); }));
  if (!store.sget("fc-nudge") && !restored) setTimeout(() => { if (panel.hidden) { nudge.hidden = false; play("pop"); store.sset("fc-nudge", "1"); setTimeout(() => { nudge.hidden = true; }, 9000); } }, 12000);

  /* =====================================================================
     3. EXTRA ANIMATIONS
     ===================================================================== */
  // scroll progress bar
  const bar = document.createElement("div"); bar.className = "scroll-progress"; document.body.appendChild(bar);
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }, { passive: true });

  // rotating words (typewriter), <span data-rotate="Build|Connect|Automate">
  $$("[data-rotate]").forEach((el) => {
    const words = el.dataset.rotate.split("|");
    if (reduce) { el.textContent = words[0]; return; }
    let w = 0, c = words[0].length, deleting = true;
    el.textContent = words[0];
    setTimeout(function tick() {
      const word = words[w];
      if (!deleting) {
        if (c < word.length) { c++; el.textContent = word.slice(0, c); return setTimeout(tick, 85); }
        deleting = true; return setTimeout(tick, 1800);
      }
      if (c > 0) { c--; el.textContent = word.slice(0, c) || "​"; return setTimeout(tick, 45); }
      deleting = false; w = (w + 1) % words.length; setTimeout(tick, 220);
    }, 2200);
  });

  // 3D tilt on cards
  if (!reduce && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateY(-4px)`;
        card.style.setProperty("--mx", (x + .5) * 100 + "%"); card.style.setProperty("--my", (y + .5) * 100 + "%");
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  // text scramble on eyebrows when they enter view
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+";
  function scramble(el) {
    const final = el.textContent; let f = 0; const total = 22;
    const iv = setInterval(() => {
      el.textContent = final.split("").map((ch, i) => (ch === " " || i < (f / total) * final.length) ? ch : CH[Math.floor(Math.random() * CH.length)]).join("");
      if (++f > total) { clearInterval(iv); el.textContent = final; }
    }, 35);
  }
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { scramble(en.target); io.unobserve(en.target); } }), { threshold: .6 });
    // scrambled-text effect removed
  }

  if (hasGSAP && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    // clip-path image reveals
    $$(".work__media, .case__media, .portrait").forEach((m) => {
      gsap.fromTo(m, { clipPath: "inset(18% 18% 18% 18% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: m, start: "top 85%" } });
    });
    // division cards stagger + icon spin
    ScrollTrigger.batch(".division", { start: "top 88%", onEnter: (els) => gsap.from(els, { y: 70, opacity: 0, rotate: 2, duration: 1, ease: "power4.out", stagger: .12 }) });
    ScrollTrigger.batch(".tk-group, .cert", { start: "top 90%", onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, duration: .9, ease: "power3.out", stagger: .1 }) });
    gsap.from(".orbit__item", { opacity: 0, duration: .8, ease: "power2.out", stagger: .1, delay: .5 });
    ScrollTrigger.batch(".problem", { start: "top 90%", onEnter: (els) => gsap.from(els, { x: -40, opacity: 0, duration: .8, ease: "power3.out", stagger: .07 }) });
    // process line draws as you scroll
    $$(".steps7__line i").forEach((l) => gsap.fromTo(l, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: l.closest(".steps7"), start: "top 70%", end: "bottom 60%", scrub: true } }));
    $$(".step7").forEach((s) => ScrollTrigger.create({ trigger: s, start: "top 65%", onEnter: () => s.classList.add("is-active"), onLeaveBack: () => s.classList.remove("is-active") }));
    // big words drift horizontally
    $$("[data-drift]").forEach((el) => gsap.fromTo(el, { xPercent: +el.dataset.drift || 10 }, { xPercent: -(+el.dataset.drift || 10), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    // floating blobs follow scroll
    $$(".blob").forEach((b, i) => gsap.to(b, { yPercent: (i % 2 ? -1 : 1) * 40, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: true } }));
    // header logo dot pulse on load
    gsap.fromTo(".logo__dot", { scale: 0 }, { scale: 1, duration: .8, ease: "back.out(3)", delay: .6 });
  }

  /* ---------- Google reviews (real, loaded live from the Google Business Profile) ---------- */
  (function googleReviews() {
    const g = S.google || {};
    // "Leave a Google review" button + rating badge slots
    $$("[data-google-review-cta]").forEach((el) => { if (g.reviewUrl) { el.href = g.reviewUrl; el.hidden = false; } });
    if (!S.leadEndpoint || !g.liveReviews || !$(".testi")) return;
    const KEY = "fc-greviews-v2", cached = store.sget(KEY);
    const dateOf = (r) => { const d = r.publishTime ? new Date(r.publishTime) : null; return d && !isNaN(d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; };
    const show = (d) => {
      if (!d || !d.ok || !d.place) return;
      const p = d.place, maps = p.mapsUrl || g.profileUrl || "";
      if (p.total > 0) $$("[data-google-rating]").forEach((el) => {
        el.innerHTML = `<b>${Number(p.rating).toFixed(1)}</b> <span class="stars" aria-label="${Number(p.rating).toFixed(1)} out of 5">${"★".repeat(Math.round(p.rating))}</span> <small>${p.total} Google review${p.total === 1 ? "" : "s"}</small>`;
        if (maps) el.href = maps;
        el.hidden = false;
      });
      $$("[data-google-attrib]").forEach((el) => { el.hidden = false; const a = el.querySelector("a"); if (a && maps) a.href = maps; });
      const list = (d.reviews || []).filter((r) => r.text).map((r) => ({
        name: r.author, url: r.authorUrl, photo: r.photo, rating: r.rating, text: r.text, platform: "Google",
        when: [r.relativeTime, dateOf(r)].filter(Boolean).join(" · "), role: dateOf(r) ? "Reviewed " + dateOf(r) : "" }));
      if (list.length && window.fcRenderReviews) window.fcRenderReviews(list.concat(S.reviews || []));
    };
    if (cached) { try { show(JSON.parse(cached)); return; } catch (_) {} }
    fetch(S.leadEndpoint + "?action=reviews", { method: "GET" })
      .then((r) => r.json())
      .then((d) => { if (d && d.ok) { store.sset(KEY, JSON.stringify(d)); show(d); } })      // on any error the review links stay in place
      .catch(() => {});
  })();

  /* ---------- Full-page motion: every section animates, start to finish ---------- */
  // 1) page transitions between internal pages
  const wipe = document.createElement("div"); wipe.className = "page-wipe"; wipe.setAttribute("aria-hidden", "true");
  wipe.innerHTML = '<span class="page-wipe__logo">Royalcrown LeadPilot</span>';
  document.body.appendChild(wipe);
  const fromNav = sessionStorage.getItem("fc-nav") === "1"; sessionStorage.removeItem("fc-nav");
  if (fromNav && !reduce) {
    wipe.classList.add("is-covering", "no-anim");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      wipe.classList.remove("no-anim", "is-covering"); wipe.classList.add("is-leaving");
      setTimeout(() => wipe.classList.remove("is-leaving"), 750);
    }));
  }
  addEventListener("pageshow", (ev) => { if (ev.persisted) wipe.classList.remove("is-covering", "is-entering", "is-leaving"); });
  if (!reduce) document.addEventListener("click", (ev) => {
    const a = ev.target.closest("a[href]");
    if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download") || a.closest(".gallery, .lightbox, .chat")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // same page / hash link
    if (/\.(pdf|zip|png|jpe?g|webp|xml|txt)$/i.test(url.pathname)) return;
    ev.preventDefault();
    sessionStorage.setItem("fc-nav", "1");
    wipe.classList.add("is-entering");
    setTimeout(() => (location.href = url.href), 420);
  });

  // 2) FAQ accordion with smooth height animation
  $$(".faq details").forEach((d) => {
    const sum = $("summary", d), body = $(".faq__a", d);
    if (!sum || !body) return;
    sum.addEventListener("click", (ev) => {
      if (reduce || !body.animate) return;
      ev.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = () => (d.open = false);
      } else {
        d.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: "0px", opacity: 0, transform: "translateY(-6px)" }, { height: h + "px", opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    });
  });

  if (hasGSAP && !reduce) {
    // 3) auto-reveal anything that doesn't already animate
    const AUTO = [".section-head", ".svc3__card", ".ind__card", ".faq details", ".autodemo", ".position > div", ".position__list > div",
      ".prose > h2", ".prose > p", ".prose > ul", ".prose > ol", ".band-grid > *", ".contact-grid > div:first-child > *", ".breadcrumbs",
      ".marquee", ".gallery__filters", ".csd", ".note", ".faq-side > *", ".results", ".cta-block > *", ".page-hero .lead", ".page-hero__row > *"];
    const skip = (el) => el.closest("[data-reveal]") || el.hasAttribute("data-split") || el.querySelector("[data-split]") || el.closest(".hero__title") || el.dataset.fcAnim;
    const targets = $$(AUTO.join(",")).filter((el) => !skip(el) && el.offsetParent !== null);
    targets.forEach((el) => (el.dataset.fcAnim = "1"));
    gsap.set(targets, { opacity: 0, y: 34 });
    ScrollTrigger.batch(targets, { start: "top 92%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .07, overwrite: true, clearProps: "transform" }) });

    // 4) list items inside cards cascade in
    $$(".svc3__card ul, .pack ul, .audit ul").forEach((ul) => gsap.from(ul.children, { opacity: 0, x: -14, duration: .5, ease: "power2.out", stagger: .04, scrollTrigger: { trigger: ul, start: "top 88%" } }));

    // 5) footer: talk block + columns
    const talk = $(".talk");
    if (talk) gsap.from($$(".talk__hello, .talk .lead, .talk .hero__actions, .talk__mail", talk), { opacity: 0, y: 40, duration: 1, ease: "power3.out", stagger: .1, scrollTrigger: { trigger: talk, start: "top 80%" } });
    const fg = $(".footer__grid");
    if (fg) gsap.from(fg.children, { opacity: 0, y: 30, duration: .8, ease: "power3.out", stagger: .08, scrollTrigger: { trigger: fg, start: "top 92%" } });

    // 6) chat launcher pops in
    gsap.from(".chat__launcher", { scale: 0, opacity: 0, duration: .6, ease: "back.out(2)", delay: 1.2, clearProps: "all" });

    // 7) form fields cascade in
    $$("form.form").forEach((f) => gsap.from($$(":scope > div, :scope > fieldset", f), { opacity: 0, y: 18, duration: .55, ease: "power2.out", stagger: .045, scrollTrigger: { trigger: f, start: "top 86%" } }));

    setTimeout(() => ScrollTrigger.refresh(), 400);
  }

  /* =====================================================================
     4. BRIEF FEATURES: margin calculator, audit progress, order-flow animation, Google profile link
     (no cookies, no analytics, no tracking pixels)
     ===================================================================== */
  // Response-time calculator
  $$("[data-calc]").forEach((form) => {
    const num = (n) => { const v = parseFloat(String(form.elements[n].value).replace(",", ".")); return isFinite(v) && v >= 0 ? v : 0; };
    const money = (v) => (v < 0 ? "-$" : "$") + Math.abs(v).toFixed(2);
    const out = (k) => $(`[data-out="${k}"]`, form);
    function calc() {
      const price = num("price"), cost = num("cost"), ship = num("ship"), ads = num("ads");
      const profit = price - cost - ship;
      out("profit").textContent = money(profit);
      out("margin").textContent = price > 0 ? `${Math.round((profit / price) * 100)}% margin` : "Enter a selling price";
      out("profit").classList.toggle("is-neg", profit <= 0);
      if (profit <= 0) {
        out("be").textContent = "-"; out("be-note").textContent = "no break-even: each order loses money";
        out("note").textContent = "At this response time most leads are gone before anyone calls. Fix the first reply before spending more on lead sources.";
      } else {
        const be = ads > 0 ? Math.ceil(ads / profit) : 0;
        out("be").textContent = String(be);
        out("be-note").textContent = ads > 0 ? `orders to cover ${money(ads)} of ad spend` : "add an ad budget to see break-even";
        const m = profit / (price || 1);
        out("note").textContent = m < 0.25 ? "Thin margin: ad costs per order could wipe out the profit. Aim for at least 30%." : m < 0.4 ? "Workable margin. Keep a close eye on your cost per order from ads." : "Healthy margin with room for ads, discounts and returns.";
      }
    }
    form.addEventListener("input", calc); calc();
  });

  // Audit page: three-step progress (request → review → summary)
  const steps = $("[data-audit-steps]");
  if (steps) {
    const set = (n) => $$("li", steps).forEach((li) => { const s = +li.dataset.step; li.classList.toggle("is-done", s < n); li.classList.toggle("is-active", s === n); });
    const auditForm = $('form[data-fc-form="audit"]');
    if (auditForm) auditForm.addEventListener("input", () => steps.style.setProperty("--fill", Math.min(1, $$("input[required]", auditForm).filter((i) => i.value.trim()).length / 2)));
    document.addEventListener("fc:sent", (ev) => { if ((ev.detail || {}).form === "audit") { set(2); steps.style.setProperty("--fill", 1); } });
  }

  // Order-flow graphic: play once in view, loop gently; static for reduced motion
  $$("[data-oflow]").forEach((el) => {
    if (reduce || !("IntersectionObserver" in window)) { el.classList.add("is-static"); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { el.classList.add("is-on"); io.unobserve(el); } }), { threshold: 0.35 });
    io.observe(el);
  });

  // Google Business Profile links (shown only once the profile link is set in config.js)
  $$("[data-google-profile]").forEach((a) => { const u = (S.google || {}).profileUrl; if (u) { a.href = u; a.hidden = false; } });

  /* ---------- Before / after results (REAL data from SITE.results) ---------- */
  $$("[data-results]").forEach((slot) => {
    const list = S.results || [];
    const sec = slot.closest("[data-results-section]");
    if (!list.length) return;             // stays hidden until real results are added
    if (sec) sec.hidden = false;
    slot.innerHTML = list.map((r) => `<article class="result-card">
        ${r.image ? `<img src="${esc(r.image)}" alt="${esc(r.store)} store" loading="lazy">` : ""}
        <div><small>${esc(r.store)}</small>
          <p><b>Problem:</b> ${esc(r.problem)}</p><p><b>What I changed:</b> ${esc(r.changes)}</p>
          <p class="result-card__result">${esc(r.result)}${r.estimated ? ' <em>(estimated)</em>' : ""}</p>
          <a class="btn btn-lime" href="/lead-audit/">Get a Free Lead Audit</a></div></article>`).join("");
  });
  /* ---------- Automation demo tabs ---------- */
  $$("[data-autodemo]").forEach((demo) => {
    const tabs = $$("[data-flow]", demo), panels = $$("[data-panel]", demo);
    const show = (k) => {
      tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.flow === k));
      panels.forEach((p) => { const on = p.dataset.panel === k; p.hidden = !on; if (on) { p.classList.remove("is-run"); void p.offsetWidth; p.classList.add("is-run"); } });
    };
    demo.addEventListener("click", (e) => { const t = e.target.closest("[data-flow]"); if (t) show(t.dataset.flow); });
    if (tabs[0]) show(tabs[0].dataset.flow);
  });

})();

/* ===== v19: live portfolio, scrolling previews, 3D tilt + glare, flip-in reveals ===== */
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const live = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => en.target.classList.toggle("is-live", en.isIntersecting)), { rootMargin: "60px" }) : null;
  const seen = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-seen"); seen.unobserve(en.target); } }), { rootMargin: "0px 0px -6% 0px" }) : null;
  const tilt = (card) => {
    if (!fine || reduce || card.dataset.fxTilt) return; card.dataset.fxTilt = "1";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg"); card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      card.style.setProperty("--gx", (x + 0.5) * 100 + "%"); card.style.setProperty("--gy", (y + 0.5) * 100 + "%");
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
  };
  const setup = (root) => {
    root.querySelectorAll(".gcard, .x-work__item").forEach((card, i) => {
      if (card.dataset.fx) return; card.dataset.fx = "1";
      card.classList.add("fx-card"); card.style.setProperty("--d", (i % 3) * 90 + "ms");
      const media = card.querySelector(".gcard__media, .x-browser__view");
      if (media) {
        media.classList.add("fx-scroll");
        const img = media.querySelector("img");
        const apply = () => { if (img && img.naturalWidth && img.naturalHeight / img.naturalWidth > 1.25) media.classList.add("is-tall"); };
        if (img) { img.complete ? apply() : img.addEventListener("load", apply, { once: true }); img.style.setProperty("--spd", (16 + (i % 4) * 3) + "s"); }
        if (live) live.observe(media);
      }
      if (seen && !reduce) seen.observe(card); else card.classList.add("is-seen");
      tilt(card);
      if (card.classList.contains("gcard") && !card.querySelector(".gcard__chrome")) {
        const m = card.querySelector(".gcard__media"); if (m) m.insertAdjacentHTML("afterbegin", '<span class="gcard__chrome" aria-hidden="true"><i></i><i></i><i></i></span><span class="gcard__hint" aria-hidden="true">View full size</span>');
      }
    });
  };
  setup(document);
  document.querySelectorAll(".gallery, [data-projects]").forEach((g) => new MutationObserver(() => setup(g)).observe(g, { childList: true, subtree: true }));
  // showreel wall: pause when off screen (saves battery)
  document.querySelectorAll(".pwall").forEach((w) => { if (live) live.observe(w); });
  // the wall tilts a little with the mouse
  if (fine && !reduce) document.querySelectorAll(".pwall").forEach((w) => {
    const host = w.closest("section") || w;
    host.addEventListener("pointermove", (e) => { const r = host.getBoundingClientRect(); w.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); w.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); });
  });
})();

/* ===== v19: automation control room, auto-plays through workflows, pauses on hover/focus ===== */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-autoplay]").forEach((demo) => {
    const tabs = Array.from(demo.querySelectorAll("[data-flow]")); if (tabs.length < 2) return;
    const DUR = 6500; let timer = null, visible = false, paused = false;
    const cur = () => Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"));
    const arm = () => {
      clearTimeout(timer); demo.classList.remove("is-playing"); void demo.offsetWidth;
      if (!visible || paused) return;
      demo.style.setProperty("--dur", DUR + "ms"); demo.classList.add("is-playing");
      timer = setTimeout(() => { tabs[(cur() + 1) % tabs.length].click(); }, DUR);
    };
    demo.addEventListener("click", (e) => { if (e.target.closest("[data-flow]")) setTimeout(arm, 0); });
    demo.addEventListener("pointerenter", () => { paused = true; arm(); });
    demo.addEventListener("pointerleave", () => { paused = false; arm(); });
    demo.addEventListener("focusin", () => { paused = true; arm(); });
    demo.addEventListener("focusout", () => { paused = false; arm(); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; arm(); }, { threshold: 0.35 }).observe(demo);
  });
})();

/* v21: reveal the platforms grid when it scrolls into view */
(function () {
  const g = document.querySelector("[data-tg]"); if (!g) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { g.classList.add("is-in"); return; }
  const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { g.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(g); setTimeout(() => { if (g.getBoundingClientRect().top < innerHeight) g.classList.add("is-in"); }, 1500);
})();

/* ===== v21: reference-style motion on the light design ===== */
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  // 1) rotating circular text badge on the hero portrait
  const prof = document.querySelector(".x-hero__profile");
  if (prof && !prof.querySelector(".x-ring")) {
    const txt = "FOUNDER-LED • REAL ESTATE CRM • LEAD AUTOMATION • ";
    prof.insertAdjacentHTML("beforeend", `<a class="x-ring" href="/about/" aria-label="Meet the founder"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="xring" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs><text><textPath href="#xring" textLength="472" lengthAdjust="spacing">${txt}${txt}</textPath></text></svg><span class="x-ring__core"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span></a>`);
  }

  if (!fine || reduce) return;

  // 2) big "View project" circle following the cursor over portfolio work
  const cur = document.createElement("div"); cur.className = "x-cs"; cur.setAttribute("aria-hidden", "true"); cur.innerHTML = "<span>View<br>project</span>"; document.body.appendChild(cur);
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, on = false;
  const SEL = ".gcard__media, .x-work__media, .x-ind__tile, .pwall";
  document.addEventListener("pointerover", (e) => { const t = e.target.closest(SEL); if (t && !on) { on = true; cur.classList.add("is-on"); } });
  document.addEventListener("pointerout", (e) => { const t = e.target.closest(SEL); if (t && !t.contains(e.relatedTarget)) { on = false; cur.classList.remove("is-on"); } });
  addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });

  // 3) service cards: a preview image follows the cursor
  const IMG = { "crm-setup-automation": "/assets/img/work/lofty-smart-plan.webp?v=736ef281be", "lead-capture-integration": "/assets/img/work/followupboss-lead-record.webp?v=e4ebcea633", "sms-email-follow-up": "/assets/img/work/boldtrail-contacts-dashboard.webp?v=78b9d41068" };
  const fol = document.createElement("img"); fol.className = "x-follow"; fol.alt = ""; fol.setAttribute("aria-hidden", "true"); document.body.appendChild(fol);
  let fx = tx, fy = ty;
  document.querySelectorAll(".x-pillar").forEach((card) => {
    const a = card.querySelector('a[href^="/services/"]'); const slug = a && a.getAttribute("href").split("/")[2];
    const src = IMG[slug]; if (!src) return;
    card.addEventListener("pointerenter", () => { fol.src = src; fol.classList.add("is-on"); });
    card.addEventListener("pointerleave", () => fol.classList.remove("is-on"));
  });
  (function loop() {
    x += (tx - x) * 0.18; y += (ty - y) * 0.18; cur.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${on ? 1 : 0})`;
    fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12; fol.style.transform = `translate(${fx + 40}px,${fy}px) translateY(-50%) rotate(${Math.max(-8, Math.min(8, (tx - fx) * 0.05))}deg)`;
    requestAnimationFrame(loop);
  })();
})();

/* v21: featured projects explorer, tabs, keyboard arrows, auto-advance while visible (pauses on hover) */
(function () {
  const root = document.querySelector("[data-fp-root]"); if (!root) return;
  const tabs = [...root.querySelectorAll("[data-fp]")], panels = [...root.querySelectorAll("[data-fp-panel]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0, timer = null, hover = false, vis = false;
  const show = (i, focus) => {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === cur)));
    panels.forEach((p, k) => { const on = k === cur; p.hidden = !on; p.classList.toggle("is-on", on); });
    if (focus) tabs[cur].focus();
    const strip = root.querySelector(".fp__tabs"); if (strip.scrollWidth > strip.clientWidth) tabs[cur].scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    arm();
  };
  const arm = () => { clearTimeout(timer); if (!reduce && vis && !hover) timer = setTimeout(() => show(cur + 1), 7000); };
  tabs.forEach((t, k) => t.addEventListener("click", () => show(k)));
  root.querySelector(".fp__tabs").addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show(cur + 1, true); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1, true); } });
  root.addEventListener("click", (e) => { if (e.target.closest("[data-fp-open]")) { const s = panels[cur].querySelector(".fp__shot"); if (s) s.click(); } });
  root.addEventListener("pointerenter", () => { hover = true; arm(); }); root.addEventListener("pointerleave", () => { hover = false; arm(); });
  root.addEventListener("focusin", () => { hover = true; arm(); }); root.addEventListener("focusout", () => { hover = false; arm(); });
  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { vis = en[0].isIntersecting; arm(); }, { threshold: 0.3 }).observe(root);
})();

/* ===== v21: working automation demonstrations (sample data) ===== */
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Demo 1: new lead -> CRM row -> instant reply -> agent assigned
  const od = document.querySelector("[data-ld-order]");
  if (od) {
    const NAMES = ["Chloe M.", "Tunde A.", "Sofia L.", "James K.", "Fatima B.", "Lucas P.", "Ngozi E.", "Emma W."];
    const SRC = ["Zillow", "Website form", "Facebook lead ad", "Realtor.com", "Open house", "Google Ads"];
    const AGENTS = ["Dana R.", "Michael L.", "Priya S.", "Tom B."];
    let num = 1042, busy = false;
    const btn = od.querySelector("[data-ld-go]"), rows = od.querySelector("[data-ld-rows]"), steps = [...od.querySelectorAll(".ld__steps li")];
    const t = (i, txt) => { const el = od.querySelector(`[data-t="${i}"]`); if (el) el.textContent = txt; };
    btn.addEventListener("click", async () => {
      if (busy) return; busy = true; btn.disabled = true;
      const who = NAMES[num % NAMES.length], src = SRC[num % SRC.length], agent = AGENTS[num % AGENTS.length], id = "#" + num++;
      steps.forEach((s) => s.classList.remove("is-done", "is-run"));
      steps[0].classList.add("is-run"); t(0, `${id} · ${who} · via ${src}`); await wait(700); steps[0].classList.replace("is-run", "is-done");
      steps[1].classList.add("is-run"); await wait(600);
      const r = document.createElement("div"); r.className = "ld__row is-new"; r.setAttribute("role", "row");
      r.innerHTML = `<span>${esc(id)}</span><span>${esc(who)}</span><span>${esc(src)}</span><span class="ld__st" data-st>New</span>`;
      rows.prepend(r);
      while (rows.children.length > 4) rows.removeChild(rows.lastElementChild);
      t(1, `Lead created: ${id}, ${who}, source ${src}`); steps[1].classList.replace("is-run", "is-done");
      steps[2].classList.add("is-run"); await wait(800); t(2, `"Hi ${who.split(" ")[0]}, thanks for reaching out. Are you looking to buy or sell?" · sent in 42s`); steps[2].classList.replace("is-run", "is-done");
      steps[3].classList.add("is-run"); await wait(800); t(3, `Assigned to ${agent} · task due in 15 min · escalates if unanswered`); steps[3].classList.replace("is-run", "is-done");
      const st = r.querySelector("[data-st]"); st.textContent = "Contacted"; st.classList.add("ld__st--run");
      btn.innerHTML = "Send another lead →"; btn.disabled = false; busy = false;
    });
  }

  // Demo 2: after-hours lead assistant (scripted answers, sample data)
  const cd = document.querySelector("[data-ld-chat]");
  if (cd) {
    const log = cd.querySelector(".ld__chat");
    const A = {
      track: "Thanks for asking about <b>123 Pinecrest Ave</b>. It's a 3 bed, 2 bath listed at $420,000, and it's still available. Would you like to see it this week?",
      return: "I can get you pre-approval details. Are you working with a lender already, or would you like an introduction to one?",
      ship: "I have <b>Thursday 4:00pm</b> and <b>Saturday 11:00am</b> open for a viewing. Which suits you better?",
      human: "Of course. I've passed this straight to Dana, the agent covering that area, with everything you've told me. She'll call you shortly."
    };;
    const add = (html, who) => { const m = document.createElement("div"); m.className = "ld__msg ld__msg--" + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    cd.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", async () => {
      cd.querySelectorAll("[data-q]").forEach((x) => (x.disabled = true));
      add(esc(b.textContent), "user"); await wait(350);
      const typing = add('<span class="ld__dots"><i></i><i></i><i></i></span>', "bot"); await wait(1100);
      typing.innerHTML = A[b.dataset.q]; if (b.dataset.q === "human") typing.insertAdjacentHTML("beforeend", '<span class="ld__tag">Handed off to a human</span>');
      log.scrollTop = log.scrollHeight;
      cd.querySelectorAll("[data-q]").forEach((x) => (x.disabled = false));
    }));
  }
})();

/* ===== TikTok creator feed. The iframe is TikTok's own and plays the clips in
   place. All this does is show the link card if the frame never loads, which
   happens behind a content blocker or a strict corporate proxy. ===== */
(function () {
  "use strict";
  const box = document.querySelector("[data-tt]"); if (!box) return;
  const fb = box.querySelector(".tt__fallback");
  const frame = box.querySelector(".tt__frame");
  if (!frame) { if (fb) fb.hidden = false; return; }
  let settled = false;
  const ok = () => { settled = true; box.classList.add("is-live"); if (fb) fb.hidden = true; };
  const giveUp = () => {
    if (settled) return;
    settled = true;
    box.classList.add("is-fallback");
    frame.remove();
    if (fb) fb.hidden = false;
  };
  frame.addEventListener("load", ok, { once: true });
  frame.addEventListener("error", giveUp, { once: true });
  if (!navigator.onLine) { giveUp(); return; }
  setTimeout(() => { if (!settled) giveUp(); },
    document.documentElement.classList.contains("net-slow") ? 18000 : 11000);
})();

/* ===== v26: "Email me this estimate": calculators and planners send their result to my CRM ===== */
(function () {
  "use strict";
  const roots = [...document.querySelectorAll("[data-cost], [data-roi], [data-score], [data-timeline]")];
  if (!roots.length || !window.fcSubmitLead) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  roots.forEach((root, n) => {
    const kind = root.hasAttribute("data-cost") ? "Project cost estimate" : root.hasAttribute("data-roi") ? "Lead leak estimate" : root.hasAttribute("data-score") ? "CRM health scorecard" : "Project timeline estimate";
    const box = document.createElement("form");
    box.className = "est-send"; box.noValidate = true;
    box.innerHTML = `<p class="est-send__t"><b>Get this ${esc(kind.charAt(0).toLowerCase() + kind.slice(1))} by email</b><span>I'll send you a copy, and reply personally with any questions.</span></p>
      <div class="est-send__row"><label class="sr-only" for="est-e${n}">Your email</label><input id="est-e${n}" type="email" name="email" required autocomplete="email" placeholder="you@business.com">
      <label class="sr-only" for="est-n${n}">Your name</label><input id="est-n${n}" type="text" name="name" autocomplete="name" placeholder="Your name (optional)">
      <input type="text" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp-field">
      <button class="btn btn-lime" type="submit">Email this to me</button></div>
      <p class="est-send__s" role="status" aria-live="polite"></p>`;
    root.appendChild(box);
    const summary = () => {
      const lines = [];
      root.querySelectorAll("[data-o], [data-out]").forEach((o) => {
        if (o.closest(".est-send")) return;
        const wrap = o.closest("div,li,p"); const lab = wrap && wrap.querySelector("small,dt,.lbl,span:not([data-o]):not([data-out])");
        const v = o.textContent.trim(); if (!v) return;
        lines.push(((lab && lab !== o && lab.textContent.trim()) || o.dataset.o || o.dataset.out) + ": " + v);
      });
      root.querySelectorAll("input:checked, select").forEach((i) => { if (i.closest(".est-send")) return; const v = i.tagName === "SELECT" ? i.value : (i.parentElement && i.parentElement.textContent.trim()) || i.value; if (v) lines.push("Choice: " + v); });
      root.querySelectorAll("input[type=number], input[type=range]").forEach((i) => { const l = i.closest("label"); lines.push(((l && l.textContent.trim().split("\n")[0]) || i.name) + ": " + i.value); });
      return [...new Set(lines)].slice(0, 30).join("\n");
    };
    box.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const st = box.querySelector(".est-send__s"), email = box.elements.email, btn = box.querySelector("button");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { st.className = "est-send__s err"; st.textContent = "Please enter a valid email address."; email.focus(); return; }
      btn.disabled = true; st.className = "est-send__s"; st.textContent = "Sending your estimate…";
      try {
        const data = await window.fcSubmitLead({ pairs: [["form_name", "estimate"], ["website_hp", box.elements.website_hp.value], ["email", email.value.trim()], ["name", box.elements.name.value.trim() || "Website visitor"],
          ["service", kind], ["message", kind + " from " + location.pathname + "\n\n" + summary()], ["page_url", location.href]] });
        st.className = "est-send__s ok";
        st.innerHTML = `Sent. Check your inbox for your copy${data && data.reference ? ` (reference <b>${esc(data.reference)}</b>)` : ""}. Want to go further? <a href="/contact/#form">Request a project quote →</a>`;
        try { (window.fcTrack || function () {})("tool_estimate_sent"); } catch (e) {}
      } catch (err) {
        st.className = "est-send__s err"; st.textContent = err && err.code === "network" ? "I couldn't reach the server. Please check your connection and try again." : "Something went wrong. Please try again, or use the contact form.";
        btn.disabled = false;
      }
    });
  });
})();

/* ===== Booking picker: days and times come from the sheet, the booking goes back to it ===== */
(function () {
  "use strict";
  const form = document.querySelector("[data-booking]"); if (!form) return;
  const S = window.SITE || {};
  const daysBox = form.querySelector("[data-book-days]");
  const timesBox = form.querySelector("[data-book-times]");
  const when = form.querySelector("[data-book-when]");
  const rows = form.querySelector("[data-book-rows]");
  const send = form.querySelector("[data-book-send]");
  const tz = form.querySelector("[data-book-tz]");
  const EP = S.leadEndpoint || "";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let day = "", slot = "", sending = false;

  // the next 14 days, Sundays left out because nothing is offered then
  const iso = (d) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  const list = [];
  for (let i = 1; list.length < 12 && i < 25; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    if (d.getDay() === 0) continue;
    list.push(d);
  }
  daysBox.innerHTML = list.map((d) => `<button type="button" class="rcl-slot" data-day="${iso(d)}" aria-pressed="false">
    <b>${DAY[d.getDay()]}</b><span>${d.getDate()} ${MON[d.getMonth()]}</span></button>`).join("");

  function summary() {
    if (!day || !slot) { when.textContent = day ? "Now pick a time" : "Pick a day and time"; rows.innerHTML = ""; return; }
    const d = new Date(day + "T12:00:00");
    when.textContent = `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}, ${slot}`;
    rows.innerHTML = `<div><span>Length</span><b>30 minutes</b></div>
      <div><span>Time zone</span><b>${esc(S.timezoneLabel || "West Africa Time")}</b></div>
      <div><span>Format</span><b>Phone, WhatsApp or video</b></div>`;
  }

  async function loadTimes(d) {
    timesBox.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0">Checking what is free…</p>';
    let data = null;
    if (EP) {
      try {
        const r = await fetch(EP + "?action=slots&day=" + encodeURIComponent(d));
        data = await r.json();
      } catch (_) { data = null; }
    }
    // if the sheet cannot be reached, offer the standard hours and let the reply confirm
    const fallback = d && new Date(d + "T12:00:00").getDay() === 6
      ? ["10:00", "11:00", "12:00"]
      : ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
    const all = (data && data.ok && data.slots && data.slots.length) ? data.slots : fallback;
    const taken = (data && data.ok && data.taken) || [];
    if (data && data.ok && data.timezone && tz) tz.textContent = "Times shown in " + data.timezone + ".";
    if (!all.length) {
      timesBox.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0">Nothing free that day. Try another, or <a href="/contact/#form">send a message</a>.</p>';
      return;
    }
    timesBox.innerHTML = all.map((t) => {
      const gone = taken.indexOf(t) > -1;
      return `<button type="button" class="rcl-slot" data-slot="${esc(t)}" aria-pressed="false"${gone ? " disabled" : ""}>
        <b>${esc(t)}</b><span>${gone ? "Taken" : "Free"}</span></button>`;
    }).join("");
  }

  form.addEventListener("click", (e) => {
    const d = e.target.closest("[data-day]");
    if (d) {
      day = d.dataset.day; slot = "";
      daysBox.querySelectorAll("[data-day]").forEach((b) => b.setAttribute("aria-pressed", String(b === d)));
      summary(); loadTimes(day); return;
    }
    const t = e.target.closest("[data-slot]");
    if (t && !t.disabled) {
      slot = t.dataset.slot;
      timesBox.querySelectorAll("[data-slot]").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      summary();
    }
  });

  function say(html, ok) {
    const box = document.createElement("p");
    box.className = "form__status " + (ok ? "ok" : "err");
    box.innerHTML = html;
    const old = form.querySelector(".form__status"); if (old) old.remove();
    send.insertAdjacentElement("beforebegin", box);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const get = (n) => { const el = form.querySelector(`[name="${n}"]`); return el ? el.value.trim() : ""; };
    if (!day || !slot) { say("Pick a day and a time first.", false); return; }
    if (get("name").length < 2) { say("Please add your name so I know who I am speaking to.", false); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email"))) { say("That email address does not look right.", false); return; }
    if (!window.fcSubmitLead) { say(`Booking is not connected yet. Please <a href="/contact/#form">send a message</a> instead.`, false); return; }
    sending = true; send.disabled = true; send.textContent = "Confirming…";
    try {
      const data = await window.fcSubmitLead({ pairs: [
        ["form_name", "booking"], ["day", day], ["slot", slot],
        ["name", get("name")], ["email", get("email")], ["phone", get("phone")],
        ["platform", get("platform")], ["message", get("message")],
        ["website_hp", get("website_hp")]
      ] });
      const d = new Date(day + "T12:00:00");
      form.innerHTML = `<div class="tool__fields"><div class="fx-field">
        <b>Your call is booked for ${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} at ${esc(slot)}.</b>
        <p>Reference <b>${esc(data && data.reference ? data.reference : "")}</b>. A confirmation email and a
        calendar invitation are on their way to <b>${esc(get("email"))}</b>.</p>
        <p class="muted">Need to move it? Reply to that email quoting the reference and you get a new time.
        Something urgent before then? <a href="/contact/#form">Send a message</a>.</p>
        </div></div>`;
      window.dispatchEvent(new CustomEvent("fc:lead", { detail: { type: "booking" } }));
    } catch (err) {
      sending = false; send.disabled = false; send.textContent = "Confirm this call";
      const why = err && err.code === "validation" && String(err.fields || "").indexOf("slot") > -1
        ? "That slot has just been taken. Pick another time and it will go straight through."
        : err && err.code === "rate_limited"
          ? "Several bookings have come from this email in a short time. Try again shortly."
          : `That did not go through. Please <a href="/contact/#form">send a message</a> and I will book it manually.`;
      say(why, false);
      if (err && err.code === "validation") loadTimes(day);
    }
  });

  summary();
})();
