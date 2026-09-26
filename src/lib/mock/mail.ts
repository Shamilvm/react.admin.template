export type MailFolder = "inbox" | "snoozed" | "sent" | "drafts" | "scheduled" | "spam" | "trash" | "archive";
export type MailFolderView = MailFolder | "starred";
export type MailCategory = "primary" | "promotions" | "social" | "updates";
export type BuiltInLabelId = "work" | "personal" | "finance" | "travel" | "clients" | "receipts";
export type RsvpResponse = "yes" | "maybe" | "no";

export const MAIL_FOLDERS: MailFolderView[] = [
  "inbox",
  "starred",
  "snoozed",
  "sent",
  "drafts",
  "scheduled",
  "spam",
  "trash",
  "archive",
];
export const MAIL_CATEGORIES: MailCategory[] = ["primary", "promotions", "social", "updates"];

export interface MailContact {
  name: string;
  email: string;
}

export interface MailLabel {
  id: string;
  /** Custom labels carry a user-entered name; built-in labels are translated by id. */
  name?: string;
  color: string;
}

export interface MailAttachment {
  id: string;
  name: string;
  size: number;
}

export interface CalendarInvite {
  title: string;
  start: string;
  end: string;
  location: string;
  organizer: MailContact;
  attendees: MailContact[];
  response?: RsvpResponse;
}

export interface SecurityAlert {
  device: string;
  browser: string;
  location: string;
  ip: string;
}

export interface Promo {
  eyebrow: string;
  headline: string;
  subhead: string;
  code: string;
  cta: string;
  products: { name: string; price: string; tone: number }[];
}

export interface MailMessage {
  id: string;
  from: MailContact;
  to: MailContact[];
  cc?: MailContact[];
  date: string;
  /** Paragraphs separated by blank lines; lines starting with "- " render as a bullet list. */
  body: string;
  signature?: string;
  quoted?: string;
  attachments?: MailAttachment[];
  invite?: CalendarInvite;
  security?: SecurityAlert;
  promo?: Promo;
}

export interface MailThread {
  id: string;
  subject: string;
  folder: MailFolder;
  category: MailCategory;
  labels: string[];
  starred: boolean;
  important: boolean;
  unread: boolean;
  snoozedUntil?: string;
  scheduledFor?: string;
  messages: MailMessage[];
}

export const ME: MailContact = { name: "Alice Johnson", email: "alice@adminkit.io" };

export const MAIL_LABELS: MailLabel[] = [
  { id: "work", color: "var(--chart-1)" },
  { id: "personal", color: "var(--chart-3)" },
  { id: "finance", color: "var(--chart-4)" },
  { id: "travel", color: "var(--chart-2)" },
  { id: "clients", color: "var(--chart-7)" },
  { id: "receipts", color: "var(--chart-5)" },
];

export const LABEL_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
];

export const STORAGE = { usedGb: 8.4, totalGb: 15 };

const c = (name: string, email: string): MailContact => ({ name, email });

export const CONTACTS = {
  sarah: c("Sarah Chen", "sarah.chen@lumen.design"),
  marcus: c("Marcus Rivera", "marcus@adminkit.io"),
  priya: c("Priya Patel", "priya.patel@northwind.com"),
  david: c("David Kim", "david.kim@adminkit.io"),
  liam: c("Liam Thomas", "liam@adminkit.io"),
  emma: c("Emma Wilson", "emma@brightside.agency"),
  olivia: c("Olivia Brown", "olivia.brown@adminkit.io"),
  james: c("James Carter", "james@carterproperties.com"),
  noah: c("Noah Garcia", "noah@reactsummit.dev"),
  rachel: c("Rachel Adams", "rachel@adamscpa.com"),
  mom: c("Linda Johnson", "linda.johnson@gmail.com"),
  grace: c("Grace Lee", "grace.lee@adminkit.io"),
  henry: c("Henry Clark", "henry@adminkit.io"),
  ethan: c("Ethan Moore", "ethan.moore@northwind.com"),
};

