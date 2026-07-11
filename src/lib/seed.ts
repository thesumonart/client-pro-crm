import type {
  Activity,
  ActivityType,
  AppNotification,
  AppSettings,
  CalendarEvent,
  ChatMessage,
  Conversation,
  CrmDocument,
  Customer,
  CustomerStatus,
  Deal,
  DealStage,
  DocumentType,
  Folder,
  Lead,
  LeadSource,
  LeadStage,
  Task,
  TaskPriority,
  TaskStatus,
  TeamMember,
  TeamRole,
  UserProfile,
} from "./types";

/* Small seeded RNG for stable-but-varied data across reloads. */
let seed = 20260710;
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const int = (min: number, max: number) =>
  Math.floor(rand() * (max - min + 1)) + min;
const id = (p: string, n: number) => `${p}_${n.toString().padStart(4, "0")}`;
const daysAgo = (d: number) =>
  new Date(Date.now() - d * 86400000).toISOString();
const daysFromNow = (d: number) =>
  new Date(Date.now() + d * 86400000).toISOString();
const chance = (p: number) => rand() < p;

const FIRST = [
  "Olivia",
  "Liam",
  "Emma",
  "Noah",
  "Ava",
  "Ethan",
  "Sophia",
  "Mason",
  "Isabella",
  "Lucas",
  "Mia",
  "Logan",
  "Amelia",
  "Jackson",
  "Harper",
  "Aiden",
  "Evelyn",
  "Elijah",
  "Abigail",
  "James",
  "Charlotte",
  "Benjamin",
  "Grace",
  "Daniel",
  "Chloe",
  "Henry",
  "Zoe",
  "Samuel",
  "Lily",
  "David",
  "Nora",
  "Marcus",
  "Priya",
  "Wei",
  "Fatima",
  "Diego",
  "Yuki",
  "Omar",
  "Ingrid",
  "Kwame",
];
const LAST = [
  "Bennett",
  "Carter",
  "Diaz",
  "Evans",
  "Foster",
  "Grant",
  "Hughes",
  "Ingram",
  "Jensen",
  "Klein",
  "Larsen",
  "Morgan",
  "Nguyen",
  "Ortega",
  "Patel",
  "Quinn",
  "Reyes",
  "Sullivan",
  "Turner",
  "Vance",
  "Walsh",
  "Xu",
  "Yates",
  "Zimmer",
  "Abbott",
  "Brooks",
  "Chen",
  "Delgado",
  "Ellison",
  "Fisher",
];
const COMPANIES = [
  "Northwind Trading",
  "Acme Logistics",
  "Vertex Labs",
  "Brightline Media",
  "Summit Foods",
  "Cobalt Systems",
  "Harborview Realty",
  "Ironwood Supply",
  "Lumen Health",
  "Meridian Bank",
  "Orbit Software",
  "Pinecrest Farms",
  "Quantum Freight",
  "Redwood Legal",
  "Silverline Retail",
  "Tidewater Marine",
  "Umbra Design",
  "Vanguard Auto",
  "Willowpark Hotels",
  "Zephyr Airlines",
  "Beacon Consulting",
  "Crestpoint Energy",
  "Dovetail Furniture",
  "Everest Outfitters",
];
const TAGS = [
  "VIP",
  "Enterprise",
  "SMB",
  "Renewal",
  "At-risk",
  "Champion",
  "Cold",
  "Warm",
  "Hot",
  "Partner",
];
const CITIES: [string, string][] = [
  ["Austin", "TX"],
  ["Denver", "CO"],
  ["Seattle", "WA"],
  ["Boston", "MA"],
  ["Chicago", "IL"],
  ["Miami", "FL"],
  ["Portland", "OR"],
  ["Nashville", "TN"],
  ["Phoenix", "AZ"],
  ["Atlanta", "GA"],
];
const JOB_TITLES = [
  "CEO",
  "CTO",
  "VP Sales",
  "Head of Ops",
  "Procurement Lead",
  "Founder",
  "Marketing Director",
  "Operations Manager",
  "IT Manager",
  "Finance Lead",
  "Purchasing Manager",
  "General Manager",
];

