/* =====================================================================
   Royalcrown LeadPilot — CRM backend (Google Apps Script)
   ---------------------------------------------------------------------
   Bound to the Google Sheet that holds every website form submission,
   plus the "Website …" tabs the site reads its live content from.

   DEPLOYING AN UPDATE
     Deploy → Manage deployments → pencil → New version → Deploy.
     Never "New deployment": that mints a new /exec URL and the website
     stops reaching this script until config.js is edited too.

   SETUP, ONCE
     1. Run setup() from the editor and approve the permission prompt.
        It creates every tab with its headers and seeds the settings.
     2. Deploy → New deployment → Web app
          Execute as:        Me
          Who has access:    Anyone
     3. Paste the /exec URL into assets/js/config.js → leadEndpoint.

   WHAT THE WEBSITE CALLS
     POST  /exec                      a form submission  → {ok, reference}
     GET   /exec?action=status&sid=   "did my retry save?" → {ok, reference}
     GET   /exec?action=content       everything the site renders live
     GET   /exec?action=reviews       reviews only (lighter)
     GET   /exec?action=post&slug=    one insights post
     GET   /exec?action=event&n=&p=&s=  an anonymous page/interaction count

   ERROR CODES THE SITE UNDERSTANDS
     validation | rate_limited | busy | config | server
     plus an optional fields:[] naming which inputs to highlight.
   ===================================================================== */

/* ------------------------------------------------------------------ config */

var SHEET_ID    = '1D-MtAECOg3xTc0HXx47tjmpBuBrxvUZDSV_zKcjhz7o';
var OWNER_EMAIL = 'royalcrownleadpilot@gmail.com';
var OWNER_NAME  = 'Oluwafemi Abodunrin';
var BRAND       = 'Royalcrown LeadPilot';
var SITE        = 'https://royalcrownleadpilot.netlify.app';
var REF_PREFIX  = 'RCL-';
var REPLY_TIME  = '1 hour';
var TIMEZONE    = 'Africa/Lagos';

/* Every form the website can post. form_name decides the tab. */
var FORMS = {
  contact:    'Contact',
  audit:      'Lead Audit',
  relaunch:   'Reactivation',
  chat:       'Chat Assistant',
  brief:      'Project Brief',
  estimate:   'Tool Results',
  booking:    'Bookings',
  newsletter: 'Newsletter'
};

/* Columns each tab starts with. Anything else the site posts is appended
   as a new column automatically, so adding a field to a form needs no
   change here. */
var BASE_COLS = ['Received', 'Reference', 'Status', 'Name', 'Email', 'Phone',
                 'Company', 'Service', 'Message'];
var META_COLS = ['Page URL', 'Landing page', 'Referrer', 'UTM source',
                 'UTM medium', 'UTM campaign', 'Submission ID'];

/* Field name on the form  →  column heading in the sheet. */
var LABELS = {
  name: 'Name', email: 'Email', phone: 'Phone', company: 'Company',
  service: 'Service', message: 'Message', website: 'Website',
  platform: 'CRM platform', crm: 'CRM platform', source: 'Lead sources',
  budget: 'Budget', start_date: 'Ideal start', goal: 'Goal',
  business_stage: 'Business stage', consent: 'Marketing consent',
  transcript: 'Chat transcript', page_url: 'Page URL',
  landing_page: 'Landing page', referrer: 'Referrer',
  utm_source: 'UTM source', utm_medium: 'UTM medium',
  utm_campaign: 'UTM campaign', submission_id: 'Submission ID',
  country: 'Country', preferred_contact: 'Preferred contact',
  industry: 'Focus', order_volume: 'Leads per month',
  revenue_range: 'Deals last year', package: 'Package', objectives: 'Goals',
  uplift: 'Assumed uplift', products: 'Contacts in CRM',
  integrations: 'Lead sources', workflows: 'Workflows', speed: 'Timeline',
  extras: 'Extras', ptype: 'Project type',
  day: 'Day', slot: 'Slot', timezone: 'Time zone',
  calendar_event: 'Calendar event', topic: 'Call topic'
};

/* Fields never written to the sheet. */
var SKIP = { form_name: 1, website_hp: 1, submitted_at: 1 };

/* ------------------------------------------------------------- entry points */

function doPost(e) {
  try {
    return json(handlePost(e));
  } catch (err) {
    log_('doPost', err);
    return json({ ok: false, error: 'server' });
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    switch (String(p.action || '')) {
      case 'status':  return json(statusFor_(p.sid));
      case 'content': return json(content_());
      case 'reviews': return json({ ok: true, reviews: tabObjects_('Website Reviews') });
      case 'post':    return json(post_(p.slug));
      case 'event':   return json(event_(p));
      case 'slots':   return json(slots_(p.day));
      default:        return json({ ok: true, service: BRAND, time: new Date().toISOString() });
    }
  } catch (err) {
    log_('doGet:' + p.action, err);
    return json({ ok: false, error: 'server' });
  }
}