export const CONTACT_LIST: MailContact[] = Object.values(CONTACTS);

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const at = (daysAgo: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() > Date.now()) d.setTime(Date.now() - (daysAgo * DAY + 20 * MIN));
  return d.toISOString();
};
const inDays = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

let attachmentSeq = 0;
const file = (name: string, size: number): MailAttachment => ({ id: `att-${++attachmentSeq}`, name, size });

const SIG_ALICE = "Alice Johnson\nHead of Product · AdminKit\nalice@adminkit.io";

export const MAIL_THREADS: MailThread[] = [
  {
    id: "design-review",
    subject: "Q4 design review — final mockups",
    folder: "inbox",
    category: "primary",
    labels: ["work", "clients"],
    starred: true,
    important: true,
    unread: true,
    messages: [
      {
        id: "dr-1",
        from: CONTACTS.sarah,
        to: [ME],
        cc: [CONTACTS.marcus],
        date: ago(2 * DAY + 3 * HOUR),
        body: "Hi Alice,\n\nKicking off the Q4 review. I've uploaded the first round of dashboard mockups to the shared Figma file. Would love your eyes on the navigation changes before Thursday.",
        signature: "Sarah Chen\nDesign Lead · Lumen Studio",
      },
      {
        id: "dr-2",
        from: ME,
        to: [CONTACTS.sarah],
        cc: [CONTACTS.marcus],
        date: ago(DAY + 5 * HOUR),
        body: "Thanks Sarah — the new sidebar looks great. Could we explore a denser table variant for power users? Otherwise we're aligned.",
        signature: SIG_ALICE,
      },
      {
        id: "dr-3",
        from: CONTACTS.sarah,
        to: [ME],
        cc: [CONTACTS.marcus, CONTACTS.grace],
        date: ago(48 * MIN),
        body: "Hi Alice,\n\nHere are the final mockups for the Q4 dashboard refresh. We incorporated all the feedback from last week's session, including the denser table variant you asked for.\n\nHighlights of this round:\n- Redesigned navigation with collapsible sections\n- New analytics cards with sparkline trends\n- Compact table density for power users\n- Full dark mode and RTL support\n\nCould you take a look before Thursday's sync? If everything looks good, we'll hand off to engineering on Monday.\n\nThanks!",
        signature: "Sarah Chen\nDesign Lead · Lumen Studio\n+1 (415) 555-0142",
        quoted:
          "On Tuesday, Alice Johnson wrote:\n> Thanks Sarah — the new sidebar looks great. Could we explore a denser table variant for power users? Otherwise we're aligned.",
        attachments: [
          file("Dashboard-v4-final.fig", 18_400_000),
          file("hero-light.png", 2_300_000),
          file("hero-dark.png", 2_100_000),
          file("Design-review-notes.pdf", 845_000),
        ],
      },
    ],
  },
  {
    id: "roadmap-invite",
    subject: "Invitation: Product roadmap sync",
    folder: "inbox",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: true,
    unread: true,
    messages: [
      {
        id: "ri-1",
        from: CONTACTS.marcus,
        to: [ME, CONTACTS.david, CONTACTS.olivia],
        date: ago(2 * HOUR + 12 * MIN),
        body: "Hi team,\n\nLet's align on the H1 roadmap priorities. Please come with your top three bets and any open questions from customer calls.\n\nAgenda:\n- Review Q3 outcomes\n- Customer feedback themes\n- H1 bets and owners",
        signature: "Marcus Rivera\nVP Engineering",
        invite: {
          title: "Product roadmap sync",
          start: inDays(3, 14),
          end: inDays(3, 15),
          location: "Conference room Atlas · Google Meet",
          organizer: CONTACTS.marcus,
          attendees: [ME, CONTACTS.david, CONTACTS.olivia, CONTACTS.grace],
        },
      },
    ],
  },
  {
    id: "security-alert",
    subject: "Security alert: new sign-in on MacBook Pro",
    folder: "inbox",
    category: "primary",
    labels: [],
    starred: false,
    important: true,
    unread: true,
    messages: [
      {
        id: "sa-1",
        from: c("AdminKit Security", "no-reply@accounts.adminkit.io"),
        to: [ME],
        date: ago(3 * HOUR + 5 * MIN),
        body: "We noticed a new sign-in to your AdminKit account. If this was you, you don't need to do anything. If not, we'll help you secure your account.",
        security: {
          device: "MacBook Pro",
          browser: "Chrome 129 on macOS",
          location: "Lisbon, Portugal",
          ip: "185.23.114.9",
        },
      },
    ],
  },
  {
    id: "contract",
    subject: "Contract renewal — Northwind Traders",
    folder: "inbox",
    category: "primary",
    labels: ["clients", "work"],
    starred: false,
    important: true,
    unread: true,
    messages: [
      {
        id: "ct-1",
        from: CONTACTS.priya,
        to: [ME],
        date: at(6, 10, 15),
        body: "Hi Alice,\n\nOur current agreement expires at the end of next month. We'd like to renew and discuss expanding to two more regional teams.",
        signature: "Priya Patel\nProcurement · Northwind Traders",
      },
      {
        id: "ct-2",
        from: ME,
        to: [CONTACTS.priya],
        date: at(5, 16, 40),
        body: "Hi Priya,\n\nGreat to hear! I'll put together a proposal with volume pricing for the additional seats.",
        signature: SIG_ALICE,
      },
      {
        id: "ct-3",
        from: CONTACTS.ethan,
        to: [ME],
        cc: [CONTACTS.priya],
        date: at(2, 11, 5),
        body: "Hi Alice, I'm joining from legal on Northwind's side. We have a few redlines on the data processing addendum — attached.",
        signature: "Ethan Moore\nLegal Counsel · Northwind Traders",
        attachments: [file("DPA-redlines.docx", 312_000)],
      },
      {
        id: "ct-4",
        from: CONTACTS.priya,
        to: [ME],
        cc: [CONTACTS.ethan],
        date: ago(DAY + 2 * HOUR),
        body: "Hi Alice,\n\nFollowing up on the renewal. Attached is the signed order form for 45 seats plus the updated DPA with Ethan's redlines accepted.\n\nCould you countersign by Friday so we can keep everything running without interruption?",
        signature: "Priya Patel\nProcurement · Northwind Traders",
        attachments: [file("Northwind-order-form-signed.pdf", 1_240_000), file("DPA-v3-final.docx", 298_000)],
      },
    ],
  },
  {
    id: "invoice",
    subject: "Your receipt from Acme Cloud #2041-7718",
    folder: "inbox",
    category: "primary",
    labels: ["finance", "receipts"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "in-1",
        from: c("Acme Cloud Billing", "billing@acmecloud.com"),
        to: [ME],
        date: at(1, 8, 30),
        body: "Thanks for your payment. Your receipt for the Team plan (September) is attached.\n\n- Amount paid: $1,249.00\n- Payment method: Visa ending in 4242\n- Billing period: Sep 1 – Sep 30",
        attachments: [file("Receipt-2041-7718.pdf", 142_000)],
      },
    ],
  },
  {
    id: "budget",
    subject: "Budget forecast FY27 — draft for review",
    folder: "inbox",
    category: "primary",
    labels: ["finance", "work"],
    starred: true,
    important: false,
    unread: false,
    messages: [
      {
        id: "bu-1",
        from: CONTACTS.david,
        to: [ME],
        date: at(3, 9, 10),
        body: "Hi Alice,\n\nFirst pass at the FY27 forecast is attached. Headcount assumptions are on the second tab.",
        signature: "David Kim\nFinance",
        attachments: [file("FY27-forecast-v1.xlsx", 486_000)],
      },
      {
        id: "bu-2",
        from: ME,
        to: [CONTACTS.david],
        date: at(2, 15, 25),
        body: "Looks solid. Can we model a scenario with 10% lower infra spend after the migration?",
        signature: SIG_ALICE,
      },
    ],
  },
  {
    id: "trip",
    subject: "Your trip to Lisbon — confirmation K7Q2ZP",
    folder: "inbox",
    category: "primary",
    labels: ["travel"],
    starred: true,
    important: false,
    unread: false,
    messages: [
      {
        id: "tr-1",
        from: c("TAP Air Portugal", "reservations@flytap.com"),
        to: [ME],
        date: at(3, 18, 2),
        body: "Your booking is confirmed. Check-in opens 36 hours before departure.\n\n- Outbound: JFK → LIS, Oct 14, 9:40 PM\n- Return: LIS → JFK, Oct 21, 12:15 PM\n- Passenger: Alice Johnson",
        attachments: [file("E-ticket-K7Q2ZP.pdf", 212_000)],
      },
    ],
  },
  {
    id: "family",
    subject: "Sunday dinner 🍝",
    folder: "inbox",
    category: "primary",
    labels: ["personal"],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "fa-1",
        from: CONTACTS.mom,
        to: [ME],
        date: at(4, 19, 20),
        body: "Hi sweetie! Are you and Tom coming for dinner on Sunday? I'm making your favourite lasagna.",
      },
      {
        id: "fa-2",
        from: ME,
        to: [CONTACTS.mom],
        date: at(4, 21, 3),
        body: "Wouldn't miss it! We'll bring dessert. ❤️",
      },
      {
        id: "fa-3",
        from: CONTACTS.mom,
        to: [ME],
        date: at(3, 7, 45),
        body: "Wonderful! Dinner at 6. Grandpa is coming too — he wants to hear all about the Lisbon trip.",
      },
    ],
  },
  {
    id: "incident",
    subject: "Re: Production incident post-mortem",
    folder: "inbox",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "pm-1",
        from: CONTACTS.liam,
        to: [ME, CONTACTS.marcus],
        date: at(5, 9, 0),
        body: "Post-mortem for Tuesday's API latency incident is ready for review.\n\nRoot cause: a missing index on the audit log table after the last migration.\n\nAction items:\n- Add migration checks to CI\n- Alert on p95 latency above 800 ms\n- Run a load test before each release",
        signature: "Liam Thomas\nPlatform Engineering",
      },
      {
        id: "pm-2",
        from: CONTACTS.marcus,
        to: [CONTACTS.liam, ME],
        date: at(5, 11, 30),
        body: "Great write-up. Let's make the CI check a blocker, not a warning.",
      },
      {
        id: "pm-3",
        from: CONTACTS.liam,
        to: [ME, CONTACTS.marcus],
        date: at(4, 10, 12),
        body: "Done — the check is now required on main. Closing this out.",
      },
    ],
  },
  {
    id: "assets",
    subject: "Brand assets for the launch",
    folder: "inbox",
    category: "primary",
    labels: ["clients"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "as-1",
        from: CONTACTS.emma,
        to: [ME],
        date: at(9, 14, 30),
        body: "Hi Alice,\n\nAttached are the final brand assets for the launch campaign: logos, social tiles and the press kit.",
        signature: "Emma Wilson\nBrightside Agency",
        attachments: [file("Brand-kit-2026.zip", 48_600_000), file("social-tile-1.png", 1_450_000), file("social-tile-2.png", 1_380_000)],
      },
    ],
  },
  {
    id: "hiring",
    subject: "Candidate feedback — Senior Frontend Engineer",
    folder: "inbox",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "hi-1",
        from: CONTACTS.olivia,
        to: [ME],
        date: at(13, 16, 5),
        body: "Hi Alice,\n\nPlease share your feedback on today's panel by tomorrow noon. The scorecard is in the ATS.",
        signature: "Olivia Brown\nPeople Team",
      },
    ],
  },
  {
    id: "tax",
    subject: "Tax documents 2025",
    folder: "inbox",
    category: "primary",
    labels: ["finance", "personal"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "tx-1",
        from: CONTACTS.rachel,
        to: [ME],
        date: at(70, 11, 0),
        body: "Hi Alice,\n\nYour 2025 return is ready for signature. I've attached the summary and the deductions worksheet.",
        signature: "Rachel Adams, CPA",
        attachments: [file("2025-return-summary.pdf", 624_000), file("Deductions-2025.xlsx", 88_000)],
      },
    ],
  },
  {
    id: "lease",
    subject: "Lease renewal reminder",
    folder: "inbox",
    category: "primary",
    labels: ["personal"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "le-1",
        from: CONTACTS.james,
        to: [ME],
        date: at(41, 10, 20),
        body: "Hello Alice,\n\nA friendly reminder that your lease is up for renewal in 60 days. The renewal agreement is attached.",
        signature: "James Carter\nCarter Properties",
        attachments: [file("Lease-renewal-2026.pdf", 356_000)],
      },
    ],
  },
  {
    id: "talk",
    subject: "Conference talk proposal accepted 🎤",
    folder: "inbox",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "tk-1",
        from: CONTACTS.noah,
        to: [ME],
        date: at(400, 12, 0),
        body: "Congratulations! Your talk \"Designing admin UIs for every language\" has been accepted for React Summit.",
        signature: "Noah Garcia\nReact Summit Program Committee",
      },
    ],
  },
  {
    id: "promo-sale",
    subject: "Autumn sale: 30% off everything 🍂",
    folder: "inbox",
    category: "promotions",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "ps-1",
        from: c("Nordic Goods", "hello@nordicgoods.co"),
        to: [ME],
        date: ago(4 * HOUR),
        body: "Cozy season is here. Enjoy 30% off sitewide this weekend only — free shipping on orders over $50.",
        promo: {
          eyebrow: "Autumn collection",
          headline: "30% off everything",
          subhead: "Wool throws, ceramics and candles for slow evenings. This weekend only.",
          code: "COZY30",
          cta: "Shop the sale",
          products: [
            { name: "Merino throw", price: "$89", tone: 2 },
            { name: "Stoneware mug set", price: "$42", tone: 4 },
            { name: "Cedar candle", price: "$24", tone: 3 },
          ],
        },
      },
    ],
  },
  {
    id: "promo-dribbble",
    subject: "Upgrade to Pro and save 40%",
    folder: "inbox",
    category: "promotions",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "pd-1",
        from: c("Dribbble", "news@dribbble.com"),
        to: [ME],
        date: at(2, 13, 0),
        body: "Get unlimited shots, analytics and a custom portfolio. Offer ends Sunday.",
      },
    ],
  },
  {
    id: "promo-airbnb",
    subject: "Your next getaway is waiting",
    folder: "inbox",
    category: "promotions",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "pa-1",
        from: c("Airbnb", "discover@airbnb.com"),
        to: [ME],
        date: at(6, 10, 0),
        body: "Cabins, lake houses and city flats picked for your autumn plans.",
      },
    ],
  },
  {
    id: "social-linkedin",
    subject: "You appeared in 12 searches this week",
    folder: "inbox",
    category: "social",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "sl-1",
        from: c("LinkedIn", "notifications@linkedin.com"),
        to: [ME],
        date: ago(5 * HOUR),
        body: "Recruiters and product leaders found your profile. See who's looking.",
      },
    ],
  },
  {
    id: "social-dribbble",
    subject: "Maya Singh liked your shot “Analytics dashboard”",
    folder: "inbox",
    category: "social",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "sd-1",
        from: c("Dribbble", "notifications@dribbble.com"),
        to: [ME],
        date: at(3, 20, 10),
        body: "Your shot is getting noticed — 214 views and 38 likes so far.",
      },
    ],
  },
  {
    id: "updates-github",
    subject: "[adminkit/react-admin] Merged #482: RTL support for data tables",
    folder: "inbox",
    category: "updates",
    labels: ["work"],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "ug-1",
        from: c("GitHub", "notifications@github.com"),
        to: [ME],
        date: ago(90 * MIN),
        body: "Merged #482 into main.\n\n- 14 files changed\n- 2 approvals\n- All checks passed",
      },
    ],
  },
  {
    id: "updates-vercel",
    subject: "Deployment ready: react-admin-template",
    folder: "inbox",
    category: "updates",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "uv-1",
        from: c("Vercel", "notifications@vercel.com"),
        to: [ME],
        date: at(1, 17, 45),
        body: "Your production deployment is live. Build time 42s, 0 warnings.",
      },
    ],
  },
  {
    id: "updates-slack",
    subject: "You have 3 unread mentions in #design",
    folder: "inbox",
    category: "updates",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "us-1",
        from: c("Slack", "feedback@slack.com"),
        to: [ME],
        date: at(2, 9, 30),
        body: "Grace Lee, Henry Clark and 1 other mentioned you while you were away.",
      },
    ],
  },
  {
    id: "sent-onboarding",
    subject: "Onboarding flow copy — v2",
    folder: "sent",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "so-1",
        from: ME,
        to: [CONTACTS.sarah, CONTACTS.grace],
        date: at(1, 11, 20),
        body: "Hi both,\n\nUpdated onboarding copy is below. I shortened the welcome step and moved the workspace naming to the end.\n\nLet me know if the tone feels right.",
        signature: SIG_ALICE,
      },
    ],
  },
  {
    id: "sent-retro",
    subject: "Sprint 34 retro notes",
    folder: "sent",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "sr-1",
        from: ME,
        to: [CONTACTS.liam, CONTACTS.henry, CONTACTS.grace, CONTACTS.david],
        date: at(6, 17, 0),
        body: "Thanks for a great sprint, everyone. Notes and action items are attached.",
        signature: SIG_ALICE,
        attachments: [file("Sprint-34-retro.docx", 94_000)],
      },
    ],
  },
  {
    id: "sent-proposal",
    subject: "Proposal: website redesign",
    folder: "sent",
    category: "primary",
    labels: ["clients"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "sp-1",
        from: ME,
        to: [CONTACTS.emma],
        date: at(15, 10, 0),
        body: "Hi Emma,\n\nAttached is our proposal for the website redesign, including timeline and budget.",
        signature: SIG_ALICE,
        attachments: [file("Website-redesign-proposal.pdf", 2_800_000)],
      },
    ],
  },
  {
    id: "draft-roadmap",
    subject: "Re: Roadmap priorities",
    folder: "drafts",
    category: "primary",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "dd-1",
        from: ME,
        to: [CONTACTS.marcus],
        date: ago(2 * HOUR),
        body: "Hi Marcus,\n\nMy top three bets for H1 are",
      },
    ],
  },
  {
    id: "draft-offsite",
    subject: "Offsite ideas",
    folder: "drafts",
    category: "primary",
    labels: ["personal"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "do-1",
        from: ME,
        to: [CONTACTS.olivia, CONTACTS.grace],
        date: at(1, 20, 15),
        body: "A few ideas for the team offsite:\n\n- Cooking class\n- Sailing in the bay\n- Escape room",
      },
    ],
  },
  {
    id: "scheduled-report",
    subject: "Monthly report — September",
    folder: "scheduled",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    scheduledFor: inDays(1, 9),
    messages: [
      {
        id: "sc-1",
        from: ME,
        to: [CONTACTS.david, CONTACTS.marcus],
        date: ago(6 * HOUR),
        body: "Hi both,\n\nHere's the September product report: activation is up 12% and churn is down to 1.8%.",
        signature: SIG_ALICE,
        attachments: [file("September-report.pdf", 1_120_000)],
      },
    ],
  },
  {
    id: "scheduled-birthday",
    subject: "Happy birthday! 🎂",
    folder: "scheduled",
    category: "primary",
    labels: ["personal"],
    starred: false,
    important: false,
    unread: false,
    scheduledFor: inDays(5, 8),
    messages: [
      {
        id: "sb-1",
        from: ME,
        to: [CONTACTS.mom],
        date: at(1, 22, 0),
        body: "Happy birthday, Mom! Can't wait to celebrate with you. ❤️",
      },
    ],
  },
  {
    id: "snoozed-okr",
    subject: "Quarterly OKR check-in",
    folder: "snoozed",
    category: "primary",
    labels: ["work"],
    starred: false,
    important: false,
    unread: false,
    snoozedUntil: inDays(1, 8),
    messages: [
      {
        id: "sn-1",
        from: CONTACTS.olivia,
        to: [ME],
        date: at(2, 12, 0),
        body: "Hi Alice, please update your team's OKR progress in the tracker before the check-in.",
      },
    ],
  },
  {
    id: "snoozed-domain",
    subject: "Renew your domain adminkit.io",
    folder: "snoozed",
    category: "updates",
    labels: ["finance"],
    starred: false,
    important: false,
    unread: false,
    snoozedUntil: inDays(7, 8),
    messages: [
      {
        id: "sn-2",
        from: c("Namecheap", "support@namecheap.com"),
        to: [ME],
        date: at(8, 9, 0),
        body: "Your domain adminkit.io expires in 30 days. Turn on auto-renew to avoid interruption.",
      },
    ],
  },
  {
    id: "spam-giftcard",
    subject: "Congratulations! You've won a $1,000 gift card",
    folder: "spam",
    category: "primary",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "sp-g",
        from: c("Rewards Center", "winner@prize-center.biz"),
        to: [ME],
        date: at(1, 3, 12),
        body: "Claim your prize now! Click the link below within 24 hours.",
      },
    ],
  },
  {
    id: "spam-verify",
    subject: "URGENT: Verify your account now",
    folder: "spam",
    category: "primary",
    labels: [],
    starred: false,
    important: false,
    unread: true,
    messages: [
      {
        id: "sp-v",
        from: c("Account Services", "security@acc0unt-verify.net"),
        to: [ME],
        date: at(4, 2, 40),
        body: "Your mailbox will be suspended. Verify your password immediately.",
      },
    ],
  },
  {
    id: "trash-lunch",
    subject: "Lunch on Friday?",
    folder: "trash",
    category: "primary",
    labels: ["personal"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "tl-1",
        from: CONTACTS.henry,
        to: [ME],
        date: at(10, 12, 30),
        body: "Want to grab ramen on Friday?",
      },
    ],
  },
  {
    id: "trash-webinar",
    subject: "Webinar recording: Scaling design systems",
    folder: "trash",
    category: "updates",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "tw-1",
        from: c("Figma", "events@figma.com"),
        to: [ME],
        date: at(20, 15, 0),
        body: "Thanks for registering. Here's the recording and slides.",
      },
    ],
  },
  {
    id: "archive-welcome",
    subject: "Welcome to AdminKit 👋",
    folder: "archive",
    category: "primary",
    labels: [],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "aw-1",
        from: c("AdminKit Team", "hello@adminkit.io"),
        to: [ME],
        date: at(200, 9, 0),
        body: "We're thrilled to have you on board. Here are three things to try first:\n\n- Invite your team\n- Pick a theme palette\n- Explore the analytics dashboard",
      },
    ],
  },
  {
    id: "archive-flight",
    subject: "Flight receipt — New York",
    folder: "archive",
    category: "primary",
    labels: ["travel", "receipts"],
    starred: false,
    important: false,
    unread: false,
    messages: [
      {
        id: "af-1",
        from: c("Delta Air Lines", "receipts@delta.com"),
        to: [ME],
        date: at(90, 7, 30),
        body: "Thank you for flying with us. Your receipt is attached.",
        attachments: [file("Delta-receipt-SFO-JFK.pdf", 188_000)],
      },
    ],
  },
  {
    id: "archive-photos",
    subject: "Team photos from the offsite 📸",
    folder: "archive",
    category: "primary",
    labels: ["work"],
    starred: true,
    important: false,
    unread: false,
    messages: [
      {
        id: "ap-1",
        from: CONTACTS.grace,
        to: [ME, CONTACTS.henry, CONTACTS.liam],
        date: at(50, 18, 0),
        body: "Had the best time! Here are my favourite shots from the offsite.",
        attachments: [file("offsite-01.jpg", 3_400_000), file("offsite-02.jpg", 3_100_000), file("offsite-03.jpg", 2_900_000)],
      },
    ],
  },
];
