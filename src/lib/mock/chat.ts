export const ME = "me";

export type Presence = "online" | "away" | "offline";
export type MyStatus = "online" | "away" | "busy" | "invisible";
export type JobTitle =
  | "designer"
  | "frontend"
  | "backend"
  | "marketing"
  | "product"
  | "analyst"
  | "support"
  | "devops"
  | "copywriter"
  | "sales"
  | "qa"
  | "cto"
  | "recruiter"
  | "finance";

export interface ChatUser {
  id: string;
  name: string;
  title: JobTitle;
  email: string;
  phone: string;
  timeZone: string;
  presence: Presence;
  lastSeen: string;
}

export type MessageStatus = "sending" | "sent" | "delivered" | "read";
export type SystemEvent = "created" | "added" | "renamed" | "left" | "joined";

export interface SystemInfo {
  event: SystemEvent;
  actorId: string;
  targetId?: string;
  value?: string;
}

export interface ImageAttachment {
  id: string;
  tone: number;
}

export interface FileAttachment {
  name: string;
  size: number;
}

export interface VoiceNote {
  duration: number;
  waveform: number[];
}

export interface LinkPreview {
  url: string;
  domain: string;
  title: string;
  description: string;
  tone: number;
}

export interface LocationShare {
  name: string;
  address: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: string[];
}

export interface Poll {
  question: string;
  options: PollOption[];
}

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  createdAt: string;
  text?: string;
  system?: SystemInfo;
  images?: ImageAttachment[];
  file?: FileAttachment;
  voice?: VoiceNote;
  link?: LinkPreview;
  contactId?: string;
  location?: LocationShare;
  poll?: Poll;
  replyToId?: string;
  reactions?: Reaction[];
  status?: MessageStatus;
  edited?: boolean;
  deleted?: boolean;
  forwarded?: boolean;
}

export type GroupIcon = "palette" | "code" | "megaphone";
export type GroupDescription = "design" | "engineering" | "marketing";

export interface Conversation {
  id: string;
  kind: "direct" | "group";
  userId?: string;
  name?: string;
  description?: GroupDescription;
  icon?: GroupIcon;
  tone?: number;
  memberIds: string[];
  adminIds: string[];
  createdAt: string;
  pinned: boolean;
  muted: boolean;
  archived: boolean;
  blocked: boolean;
  left?: boolean;
  unread: number;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const minutesAgo = (m: number) => new Date(Date.now() - m * MINUTE).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * HOUR).toISOString();

/** A timestamp `days` calendar days ago at the given local time. */
const at = (days: number, hours: number, minutes = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
};

export const waveform = (seed: number, bars = 40) =>
  Array.from({ length: bars }, (_, i) => {
    const v = Math.abs(Math.sin(seed * 12.9898 + i * 0.73) * 43758.5453) % 1;
    const envelope = Math.sin((i / (bars - 1)) * Math.PI) * 0.5 + 0.5;
    return Math.round((0.2 + v * 0.8 * envelope) * 100) / 100;
  });