function fullName() {
  return `${pick(FIRST)} ${pick(LAST)}`;
}
function emailFor(name: string, company: string) {
  const [f, l] = name.toLowerCase().split(" ");
  const dom = company
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .slice(0, 10);
  return `${f}.${l}@${dom}.com`;
}
function phone() {
  return `+1 (${int(200, 989)}) ${int(200, 989)}-${int(1000, 9999)}`;
}
function pickTags() {
  const n = int(0, 3);
  const out = new Set<string>();
  for (let i = 0; i < n; i++) out.add(pick(TAGS));
  return [...out];
}

/* ------------------------------- Team ------------------------------- */
export function seedTeam(): TeamMember[] {
  const roles: TeamRole[] = [
    "owner",
    "admin",
    "manager",
    "sales-rep",
    "sales-rep",
    "sales-rep",
    "support",
    "viewer",
  ];
  const depts = [
    "Sales",
    "Sales",
    "Sales",
    "Operations",
    "Support",
    "Marketing",
  ];
  const members: TeamMember[] = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const name = fullName();
    const revenue = int(120, 980) * 1000;
    members.push({
      id: id("team", i + 1),
      name,
      email: emailFor(name, "vendorco"),
      role: roles[i] ?? "sales-rep",
      status: chance(0.85) ? "active" : chance(0.5) ? "invited" : "suspended",
      avatarColor: i % 5,
      jobTitle: pick(JOB_TITLES),
      phone: phone(),
      department: pick(depts),
      joinedAt: daysAgo(int(30, 900)),
      dealsClosed: int(4, 42),
      revenue,
      quota: int(150, 1000) * 1000,
    });
  }
  members[0].role = "owner";
  members[0].status = "active";
  return members;
}

/* ---------------------------- Customers ----------------------------- */
export function seedCustomers(team: TeamMember[]): Customer[] {
  const statuses: CustomerStatus[] = [
    "active",
    "active",
    "active",
    "inactive",
    "prospect",
    "lead",
    "churned",
  ];
  const out: Customer[] = [];
  for (let i = 0; i < 48; i++) {
    const name = fullName();
    const company = pick(COMPANIES);
    const [city, state] = pick(CITIES);
    out.push({
      id: id("cust", i + 1),
      name,
      company,
      email: emailFor(name, company),
      phone: phone(),
      status: pick(statuses),
      tags: pickTags(),
      assignedTo: chance(0.85) ? pick(team).id : null,
      avatarColor: i % 5,
      jobTitle: pick(JOB_TITLES),
      website: `www.${company
        .toLowerCase()
        .replace(/[^a-z]/g, "")
        .slice(0, 12)}.com`,
      address: {
        street: `${int(100, 9999)} ${pick(["Main", "Oak", "Pine", "Market", "Elm"])} St`,
        city,
        state,
        zip: `${int(10000, 99999)}`,
        country: "USA",
      },
      value: int(2, 240) * 1000,
      lastActivityAt: daysAgo(int(0, 40)),
      createdAt: daysAgo(int(10, 720)),
    });
  }
  return out;
}

/* ------------------------------ Leads ------------------------------- */
export function seedLeads(team: TeamMember[]): Lead[] {
  const stages: LeadStage[] = [
    "new",
    "contacted",
    "qualified",
    "proposal",
    "negotiation",
    "won",
    "lost",
  ];
  const sources: LeadSource[] = [
    "website",
    "referral",
    "social",
    "email",
    "event",
    "cold-call",
    "ads",
  ];
  const out: Lead[] = [];
  for (let i = 0; i < 34; i++) {
    const name = fullName();
    const company = pick(COMPANIES);
    const created = int(1, 90);
    out.push({
      id: id("lead", i + 1),
      name,
      company,
      email: emailFor(name, company),
      phone: phone(),
      stage: pick(stages),
      source: pick(sources),
      value: int(3, 120) * 1000,
      assignedTo: chance(0.8) ? pick(team).id : null,
      tags: pickTags(),
      avatarColor: i % 5,
      createdAt: daysAgo(created),
      updatedAt: daysAgo(int(0, created)),
    });
  }
  return out;
}