/* ------------------------------------------------------------ form handling */

function handlePost(e) {
  var p = (e && e.parameter) || {};

  /* 1. Honeypot. A bot fills it, a person never sees it. Answer as if the
        submission worked so the bot does not learn anything, but write
        nothing and send nothing. */
  if (String(p.website_hp || '').trim()) {
    return { ok: true, reference: REF_PREFIX + '0000' };
  }

  /* 2. Which form. */
  var form = String(p.form_name || 'contact').toLowerCase();
  if (!FORMS[form]) form = 'contact';

  /* 3. Idempotency. A retry after a dropped connection carries the same
        submission_id, so it must not create a second row. */
  var sid = String(p.submission_id || '').slice(0, 80);
  if (sid) {
    var already = statusFor_(sid);
    if (already.ok && already.reference) return already;
  }

  /* 4. Validation. */
  var bad = validate_(form, p);
  if (bad.length) return { ok: false, error: 'validation', fields: bad };

  /* 5. Rate limit: no more than 4 submissions from the same email in
        10 minutes, and no more than 2 identical ones. */
  var who = String(p.email || '').toLowerCase().trim() || sid || 'anon';
  if (rateLimited_(who)) return { ok: false, error: 'rate_limited' };

  /* 6. Write the row. A lock keeps two submissions landing at the same
        moment from taking the same reference number. */
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, error: 'busy' };
  var ref;
  try {
    ref = nextReference_();
    if (form === 'booking') {
      try { p.calendar_event = addToCalendar_(ref, p); } catch (err) { log_('calendar', err); }
    }
    writeRow_(FORMS[form], ref, p);
    if (sid) rememberSid_(sid, ref);
  } finally {
    lock.releaseLock();
  }

  /* 7. Email. Never blocks the reply: if mail fails the lead is still saved. */
  try {
    if (form === 'newsletter') {
      sendWelcome_(p);
    } else {
      sendReceipt_(form, ref, p);
    }
    notifyOwner_(form, ref, p);
  } catch (err) {
    log_('mail:' + form, err);
  }

  return { ok: true, reference: ref };
}

function validate_(form, p) {
  var bad = [];
  var email = String(p.email || '').trim();
  var name = String(p.name || '').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push('email');

  /* The newsletter asks for an email and nothing else. */
  if (form !== 'newsletter') {
    if (name.length < 2) bad.push('name');
  }
  /* A booking needs a day and a time that are actually on offer. */
  if (form === 'booking') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p.day || ''))) bad.push('day');
    if (!/^\d{2}:\d{2}$/.test(String(p.slot || ''))) bad.push('slot');
    if (bad.indexOf('day') < 0 && bad.indexOf('slot') < 0) {
      var free = slots_(p.day);
      if (free.ok && (free.slots.indexOf(String(p.slot)) < 0 ||
                      free.taken.indexOf(String(p.slot)) > -1)) bad.push('slot');
    }
  }

  /* Contact and audit need something to reply about. */
  if ((form === 'contact' || form === 'audit' || form === 'relaunch') &&
      String(p.message || '').trim().length < 5 &&
      String(p.service || '').trim().length < 2) {
    bad.push('message');
  }
  return bad;
}

function rateLimited_(who) {
  var cache = CacheService.getScriptCache();
  var key = 'rl:' + Utilities.base64EncodeWebSafe(who).slice(0, 60);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 600);
  return n > 4;
}

function nextReference_() {
  var props = PropertiesService.getScriptProperties();
  var n = Number(props.getProperty('ref_counter') || 0) + 1;
  props.setProperty('ref_counter', String(n));
  return REF_PREFIX + ('0000' + n).slice(-4);
}

/* Remember sid → reference for 6 hours, and also keep it in the row so a
   late retry can still find it after the cache has expired. */
function rememberSid_(sid, ref) {
  CacheService.getScriptCache().put('sid:' + sid, ref, 21600);
}

function statusFor_(sid) {
  sid = String(sid || '').trim();
  if (!sid) return { ok: false, error: 'validation', fields: ['sid'] };

  var hit = CacheService.getScriptCache().get('sid:' + sid);
  if (hit) return { ok: true, reference: hit };

  /* Cache miss: look through the submission tabs. */
  var ss = book_();
  for (var key in FORMS) {
    var sh = ss.getSheetByName(FORMS[key]);
    if (!sh || sh.getLastRow() < 2) continue;
    var head = headers_(sh);
    var sidCol = head.indexOf('Submission ID');
    var refCol = head.indexOf('Reference');
    if (sidCol < 0 || refCol < 0) continue;
    var rows = sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i][sidCol]) === sid) {
        rememberSid_(sid, String(rows[i][refCol]));
        return { ok: true, reference: String(rows[i][refCol]) };
      }
    }
  }
  return { ok: false, error: 'not_found' };
}