export const CHAT_USERS: ChatUser[] = [
  { id: "u1", name: "Sophia Chen", title: "designer", email: "sophia.chen@adminkit.io", phone: "+1 415 555 0132", timeZone: "America/Los_Angeles", presence: "online", lastSeen: minutesAgo(1) },
  { id: "u2", name: "Liam Carter", title: "frontend", email: "liam.carter@adminkit.io", phone: "+44 20 7946 0958", timeZone: "Europe/London", presence: "online", lastSeen: minutesAgo(2) },
  { id: "u3", name: "Olivia Martinez", title: "marketing", email: "olivia.m@adminkit.io", phone: "+1 212 555 0187", timeZone: "America/New_York", presence: "away", lastSeen: minutesAgo(25) },
  { id: "u4", name: "Noah Williams", title: "backend", email: "noah.w@adminkit.io", phone: "+49 30 901820", timeZone: "Europe/Berlin", presence: "offline", lastSeen: hoursAgo(2) },
  { id: "u5", name: "Emma Thompson", title: "product", email: "emma.t@adminkit.io", phone: "+971 4 555 0199", timeZone: "Asia/Dubai", presence: "online", lastSeen: minutesAgo(1) },
  { id: "u6", name: "Mason Lee", title: "analyst", email: "mason.lee@adminkit.io", phone: "+65 6555 0123", timeZone: "Asia/Singapore", presence: "offline", lastSeen: hoursAgo(26) },
  { id: "u7", name: "Ava Patel", title: "support", email: "ava.patel@adminkit.io", phone: "+91 22 5555 0145", timeZone: "Asia/Kolkata", presence: "online", lastSeen: minutesAgo(3) },
  { id: "u8", name: "Ethan Brooks", title: "devops", email: "ethan.b@adminkit.io", phone: "+1 312 555 0110", timeZone: "America/Chicago", presence: "offline", lastSeen: hoursAgo(74) },
  { id: "u9", name: "Isabella Rossi", title: "copywriter", email: "isabella.r@adminkit.io", phone: "+39 06 5555 0172", timeZone: "Europe/Rome", presence: "away", lastSeen: minutesAgo(48) },
  { id: "u10", name: "Lucas Silva", title: "sales", email: "lucas.silva@adminkit.io", phone: "+55 11 5555 0190", timeZone: "America/Sao_Paulo", presence: "offline", lastSeen: minutesAgo(15) },
  { id: "u11", name: "Mia Nguyen", title: "qa", email: "mia.nguyen@adminkit.io", phone: "+84 28 5555 0166", timeZone: "Asia/Ho_Chi_Minh", presence: "online", lastSeen: minutesAgo(1) },
  { id: "u12", name: "James Wilson", title: "cto", email: "james.wilson@adminkit.io", phone: "+61 2 5555 0101", timeZone: "Australia/Sydney", presence: "offline", lastSeen: hoursAgo(20) },
  { id: "u13", name: "Zoe Kim", title: "recruiter", email: "zoe.kim@adminkit.io", phone: "+82 2 5555 0134", timeZone: "Asia/Seoul", presence: "online", lastSeen: minutesAgo(4) },
  { id: "u14", name: "Daniel Garcia", title: "finance", email: "daniel.g@adminkit.io", phone: "+34 91 555 0177", timeZone: "Europe/Madrid", presence: "away", lastSeen: minutesAgo(35) },
];

const conv = (c: Partial<Conversation> & Pick<Conversation, "id" | "kind">): Conversation => ({
  memberIds: [],
  adminIds: [],
  createdAt: at(60, 9),
  pinned: false,
  muted: false,
  archived: false,
  blocked: false,
  unread: 0,
  ...c,
});

export const INITIAL_CONVERSATIONS: Conversation[] = [
  conv({ id: "c1", kind: "direct", userId: "u1", memberIds: [ME, "u1"], pinned: true, unread: 2 }),
  conv({
    id: "c2",
    kind: "group",
    name: "Design Team",
    description: "design",
    icon: "palette",
    tone: 5,
    memberIds: [ME, "u1", "u3", "u5", "u9"],
    adminIds: [ME, "u1"],
    createdAt: at(4, 9, 2),
    pinned: true,
    unread: 4,
  }),
  conv({
    id: "c3",
    kind: "group",
    name: "Engineering",
    description: "engineering",
    icon: "code",
    tone: 1,
    memberIds: [ME, "u2", "u4", "u8", "u11", "u12"],
    adminIds: ["u12"],
    createdAt: at(90, 10),
    muted: true,
    unread: 6,
  }),
  conv({ id: "c4", kind: "direct", userId: "u2", memberIds: [ME, "u2"], unread: 1 }),
  conv({ id: "c5", kind: "direct", userId: "u5", memberIds: [ME, "u5"] }),
  conv({
    id: "c6",
    kind: "group",
    name: "Marketing Q4",
    description: "marketing",
    icon: "megaphone",
    tone: 2,
    memberIds: [ME, "u3", "u7", "u9", "u10"],
    adminIds: ["u3"],
    createdAt: at(12, 11),
  }),
  conv({ id: "c7", kind: "direct", userId: "u7", memberIds: [ME, "u7"], unread: 1 }),
  conv({ id: "c8", kind: "direct", userId: "u4", memberIds: [ME, "u4"] }),
  conv({ id: "c9", kind: "direct", userId: "u10", memberIds: [ME, "u10"] }),
  conv({ id: "c10", kind: "direct", userId: "u6", memberIds: [ME, "u6"], archived: true }),
  conv({ id: "c11", kind: "direct", userId: "u8", memberIds: [ME, "u8"], blocked: true }),
];

type Draft = Omit<ChatMessage, "id" | "senderId" | "createdAt"> & { id?: string };

