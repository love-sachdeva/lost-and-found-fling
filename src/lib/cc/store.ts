import { useSyncExternalStore } from "react";
import type { Claim, Item, Notification, User } from "./types";
import { SEED_ITEMS, USERS } from "./seed";

const KEY = "campus-catch-state-v1";

interface State {
  currentUserId: string | null;
  items: Item[];
  claims: Claim[];
  notifications: Notification[];
  swiped: Record<string, "left" | "right">; // by userId+itemId
}

function initial(): State {
  return {
    currentUserId: null,
    items: SEED_ITEMS,
    claims: [],
    notifications: [],
    swiped: {},
  };
}

let state: State = initial();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...initial(), ...JSON.parse(raw) };
  } catch {}
}

function persist() {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

function set(updater: (s: State) => State) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() { return state; }
function getServerSnapshot() { return state; }

export function useStore<T>(selector: (s: State) => T): T {
  load();
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return selector(s);
}

export const store = {
  get state() { load(); return state; },
  users: USERS,

  login(userId: string) {
    set((s) => ({ ...s, currentUserId: userId }));
  },
  logout() { set((s) => ({ ...s, currentUserId: null })); },
  switchUser(userId: string) { set((s) => ({ ...s, currentUserId: userId })); },

  addItem(item: Item) {
    set((s) => ({ ...s, items: [item, ...s.items] }));
  },

  swipe(userId: string, itemId: string, dir: "left" | "right") {
    set((s) => ({ ...s, swiped: { ...s.swiped, [`${userId}:${itemId}`]: dir } }));
  },

  resetSwipes(userId: string) {
    set((s) => {
      const copy: typeof s.swiped = {};
      for (const k of Object.keys(s.swiped)) {
        if (!k.startsWith(userId + ":")) copy[k] = s.swiped[k];
      }
      return { ...s, swiped: copy };
    });
  },

  addClaim(claim: Claim) {
    set((s) => ({
      ...s,
      claims: [claim, ...s.claims],
      items: s.items.map((it) => it.id === claim.itemId ? { ...it, status: "claim_requested" } : it),
      notifications: [
        { id: crypto.randomUUID(), text: `${claim.claimantName} claimed your item.`, ts: Date.now() },
        ...s.notifications,
      ],
    }));
  },

  sendChat(claimId: string, fromUser: User, text: string) {
    set((s) => ({
      ...s,
      claims: s.claims.map((c) => c.id === claimId ? {
        ...c,
        messages: [...c.messages, { id: crypto.randomUUID(), fromId: fromUser.id, fromName: fromUser.name, text, ts: Date.now() }],
      } : c),
    }));
  },

  setClaimStatus(claimId: string, status: Claim["status"]) {
    set((s) => {
      const claim = s.claims.find((c) => c.id === claimId);
      if (!claim) return s;
      let items = s.items;
      if (status === "accepted") {
        items = s.items.map((it) => it.id === claim.itemId ? { ...it, status: "reunited" } : it);
      } else if (status === "rejected") {
        items = s.items.map((it) => it.id === claim.itemId && it.status === "claim_requested" ? { ...it, status: "open" } : it);
      } else if (status === "more_proof") {
        items = s.items.map((it) => it.id === claim.itemId ? { ...it, status: "more_proof" } : it);
      }
      const notif: Notification = {
        id: crypto.randomUUID(),
        text: status === "accepted" ? "Your claim was accepted 🎉" :
              status === "rejected" ? "Your claim was rejected." :
              "More proof requested for your claim.",
        ts: Date.now(),
      };
      return {
        ...s,
        claims: s.claims.map((c) => c.id === claimId ? { ...c, status } : c),
        items,
        notifications: [notif, ...s.notifications],
      };
    });
  },

  addNotification(text: string) {
    set((s) => ({ ...s, notifications: [{ id: crypto.randomUUID(), text, ts: Date.now() }, ...s.notifications] }));
  },

  markNotificationsRead() {
    set((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
  },

  resetAll() {
    state = initial();
    persist();
    listeners.forEach((l) => l());
  },
};