"use client";

import * as React from "react";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { Customer, TeamMember } from "@/lib/types";

/** Reactive map of team members keyed by id, for assignee lookups. */
export function useTeamMap() {
  const { data } = useCollection<TeamMember>(KEYS.team);
  return React.useMemo(() => {
    const map = new Map<string, TeamMember>();
    for (const m of data) map.set(m.id, m);
    return map;
  }, [data]);
}

export function useCustomerMap() {
  const { data } = useCollection<Customer>(KEYS.customers);
  return React.useMemo(() => {
    const map = new Map<string, Customer>();
    for (const c of data) map.set(c.id, c);
    return map;
  }, [data]);
}