function thread(prefix: string, items: [string, string, Draft?][]): ChatMessage[] {
  return items.map(([senderId, createdAt, draft], i) => ({
    id: draft?.id ?? `${prefix}-${i + 1}`,
    senderId,
    createdAt,
    ...(senderId === ME && !draft?.system ? { status: "read" as const } : {}),
    ...draft,
  }));
}

const text = (value: string, extra?: Draft): Draft => ({ text: value, ...extra });

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  c1: thread("c1", [
    ["u1", at(3, 9, 12), text("Morning! Did you get a chance to look at the onboarding flow mockups? 🌤️")],
    [ME, at(3, 9, 20), text("Just opened them. The progress stepper is so much clearer now.")],
    [ME, at(3, 9, 21), text("One thing — can we make the illustrations a bit lighter in dark mode?")],
    ["u1", at(3, 9, 34), text("Good call, I'll tweak the palette. Here's the current set:")],
    ["u1", at(3, 9, 35), { id: "c1-shots", images: [{ id: "i1", tone: 0 }, { id: "i2", tone: 3 }, { id: "i3", tone: 6 }, { id: "i4", tone: 1 }, { id: "i5", tone: 4 }, { id: "i6", tone: 7 }], reactions: [{ emoji: "😍", userIds: [ME] }] }],
    [ME, at(3, 9, 41), text("These look amazing. The third one is my favorite 🔥", { replyToId: "c1-shots" })],
    ["u1", at(2, 14, 3), text("Uploaded the spec so engineering can start on it.")],
    ["u1", at(2, 14, 4), { file: { name: "Onboarding-flow-v4.fig", size: 18_400_000 } }],
    ["u1", at(2, 14, 4), { file: { name: "Accessibility-audit.pdf", size: 2_350_000 } }],
    [ME, at(2, 14, 20), text("Perfect, thanks! I'll forward to Liam.", { reactions: [{ emoji: "👍", userIds: ["u1"] }] })],
    [ME, at(2, 14, 22), text("Also found this article on progressive disclosure — worth a read: https://uxdesign.cc/progressive-disclosure", { link: { url: "https://uxdesign.cc/progressive-disclosure", domain: "uxdesign.cc", title: "Progressive disclosure in onboarding flows", description: "How the best products reveal complexity gradually and keep new users from feeling overwhelmed.", tone: 2 } })],
    ["u1", at(2, 15, 1), { id: "c1-voice1", voice: { duration: 42, waveform: waveform(3) } }],
    ["u1", at(2, 15, 2), text("Sorry, easier to explain by voice 😅")],
    [ME, at(2, 15, 10), text("Haha no worries. Agree on moving the skip button to the top.", { edited: true })],
    ["u1", at(1, 10, 15), text("Quick poll for the team offsite venue — can you vote?")],
    ["u1", at(1, 10, 16), { poll: { question: "Where should we host the design offsite?", options: [{ id: "o1", label: "Mountain cabin", votes: ["u1"] }, { id: "o2", label: "Beach house", votes: [ME] }, { id: "o3", label: "City loft", votes: [] }] } }],
    [ME, at(1, 10, 30), text("Voted! Beach house all the way 🏖️")],
    ["u1", at(1, 11, 2), { deleted: true }],
    ["u1", at(1, 11, 3), text("Here's the address for Thursday:")],
    ["u1", at(1, 11, 3), { location: { name: "Dubai Design District", address: "Building 7, Al Khail Rd, Dubai" } }],
    [ME, at(1, 11, 30), text("Got it. Should I bring the prototype on the tablet?")],
    ["u1", at(1, 11, 45), text("Yes please! And bring Emma's contact in case facilities asks:")],
    ["u1", at(1, 11, 46), { contactId: "u5", forwarded: true }],
    [ME, minutesAgo(180), text("Heading into the review now 🤞")],
    ["u1", minutesAgo(176), text("Good luck! You've got this 💪", { reactions: [{ emoji: "❤️", userIds: [ME] }] })],
    [ME, minutesAgo(42), text("Review went great — leadership loved the new flow!")],
    [ME, minutesAgo(41), text("They want to ship it in the next release 🚀", { reactions: [{ emoji: "🎉", userIds: ["u1"] }, { emoji: "🔥", userIds: ["u1"] }] })],
    ["u1", minutesAgo(12), text("That's incredible news!! 🎉🎉")],
    ["u1", minutesAgo(11), text("Let's grab coffee later to plan the handoff?", { replyToId: "c1-26" })],
  ]),
  c2: thread("c2", [
    [ME, at(4, 9, 2), { system: { event: "created", actorId: ME, value: "Design Crew" } }],
    [ME, at(4, 9, 3), { system: { event: "added", actorId: ME, targetId: "u1" } }],
    ["u1", at(4, 9, 4), { system: { event: "added", actorId: "u1", targetId: "u3" } }],
    [ME, at(4, 9, 5), { system: { event: "added", actorId: ME, targetId: "u5" } }],
    ["u9", at(4, 9, 30), { system: { event: "joined", actorId: "u9" } }],
    [ME, at(4, 9, 40), { system: { event: "renamed", actorId: ME, value: "Design Team" } }],
    [ME, at(4, 9, 41), text("Welcome everyone 👋 This is our space for crits and inspiration.")],
    ["u1", at(4, 9, 45), text("Yay, finally a dedicated channel!", { reactions: [{ emoji: "🙌", userIds: ["u3", "u5", ME] }] })],
    ["u3", at(4, 9, 46), text("Love it. First request: brand refresh moodboards please 🙏")],
    ["u9", at(3, 13, 10), text("Sharing some references from the agency:")],
    ["u9", at(3, 13, 11), { images: [{ id: "g1", tone: 5 }, { id: "g2", tone: 2 }] }],
    ["u5", at(3, 13, 25), text("The warm palette feels more on-brand for Q4.")],
    ["u1", at(3, 13, 27), { images: [{ id: "g3", tone: 7 }, { id: "g4", tone: 0 }, { id: "g5", tone: 4 }], text: "Tried a few variations based on that:" }],
    ["u3", at(3, 13, 40), text("Option 2 is 🔥", { reactions: [{ emoji: "💯", userIds: ["u1", "u9"] }] })],
    ["u5", at(1, 16, 0), text("Reminder: design crit tomorrow at 10:00. Bring 1–2 WIP screens.")],
    ["u1", at(1, 16, 5), { voice: { duration: 18, waveform: waveform(7) } }],
    [ME, at(1, 16, 20), text("I'll present the new dashboard widgets.")],
    ["u9", minutesAgo(150), text("Copy for the empty states is ready for review 📝")],
    ["u9", minutesAgo(149), { file: { name: "Empty-states-copy.docx", size: 184_000 } }],
    ["u3", minutesAgo(95), text("Can someone check the contrast on the new pill buttons?")],
    ["u1", minutesAgo(80), text("On it — the muted variant fails AA on dark backgrounds.", { replyToId: "c2-20" })],
    ["u5", minutesAgo(30), text("Great catch. Let's add it to the audit list.")],
    ["u1", minutesAgo(8), { images: [{ id: "g6", tone: 1 }], text: "Fixed version 👇" }],
  ]),
  c3: thread("c3", [
    ["u12", at(2, 8, 0), text("Release 2.4 goes out Thursday. Please merge feature branches by Wednesday EOD.")],
    ["u4", at(2, 8, 12), text("Payments API migration is on track ✅")],
    ["u8", at(2, 9, 30), text("Staging deploy is green 🎉", { reactions: [{ emoji: "🚀", userIds: ["u2", "u11", ME] }] })],
    [ME, at(2, 9, 33), text("Nice work, Ethan!")],
    ["u11", at(1, 17, 5), text("Found a regression in the data table filters on Safari.")],
    ["u11", at(1, 17, 6), { file: { name: "safari-filters-repro.mp4", size: 7_800_000 } }],
    ["u2", at(1, 17, 20), text("Looking into it now 👀")],
    ["u2", minutesAgo(130), text("Fix is up: https://github.com/adminkit/app/pull/482", { link: { url: "https://github.com/adminkit/app/pull/482", domain: "github.com", title: "fix(table): restore filter popover on Safari #482", description: "Popover anchors were measured before fonts loaded, causing a zero-width trigger on WebKit.", tone: 7 } })],
    ["u4", minutesAgo(110), text("Approved 👍")],
    ["u12", minutesAgo(70), text("Thanks all. Incident review for last week's outage at 3pm.")],
    ["u8", minutesAgo(64), { file: { name: "incident-2024-10-postmortem.pdf", size: 612_000 } }],
    ["u11", minutesAgo(33), text("Regression suite passed on all browsers 🟢")],
    ["u2", minutesAgo(21), text("Bumping the bundle size budget to 250kb for the charts package.")],
  ]),
  c4: thread("c4", [
    ["u2", at(1, 18, 10), text("Hey, got the onboarding spec from Sophia — thanks for forwarding!")],
    [ME, at(1, 18, 30), text("Anytime. Let me know if anything is unclear.")],
    ["u2", minutesAgo(55), text("Should the stepper be a new component or extend the existing one?")],
  ]),
  c5: thread("c5", [
    ["u5", minutesAgo(200), text("Can you send me the Q3 roadmap deck before the board meeting?")],
    [ME, minutesAgo(185), { file: { name: "Q3-roadmap.pptx", size: 9_450_000 } }],
    [ME, minutesAgo(185), text("Here you go. Slides 12–15 have the new metrics.")],
    ["u5", minutesAgo(178), text("You're a lifesaver 🙌")],
    [ME, minutesAgo(26), text("Let me know how it goes!")],
  ]),
  c6: thread("c6", [
    ["u3", at(6, 10, 0), text("Kicking off Q4 campaign planning 🎯")],
    ["u10", at(6, 10, 20), text("Sales wants the launch to land before Black Friday.")],
    ["u7", at(5, 12, 0), text("Customer quotes collected for the landing page ✨")],
    ["u9", at(2, 15, 30), text("Draft headlines are in the doc — vote with emoji!", { reactions: [{ emoji: "👍", userIds: ["u3", "u10"] }, { emoji: "😂", userIds: ["u7"] }] })],
    ["u3", at(1, 11, 0), { images: [{ id: "m1", tone: 3 }, { id: "m2", tone: 6 }, { id: "m3", tone: 5 }, { id: "m4", tone: 0 }], text: "Final ad creatives" }],
  ]),
  c7: thread("c7", [
    [ME, at(1, 13, 0), text("Hi Ava, could you share the latest NPS feedback?")],
    ["u7", at(1, 13, 20), text("Sure! Summarizing now.")],
    ["u7", hoursAgo(3), { voice: { duration: 67, waveform: waveform(11) } }],
  ]),
  c8: thread("c8", [
    ["u4", at(3, 16, 0), text("Could you review the API rate limit proposal?")],
    [ME, at(3, 16, 30), { file: { name: "rate-limits-review.pdf", size: 1_240_000 }, status: "delivered" }],
  ]),
  c9: thread("c9", [
    ["u10", at(16, 10, 0), text("Closed the Northwind deal 🎉")],
    [ME, at(16, 10, 5), text("Huge! Congrats Lucas 🥳", { reactions: [{ emoji: "🙏", userIds: ["u10"] }] })],
  ]),
  c10: thread("c10", [
    ["u6", at(21, 15, 0), text("Monthly report is ready in the analytics folder.")],
    [ME, at(21, 15, 10), text("Thanks Mason!")],
  ]),
  c11: thread("c11", [
    ["u8", at(9, 12, 0), text("Want to sign up for our premium newsletter? 📬")],
  ]),
};

