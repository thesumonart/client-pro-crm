/** Shared domain models for the CRM. All records are normalized with ids. */

export type ID = string;

export type CustomerStatus =
  | "active"
  | "inactive"
  | "lead"
  | "churned"
  | "prospect";

export interface Customer {
  id: ID;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  tags: string[];
  assignedTo: ID | null; // team member id
  avatarColor: number;
  jobTitle?: string;
  website?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  value: number; // lifetime value
  lastActivityAt: string; // ISO
  createdAt: string; // ISO
  archived?: boolean;
}

export type LeadStage =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export type LeadSource =
  | "website"
  | "referral"
  | "social"
  | "email"
  | "event"
  | "cold-call"
  | "ads";

export interface Lead {
  id: ID;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: LeadStage;
  source: LeadSource;
  value: number;
  assignedTo: ID | null;
  tags: string[];
  avatarColor: number;
  createdAt: string;
  updatedAt: string;
  archived?: boolean;
  notes?: string;
}

export type DealStage =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export interface Deal {
  id: ID;
  title: string;
  customerId: ID | null;
  customerName: string;
  company: string;
  value: number;
  stage: DealStage;
  probability: number; // 0-100
  closingDate: string; // ISO
  assignedTo: ID | null;
  createdAt: string;
  updatedAt: string;
  archived?: boolean;
}

export type TaskStatus = "todo" | "in-progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: ID;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: string[];
  dueDate: string | null; // ISO
  assignedTo: ID | null;
  relatedTo?: {
    type: "customer" | "deal" | "lead";
    id: ID;
    name: string;
  } | null;
  createdAt: string;
  completedAt?: string | null;
  archived?: boolean;
}

export type EventType = "meeting" | "task" | "follow-up" | "deadline" | "call";

export interface CalendarEvent {
  id: ID;
  title: string;
  type: EventType;
  start: string; // ISO
  end: string; // ISO
  allDay?: boolean;
  location?: string;
  description?: string;
  attendees: ID[];
  color: number;
  createdAt: string;
}

export type TeamRole =
  | "owner"
  | "admin"
  | "manager"
  | "sales-rep"
  | "support"
  | "viewer";
export type TeamStatus = "active" | "invited" | "suspended";

export interface TeamMember {
  id: ID;
  name: string;
  email: string;
  role: TeamRole;
  status: TeamStatus;
  avatarColor: number;
  jobTitle: string;
  phone?: string;
  department?: string;
  joinedAt: string;
  // Rolled-up performance metrics (mock)
  dealsClosed: number;
  revenue: number;
  quota: number;
}

export type ActivityType =
  | "customer.created"
  | "customer.updated"
  | "customer.note"
  | "deal.created"
  | "deal.won"
  | "deal.stage"
  | "lead.created"
  | "lead.converted"
  | "task.created"
  | "task.completed"
  | "email.sent"
  | "call.logged"
  | "meeting.scheduled";

export interface Activity {
  id: ID;
  type: ActivityType;
  actorId: ID | null; // team member
  title: string;
  description?: string;
  entity?: {
    type: "customer" | "deal" | "lead" | "task";
    id: ID;
    name: string;
  };
  createdAt: string;
}

export interface Note {
  id: ID;
  entityType: "customer" | "deal" | "lead";
  entityId: ID;
  authorId: ID | null;
  body: string;
  createdAt: string;
}

export type DocumentType =
  | "pdf"
  | "doc"
  | "sheet"
  | "image"
  | "slide"
  | "archive"
  | "other";

export interface CrmDocument {
  id: ID;
  name: string;
  type: DocumentType;
  folderId: ID | null;
  size: number; // bytes
  ownerId: ID | null;
  sharedWith: ID[];
  relatedTo?: { type: "customer" | "deal"; id: ID; name: string } | null;
  updatedAt: string;
  createdAt: string;
  starred?: boolean;
}

export interface Folder {
  id: ID;
  name: string;
  color: number;
  createdAt: string;
}

export interface Conversation {
  id: ID;
  participantId: ID; // the other person (team member)
  lastMessage: string;
  lastMessageAt: string;
  unread: number;
  archived?: boolean;
}

export interface ChatMessage {
  id: ID;
  conversationId: ID;
  senderId: ID | "me";
  body: string;
  createdAt: string;
  read: boolean;
}

export type NotificationCategory =
  | "mention"
  | "system"
  | "deal"
  | "task"
  | "message";

export interface AppNotification {
  id: ID;
  category: NotificationCategory;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  actorId?: ID | null;
  href?: string;
}

export interface AppSettings {
  general: {
    companyName: string;
    timezone: string;
    dateFormat: string;
    currency: string;
  };
  notifications: {
    emailDigest: boolean;
    dealUpdates: boolean;
    taskReminders: boolean;
    mentions: boolean;
    productNews: boolean;
  };
  appearance: {
    density: "comfortable" | "compact";
    sidebarCollapsed: boolean;
  };
  language: string;
}

export interface UserProfile {
  id: ID;
  name: string;
  email: string;
  jobTitle: string;
  phone: string;
  bio: string;
  avatarColor: number;
  location: string;
}
