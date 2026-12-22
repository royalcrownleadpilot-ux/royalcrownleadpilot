/* ==========================================================================
   ROYALCROWN LEADPILOT - SITE CONFIG
   Edit this one file to update links, booking, contact details and reviews.
   ========================================================================== */
window.SITE = {
  brand: "Royalcrown LeadPilot",
  owner: "Oluwafemi Abodunrin",
  role: "Real Estate CRM & Lead Automation Specialist",
  tagline: "Capture · Nurture · Convert",
  email: "royalcrownleadpilot@gmail.com",

  /* WhatsApp number, international format, digits only. */
  whatsapp: "2349052999251",

  /* Direct line. Shown as a tap-to-call link; the international form is what a
     visitor outside Nigeria needs for the call to connect. */
  phone: "07048306455",
  phoneIntl: "+2347048306455",

  /* Google Business Profile. Leave both empty and the review panel stays hidden.
     The sheet overrides these: put the link in Website Settings and it appears
     with no code change. google_business_url is the public profile, and
     google_review_url is the short g.page/r/.../review link that opens the
     review box straight away. */
  googleBusinessUrl: "",
  googleReviewUrl: "",

  /* STARTING CONTENT for the sheet-driven parts of the site.
     These show immediately, before Google answers, and on the rare visit where
     Google is unreachable. The "Website Settings" tab overrides every one of
     them: change a value there and it wins the moment the page loads.
     Keys here are the sheet's own column names, so the two never drift apart. */
  defaults: {
    announcement_on: "yes",
    announcement_text: "Free lead audit this month: I will tell you where your leads are leaking, in writing, at no charge.",
    announcement_button: "Get the free audit",
    announcement_link: "/lead-audit/",
    reply_time: "less than 1 hour",
    availability_on: "yes",
    availability_text: "Taking on new builds now",
    offer_title: "Speed-to-Lead Launch",
    offer_highlight: "+ follow-up that keeps going",
    google_business_url: "",
    google_review_url: ""
  },

  /* BOOKING - action needed from the owner.
     The two calendar links supplied so far are VIEW-ONLY: they let someone add the
     Royalcrown LeadPilot calendar to their own Google Calendar, but a visitor cannot
     book a slot with them. A bookable link comes from Google Calendar →
     Create → "Appointment schedule", and looks like https://calendar.app.google/XXXXXXXX
     Paste that bookable link into bookingUrl below and the booking buttons switch on.
     While bookingUrl is empty, every "Book a call" button goes to /contact/#form,
     which offers WhatsApp, email and the form instead. */
  bookingUrl: "",

  /* The availability calendar shown on /book-a-call/ (royalcrownleadpilot@gmail.com).
     This is the view-only embed the owner supplied: visitors can see when he is free,
     then message him to confirm. Replace with the appointment-schedule embed
     (…/appointments/schedules/…?gv=true) once that schedule exists. */
  bookingEmbed: "https://calendar.google.com/calendar/embed?src=royalcrownleadpilot%40gmail.com&ctz=Africa%2FLagos",

  /* Fallback only (used while leadEndpoint is empty). */
  formEndpoint: "",

  /* GOOGLE SHEET LEAD BACKEND - your Apps Script Web app URL (it ends in /exec).
     When set, every form + the chatbot sends leads to your Google Sheet.
     Royalcrown LeadPilot CRM: the Apps Script web app bound to sheet
     1D-MtAECOg3xTc0HXx47tjmpBuBrxvUZDSV_zKcjhz7o.
     To update the script later: Deploy → Manage deployments → pencil → New version →
     Deploy. Never "New deployment" - that changes this URL. */
  leadEndpoint: "https://script.google.com/macros/s/AKfycby6EtXIiJMXLMOAOMctRO2yIpm3ajhixZE2qypYR4RZQ9Px4RVqxAORFMXPgNSxVSwg0g/exec",

  /* Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX". Leave "" to disable analytics.
     When set, visitors see a cookie consent bar and GA only loads after they accept. */
  gaId: "",

  /* Optional: YouTube/Vimeo/Loom embed URL for the "Watch intro" button. */
  introVideoUrl: "",

  location: "Remote · Serving real estate teams worldwide",

  socials: {
    linkedin: "https://www.linkedin.com/in/oluwafemi-abodunrin-89a3a9394/",
    facebook: "https://web.facebook.com/profile.php?id=61565933962214",
    instagram: "https://www.instagram.com/royalcrown_muitbuiz_limited/",
    upwork: "https://www.upwork.com/freelancers/~0174ecee703fc20d40",
    tiktok: "https://www.tiktok.com/@royalcrownleadpilot"
  },

  /* REAL client reviews only (up to 30).
     { name: "Dana R.", role: "Team lead, 9-agent brokerage", platform: "Upwork", rating: 5, text: "..." }, */
  reviews: [],

  /* GOOGLE BUSINESS PROFILE - real Google reviews.
     liveReviews stays false until the new Apps Script has its own Place ID + API key. */
  google: {
    profileUrl: "",
    reviewUrl: "",
    liveReviews: false
  },

  /* Skills orbiting the profile photo. Clicking one opens its pitch.
     link = which service the "Get started" button preselects on the contact form. */
  orbitSkills: [
    { icon: "🗂", name: "CRM Setup", link: "CRM Setup & Automation",
      pitch: "Get your CRM configured around how your team actually sells, instead of the default template nobody uses.",
      points: ["Pipelines and stages that match your process", "Custom fields, tags and lead sources", "Dashboards your agents will open"] },
    { icon: "⚡", name: "Speed to Lead", link: "SMS, Email & Follow-up",
      pitch: "Answer every new inquiry in under a minute, day or night, before a competitor does.",
      points: ["Instant text and email acknowledgment", "Round-robin or rule-based assignment", "Escalation when nobody responds"] },
    { icon: "📩", name: "Lead Capture", link: "Lead Capture & Integration",
      pitch: "Every lead lands in one place - portals, ads, your site and open houses included.",
      points: ["Website and landing page forms", "Portal and lead-ad connections", "Clean source tracking on every record"] },
    { icon: "💬", name: "Follow-up Sequences", link: "SMS, Email & Follow-up",
      pitch: "Long-term text and email sequences that keep running until the lead replies.",
      points: ["Buyer, seller and investor tracks", "Stops the moment a lead answers", "Written to sound like your team"] },
    { icon: "🔁", name: "Old Lead Reactivation", link: "Old Lead Reactivation",
      pitch: "Work the database you already paid for before buying another lead.",
      points: ["Segment by age, source and last contact", "Reactivation campaigns across text and email", "Replies routed to an agent fast"] },
    { icon: "⚙", name: "Database Clean-up", link: "CRM Setup & Automation",
      pitch: "Merge duplicates, fix fields and make your CRM reporting trustworthy again.",
      points: ["Duplicate detection and merging", "Field and tag standardization", "Import mapping done properly"] },
    { icon: "🔄", name: "CRM Migration", link: "CRM Setup & Automation",
      pitch: "Move from one CRM to another without losing history, notes or automations.",
      points: ["Full data export and field mapping", "Notes and activity history preserved", "Automations rebuilt on the new platform"] },
    { icon: "🤖", name: "AI & Integrations", link: "Lead Capture & Integration",
      pitch: "Connect the tools around your CRM so data moves without anyone retyping it.",
      points: ["Make.com, n8n and Zapier scenarios", "Twilio, email and webhook connections", "AI qualification and routing"] }
  ],

  /* Tools you work with, grouped. Edit freely: add, remove or rename.
     mono = 1 to 3 letters shown in the badge, color = the badge color, badge = optional tag. */
  tools: [],

  /* PORTFOLIO GALLERY - one line per image. Order = display order.
     label: "Client build" (work delivered for a client) | "My own build" (built on my own account)
     solved: the problem this solved for the buyer, in plain words. This is what the card shows.
     type: what is actually on the screen, so the caption matches the image.
     category: used for the filter buttons (new categories appear automatically).
     caseUrl: link to the full case study page (optional). */
  projects: [
    { title: "Lofty Smart Plan Automation", category: "Follow-up automation", label: "Client build",
      solved: "New leads were sitting untouched for hours. Every source now triggers its own smart plan the moment the lead lands, so the first message goes out while the lead is still looking.",
      type: "Smart plans, lead scoring and web-activity tracking on a live lead record",
      image: "/assets/img/work/lofty-smart-plan.webp?v=736ef281be", caseUrl: "/portfolio/lofty-follow-up-automation/" },
    { title: "Lofty Smart Plan Library", category: "Follow-up automation", label: "Client build",
      solved: "Each agent had invented their own follow-up. One shared library with auto-apply conditions means every lead gets the same sequence whoever owns it, and the owner can see which plan is running.",
      type: "Company-wide smart plan library with auto-apply conditions per lead source",
      image: "/assets/img/work/lofty-smart-plans-library.webp?v=32922befae", caseUrl: "/portfolio/lofty-follow-up-automation/" },
    { title: "Lofty Lead Record & Pipeline", category: "Follow-up automation", label: "Client build",
      solved: "Nobody could tell what stage a lead was at without asking the agent. The record now carries the stage, the activity history and any requested showing in one view.",
      type: "Lead record with pipeline stage, activity timeline and a requested showing",
      image: "/assets/img/work/lofty-lead-record.webp?v=ea09e13bbc", caseUrl: "/portfolio/lofty-follow-up-automation/" },
    { title: "Lofty Task Board", category: "Follow-up automation", label: "Client build",
      solved: "Follow-up calls were being missed because they lived in people's heads. Scheduled, overdue and finished tasks are now on one board the team works from each morning.",
      type: "Team task board: scheduled, overdue and finished follow-up tasks",
      image: "/assets/img/work/lofty-tasks.webp?v=b41e9b2c2b", caseUrl: "/portfolio/lofty-follow-up-automation/" },
    { title: "Lofty Listings & Saved Searches", category: "Follow-up automation", label: "Client build",
      solved: "Buyers were getting listings that did not match what they asked for. Saved searches are tied to the criteria captured on the lead record, so the alerts stay relevant.",
      type: "Listing search and filters used to match saved searches to buyer leads",
      image: "/assets/img/work/lofty-listings.webp?v=d4763923ad", caseUrl: "/portfolio/lofty-follow-up-automation/" },
    { title: "Follow Up Boss Lead Record", category: "Lead capture & CRM", label: "Client build",
      solved: "Leads arrived with no source and no owner, so nothing could be reported on and nobody was accountable. Source, stage, tags and an action plan are now set at the point the lead enters.",
      type: "Contact record with source, stage, tags and action plan (contact details redacted)",
      image: "/assets/img/work/followupboss-lead-record.webp?v=e4ebcea633", caseUrl: "/portfolio/follow-up-boss-lead-capture/" },
    { title: "BoldTrail Contacts Database", category: "Database & reporting", label: "Client build",
      solved: "Thousands of old contacts with no way to tell the live ones from the dead. Ponds, saved filters and vital scoring turned that list into something an agent can actually work through.",
      type: "Contacts dashboard with vital score, ponds and saved filters",
      image: "/assets/img/work/boldtrail-contacts-dashboard.webp?v=78b9d41068", caseUrl: "/portfolio/boldtrail-database-organization/" },
    { title: "BoldTrail Listing Views", category: "Database & reporting", label: "Client build",
      solved: "Most of the team's leads open everything on a phone. The listing views were checked and set up for how a lead actually sees them, not how they look on a desktop.",
      type: "Property listing views as a lead sees them on tablet",
      image: "/assets/img/work/boldtrail-listings.webp?v=7b6fd6d1e4", caseUrl: "/portfolio/boldtrail-database-organization/" },
    { title: "GoHighLevel Brokerage Dashboard", category: "CRM build", label: "Client build",
      solved: "The owner could not see which lead source produced deals or how each agent was performing without building a spreadsheet. Pipeline, sources, deals by stage and per-agent figures now sit on one screen.",
      type: "Pipeline, lead sources, deals by stage and per-agent performance on one dashboard",
      image: "/assets/img/work/ghl-realty-dashboard.webp?v=c1599e7c3b", caseUrl: "/portfolio/gohighlevel-real-estate-crm/" },
    { title: "GoHighLevel Custom Fields", category: "CRM build", label: "Client build",
      solved: "Buyer criteria and budget were typed into the notes box, so nothing could be filtered or automated. Client type, property type, interest area, budget, opt-in and source are now structured fields.",
      type: "Client type, property type, interest area, budget, opt-in and lead source as structured fields",
      image: "/assets/img/work/ghl-custom-fields.webp?v=08a9662f29", caseUrl: "/portfolio/gohighlevel-real-estate-crm/" },
    { title: "Contact Timeline & Attribution", category: "CRM build", label: "Client build",
      solved: "Two agents were calling the same lead and the ad spend could not be judged. First and latest attribution now sit on the record beside the full activity history.",
      type: "Activity timeline with first and latest attribution source (details redacted)",
      image: "/assets/img/work/ghl-contact-timeline.webp?v=0067072f3b", caseUrl: "/portfolio/gohighlevel-real-estate-crm/" },
    { title: "Webhook Automation Action", category: "CRM build", label: "Client build",
      solved: "Two systems were being kept in step by hand. A workflow step now pushes the lead straight across the moment it is created, with a payload the receiving system expects.",
      type: "Outbound webhook with a custom payload, firing from a workflow step",
      image: "/assets/img/work/ghl-webhook-action.webp?v=493adb64d4", caseUrl: "/portfolio/gohighlevel-real-estate-crm/" },
    { title: "CRM Reporting Overview", category: "Database & reporting", label: "Client build",
      solved: "Monthly reporting was being rebuilt in a spreadsheet every month. Agent activity, appointments and pipeline value are now read straight from the CRM in one view.",
      type: "Agent activity, appointments and pipeline value in one reporting view",
      image: "/assets/img/work/crm-reporting-dashboard.webp?v=a73849af78", caseUrl: "/portfolio/boldtrail-database-organization/" },
    { title: "Multi-CRM Sync Hub", category: "Integrations", label: "Client build",
      solved: "Leads lived in three systems and each one held a different version of the truth. A three-way sync with field mapping and a conflict log keeps one record authoritative.",
      type: "Three-way sync between Lofty, Follow Up Boss and HubSpot with field mapping and a conflict log",
      image: "/assets/img/work/multi-crm-sync-hub.webp?v=33ae67b313", caseUrl: "/portfolio/multi-crm-sync/" },
    { title: "Website to CRM Integration", category: "Integrations", label: "Client build",
      solved: "Website inquiries were emailed to an inbox and copied over by hand the next day. Six forms and widgets now map to CRM stages, with a sync log so a failure is visible the same hour.",
      type: "Six website forms and widgets mapped to CRM stages, with a sync log and webhook status",
      image: "/assets/img/work/sierra-website-crm.webp?v=d05914561c", caseUrl: "/portfolio/multi-crm-sync/" },
    { title: "Speed-to-Lead Routing", category: "Follow-up automation", label: "Client build",
      solved: "A new lead waited for whoever checked their email first. The routing now replies instantly, raises a five-minute call task, waits, then branches on whether the lead answered.",
      type: "Instant reply, five-minute call task, delay, then a branch on whether the lead replied",
      image: "/assets/img/work/speed-to-lead-workflow.webp?v=c7d4741065", caseUrl: "/portfolio/multi-crm-sync/" },
    { title: "Local Visibility Report", category: "Reporting", label: "My own build",
      solved: "A local business could not tell why it was invisible in map results. This report pulls rankings, the Google Business Profile and review activity into one page with the fixes ranked by effort.",
      type: "Local search dashboard: rankings, Google Business Profile, reviews and a checklist",
      image: "/assets/img/work/local-seo-report.webp?v=bfc38dc09d", caseUrl: "/portfolio/local-visibility-reporting/" },
    { title: "Cedarline Properties Smart Plans", category: "Follow-up automation", label: "My own build",
      solved: "A buyer inquiry used to sit until an agent remembered it. The plan sends a welcome email, waits three days, then texts, and the panel shows how many contacts are enrolled and how many are still engaged.",
      type: "Four-step buyer nurture plan with enrollment and engagement figures on one screen",
      image: "/assets/img/work/cedarline-smart-plans.webp?v=e373e66ee4", caseUrl: "/portfolio/crm-build-concepts/" },
    { title: "Evergreen Realty Lead Dashboard", category: "Reporting", label: "My own build",
      solved: "Nobody could say where leads were stalling. The pipeline, today's appointments and the newest leads sit on one screen, so the gap between contacted and shown is visible at a glance.",
      type: "Pipeline funnel, appointment list and live lead feed in one dashboard",
      image: "/assets/img/work/evergreen-dashboard-workflows.webp?v=7f97879f5b", caseUrl: "/portfolio/crm-build-concepts/" },
    { title: "Evergreen Nurture Sequence", category: "Follow-up automation", label: "My own build",
      solved: "A website lead got one email and nothing else. The sequence tags the lead, emails, waits a day, then splits on whether they showed interest: booked in, or moved to a 30-day list.",
      type: "Branching workflow with a yes or no split and a 30-day fallback list",
      image: "/assets/img/work/evergreen-nurture-sequence.webp?v=160fcc22f5", caseUrl: "/portfolio/crm-build-concepts/" },
    { title: "Northbridge Properties Command View", category: "Reporting", label: "My own build",
      solved: "Sales and lead volume were reported separately, so nobody could see them move together. One chart carries both, beside a deal-stage breakdown and the week's showings.",
      type: "Sales and lead trend chart, deal-stage donut and upcoming showings",
      image: "/assets/img/work/northbridge-dashboard-plans.webp?v=413f0c2727", caseUrl: "/portfolio/crm-build-concepts/" },
    { title: "Oakridge Properties Plan Library", category: "Follow-up automation", label: "My own build",
      solved: "Every agent wrote their own follow-up. A shared library holds a plan per situation, each showing how many leads are in it and how many are engaged, so a weak one is easy to spot.",
      type: "Plan library with per-plan enrollment, engagement rate and conversion count",
      image: "/assets/img/work/oakridge-smart-plans.webp?v=92db9ad0a5", caseUrl: "/portfolio/crm-build-concepts/" },
    { title: "Riverview Properties Lead Sources", category: "Reporting", label: "My own build",
      solved: "Budget went to whichever channel felt busiest. The source breakdown shows what share each channel actually brings, next to the nurture plan each one feeds into.",
      type: "Lead-source split by channel, sales trend and a day 0, 3 and 7 follow-up plan",
      image: "/assets/img/work/riverview-dashboard-plans.webp?v=fe328545f9", caseUrl: "/portfolio/crm-build-concepts/" }
  ],

  certifications: [],

  /* BEFORE / AFTER CASE STUDIES shown above the contact form - REAL client results only.
     The section stays hidden until at least one entry exists. Mark estimates with estimated: true.
     { team: "9-agent brokerage (Follow Up Boss)", problem: "...", changes: "...", result: "...",
       estimated: false, image: "/assets/img/work/....webp" }, */
  results: []
};