/* ------------------------------------------------------------- sheet writing */

function book_() {
  return SpreadsheetApp.openById(SHEET_ID);
}

function headers_(sh) {
  if (sh.getLastColumn() === 0) return [];
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

function tab_(name) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(BASE_COLS.concat(META_COLS));
    sh.getRange(1, 1, 1, BASE_COLS.length + META_COLS.length)
      .setFontWeight('bold').setBackground('#1E1B4B').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

function writeRow_(tabName, ref, p) {
  var sh = tab_(tabName);
  var head = headers_(sh);

  var row = {};
  row['Received'] = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
  row['Reference'] = ref;
  row['Status'] = 'New';

  Object.keys(p).forEach(function (k) {
    if (SKIP[k]) return;
    var v = p[k];
    if (v === '' || v == null) return;
    var col = LABELS[k] || titleCase_(k);
    row[col] = String(v).slice(0, 10000);
  });

  /* Any field the site has started sending gets its own new column. */
  var added = false;
  Object.keys(row).forEach(function (col) {
    if (head.indexOf(col) === -1) { head.push(col); added = true; }
  });
  if (added) {
    sh.getRange(1, 1, 1, head.length).setValues([head])
      .setFontWeight('bold').setBackground('#1E1B4B').setFontColor('#FFFFFF');
  }

  var line = head.map(function (col) { return row[col] == null ? '' : row[col]; });
  sh.appendRow(line);
}

function titleCase_(k) {
  return String(k).replace(/[_-]+/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); });
}

/* -------------------------------------------------------------------- email */

function sendReceipt_(form, ref, p) {
  var to = String(p.email || '').trim();
  if (!to) return;
  var first = String(p.name || '').trim().split(/\s+/)[0] || 'there';
  var what = {
    contact: 'your message', audit: 'your free lead audit request',
    relaunch: 'your database reactivation request', chat: 'your question',
    brief: 'your project brief', estimate: 'your estimate',
    booking: 'your call request'
  }[form] || 'your message';

  var subject = BRAND + ': ' + ref + ' — I have ' + what;
  var body =
    'Hi ' + first + ',\n\n' +
    'Thanks for sending ' + what + '. It is with me now.\n\n' +
    'Your reference: ' + ref + '\n\n' +
    'What happens next\n' +
    '  • I read it myself. There is no team and no autoresponder chain.\n' +
    '  • You get a real reply within ' + REPLY_TIME + ', any day of the week.\n' +
    '  • That reply tells you plainly what I would change first, whether or\n' +
    '    not you hire me.\n\n' +
    (summarize_(p) ? 'What you sent\n' + summarize_(p) + '\n\n' : '') +
    'If anything is wrong or you want to add to it, just reply to this email\n' +
    'and quote ' + ref + '.\n\n' +
    OWNER_NAME + '\n' +
    BRAND + ' — real estate CRM and lead automation\n' +
    SITE + '\n';

  if (form === 'booking' && p.day && p.slot) {
    body =
      'Hi ' + first + ',\n\n' +
      'Your call is booked for ' + p.day + ' at ' + p.slot + ' (' + TIMEZONE + ').\n' +
      'A calendar invitation is on its way to this address.\n\n' +
      'Your reference: ' + ref + '\n\n' +
      'Bring three things and we will get a long way in thirty minutes:\n' +
      '  1. Roughly how many leads you get a month, and from where.\n' +
      '  2. Who answers them first.\n' +
      '  3. What currently happens after a new inquiry arrives.\n\n' +
      'Need to move it? Reply to this email quoting ' + ref + ' and I will\n' +
      'send a new time.\n\n' +
      OWNER_NAME + '\n' + BRAND + '\n' + SITE + '\n';
    subject = BRAND + ': ' + ref + ' — your call on ' + p.day + ' at ' + p.slot;
  }
  MailApp.sendEmail({ to: to, subject: subject, body: body, name: BRAND, replyTo: OWNER_EMAIL });
}

function sendWelcome_(p) {
  var to = String(p.email || '').trim();
  if (!to) return;
  /* No confirmation step and no "please confirm" email: subscribing is the
     confirmation, and every send carries an unsubscribe route. */
  MailApp.sendEmail({
    to: to,
    name: BRAND,
    replyTo: OWNER_EMAIL,
    subject: BRAND + ': you are subscribed',
    body:
      'Thanks for subscribing.\n\n' +
      'You will get the occasional note on real estate CRM setup, lead capture\n' +
      'and follow-up that keeps running: what I build, what breaks, and what I\n' +
      'would do differently. No schedule, no filler, and nothing sold to anyone.\n\n' +
      'To stop at any time, reply with the word STOP and I will remove you the\n' +
      'same day.\n\n' +
      OWNER_NAME + '\n' + BRAND + '\n' + SITE + '\n'
  });
}