export const INITIAL_TYPING: Record<string, string[]> = { c4: ["u2"], c3: ["u11"] };

export const AMBIENT_MESSAGES: { conversationId: string; senderId: string; delay: number; text: string }[] = [
  { conversationId: "c4", senderId: "u2", delay: 6000, text: "Actually, I'll extend the existing one — less to maintain 😄" },
  { conversationId: "c3", senderId: "u11", delay: 9000, text: "Heads up: flaky e2e test on the checkout flow, investigating." },
];

export const AUTO_REPLIES = [
  "Sounds good! 👍",
  "Let me check and get back to you.",
  "Haha, love it 😄",
  "Perfect, thanks!",
  "On it — will update you in a bit.",
  "Can we sync on this tomorrow?",
  "Great idea! 💡",
  "👀 Looking now",
  "Makes sense to me.",
  "Awesome, thank you 🙏",
];

export const MOCK_DOCUMENTS: FileAttachment[] = [
  { name: "Brand-guidelines-v3.pdf", size: 4_200_000 },
  { name: "Sprint-24-notes.docx", size: 96_000 },
  { name: "Revenue-forecast.xlsx", size: 1_830_000 },
  { name: "release-assets.zip", size: 38_600_000 },
];

export const MOCK_LOCATION: LocationShare = { name: "Dubai Design District", address: "Building 7, Al Khail Rd, Dubai" };

export const MOCK_POLL: Poll = {
  question: "Team lunch on Friday?",
  options: [
    { id: "p1", label: "Sushi 🍣", votes: [] },
    { id: "p2", label: "Tacos 🌮", votes: [] },
    { id: "p3", label: "Pizza 🍕", votes: [] },
  ],
};

