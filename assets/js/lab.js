/* =====================================================================
   Royalcrown LeadPilot automation lab
   Visitors pick an automation and run it. Everything here uses sample
   data: no real leads, clients, texts or emails are involved.
   ===================================================================== */
(function () {
  "use strict";
  const lab = document.querySelector("[data-lab]"); if (!lab) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (s, c) => (c || lab).querySelector(s);
  const $$ = (s, c) => Array.from((c || lab).querySelectorAll(s));
  const NAMES = ["Chloe M.", "Tunde A.", "Sofia L.", "James K.", "Fatima B.", "Lucas P.", "Ngozi E.", "Emma W."];
  const AGENTS = ["Dana R.", "Michael L.", "Priya S.", "Tom B."];
  const money = (n) => "$" + n.toFixed(2);
  let num = 1042, ref = 43;

  /* ---------- tabs ---------- */
  const tabs = $$(".lab__pick-btn"), panels = $$(".lab__demo");
  function show(id, focus) {
    tabs.forEach((t) => { const on = t.dataset.pick === id; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", String(on)); if (on && focus) t.focus(); });
    panels.forEach((p) => { const on = p.dataset.demo === id; p.hidden = !on; p.classList.toggle("is-on", on); });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t.dataset.pick));
    t.addEventListener("keydown", (e) => {
      const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!k) return; e.preventDefault();
      show(tabs[(i + k + tabs.length) % tabs.length].dataset.pick, true);
    });
  });

  /* ---------- shared step helpers ---------- */
  function stepper(demo) {
    const items = $$(".lab__steps li", demo);
    items.forEach((li) => li.classList.remove("is-run", "is-done"));
    let i = -1;
    return {
      async next(text, ms) {
        if (i >= 0) items[i].classList.replace("is-run", "is-done");
        i++; if (!items[i]) return;
        items[i].classList.add("is-run");
        if (text) { const t = items[i].querySelector("[data-t]"); if (t) t.textContent = text; }
        await wait(ms == null ? 700 : ms);
      },
      done() { items.forEach((li) => { li.classList.remove("is-run"); li.classList.add("is-done"); }); }
    };
  }
  function busy(demo, on, label) {
    const b = $("[data-run]", demo); if (!b) return;
    b.disabled = on; b.classList.toggle("is-busy", on);
    if (!on && label) b.innerHTML = label + ' <span aria-hidden="true">→</span>';
  }
  const val = (demo, f) => { const el = $(`[data-f="${f}"]`, demo); return el ? el.value : ""; };
  const numOf = (s) => parseFloat(String(s).replace(/[^0-9.]/g, "")) || 0;

  /* ---------- 1. new lead intake & routing ---------- */
  const order = $('[data-demo="order"]');
  if (order) $("[data-run]", order).addEventListener("click", async () => {
    busy(order, true);
    const src = val(order, "product") || "Website form", budget = val(order, "qty") || "$400k";
    const who = NAMES[num % NAMES.length], id = "RCL-" + String(num++), agent = AGENTS[num % AGENTS.length];
    const s = stepper(order), rows = $("[data-rows]", order);
    await s.next(`${id} \u00b7 ${who} \u00b7 ${src.split("\u00b7")[0].trim()} \u00b7 ${budget}`, 650);
    const row = document.createElement("div");
    row.className = "lab__row is-new"; row.setAttribute("role", "row");
    row.innerHTML = `<span>${esc(id)}</span><span>${esc(who)}</span><span>${esc(src)}</span><span class="lab__st" data-st>New</span>`;
    rows.prepend(row);
    while (rows.children.length > 4) rows.removeChild(rows.lastElementChild);
    await s.next(`Row added to the CRM: ${id}, ${who}, ${src}`, 600);
    await s.next(`"Hi ${who.split(" ")[0]}, thanks for reaching out \u2014 are you looking to buy or sell?" \u00b7 sent in 38s`, 700);
    const st = row.querySelector("[data-st]"); st.textContent = "Contacted"; st.className = "lab__st lab__st--run";
    await s.next(`Assigned to ${agent} \u00b7 task due in 15 minutes`, 700);
    await s.next("Escalation set if nobody responds", 600);
    st.textContent = "Working"; st.className = "lab__st lab__st--ok";
    s.done(); busy(order, false, "Send another lead");
  });

  /* ---------- 2. quiet-lead follow-up ---------- */
  const cart = $('[data-demo="cart"]');
  if (cart) $("[data-run]", cart).addEventListener("click", async () => {
    busy(cart, true);
    const value = numOf(val(cart, "value")), waitTxt = val(cart, "wait"), who = NAMES[(num + 3) % NAMES.length], first = who.split(" ")[0];
    const sms = value < 500000, box = $("[data-msg]", cart), s = stepper(cart);
    const price = "$" + Math.round(value).toLocaleString("en-US");
    box.innerHTML = '<p class="lab__empty">Running\u2026</p>';
    await s.next(`${who} inquired about a ${price} listing, then went quiet`, 650);
    await s.next(`Waiting ${waitTxt.toLowerCase()} before the first check-in`, 800);
    await s.next("Message written with their name and the property they viewed", 800);
    box.innerHTML = sms
      ? `<div class="lab__phone"><div class="lab__phone-top">Text message \u00b7 to ${esc(first)}</div><div class="lab__sms">Hi ${esc(first)}, still thinking about the ${esc(price)} place on Oak Ridge? I can send three similar homes or book a viewing \u2014 reply STOP to opt out.</div></div>`
      : `<div class="lab__email"><div class="lab__email-top"><b>To:</b> ${esc(first.toLowerCase())}@example.com<br><b>Subject:</b> ${esc(first)}, three homes like the one you saved</div>
         <div class="lab__email-body"><p>Hi ${esc(first)},</p><p>You looked at the ${esc(price)} home on Oak Ridge. Three similar listings came up this week \u2014 want me to send them, or set up a viewing?</p>
         <p><span class="lab__btn">See the three homes</span></p><p class="lab__sig">Sample message \u00b7 no email was sent</p></div></div>`;
    await s.next(sms ? "Text message sent (under $500k)" : "Email sent (over $500k)", 800);
    await s.next("No reply yet, so the sequence keeps running for months", 800);
    box.insertAdjacentHTML("beforeend", `<p class="lab__tagline">${esc(first)} replied on touch six and booked a viewing \u00b7 sequence stopped automatically</p>`);
    await s.next("Reply detected \u00b7 agent notified, automation paused", 500);
    s.done(); busy(cart, false, "Run again");
  });

  /* ---------- 3. AI customer support ---------- */
  const sup = $('[data-demo="support"]');
  if (sup) {
    const log = $("[data-chat]", sup);
    const A = {
      track: "<b>412 Oak Ridge Drive</b> is still available \u2014 3 bed, 2 bath, listed at $432,000. There are viewings on Thursday and Saturday. Would either suit you?",
      return: "No problem. Many buyers start without one. A lender can usually pre-approve you in a day or two, and I can introduce you to one the team works with. Shall I pass your details on?",
      ship: "Viewings are open <b>Thursday 4\u20137pm</b> and <b>Saturday 10am\u20131pm</b>. I can hold a slot for you now and send the address and directions.",
      human: "Of course. I've passed this chat to <b>Dana</b> with everything you've told me, and she will call you shortly. Is there anything I should note for her?"
    };
    const add = (html, who) => { const m = document.createElement("div"); m.className = "lab__bubble lab__bubble--" + who; m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    $$("[data-q]", sup).forEach((b) => b.addEventListener("click", async () => {
      $$("[data-q]", sup).forEach((x) => (x.disabled = true));
      add(esc(b.textContent), "user"); await wait(350);
      const typing = add('<span class="lab__dots"><i></i><i></i><i></i></span>', "bot"); await wait(1000);
      typing.innerHTML = A[b.dataset.q];
      if (b.dataset.q === "human") typing.insertAdjacentHTML("beforeend", '<span class="lab__tag">Handed to a person</span>');
      log.scrollTop = log.scrollHeight;
      $$("[data-q]", sup).forEach((x) => (x.disabled = false));
    }));
  }

  /* ---------- 4. listing status sync ---------- */
  const stock = $('[data-demo="stock"]');
  if (stock) $("[data-run]", stock).addEventListener("click", async () => {
    busy(stock, true);
    const item = val(stock, "item"), qty = numOf(val(stock, "stock"));
    const row = $(`[data-item="${item}"]`, stock), s = stepper(stock);
    const label = qty === 0 ? "Sold" : qty < 10 ? "Under contract" : "Active";
    await s.next(`The MLS feed reports ${item} with ${qty} days on market`, 700);
    if (row) {
      row.classList.add("is-upd");
      const q = row.querySelector("[data-q]"), badge = row.querySelector("[data-badge]");
      q.textContent = qty;
      badge.textContent = label;
      badge.className = qty === 0 ? "is-out" : qty < 10 ? "is-low" : "";
      setTimeout(() => row.classList.remove("is-upd"), 1200);
    }
    await s.next(`CRM updated: ${item} marked ${label.toLowerCase()}`, 700);
    await s.next(qty === 0 ? `Everyone tracking ${item} was told it sold and offered alternatives` : qty < 10 ? `Buyers watching ${item} were told it is under contract` : "Still active, nothing to announce", 700);
    await s.next(qty < 10 ? `Follow-up task created for every lead on ${item}` : "No task needed today", 600);
    s.done(); busy(stock, false, "Run again");
  });

  /* ---------- 5. review requests ---------- */
  const rev = $('[data-demo="review"]');
  if (rev) $("[data-run]", rev).addEventListener("click", async () => {
    busy(rev, true);
    const days = val(rev, "days"), inc = val(rev, "incentive"), who = NAMES[(num + 5) % NAMES.length], first = who.split(" ")[0];
    const box = $("[data-review]", rev), s = stepper(rev);
    box.innerHTML = '<p class="lab__empty">Running…</p>';
    await s.next(`${who}'s sale closed`, 650);
    await s.next(`Waiting ${days} so they can settle in`, 800);
    box.innerHTML = `<div class="lab__email"><div class="lab__email-top"><b>To:</b> ${esc(first.toLowerCase())}@example.com<br><b>Subject:</b> How are you settling in, ${esc(first)}?</div>
      <div class="lab__email-body"><p>Hi ${esc(first)},</p><p>You closed ${esc(days)} ago. How is the new place? If the move went well, a short review helps other families find us:</p>
      <p class="lab__stars"><span>★</span><span>★</span><span>★</span><span>★</span><span>★</span></p><p class="lab__sig">Sample message · no email was sent</p></div></div>`;
    await s.next("Personal review request emailed", 800);
    box.insertAdjacentHTML("beforeend", `<div class="lab__revcard"><div class="lab__revstars">★★★★★</div><p>"Sample review text. Real client reviews are never invented here."</p><small>Sample data · not a real client</small></div>`);
    await s.next("Review request logged and the agent notified", 700);
    await s.next(inc === "No offer" ? "Thank-you email sent" : `Thank-you sent with ${inc.toLowerCase()}`, 600);
    s.done(); busy(rev, false, "Run again");
  });

  /* ---------- 6. lead capture & CRM ---------- */
  const lead = $('[data-demo="lead"]');
  if (lead) $("[data-run]", lead).addEventListener("click", async () => {
    busy(lead, true);
    const service = val(lead, "service"), budget = val(lead, "budget");
    const who = NAMES[(num + 1) % NAMES.length], first = who.split(" ")[0];
    const id = "RCL-" + String(ref++).padStart(4, "0");
    const rows = $("[data-rows]", lead), box = $("[data-msg]", lead), s = stepper(lead);
    box.innerHTML = "";
    const row = document.createElement("div");
    row.className = "lab__row lab__row--crm is-new"; row.setAttribute("role", "row");
    row.innerHTML = `<span>${esc(id)}</span><span>${esc(who)}</span><span>${esc(service)}</span><span class="lab__st" data-st>New</span>`;
    rows.prepend(row);
    while (rows.children.length > 4) rows.removeChild(rows.lastElementChild);
    await s.next(`${who} · ${service} · ${budget} · saved as ${id}`, 700);
    box.innerHTML = `<div class="lab__email"><div class="lab__email-top"><b>To:</b> ${esc(first.toLowerCase())}@example.com<br><b>Subject:</b> Thanks ${esc(first)}, your inquiry is with me (${esc(id)})</div>
      <div class="lab__email-body"><p>Hi ${esc(first)},</p><p>Thank you for your inquiry about <b>${esc(service)}</b>. I'll reply personally in less than 1 hour, any day of the week.</p><p class="lab__sig">Oluwafemi · Royalcrown LeadPilot · sample message</p></div></div>`;
    await s.next(`Confirmation emailed to ${first} with reference ${id}`, 800);
    const st = row.querySelector("[data-st]"); st.textContent = "Contacted"; st.className = "lab__st lab__st--run";
    await s.next("Alert sent to me by email and chat", 700);
    await s.next("Follow-up reminder set for tomorrow", 700);
    await s.next("Dashboard and pipeline updated", 600);
    st.textContent = "Qualified"; st.className = "lab__st lab__st--ok";
    s.done(); busy(lead, false, "Send another inquiry");
  });

  /* =====================================================================
     7. Lead journey - the visitor's own business name and city drive it
     ===================================================================== */
  const BUYERS = ["Dana Whitfield", "Marcus Hill", "Priya Raman", "Tom Becker", "Elena Cruz", "Jared Nunes"];
  const AGENTS2 = ["Dana R.", "Michael L.", "Priya S.", "Tom B."];
  const STREETS = ["Oak Ridge Drive", "Maple Crossing", "Harbour View Lane", "Cedar Park Avenue", "Willow Bend Court", "Brookfield Road"];
  const clean = (v, fallback) => { const t = String(v || "").trim().replace(/\s+/g, " ").slice(0, 44); return t || fallback; };
  const price = (n) => "$" + n.toLocaleString("en-US");

  const journey = $('[data-demo="journey"]');
  if (journey) $("[data-run]", journey).addEventListener("click", async () => {
    busy(journey, true);
    const biz = esc(clean(val(journey, "biz"), "Your Agency")),
          city = esc(clean(val(journey, "city"), "your area")),
          src = val(journey, "source") || "Google Ads",
          side = val(journey, "side") || "Buyer";
    const who = BUYERS[num % BUYERS.length], first = who.split(" ")[0];
    const agent = AGENTS2[(num + 2) % AGENTS2.length];
    const id = "RCL-" + String(ref++).padStart(4, "0");
    const street = STREETS[(num + 1) % STREETS.length];
    num++;
    const seller = /seller/i.test(side);
    const rows = $("[data-rows]", journey), box = $("[data-msg]", journey), s = stepper(journey);
    box.innerHTML = '<p class="lab__empty">Running\u2026</p>';

    /* 1. the lead arrives */
    await s.next(`${src} lead for ${biz}: ${esc(who)}, ${city}`, 700);

    /* 2. captured in the CRM, with the source attached */
    const row = document.createElement("div");
    row.className = "lab__row lab__row--crm is-new"; row.setAttribute("role", "row");
    row.innerHTML = `<span>${esc(id)}</span><span>${esc(who)}</span><span>${esc(src)}</span><span class="lab__st" data-st>New</span>`;
    rows.prepend(row);
    while (rows.children.length > 4) rows.removeChild(rows.lastElementChild);
    await s.next(`Saved as ${id} \u00b7 source, city and timestamp attached`, 700);

    /* 3. instant first reply, in the client's own name */
    box.innerHTML = `<div class="lab__phone"><div class="lab__phone-top">Text message \u00b7 to ${esc(first)} \u00b7 sent in 41s</div>
      <div class="lab__sms">Hi ${esc(first)}, it's ${biz}. Thanks for your inquiry from ${esc(src)} about ${city}. Are you looking to ${seller ? "sell" : "buy"} in the next few months? Reply STOP to opt out.</div></div>`;
    const st = row.querySelector("[data-st]"); st.textContent = "Contacted"; st.className = "lab__st lab__st--run";
    await s.next("First reply sent automatically, under a minute", 850);

    /* 4. they answer, and the answer picks the track */
    box.insertAdjacentHTML("beforeend", `<p class="lab__tagline">${esc(first)} replied: \u201c${seller ? "Thinking of selling this year" : "Looking to buy in " + city}\u201d</p>`);
    await s.next(`Reply detected \u00b7 tagged as a ${seller ? "seller" : "buyer"} lead`, 800);

    /* 5. the right guide goes out, from the client's brand */
    box.insertAdjacentHTML("beforeend", `<div class="lab__email"><div class="lab__email-top"><b>From:</b> ${biz}<br><b>To:</b> ${esc(first.toLowerCase())}@example.com<br><b>Subject:</b> ${seller ? `What homes in ${city} are selling for` : `Your ${city} buyer guide`}</div>
      <div class="lab__email-body"><p>Hi ${esc(first)},</p><p>${seller ? `Here is what's sold on your street this year, and what it means for your asking price.` : `Here is the buyer guide for ${city}: what to budget, what moves fast, and what to ask at a viewing.`}</p>
      <p><span class="lab__btn">${seller ? "See my home's value" : "Open the buyer guide"}</span></p><p class="lab__sig">${biz} \u00b7 sample message, nothing was sent</p></div></div>`);
    await s.next(`${seller ? "Seller guide" : "Buyer guide"} emailed automatically`, 900);

    /* 6. matching listings, priced, in their city */
    const base = seller ? 0 : 1;
    const picks = [0, 1, 2].map((i) => ({ a: STREETS[(num + i) % STREETS.length], p: 320000 + ((num + i) % 5) * 85000 }));
    box.insertAdjacentHTML("beforeend", `<div class="lab__sheet" role="table" aria-label="Matched listings">
      <div class="lab__sheetbar"><span class="lab__gs" aria-hidden="true"></span><b>${seller ? "Comparable sales" : "Matched listings"} \u00b7 ${city}</b><small>sample data</small></div>
      <div class="lab__row lab__row--h" role="row"><span role="columnheader">Address</span><span role="columnheader">Area</span><span role="columnheader">Price</span><span role="columnheader">Match</span></div>
      ${picks.map((x, i) => `<div class="lab__row" role="row"><span>${esc(x.a)}</span><span>${city}</span><span>${price(x.p)}</span><span class="lab__st lab__st--ok">${94 - i * 6}%</span></div>`).join("")}</div>`);
    await s.next(`${seller ? "Three comparable sales" : "Three matching homes"} in ${city} sent`, 950);

    /* 7. the viewing request comes back */
    box.insertAdjacentHTML("beforeend", `<p class="lab__tagline">${esc(first)} asked to ${seller ? "book a valuation" : `view ${esc(street)}, ${city}`}</p>`);
    await s.next(`${seller ? "Valuation" : "Viewing"} requested \u00b7 ${agent} notified with the full history`, 850);

    /* 8. assigned, booked, nothing typed by hand */
    st.textContent = seller ? "Valuation booked" : "Viewing booked"; st.className = "lab__st lab__st--ok";
    box.insertAdjacentHTML("beforeend", `<p class="lab__note">Every step above ran without anyone at ${biz} typing a word. ${agent} picked it up at the point it was worth a person's time.</p>`);
    await s.next(`Assigned to ${agent} \u00b7 calendar invite and reminder set`, 700);
    s.done(); busy(journey, false, "Run it again");
  });

  /* ---------- 8. database reactivation ---------- */
  const react = $('[data-demo="reactivation"]');
  if (react) $("[data-run]", react).addEventListener("click", async () => {
    busy(react, true);
    const biz = esc(clean(val(react, "biz"), "Your Agency")),
          size = numOf(val(react, "size")) || 2400,
          age = val(react, "age") || "12\u201324 months";
    const worth = Math.max(40, Math.round(size * 0.07)), replies = Math.max(3, Math.round(worth * 0.09));
    const box = $("[data-msg]", react), s = stepper(react);
    box.innerHTML = '<p class="lab__empty">Running\u2026</p>';
    await s.next(`${size.toLocaleString("en-US")} contacts in the ${biz} database`, 750);
    await s.next(`Segmented by age, source and last contact \u00b7 ${age} picked`, 800);
    await s.next(`${worth} contacts worth working \u00b7 opted-out and duplicates excluded`, 800);
    box.innerHTML = `<div class="lab__phone"><div class="lab__phone-top">Text message \u00b7 reactivation</div>
      <div class="lab__sms">Hi {first_name}, ${biz} here. We spoke about ${age === "3\u20136 months" ? "a move" : "buying"} a while back. Are you still looking, or has the plan changed? Reply STOP to opt out.</div></div>`;
    await s.next("Short, honest message \u00b7 no hard sell, easy opt-out", 850);
    await s.next(`Sent in batches over 5 days \u00b7 quiet hours respected`, 850);
    box.insertAdjacentHTML("beforeend", `<p class="lab__tagline">${replies} replies came back \u00b7 each one routed to an agent with a task</p>`);
    await s.next(`Replies routed instantly \u00b7 the rest stay on long-term nurture`, 700);
    box.insertAdjacentHTML("beforeend", `<p class="lab__note">Illustration only. Real reply rates depend on your list, your market and how it was collected \u2014 these numbers are a worked example, not a promise.</p>`);
    s.done(); busy(react, false, "Run it again");
  });

  /* ---------- 9. seasonal / stay-in-touch campaign ---------- */
  const season = $('[data-demo="season"]');
  if (season) $("[data-run]", season).addEventListener("click", async () => {
    busy(season, true);
    const biz = esc(clean(val(season, "biz"), "Your Agency")),
          city = esc(clean(val(season, "city"), "your area")),
          occ = val(season, "occasion") || "Christmas",
          aud = val(season, "audience") || "Past clients";
    const box = $("[data-msg]", season), s = stepper(season);
    box.innerHTML = '<p class="lab__empty">Running\u2026</p>';
    await s.next(`${occ} campaign for ${biz} \u00b7 audience: ${aud.toLowerCase()}`, 750);
    await s.next(`List built from the CRM \u00b7 opted-out contacts excluded automatically`, 800);
    box.innerHTML = `<div class="lab__email"><div class="lab__email-top"><b>From:</b> ${biz}<br><b>To:</b> {first_name}@example.com<br><b>Subject:</b> ${occ === "Home anniversary" ? "One year in your home, {first_name}" : occ + " from " + biz}</div>
      <div class="lab__email-body"><p>Hi {first_name},</p><p>${occ === "Home anniversary" ? `A year ago we handed you the keys. Here is what homes on your street in ${city} are worth now, in case you are curious.` : `Wishing you a good ${occ.toLowerCase()} from everyone at ${biz}. If a move is on the list for next year, we're here when you want to talk about ${city}.`}</p>
      <p class="lab__sig">${biz} \u00b7 sample message, nothing was sent</p></div></div>`;
    await s.next(`Each message personalized \u00b7 name, street and ${city} pulled from the record`, 900);
    await s.next("Sent on the date you choose \u00b7 nobody has to remember", 800);
    box.insertAdjacentHTML("beforeend", `<p class="lab__tagline">Replies and clicks land back on the contact record, with a task for the agent</p>`);
    await s.next("Anyone who replies is handed to an agent the same day", 700);
    box.insertAdjacentHTML("beforeend", `<p class="lab__note">This is how referrals come back: staying in touch on the dates that matter, without it being anyone's job to remember.</p>`);
    s.done(); busy(season, false, "Run it again");
  });
})();