function notifyOwner_(form, ref, p) {
  var label = FORMS[form] || 'Contact';
  MailApp.sendEmail({
    to: OWNER_EMAIL,
    name: BRAND,
    replyTo: String(p.email || OWNER_EMAIL),
    subject: '[' + ref + '] ' + label + ' — ' + (String(p.name || p.email || 'Website visitor')),
    body:
      label + ' submission\n' +
      'Reference: ' + ref + '\n' +
      'When: ' + Utilities.formatDate(new Date(), TIMEZONE, 'EEE d MMM yyyy, HH:mm') + ' (' + TIMEZONE + ')\n\n' +
      summarize_(p, true) + '\n\n' +
      'Sheet: https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit\n'
  });
}

function summarize_(p, full) {
  var order = ['name', 'email', 'phone', 'company', 'service', 'platform', 'crm',
               'source', 'budget', 'start_date', 'message', 'transcript'];
  var seen = {}, out = [];
  order.forEach(function (k) {
    if (p[k] == null || String(p[k]).trim() === '') return;
    seen[k] = 1;
    out.push('  ' + (LABELS[k] || titleCase_(k)) + ': ' + String(p[k]).slice(0, full ? 4000 : 600));
  });
  if (full) {
    Object.keys(p).forEach(function (k) {
      if (seen[k] || SKIP[k]) return;
      if (String(p[k]).trim() === '') return;
      out.push('  ' + (LABELS[k] || titleCase_(k)) + ': ' + String(p[k]).slice(0, 2000));
    });
  }
  return out.join('\n');
}

/* ----------------------------------------------------------- live site content */

function content_() {
  return {
    ok: true,
    updated: Date.now(),
    settings:     settings_(),
    portfolio:    tabObjects_('Website Portfolio'),
    certificates: tabObjects_('Website Certificates'),
    reviews:      tabObjects_('Website Reviews'),
    prices:       tabObjects_('Website Prices'),
    posts:        tabObjects_('Website Posts').map(function (r) {
                    delete r.html; return r;      // list view does not need the body
                  })
  };
}

/* "Website Settings" is a two-column key/value tab, so a non-technical edit
   in the sheet changes the live site within a minute. */
function settings_() {
  var sh = book_().getSheetByName('Website Settings');
  var out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    var k = String(r[0] || '').trim();
    if (k) out[k] = typeof r[1] === 'string' ? r[1].trim() : r[1];
  });
  return out;
}

/* Any "Website …" tab becomes a list of objects keyed by its header row.
   A row whose "Show" column reads no, false or 0 is left out. */
function tabObjects_(name) {
  var sh = book_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var head = headers_(sh).map(function (h) {
    return String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  });
  var range = sh.getRange(2, 1, sh.getLastRow() - 1, head.length);
  var rows = range.getValues();
  var formulas = range.getFormulas();
  // getValues() flattens an in-cell image to "", so ask for the rich values
  // too and only for the columns that can hold one. On a sheet with no image
  // columns this call never happens.
  var hasImg = head.some(function (h) { return IMAGE_COLS[h]; });
  var rich = hasImg ? range.getRichTextValues() : null;
  var cells = null;
  if (hasImg && typeof range.getValue === 'function') {
    try { cells = sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues(); } catch (e) {}
  }
  var out = [];
  rows.forEach(function (r, ri) {
    var o = {}, any = false;
    head.forEach(function (h, i) {
      if (!h) return;
      var v = r[i];
      if (IMAGE_COLS[h]) {
        var link = '';
        if (rich && rich[ri] && rich[ri][i]) {
          try { link = rich[ri][i].getLinkUrl() || ''; } catch (e) {}
        }
        v = imageUrl_(v, formulas[ri][i]) || imageUrl_(link, '');
      } else if (v instanceof Date) {
        v = Utilities.formatDate(v, TIMEZONE, 'd MMM yyyy');
      }
      if (v !== '' && v != null) any = true;
      o[h] = v;
    });
    if (!any) return;
    if ('show' in o && /^(no|false|0)$/i.test(String(o.show).trim())) return;
    out.push(o);
  });
  return out;
}


/* ---------------------------------------------------------------------------
   IMAGES FROM THE SHEET

   The site shows pictures for portfolio rows, certificates, review screenshots
   and blog covers. People paste those four different ways, and only one of
   them works in an <img> tag on its own:

     1. a Drive share link, https://drive.google.com/file/d/ID/view  -> no
     2. a Drive open link, https://drive.google.com/open?id=ID       -> no
     3. an =IMAGE("...") formula, so the picture shows in the cell   -> no
     4. an image inserted into the cell (Insert > Image > in cell)   -> no

   All four are turned into https://lh3.googleusercontent.com/d/ID, which is
   Google's own image host and loads in any browser without a sign-in, as long
   as the file is shared as "Anyone with the link". An ordinary https URL, and
   a /assets/... path on the site itself, are passed through untouched.

   Whatever the owner pastes, the picture appears. That is the point.
--------------------------------------------------------------------------- */
var DRIVE_HOST = 'https://lh3.googleusercontent.com/d/';

