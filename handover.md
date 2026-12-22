# Royalcrown LeadPilot — handover

Everything in `dist/` is the finished website. Upload that folder to Netlify and
the site is live. Nothing else in this folder needs to go to the server.

- **Brand:** Royalcrown LeadPilot · Capture · Nurture · Convert
- **URL:** https://royalcrownleadpilot.netlify.app
- **Email:** royalcrownleadpilot@gmail.com
- **WhatsApp:** 2349052999251
- **TikTok:** @royalcrownleadpilot
- **Google Sheet (the backend):** `1D-MtAECOg3xTc0HXx47tjmpBuBrxvUZDSV_zKcjhz7o`

---

## 1. What is on the site

61 pages.

| Area | Pages |
|---|---|
| Core | Home, About, Certifications, Services hub, 4 service pages, See It Work, Portfolio + 6 case studies, Pricing, How It Works, Contact, Book a Call, Free Lead Audit, Trust, Privacy, Terms, 404 |
| Free tools | Tools hub, Lead Leak Calculator, CRM Health Scorecard, Project Cost Calculator |
| Insights | Insights index + **30 written posts** + a page that renders posts you add from the Sheet |

---

## 2. Putting it live

1. Netlify → your site → **Deploys** → drag the whole `dist` folder onto the
   drop zone. That is the entire deploy.
2. `_redirects`, `sitemap.xml`, `robots.txt` and `site.webmanifest` are already
   inside `dist`, so old links keep working.

---

## 3. Connecting the backend (do this once)

1. Open your Google Sheet → **Extensions → Apps Script**.
2. Delete whatever is in the editor and paste the whole of `Code.gs`.
3. Save, then in the function dropdown choose **setup** and press **Run**.
   Authorize it when Google asks. This creates **every tab the site needs**:

   Dashboard · Contact · Lead Audit · Reactivation · Chat Assistant ·
   Project Brief · Tool Results · Bookings · Newsletter ·
   Website Settings · Website Portfolio · Website Certificates ·
   Website Reviews · Website Prices · Website Posts · Website Events ·
   Booking Slots · Error Log

   It also installs the daily 6am trigger that refreshes the Dashboard.
4. **Deploy → Manage deployments → pencil icon → Version: New version → Deploy.**
   Copy the `/exec` URL it gives you.
5. Open `static/assets/js/config.js`, put that URL in `leadEndpoint`, run
   `python3 build.py`, and re-upload `dist`.

> Always use **Manage deployments → New version**. Never "New deployment" — that
> changes the URL and the site stops reaching the sheet.

---

## 4. The Dashboard tab

Open the sheet in the morning and the first tab answers one question: what have
I not dealt with?

- **Open past 24 hours** — the ones to reply to first, oldest first
- **Open, arrived today**
- Submissions in the last 24 hours and the last 7 days
- **Calls booked from today onward**
- How many portfolio entries, certificates, reviews and extra posts are live
- Whether the announcement bar and availability pill are switched on

A row leaves the list the moment you type **Done** in its Status column on the
form tab it came from. The whole tab rewrites itself every morning at 6am, and
you can refresh it by hand: Apps Script → run **refreshDashboard**.

---

## 5. Running the website from the sheet

Change a cell, save, and the site picks it up within a few minutes. No rebuild.

| Tab | What it controls |
|---|---|
| **Website Settings** | WhatsApp, email, reply time, availability pill, the scrolling announcement bar, the timed popup, the offer strip |
| **Website Portfolio** | The portfolio grid. `Show` = yes/no |
| **Website Certificates** | The certifications page |
| **Website Reviews** | Reviews. Nothing shows until you add a real one |
| **Website Prices** | The prices quoted on the pricing page |
| **Website Posts** | Extra blog posts, on top of the 30 built in. Fill the row, set `Show` to yes, and it appears on `/insights/` |
| **Booking Slots** | Which hours are offered on each weekday |

### The announcement bar
It ships **switched on** with a lead-audit line. To change it, edit
`announcement_text`, `announcement_button` and `announcement_link` in
**Website Settings**. Set `announcement_on` to `no` to hide it.
Use it for Black Friday, a promotion, a deadline — anything.