/* ------------------------------ Deals ------------------------------- */
export function seedDeals(customers: Customer[], team: TeamMember[]): Deal[] {
  const stages: DealStage[] = [
    "new",
    "contacted",
    "qualified",
    "proposal",
    "negotiation",
    "won",
    "lost",
  ];
  const probByStage: Record<DealStage, number> = {
    new: 10,
    contacted: 25,
    qualified: 45,
    proposal: 60,
    negotiation: 80,
    won: 100,
    lost: 0,
  };
  const titles = [
    "Annual license",
    "Platform upgrade",
    "Onboarding package",
    "Enterprise rollout",
    "Support contract",
    "Expansion deal",
    "Pilot program",
    "Renewal",
    "Add-on modules",
    "Consulting retainer",
  ];
  const out: Deal[] = [];
  for (let i = 0; i < 30; i++) {
    const cust = pick(customers);
    const stage = pick(stages);
    out.push({
      id: id("deal", i + 1),
      title: `${pick(titles)} — ${cust.company}`,
      customerId: cust.id,
      customerName: cust.name,
      company: cust.company,
      value: int(5, 320) * 1000,
      stage,
      probability: probByStage[stage],
      closingDate: chance(0.5) ? daysFromNow(int(2, 75)) : daysAgo(int(0, 30)),
      assignedTo: chance(0.9) ? pick(team).id : null,
      createdAt: daysAgo(int(5, 180)),
      updatedAt: daysAgo(int(0, 10)),
    });
  }
  return out;
}

/* ------------------------------ Tasks ------------------------------- */
export function seedTasks(team: TeamMember[], customers: Customer[]): Task[] {
  const statuses: TaskStatus[] = ["todo", "in-progress", "review", "done"];
  const priorities: TaskPriority[] = ["low", "medium", "high", "urgent"];
  const labels = [
    "Follow-up",
    "Call",
    "Email",
    "Demo",
    "Contract",
    "Research",
    "Proposal",
    "Internal",
  ];
  const templates = [
    "Follow up with",
    "Send proposal to",
    "Schedule demo for",
    "Prepare contract for",
    "Call",
    "Review account of",
    "Send onboarding docs to",
    "Check in with",
    "Renew contract for",
  ];
  const out: Task[] = [];
  for (let i = 0; i < 40; i++) {
    const status = pick(statuses);
    const cust = pick(customers);
    const done = status === "done";
    out.push({
      id: id("task", i + 1),
      title: `${pick(templates)} ${cust.name}`,
      description: chance(0.6)
        ? "Prepared notes and next steps captured in the account timeline."
        : undefined,
      status,
      priority: pick(priorities),
      labels: chance(0.7)
        ? [pick(labels)]
        : [pick(labels), pick(labels)].filter(
            (v, idx, a) => a.indexOf(v) === idx,
          ),
      dueDate: chance(0.85)
        ? chance(0.5)
          ? daysFromNow(int(0, 21))
          : daysAgo(int(0, 10))
        : null,
      assignedTo: chance(0.85) ? pick(team).id : null,
      relatedTo: chance(0.7)
        ? { type: "customer", id: cust.id, name: cust.name }
        : null,
      createdAt: daysAgo(int(0, 40)),
      completedAt: done ? daysAgo(int(0, 15)) : null,
    });
  }
  return out;
}

/* ------------------------------ Events ------------------------------ */
export function seedEvents(team: TeamMember[]): CalendarEvent[] {
  const types = ["meeting", "task", "follow-up", "deadline", "call"] as const;
  const titles = [
    "Discovery call",
    "Product demo",
    "Contract review",
    "Team standup",
    "Quarterly review",
    "Onboarding session",
    "Proposal deadline",
    "Follow-up call",
    "Strategy sync",
    "Client check-in",
  ];
  const out: CalendarEvent[] = [];
  for (let i = 0; i < 26; i++) {
    const offset = int(-10, 25);
    const startHour = int(8, 17);
    const start = new Date();
    start.setDate(start.getDate() + offset);
    start.setHours(startHour, chance(0.5) ? 0 : 30, 0, 0);
    const end = new Date(start.getTime() + int(1, 3) * 1800000);
    out.push({
      id: id("evt", i + 1),
      title: pick(titles),
      type: pick([...types]),
      start: start.toISOString(),
      end: end.toISOString(),
      location: chance(0.5)
        ? pick(["Zoom", "Google Meet", "Office HQ", "Client site", "Phone"])
        : undefined,
      description: chance(0.4) ? "Agenda and prep notes attached." : undefined,
      attendees: Array.from({ length: int(1, 3) }, () => pick(team).id),
      color: i % 5,
      createdAt: daysAgo(int(0, 20)),
    });
  }
  return out;
}