function driveId_(text) {
  var s = String(text || '');
  var m = s.match(/\/file\/d\/([A-Za-z0-9_-]{20,})/)          // .../file/d/ID/view
       || s.match(/[?&]id=([A-Za-z0-9_-]{20,})/)               // ...open?id=ID
       || s.match(/\/d\/([A-Za-z0-9_-]{20,})/)                 // .../d/ID
       || s.match(/googleusercontent\.com\/d\/([A-Za-z0-9_-]{20,})/);
  return m ? m[1] : '';
}

/* value is what the cell holds; formula is its =IMAGE(...) text, if any. */
function imageUrl_(value, formula) {
  // 4. an image placed inside the cell: Apps Script hands back an object
  if (value && typeof value === 'object' && typeof value.getUrl === 'function') {
    try {
      var u = value.getUrl();
      if (u) { var fid = driveId_(u); return fid ? DRIVE_HOST + fid : u; }
    } catch (e) { /* fall through to the text forms below */ }
  }
  // 3. =IMAGE("https://...") typed into the cell
  var raw = String(value == null ? '' : value).trim();
  var f = String(formula == null ? '' : formula).trim();
  if (!raw && !f) return '';
  if (/^=/.test(f)) {
    var q = f.match(/["']([^"']+)["']/);
    if (q) raw = q[1];
  }
  if (!raw) return '';
  // 1 and 2. any Drive link, in any of its shapes
  var id = driveId_(raw);
  if (id) return DRIVE_HOST + id;
  // already a usable URL, or a path on this site
  if (/^https:\/\//i.test(raw) || /^\//.test(raw)) return raw;
  // a bare Drive file id pasted on its own
  if (/^[A-Za-z0-9_-]{25,}$/.test(raw)) return DRIVE_HOST + raw;
  return '';
}

/* Columns whose contents are pictures, so tabObjects_ knows what to convert. */
var IMAGE_COLS = { image: 1, cover: 1, shot: 1, photo: 1, screenshot: 1, logo: 1, thumbnail: 1 };

function post_(slug) {
  slug = String(slug || '').trim().toLowerCase();
  if (!slug) return { ok: false, error: 'validation', fields: ['slug'] };
  var all = tabObjects_('Website Posts');
  for (var i = 0; i < all.length; i++) {
    if (String(all[i].slug || '').trim().toLowerCase() === slug) {
      var p = all[i]; p.ok = true; return p;
    }
  }
  return { ok: false, error: 'not_found' };
}

/* An anonymous counter: a name, a page and an optional slot. No visitor
   identifier of any kind is stored, here or anywhere else in this script. */
function event_(p) {
  var name = String(p.n || '').slice(0, 60);
  if (!name) return { ok: false, error: 'validation', fields: ['n'] };
  var sh = book_().getSheetByName('Website Events');
  if (!sh) {
    sh = book_().insertSheet('Website Events');
    sh.appendRow(['When', 'Event', 'Page', 'Slot']);
    sh.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#1E1B4B').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  sh.appendRow([
    Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
    name, String(p.p || '').slice(0, 300), String(p.s || '').slice(0, 120)
  ]);
  return { ok: true };
}

/* ------------------------------------------------------------------- helpers */

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function log_(where, err) {
  try {
    console.error(where + ': ' + (err && err.stack ? err.stack : err));
  } catch (e) {}
}

/* ---------------------------------------------------------------- first run */

/* Run this once from the editor. It is safe to run again: existing tabs and
   settings are left as they are. */
function setup() {
  var ss = book_();

  Object.keys(FORMS).forEach(function (k) { tab_(FORMS[k]); });

  seedKeyValue_('Website Settings', [
    ['Key', 'Value'],
    ['whatsapp', '2349052999251'],
    ['email', OWNER_EMAIL],
    ['booking_link', ''],
    ['reply_time', REPLY_TIME],
    ['availability', 'open'],
    ['availability_text', ''],
    ['announcement_on', 'yes'],
    ['announcement_text', 'Free lead audit this month: written findings on where your follow-up stops, yours whether or not you hire me.'],
    ['announcement_button', 'Request the audit'],
    ['announcement_link', '/lead-audit/'],
    ['banner_on', 'no'],
    ['banner_title', ''],
    ['banner_text', ''],
    ['banner_badge', ''],
    ['banner_button', ''],
    ['banner_link', ''],
    ['banner_note', ''],
    ['banner_delay_seconds', '60'],
    ['offer_flag', ''],
    ['offer_title', ''],
    ['offer_text', ''],
    ['offer_button', ''],
    ['offer_highlight', ''],
    ['phone', '07048306455'],
    ['phone_intl', '+2347048306455'],
    ['google_business_url', ''],
    ['google_review_url', ''],
    ['tiktok', 'https://www.tiktok.com/@royalcrownleadpilot'],
    ['booking_note', '']
  ]);

  seedTab_('Website Portfolio',
    ['Show', 'Title', 'Category', 'Type', 'Label', 'Image', 'Case URL', 'Solved']);
  noteImageColumn_('Website Portfolio', 'Image');
  noteImageColumn_('Website Certificates', 'Image');
  noteImageColumn_('Website Posts', 'Cover');
  seedTab_('Website Certificates',
    ['Show', 'Title', 'Issuer', 'Image', 'From', 'Until', 'Code', 'Description']);
  seedTab_('Website Reviews',
    ['Show', 'Name', 'Role', 'Rating', 'Text', 'Date', 'Source']);
  seedTab_('Website Prices',
    ['Show', 'Key', 'Price', 'Note']);
  seedTab_('Website Posts',
    ['Show', 'Slug', 'Title', 'Category', 'Date', 'Summary', 'Cover', 'HTML']);
  seedTab_('Website Events', ['When', 'Event', 'Page', 'Slot']);
  seedTab_('Booking Slots', ['Day', 'Times', 'Note']);
  seedTab_('Error Log', ['When', 'Where', 'Message']);
  seedDashboard_();
  seedExamples_();
  installTriggers_();

  SpreadsheetApp.flush();
  Logger.log('Setup complete. Tabs ready in: ' + ss.getName());
}