### Adding a blog post
One row in **Website Posts**: Show `yes`, a slug (lowercase, hyphens), the
title, a category, a date, a one-line summary, an optional cover image URL, and
the body as simple HTML (`<p>`, `<h2>`, `<ul>`, `<li>`, `<b>`, `<a>`). It
appears at the top of `/insights/` and opens at
`/insights/post/?p=your-slug`.

---

## 6. Bookings

`/book-a-call/` has a real picker: the visitor chooses a day, the page asks the
sheet which times are still free that day, and they pick one.

On confirm:
1. a row lands in the **Bookings** tab with a reference,
2. the slot is marked taken so nobody else can book it,
3. the visitor gets a confirmation email with what to bring,
4. an event is created in your Google Calendar and they are invited,
5. the booking shows on the Dashboard under calls coming up.

Your own calendar is also embedded further down that page, so a visitor can see
the week laid out.

---

## 7. Automatic replies

Every single form sends a reply the moment it is saved, and sends you a copy:

| Form | Visitor gets |
|---|---|
| Contact, Lead Audit, Reactivation, Project Brief, Tool Results, Chat | A receipt with their reference, what happens next, and what they sent |
| Booking | Confirmation with the day and time, plus a calendar invitation |
| Newsletter | A welcome email straight away — no "please confirm" step |

If email ever fails, the lead is still saved. Nothing is lost.

---

## 8. The chat assistant

Bottom-right of every page. It is rule-based, so there is no API key, no
monthly cost and no risk of it inventing an answer.

- **94 topics**, covering speed to lead, every lead source, seller and buyer
  leads, every CRM you work with, consent and 10DLC, deliverability, reporting,
  contracts, payment, NDAs, access, security, guarantees and more
- It remembers the last topic, so "why?" or "tell me more" still makes sense
- It links to the matching blog post where there is one
- It can take a full inquiry inside the chat, one question at a time, and that
  writes to the **Chat Assistant** tab with a reference and an auto-reply
- When it does not know, it says so and offers WhatsApp rather than guessing

To add a topic, open `static/assets/js/extras.js`, find the `KB` list and copy
the shape of an existing entry.

---

## 9. Honesty rules kept throughout

- No invented reviews, client names, figures or testimonials anywhere
- Portfolio entries say what problem was solved, and are marked
  **Client build** or **My own build**
- Every demo and calculator says it uses sample data or your own numbers
- Compliance wording mentions consent, opt-outs, TCPA and 10DLC as things to
  consider, never claims "fully compliant", and says it is not legal advice
- Contact details in screenshots are redacted

---

## 10. Rebuilding the site

```
python3 build.py
```

Then the three gates, which must all pass:

```
python3 checkcss.py
```

```
python3 banned.py
```

| File | What it is |
|---|---|
| `build.py` | The page shell, fingerprints, the redirect list |
| `pages.py` | Every authored page |
| `blog.py` | The insights index and the 30 post pages |
| `posts.py` | The 30 posts themselves |
| `faqs.py` | FAQ copy per page |
| `homeparts.py`, `tools.py`, `lab.py` | Home sections, the platform grid, the demo lab |
| `subs.py` | Word replacements for the pages reused from v27 |
| `checkcss.py` | Fails if a page uses a class the CSS does not define |
| `banned.py` | Fails if any e-commerce or old-brand wording survives |
| `static/` | The assets. The original v27 stylesheets are untouched; everything new is in `rcl.css`, loaded last |

---

## 11. Still to send me

1. A **public Google review link** (`g.page/r/…/review`) or your Place ID. The
   link you sent is your own dashboard and only works when you are signed in.
2. Your new **`/exec` URL** once you have installed `Code.gs`.
3. Whether **Mike Wynn** in the contact-timeline screenshot is a real person. If
   so I will blur the name before it goes live.
4. Confirmation that the **Multi-CRM sync set** was client work and the **local
   visibility report** was your own build. That is how they are labeled now.

## What changed in this round

- The counters and the hero proof row no longer give a fixed number of
  certifications or name Make and HubSpot. They read as a running total
  ("so far", "still being added") and they update themselves from the sheet:
  add a row to **Website Certificates** or **Website Portfolio** and the
  figure on the site moves on its own, with no rebuild.