/* ---------------------------- Documents ----------------------------- */
export function seedFolders(): Folder[] {
  const names = [
    "Contracts",
    "Proposals",
    "Invoices",
    "Marketing",
    "Legal",
    "Reports",
  ];
  return names.map((name, i) => ({
    id: id("fold", i + 1),
    name,
    color: i % 5,
    createdAt: daysAgo(int(30, 300)),
  }));
}
export function seedDocuments(
  folders: Folder[],
  team: TeamMember[],
  customers: Customer[],
): CrmDocument[] {
  const types: DocumentType[] = [
    "pdf",
    "doc",
    "sheet",
    "image",
    "slide",
    "archive",
  ];
  const names = [
    "Q3 Contract",
    "Proposal v2",
    "Invoice 10432",
    "Pitch Deck",
    "SOW Draft",
    "Onboarding Guide",
    "Pricing Sheet",
    "NDA",
    "Case Study",
    "Renewal Terms",
    "Meeting Notes",
    "Product Roadmap",
  ];
  const ext: Record<DocumentType, string> = {
    pdf: ".pdf",
    doc: ".docx",
    sheet: ".xlsx",
    image: ".png",
    slide: ".pptx",
    archive: ".zip",
    other: ".txt",
  };
  const out: CrmDocument[] = [];
  for (let i = 0; i < 28; i++) {
    const type = pick(types);
    const cust = pick(customers);
    out.push({
      id: id("doc", i + 1),
      name: `${pick(names)}${ext[type]}`,
      type,
      folderId: chance(0.8) ? pick(folders).id : null,
      size: int(24, 8600) * 1024,
      ownerId: pick(team).id,
      sharedWith: chance(0.5) ? [pick(team).id] : [],
      relatedTo: chance(0.5)
        ? { type: "customer", id: cust.id, name: cust.company }
        : null,
      updatedAt: daysAgo(int(0, 60)),
      createdAt: daysAgo(int(5, 240)),
      starred: chance(0.2),
    });
  }
  return out;
}

/* --------------------------- Conversations -------------------------- */
export function seedConversations(team: TeamMember[]): {
  conversations: Conversation[];
  messages: ChatMessage[];
} {
  const conversations: Conversation[] = [];
  const messages: ChatMessage[] = [];
  const snippets = [
    "Can you send over the latest deck?",
    "Just closed the Northwind deal 🎉",
    "Are we still on for 2pm?",
    "I'll follow up with them today.",
    "Thanks, that works for me.",
    "Let me check and get back to you.",
    "The client wants a revised quote.",
    "Great work on the demo!",
    "Pushed the contract to their legal team.",
    "Can we sync tomorrow morning?",
  ];
  team.slice(1, 7).forEach((m, i) => {
    const convId = id("conv", i + 1);
    const msgCount = int(4, 9);
    let last = "";
    let lastAt = "";
    for (let j = 0; j < msgCount; j++) {
      const mine = chance(0.5);
      const at = daysAgo(int(0, 6) + (msgCount - j) * 0.05);
      last = pick(snippets);
      lastAt = at;
      messages.push({
        id: id(`msg${i}`, j + 1),
        conversationId: convId,
        senderId: mine ? "me" : m.id,
        body: last,
        createdAt: at,
        read: j < msgCount - 1,
      });
    }
    conversations.push({
      id: convId,
      participantId: m.id,
      lastMessage: last,
      lastMessageAt: lastAt,
      unread: chance(0.4) ? int(1, 3) : 0,
    });
  });
  return { conversations, messages };
}

