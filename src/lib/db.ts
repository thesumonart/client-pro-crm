import {
  seedActivities,
  seedConversations,
  seedCustomers,
  seedDeals,
  seedDocuments,
  seedEvents,
  seedFolders,
  seedLeads,
  seedNotifications,
  seedProfile,
  seedSettings,
  seedTasks,
  seedTeam,
} from "./seed";
import { getItem, getParsedItem, KEYS, setParsedItem } from "./storage";

/**
 * Idempotently seed localStorage the first time the app runs in a browser.
 * All entities share a consistent web of ids (customers ↔ deals ↔ team, etc.).
 */
export function ensureSeeded(force = false): void {
  if (typeof window === "undefined") return;
  if (!force && getItem(KEYS.seeded)) return;

  const team = seedTeam();
  const customers = seedCustomers(team);
  const leads = seedLeads(team);
  const deals = seedDeals(customers, team);
  const tasks = seedTasks(team, customers);
  const events = seedEvents(team);
  const folders = seedFolders();
  const documents = seedDocuments(folders, team, customers);
  const { conversations, messages } = seedConversations(team);
  const notifications = seedNotifications(team);
  const activities = seedActivities(team, customers, deals);
  const settings = seedSettings();
  const profile = seedProfile(team);

  setParsedItem(KEYS.team, team);
  setParsedItem(KEYS.customers, customers);
  setParsedItem(KEYS.leads, leads);
  setParsedItem(KEYS.deals, deals);
  setParsedItem(KEYS.tasks, tasks);
  setParsedItem(KEYS.events, events);
  setParsedItem(KEYS.folders, folders);
  setParsedItem(KEYS.documents, documents);
  setParsedItem(KEYS.conversations, conversations);
  setParsedItem(KEYS.messages, messages);
  setParsedItem(KEYS.notifications, notifications);
  setParsedItem(KEYS.activities, activities);
  setParsedItem(KEYS.notes, []);
  setParsedItem(KEYS.settings, settings);
  setParsedItem(KEYS.profile, profile);
  setParsedItem(KEYS.recentSearches, []);
  setParsedItem(KEYS.seeded, new Date().toISOString());
}

/** Reset everything back to a fresh seeded state. */
export function resetData(): void {
  ensureSeeded(true);
}

/** Convenience typed readers (non-reactive; prefer hooks in components). */
export function read<T>(key: string, fallback: T): T {
  return getParsedItem<T>(key, fallback);
}
