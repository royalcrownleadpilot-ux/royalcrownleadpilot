/* Royalcrown LeadPilot 3-step inquiry form.
   Without JavaScript every step is visible and the form still submits.
   With JavaScript: one step at a time, animated, each step checked before moving on.
   Sending is still handled by main.js (fcSubmitLead), so the Google Sheet connection is unchanged. */
(function () {
  "use strict";
  const form = document.querySelector("form[data-fw]");
  if (!form) return;
  const steps = Array.from(form.querySelectorAll(".fw__step"));
  const dots = Array.from(form.querySelectorAll(".fw__steps li"));
  const bar = form.querySelector(".fw__bar i");
  const back = form.querySelector(".fw__back"), next = form.querySelector(".fw__next"), send = form.querySelector(".fw__send");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0;
  form.classList.add("fw--on");

  const show = (i, dir) => {
    steps.forEach((s, k) => {
      s.classList.toggle("is-on", k === i);
      s.classList.remove("in-left", "in-right");
      if (k === i && !reduce) s.classList.add(dir < 0 ? "in-left" : "in-right");
      s.toggleAttribute("aria-hidden", k !== i);
      s.querySelectorAll("input,select,textarea").forEach((el) => { el.tabIndex = k === i ? 0 : -1; });
    });
    dots.forEach((d, k) => { d.classList.toggle("is-on", k === i); d.classList.toggle("is-done", k < i); });
    if (bar) bar.style.width = ((i + 1) / steps.length) * 100 + "%";
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    send.hidden = i !== steps.length - 1;
    cur = i;
  };

  const valid = (i) => {
    const fields = Array.from(steps[i].querySelectorAll("input,select,textarea")).filter((f) => f.type !== "hidden");
    const email = steps[i].querySelector('[name="email"]');
    if (email) email.setCustomValidity(email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? "Please enter a valid email address, like name@business.com" : "");
    for (const f of fields) {
      if (!f.checkValidity()) {
        const box = f.closest(".fx, .svc-tiles");
        if (box) { box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake", "is-invalid"); }
        f.reportValidity();
        return false;
      }
    }
    return true;
  };

  const go = (to) => {
    if (to > cur && !valid(cur)) return;
    show(to, to - cur);
    const top = form.getBoundingClientRect().top + scrollY - 110;
    if (scrollY > top) scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    const first = steps[to].querySelector("input:not([type=radio]),select,textarea,input[type=radio]");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), reduce ? 0 : 260);
  };

  next.addEventListener("click", () => go(cur + 1));
  back.addEventListener("click", () => go(cur - 1));
  dots.forEach((d, k) => { d.style.cursor = "pointer"; d.addEventListener("click", () => { if (k < cur) go(k); else if (k === cur + 1) go(k); }); });

  // Enter on an earlier step moves forward instead of sending
  form.addEventListener("submit", (e) => {
    if (cur < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); go(cur + 1); }
  }, true);
  form.addEventListener("change", (e) => { const b = e.target.closest(".is-invalid"); if (b) b.classList.remove("is-invalid"); });

  // a service chosen through a link (?service=...) jumps the tile into view when the visitor reaches step 3
  show(0, 1);

  // if main.js reports a field error after sending, open the step that holds it
  new MutationObserver(() => {
    const bad = form.querySelector(".is-invalid");
    if (bad) { const s = bad.closest(".fw__step"); const k = steps.indexOf(s); if (k >= 0 && k !== cur) show(k, -1); }
  }).observe(form, { subtree: true, attributes: true, attributeFilter: ["class"] });
})();
