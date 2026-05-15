import { useSyncExternalStore } from "react";
import type { Claim, Item, Notification, User } from "./types";
import { SEED_ITEMS, USERS } from "./seed";

const KEY = "campus-catch-state-v1";
const AUTH_KEY = "campus-catch-google-auth-v1";

interface State {
  currentUserId: string | null;
  authUser: User | null;
  items: Item[];
  claims: Claim[];
  notifications: Notification[];
  swiped: Record<string, "left" | "right">; // by userId+itemId
}

type PersistedState = Omit<State, "currentUserId" | "authUser">;

function initial(): State {
  return {
    currentUserId: null,
    authUser: null,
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
    if (raw) {
      const saved = JSON.parse(raw) as Partial<PersistedState>;
      state = {
        ...initial(),
        items: saved.items || SEED_ITEMS,
        claims: saved.claims || [],
        notifications: saved.notifications || [],
        swiped: saved.swiped || {},
        currentUserId: null,
        authUser: null,
      };
    }
  } catch {
    // Ignore malformed prototype state and fall back to seed data.
  }
  try {
    const rawAuth = localStorage.getItem(AUTH_KEY);
    if (rawAuth) {
      const authUser = JSON.parse(rawAuth) as User;
      state = { ...state, authUser, currentUserId: authUser.id };
    }
  } catch {
    // Ignore malformed local Google auth and show the sign-in screen.
  }
}

const PALETTE = [
  "var(--coral)",
  "var(--sky)",
  "var(--mint)",
  "var(--purple)",
  "var(--lavender)",
  "var(--pink)",
  "var(--sun)",
];
function colorFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    const { items, claims, notifications, swiped } = state;
    localStorage.setItem(KEY, JSON.stringify({ items, claims, notifications, swiped }));
  } catch {
    // localStorage can be full when users upload large prototype photos.
  }
}

function persistAuth(user: User | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    else localStorage.removeItem(AUTH_KEY);
  } catch {
    // If auth persistence fails, the current in-memory session still works.
  }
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

function getSnapshot() {
  return state;
}
function getServerSnapshot() {
  return state;
}

export function useStore<T>(selector: (s: State) => T): T {
  load();
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return selector(s);
}

export const store = {
  get state() {
    load();
    return state;
  },
  users: USERS,

  getUser(id: string | null): User | null {
    if (!id) return null;
    if (state.authUser && state.authUser.id === id) return state.authUser;
    return USERS.find((u) => u.id === id) || null;
  },

  signInWithGoogleProfile(profile: {
    sub: string;
    name?: string;
    email?: string;
    picture?: string;
  }) {
    const id = `google:${profile.sub}`;
    const email = profile.email || "";
    const user: User = {
      id,
      name: profile.name?.trim() || email.split("@")[0] || "Student",
      email,
      role: "student",
      avatarColor: colorFor(id),
      avatarUrl: profile.picture,
    };
    persistAuth(user);
    set((s) => ({ ...s, authUser: user, currentUserId: user.id }));
  },

  logout() {
    persistAuth(null);
    set((s) => ({ ...s, currentUserId: null, authUser: null }));
  },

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
      items: s.items.map((it) =>
        it.id === claim.itemId ? { ...it, status: "claim_requested" } : it,
      ),
      notifications: [
        {
          id: crypto.randomUUID(),
          text: `${claim.claimantName} claimed your item. Check their hidden detail before confirming.`,
          ts: Date.now(),
          channel: "whatsapp",
        },
        ...s.notifications,
      ],
    }));
  },

  sendChat(claimId: string, fromUser: User, text: string) {
    set((s) => ({
      ...s,
      claims: s.claims.map((c) =>
        c.id === claimId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: crypto.randomUUID(),
                  fromId: fromUser.id,
                  fromName: fromUser.name,
                  text,
                  ts: Date.now(),
                },
              ],
            }
          : c,
      ),
    }));
  },

  setClaimStatus(claimId: string, status: Claim["status"]) {
    set((s) => {
      const claim = s.claims.find((c) => c.id === claimId);
      if (!claim) return s;
      let items = s.items;
      if (status === "accepted") {
        items = s.items.map((it) => (it.id === claim.itemId ? { ...it, status: "reunited" } : it));
      } else if (status === "rejected") {
        const hasOtherOpenClaim = s.claims.some(
          (c) => c.id !== claimId && c.itemId === claim.itemId && c.status !== "rejected",
        );
        items = s.items.map((it) =>
          it.id === claim.itemId && it.status === "claim_requested" && !hasOtherOpenClaim
            ? { ...it, status: "open" }
            : it,
        );
      } else if (status === "more_proof") {
        items = s.items.map((it) =>
          it.id === claim.itemId ? { ...it, status: "more_proof" } : it,
        );
      }
      const notif: Notification = {
        id: crypto.randomUUID(),
        text:
          status === "accepted"
            ? "Your claim was accepted. Handover can now be coordinated in chat."
            : status === "rejected"
              ? "Your claim was rejected."
              : "More proof requested for your claim.",
        ts: Date.now(),
        channel: status === "accepted" ? "whatsapp" : "app",
      };
      return {
        ...s,
        claims: s.claims.map((c) => {
          if (c.id === claimId) return { ...c, status };
          if (status === "accepted" && c.itemId === claim.itemId && c.status !== "rejected") {
            return { ...c, status: "rejected" };
          }
          return c;
        }),
        items,
        notifications: [notif, ...s.notifications],
      };
    });
  },

  addNotification(text: string) {
    set((s) => ({
      ...s,
      notifications: [
        { id: crypto.randomUUID(), text, ts: Date.now(), channel: "email" },
        ...s.notifications,
      ],
    }));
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