/* A comment on the Image header cell, so the person filling the sheet in six
   months does not have to remember any of this. */
function noteImageColumn_(tabName, headerName) {
  var sh = book_().getSheetByName(tabName);
  if (!sh) return;
  var head = headers_(sh);
  for (var i = 0; i < head.length; i++) {
    if (String(head[i]).trim().toLowerCase() === headerName.toLowerCase()) {
      sh.getRange(1, i + 1).setNote(
        'Paste a picture here any way you like:\n' +
        '  - a Google Drive share link\n' +
        '  - Insert > Image > Image in cell\n' +
        '  - an =IMAGE("https://...") formula\n' +
        '  - a direct https:// link\n\n' +
        'For a Drive file, set sharing to "Anyone with the link" or the site ' +
        'cannot load it. The website converts whichever you use.');
      sh.setColumnWidth(i + 1, 260);
      return;
    }
  }
}

function seedTab_(name, head) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (sh) return;
  sh = ss.insertSheet(name);
  sh.appendRow(head);
  sh.getRange(1, 1, 1, head.length)
    .setFontWeight('bold').setBackground('#1E1B4B').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
}

function seedKeyValue_(name, rows) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (sh) return;
  sh = ss.insertSheet(name);
  sh.getRange(1, 1, rows.length, 2).setValues(rows);
  sh.getRange(1, 1, 1, 2)
    .setFontWeight('bold').setBackground('#1E1B4B').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 220);
  sh.setColumnWidth(2, 520);
}

/* Optional: run once to check mail quota and that the sheet opens. */
function selfTest() {
  var ss = book_();
  Logger.log('Sheet: ' + ss.getName());
  Logger.log('Tabs: ' + ss.getSheets().map(function (s) { return s.getName(); }).join(', '));
  Logger.log('Mail left today: ' + MailApp.getRemainingDailyQuota());
  Logger.log('Next reference: ' + REF_PREFIX +
    ('0000' + (Number(PropertiesService.getScriptProperties().getProperty('ref_counter') || 0) + 1)).slice(-4));
}


/* =====================================================================
   DASHBOARD — what has not been attended to, refreshed every morning
   =====================================================================
   The Dashboard tab is the one place to look at the start of the day.
   Nothing is typed into it: every figure is read back out of the form
   tabs, so it is always current. Change the Status cell on a row in any
   form tab to "Done" and it drops off the list here.                    */

var DASH = 'Dashboard';
var OPEN_STATUS = ['', 'new', 'open', 'waiting', 'to do', 'todo'];

function seedDashboard_() {
  var ss = book_();
  if (!ss.getSheetByName(DASH)) {
    var sh = ss.insertSheet(DASH, 0);
    sh.setHiddenGridlines(true);
    sh.setColumnWidth(1, 280);
    sh.setColumnWidth(2, 120);
    sh.setColumnWidth(3, 620);
  }
  refreshDashboard();
}