/* --------------------------- Notifications -------------------------- */
export function seedNotifications(team: TeamMember[]): AppNotification[] {
  const items: Omit<AppNotification, "id" | "createdAt" | "read">[] = [
    {
      category: "deal",
      title: "Deal moved to Negotiation",
      body: "Enterprise rollout — Vertex Labs advanced a stage.",
    },
    {
      category: "mention",
      title: "You were mentioned",
      body: `${team[2]?.name} mentioned you in a note on Acme Logistics.`,
      actorId: team[2]?.id,
    },
    {
      category: "task",
      title: "Task due today",
      body: "Send proposal to Olivia Bennett is due today.",
    },
    {
      category: "system",
      title: "Weekly report ready",
      body: "Your sales performance summary for this week is available.",
    },
    {
      category: "message",
      title: "New message",
      body: `${team[3]?.name} sent you a message.`,
      actorId: team[3]?.id,
    },
    {
      category: "deal",
      title: "Deal won 🎉",
      body: "Annual license — Summit Foods marked as Won ($84,000).",
    },
    {
      category: "task",
      title: "Task assigned to you",
      body: "Prepare contract for Meridian Bank.",
    },
    {
      category: "system",
      title: "Storage almost full",
      body: "You've used 82% of your document storage.",
    },
    {
      category: "mention",
      title: "Comment reply",
      body: `${team[4]?.name} replied to your comment.`,
      actorId: team[4]?.id,
    },
    {
      category: "message",
      title: "New message",
      body: `${team[5]?.name} sent you a message.`,
      actorId: team[5]?.id,
    },
  ];
  return items.map((n, i) => ({
    ...n,
    id: id("notif", i + 1),
    read: chance(0.4),
    createdAt: daysAgo(i * 0.4 + rand()),
  }));
}

/* ---------------------------- Activities ---------------------------- */
export function seedActivities(
  team: TeamMember[],
  customers: Customer[],
  deals: Deal[],
): Activity[] {
  const types: ActivityType[] = [
    "deal.created",
    "deal.won",
    "deal.stage",
    "customer.created",
    "customer.note",
    "lead.created",
    "lead.converted",
    "task.completed",
    "email.sent",
    "call.logged",
    "meeting.scheduled",
  ];
  const out: Activity[] = [];
  for (let i = 0; i < 24; i++) {
    const t = pick(types);
    const actor = pick(team);
    const cust = pick(customers);
    const deal = pick(deals);
    const map: Record<
      ActivityType,
      { title: string; entity?: Activity["entity"] }
    > = {
      "deal.created": {
        title: `created deal “${deal.title}”`,
        entity: { type: "deal", id: deal.id, name: deal.title },
      },
      "deal.won": {
        title: `won deal “${deal.title}”`,
        entity: { type: "deal", id: deal.id, name: deal.title },
      },
      "deal.stage": {
        title: `moved “${deal.title}” to ${deal.stage}`,
        entity: { type: "deal", id: deal.id, name: deal.title },
      },
      "customer.created": {
        title: `added customer ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "customer.updated": {
        title: `updated ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "customer.note": {
        title: `left a note on ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "lead.created": { title: "captured a new lead" },
      "lead.converted": {
        title: `converted a lead to ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "task.created": { title: "created a task" },
      "task.completed": { title: "completed a task" },
      "email.sent": {
        title: `emailed ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "call.logged": {
        title: `logged a call with ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
      "meeting.scheduled": {
        title: `scheduled a meeting with ${cust.name}`,
        entity: { type: "customer", id: cust.id, name: cust.name },
      },
    };
    out.push({
      id: id("act", i + 1),
      type: t,
      actorId: actor.id,
      title: map[t].title,
      entity: map[t].entity,
      createdAt: daysAgo(i * 0.3 + rand()),
    });
  }
  return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

/* ----------------------------- Settings ----------------------------- */
export function seedSettings(): AppSettings {
  return {
    general: {
      companyName: "VendorCo",
      timezone: "America/New_York",
      dateFormat: "MMM D, YYYY",
      currency: "USD",
    },
    notifications: {
      emailDigest: true,
      dealUpdates: true,
      taskReminders: true,
      mentions: true,
      productNews: false,
    },
    appearance: { density: "comfortable", sidebarCollapsed: false },
    language: "en",
  };
}

export function seedProfile(team: TeamMember[]): UserProfile {
  const owner = team[0];
  return {
    id: owner.id,
    name: owner.name,
    email: "salman@vendorco.com",
    jobTitle: "Founder & CEO",
    phone: owner.phone ?? phone(),
    bio: "Running day-to-day operations at VendorCo. Focused on customer relationships and closing deals.",
    avatarColor: 0,
    location: "Austin, TX",
  };
}