- New founder photo, shown in full. The frame now matches the photo's shape
  instead of cropping it to a 4:5 box, and the small round avatar in the hero
  was regenerated from the same picture.
- Every long dash is gone from the site's text, and no emoji reaches the
  screen: the few left in `config.js` are swapped for line icons by
  `icons.js` before anything renders.
- The copyright year is written by the browser at page load, so it becomes
  2027 by itself on 1 January. Nothing to re-upload.
- The chat assistant now answers greetings and small talk: hi, hey, yo, sup,
  wassup, how far, hiya, howdy, hola, good morning, how are you, what is your
  name, are you a bot, can you help me, I do not know where to start, thanks,
  nice site, sorry, good night. A greeting in front of a real question is
  stripped, so "hi, how much do you charge" answers the price question.
- The TikTok panel shows the profile card straight away and swaps in the real
  embed the moment it loads. It no longer sits as an empty grey box, and if a
  visitor's browser blocks TikTok the card stays with a working link.
- The duplicate Google Calendar on the booking page is gone. The slot picker
  is the only calendar now, and it is the one that writes to the sheet and
  creates the event.
- Every blog post opens with "The problem this solves", closes with "Where
  this usually goes wrong" and then what I would set up, with the free audit
  offered rather than pushed.
- The FAQ sets grew: About 10, Portfolio 7, How it works 17, the shared set
  17, booking 7, and six on each free tool.
- Responsive fixes found by testing every page at 320, 360, 390, 414, 768,
  1024, 1366 and 1680 pixels: the dark result card on the calculators no
  longer slides over the section beneath it between 561 and 900 pixels, the
  orbiting skill chips stay inside the circle, the lab status pill wraps
  instead of running off the right edge, and no page scrolls sideways at any
  width.

## Round 5: why the new photo had not appeared, and what else was found

**The photo.** `/assets/img/*` is served with a one-year immutable cache
header, which is right for speed and wrong the moment a picture is replaced:
your browser and the Netlify CDN both kept serving the old file and would
have done for a year. Every image URL now carries a content hash
(`oluwafemi-portrait.webp?v=35f39fe6cf`), so replacing a picture and
rebuilding is enough for everyone to see it immediately. This applies to the
logo, the certificates and all 17 portfolio screens as well.

**Long dashes.** They were coming back in from three places I had not swept:
v27 source text on the adapted pages, date ranges on the certifications page,
and price ranges in the calculators. The build now strips them from the
finished output as its last step, so none can return whatever the source
says. Verified: every one of the 60 pages, zero found.

**Two e-commerce sentences survived** on the contact page and the lead audit
page, because the replacement rules were keyed to slightly different wording
than the original had. Both are fixed, and a sweep of all 60 pages for store,
cart, product, Shopify and dropshipping language now comes back clean. The
cost calculator was also printing "500 products" in its breakdown; it reads
"500 contacts in the CRM" now.

**The sheet was not driving everything.** Tested by feeding a fake sheet
response into all 60 pages and checking what changed:

| What the sheet controls | Before | Now |
|---|---|---|
| Announcement bar | 60 pages | 60 pages |
| Reply time | 60 pages | 60 pages |
| Availability pill | 2 pages | 55 pages |
| Timed promotion popup | working | working |
| Prices | pricing + services | pricing + services |
| Certificates | certifications page | certifications page |
| Blog posts | insights page | insights page |
| Portfolio rows | portfolio page | portfolio page |
| Featured offer block | nowhere | home page |
| Client reviews | nowhere | home page |

The offer block and the reviews section did not exist on the site at all, so
the Website Settings and Website Reviews tabs had nothing to write into.
Both are now on the home page. The reviews section says plainly that no
client review has been published yet, and fills itself the day you add one
to the sheet. Nothing there is invented.

**Small screens.** Tested at 320 and 360 pixels on every page. The demo
spreadsheet was truncating every cell to "RCL-..." and "Sour..."; it now
scrolls sideways inside its own frame the way a real spreadsheet does, while
the page itself stays put. No page scrolls sideways at any width from 320 to
1680.