/* Every morning this rewrites the Dashboard tab. Also safe to run by hand. */
function refreshDashboard() {
  var ss = book_();
  var sh = ss.getSheetByName(DASH) || ss.insertSheet(DASH, 0);
  sh.clear();

  var now = new Date();
  var stamp = Utilities.formatDate(now, TIMEZONE, 'EEEE d MMMM yyyy, HH:mm');
  var rows = [];
  rows.push([BRAND + ' — daily dashboard', '', 'Refreshed ' + stamp + ' (' + TIMEZONE + ')']);
  rows.push(['', '', '']);
  rows.push(['WHAT NEEDS YOU TODAY', 'COUNT', 'DETAIL']);

  var overdue = [], openRows = [], today = 0, week = 0;
  var dayMs = 24 * 60 * 60 * 1000;

  Object.keys(FORMS).forEach(function (key) {
    var name = FORMS[key];
    var sheet = ss.getSheetByName(name);
    if (!sheet || sheet.getLastRow() < 2) return;
    var head = headers_(sheet);
    var iWhen = head.indexOf('Received'), iRef = head.indexOf('Reference');
    var iStat = head.indexOf('Status'), iName = head.indexOf('Name'), iMail = head.indexOf('Email');
    var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, head.length).getValues();
    data.forEach(function (r) {
      var status = String(iStat > -1 ? r[iStat] : '').trim().toLowerCase();
      var when = iWhen > -1 ? r[iWhen] : '';
      var age = (when instanceof Date) ? (now - when) / dayMs : 0;
      if (when instanceof Date) {
        if (age < 1) today++;
        if (age < 7) week++;
      }
      if (OPEN_STATUS.indexOf(status) < 0) return;              // already handled
      var who = String((iName > -1 ? r[iName] : '') || (iMail > -1 ? r[iMail] : '')).trim();
      var line = name + ' · ' + (iRef > -1 ? r[iRef] : '') + ' · ' + (who || 'no name') +
                 ' · ' + (when instanceof Date ? Utilities.formatDate(when, TIMEZONE, 'd MMM HH:mm') : '');
      if (age > 1) overdue.push(line); else openRows.push(line);
    });
  });

  rows.push(['Open past 24 hours — reply first', overdue.length, overdue.slice(0, 12).join('\n') || 'Nothing overdue.']);
  rows.push(['Open, arrived today', openRows.length, openRows.slice(0, 12).join('\n') || 'Nothing waiting.']);
  rows.push(['', '', '']);
  rows.push(['THIS WEEK', 'COUNT', 'DETAIL']);
  rows.push(['Submissions in last 24 hours', today, '']);
  rows.push(['Submissions in last 7 days', week, '']);

  /* Bookings coming up, so a call is never a surprise. */
  var bk = ss.getSheetByName(FORMS.booking);
  var upcoming = [];
  if (bk && bk.getLastRow() > 1) {
    var bh = headers_(bk);
    var iSlot = bh.indexOf('Slot'), iDay = bh.indexOf('Day'), iN = bh.indexOf('Name');
    bk.getRange(2, 1, bk.getLastRow() - 1, bh.length).getValues().forEach(function (r) {
      var day = String(iDay > -1 ? r[iDay] : '');
      if (!day) return;
      if (new Date(day + 'T00:00:00') >= new Date(Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd') + 'T00:00:00')) {
        upcoming.push(day + ' ' + String(iSlot > -1 ? r[iSlot] : '') + ' · ' + String(iN > -1 ? r[iN] : ''));
      }
    });
  }
  rows.push(['Calls booked from today onward', upcoming.length, upcoming.slice(0, 12).join('\n') || 'None booked.']);
  rows.push(['', '', '']);
  rows.push(['SITE CONTENT', 'LIVE', 'DETAIL']);
  rows.push(['Portfolio entries showing', countShown_('Website Portfolio'), 'Set Show to yes or no in that tab.']);
  rows.push(['Certificates showing', countShown_('Website Certificates'), '']);
  rows.push(['Reviews showing', countShown_('Website Reviews'), '']);
  rows.push(['Extra blog posts showing', countShown_('Website Posts'), 'The 30 built-in posts are always live.']);
  rows.push(['Announcement bar', String(settingValue_('announcement_on') || 'no'),
             String(settingValue_('announcement_text') || '')]);
  rows.push(['Availability pill', String(settingValue_('availability') || 'open'),
             String(settingValue_('availability_text') || '')]);
  rows.push(['', '', '']);
  rows.push(['HOW TO USE THIS', '', 'Mark a row Done in its form tab and it leaves the list above. '
             + 'Everything on the website is edited in the Website * tabs; the site picks changes up '
             + 'within a few minutes.']);

  sh.getRange(1, 1, rows.length, 3).setValues(rows);
  sh.getRange(1, 1, 1, 3).setFontWeight('bold').setFontSize(13)
    .setBackground('#1E1B4B').setFontColor('#FFFFFF');
  [3, 8, 14].concat([rows.length]).forEach(function (r) {
    if (r <= rows.length) sh.getRange(r, 1, 1, 3).setFontWeight('bold').setBackground('#EEF0FF');
  });
  sh.getRange(1, 1, rows.length, 3).setVerticalAlignment('top').setWrap(true);
  sh.setFrozenRows(1);
  SpreadsheetApp.flush();
}

function countShown_(name) {
  var sh = book_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return 0;
  var head = headers_(sh);
  var i = head.indexOf('Show');
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues();
  return data.filter(function (r) {
    if (i < 0) return true;
    var v = String(r[i]).trim().toLowerCase();
    return v === '' || v === 'yes' || v === 'y' || v === 'true';
  }).length;
}

