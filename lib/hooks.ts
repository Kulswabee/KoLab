"use client";

import { useEffect, useState } from "react";
import {
  activeCampaignOf,
  findAdmin,
  findCompany,
  findCreator,
  isBusy,
  useStore,
} from "./store";
import type { Admin, Campaign, Company, Creator } from "./types";

/** The store is persisted, so screens wait for hydration before reading it. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return useStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}

export type Role = "company" | "creator" | "kolab" | null;

export interface Me {
  id: string | null;
  role: Role;
  creator: Creator | null;
  company: Company | null;
  admin: Admin | null;
  name: string;
  initials: string;
  color: string;
  verified: boolean;
  /** Creators only. */
  campaign: Campaign | null;
  busy: boolean;
  unread: number;
}

export function useMe(): Me {
  const db = useStore((s) => s.db);
  const userId = useStore((s) => s.session.userId);

  const creator = findCreator(db, userId) ?? null;
  const company = creator ? null : (findCompany(db, userId) ?? null);
  const admin = creator || company ? null : (findAdmin(db, userId) ?? null);
  const account = creator ?? company ?? admin;
  const id = account ? userId : null;

  return {
    id,
    role: creator ? "creator" : company ? "company" : admin ? "kolab" : null,
    creator,
    company,
    admin,
    name: account?.name ?? "",
    initials: account?.initials ?? "",
    color: account?.color ?? "#91B2DD",
    verified: admin ? true : (creator ?? company)?.verified === "verified",
    campaign: creator ? (activeCampaignOf(db, creator.id) ?? null) : null,
    busy: creator ? isBusy(db, creator.id) : false,
    unread: id ? db.notifications.filter((n) => n.to === id && !n.read).length : 0,
  };
}