## Round 6: what changed, and the two things still waiting on you

### The announcement bar

It was built, but it only ever appeared once Google answered, and Google has
never answered because the site still points at the old Apps Script URL. So
you saw nothing and reasonably concluded it was never built.

Fixed properly: every sheet-driven part of the site now has a starting value in
`config.js` under `defaults`, using the same key names the sheet uses. The bar
scrolls from the first paint, with no Google at all, and the moment Website
Settings answers, the sheet's wording replaces it. The same applies to the
availability pill, the reply time, the featured offer and the Google Business
panel.

### Everything is driven from the sheet

| In the sheet | Where it shows |
|---|---|
| `announcement_*` | the scrolling bar at the top of every page |
| `banner_*` | the timed promotion popup |
| `availability_*` | the status pill, now on 56 pages, was 2 |
| `reply_time` | every mention of how fast you answer, all 61 pages |
| `offer_*` | the featured package block on the home page |
| `google_business_url`, `google_review_url` | the Google panel, hidden until you fill one in |
| `phone`, `phone_intl` | the direct line |
| Website Portfolio | the portfolio grid, and the counter |
| Website Certificates | the certificates page, and the counter |
| Website Posts | the insights list, and the counter |
| Website Prices | the pricing cards |
| Website Reviews | the reviews section |

The counters are live: add a portfolio row and the number on the home page
moves on its own, no rebuild. Tested by feeding the site a fake sheet with 31
portfolio rows, 9 certificates and 44 posts: the figures went to 31, 9 and 44.

### Pictures in the sheet

The new `Code.gs` takes a picture four ways, and converts all of them:

1. a Google Drive share link
2. Insert, Image, Image in cell
3. an `=IMAGE("https://...")` formula
4. a plain `https://` link

For a Drive file, set sharing to **Anyone with the link** or the site cannot
load it. There is a note on the Image column in the sheet saying so. This
applies to Website Portfolio, Website Certificates and Website Posts covers.

### The rest of the list

- **The photo.** Replaced everywhere from the square portrait you sent. Each
  image URL carries a content hash, so it reaches people straight away.
- **Reply time.** Under 1 hour, every day, on all 61 pages. Nothing says
  Monday to Saturday any more.
- **Meet the founder.** The location, languages and the "real estate only"
  badge are gone. The checklist that repeated the four cards word for word is
  gone too. The badge now shows a live count of builds.
- **The four specialist services counter** is off the home page. Posts written
  took its place.
- **Insights.** No "30 posts" or "read all 30" anywhere. Just "read more".
- **TikTok.** The profile card is replaced with TikTok's own video feed, so the
  clips play on your page without anyone leaving it.
- **Blog posts.** Each one opens with a plain-English panel saying what it is
  about, and ends with a block carrying your phone number, WhatsApp, email and
  the form, all one tap.
- **Pricing.** A new "One Fix, One Week" package at the bottom end, the
  calculator floors cut by about two thirds, and a panel inviting people to
  name their budget.
- **Footer.** Rebuilt: the brand block is twice as wide and carries the phone
  number, email and reply time, and each platform has a coloured chip beside
  it. Those chips are letters in each platform's colour, not their logos,
  which keeps you clear of using another company's trademark.
- **Contact page.** Fixed "So I know who I're talking to" and "I're happy to
  sign", both broken by an earlier find-and-replace. Removed the last
  e-commerce wording from the FAQ and the service tiles. Added your direct line
  at the top of the contact list.
- **About page.** All eight skill chips were sitting on top of your face, by up
  to 75px. The portrait is smaller and the chips travel in the gap outside it.
  Four chips also carried raw emoji; every one now draws as a proper icon.
- **Subscribe box.** The field was 220px wide on a phone, so you could not read
  what you had typed. It is full width above the button now.

### Still waiting on you

1. **The `/exec` URL.** Install the new `Code.gs` on your sheet, deploy it, and
   send me the URL. Until then none of the sheet wiring has a sheet to read.
2. **Your Google Business link.** Put it in Website Settings under
   `google_business_url` and the panel appears on its own.
3. **The six new builds** are labelled "My own build", because they carry
   made-up company names. Tell me if any were real client work.