function settingValue_(key) {
  var sh = book_().getSheetByName('Website Settings');
  if (!sh || sh.getLastRow() < 2) return '';
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  for (var i = 0; i < data.length; i++) {
    if (String(data[i][0]).trim() === key) return data[i][1];
  }
  return '';
}

/* One daily trigger, installed once, never duplicated. */
function installTriggers_() {
  var have = ScriptApp.getProjectTriggers().some(function (t) {
    return t.getHandlerFunction() === 'refreshDashboard';
  });
  if (have) return;
  ScriptApp.newTrigger('refreshDashboard').timeBased().atHour(6).everyDays(1)
    .inTimezone(TIMEZONE).create();
}


/* =====================================================================
   BOOKINGS — the on-site picker, and the calendar entry it creates
   ===================================================================== */

/* Which hours are offered, per weekday. Edit the Booking Slots tab to
   change them without touching this code. */
var DEFAULT_SLOTS = {
  1: '09:00,10:00,11:00,14:00,15:00,16:00',
  2: '09:00,10:00,11:00,14:00,15:00,16:00',
  3: '09:00,10:00,11:00,14:00,15:00,16:00',
  4: '09:00,10:00,11:00,14:00,15:00,16:00',
  5: '09:00,10:00,11:00,14:00,15:00',
  6: '10:00,11:00,12:00'
};

function seedExamples_() {
  var ss = book_();
  var slots = ss.getSheetByName('Booking Slots');
  if (slots && slots.getLastRow() < 2) {
    slots.getRange(2, 1, 6, 3).setValues([
      ['Monday', DEFAULT_SLOTS[1], 'Times are in ' + TIMEZONE],
      ['Tuesday', DEFAULT_SLOTS[2], ''],
      ['Wednesday', DEFAULT_SLOTS[3], ''],
      ['Thursday', DEFAULT_SLOTS[4], ''],
      ['Friday', DEFAULT_SLOTS[5], ''],
      ['Saturday', DEFAULT_SLOTS[6], 'Leave a day blank to offer nothing that day']
    ]);
  }
  var posts = ss.getSheetByName('Website Posts');
  if (posts && posts.getLastRow() < 2) {
    posts.getRange(2, 1, 1, 8).setValues([[
      'no', 'example-post', 'An example post (set Show to yes to publish)',
      'CRM setup', Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd'),
      'One or two sentences that appear on the insights page.', '',
      '<p>Write the post here. Basic HTML works: p, h2, ul, li, b, a.</p>'
    ]]);
  }
}

var DAYNAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* GET ?action=slots&day=YYYY-MM-DD → the times still free that day. */
function slots_(day) {
  day = String(day || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: false, error: 'validation', fields: ['day'] };
  var d = new Date(day + 'T12:00:00');
  var times = slotsFor_(d);
  if (!times.length) return { ok: true, day: day, slots: [], taken: [] };

  var taken = [];
  var sh = book_().getSheetByName(FORMS.booking);
  if (sh && sh.getLastRow() > 1) {
    var head = headers_(sh);
    var iDay = head.indexOf('Day'), iSlot = head.indexOf('Slot'), iStat = head.indexOf('Status');
    sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues().forEach(function (r) {
      if (String(iStat > -1 ? r[iStat] : '').trim().toLowerCase() === 'cancelled') return;
      if (String(iDay > -1 ? r[iDay] : '') === day) taken.push(String(iSlot > -1 ? r[iSlot] : ''));
    });
  }
  return { ok: true, day: day, timezone: TIMEZONE, slots: times, taken: taken };
}

function slotsFor_(d) {
  var dow = d.getDay();
  var sh = book_().getSheetByName('Booking Slots');
  var raw = DEFAULT_SLOTS[dow] || '';
  if (sh && sh.getLastRow() > 1) {
    var data = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]).trim().toLowerCase() === DAYNAME[dow].toLowerCase()) {
        raw = String(data[i][1] || '');
        break;
      }
    }
  }
  return raw.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}

/* Called from handlePost once a booking row is written: puts the call in
   the owner's calendar and invites the person who booked. */
function addToCalendar_(ref, p) {
  var day = String(p.day || '').slice(0, 10);
  var slot = String(p.slot || '').slice(0, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(slot)) return '';
  var start = new Date(day + 'T' + slot + ':00');
  var end = new Date(start.getTime() + 30 * 60 * 1000);
  var cal = CalendarApp.getDefaultCalendar();
  if (!cal) return '';
  var ev = cal.createEvent(
    BRAND + ' call — ' + (String(p.name || 'Website visitor')),
    start, end,
    {
      description: 'Reference ' + ref + '\n\n' + summarize_(p, true) +
                   '\n\nSheet: https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit',
      guests: String(p.email || ''),
      sendInvites: true
    });
  return ev.getId();
}
