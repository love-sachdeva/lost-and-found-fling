import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Plus, Search, RotateCcw, LogOut, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import confetti from "canvas-confetti";

import { Background } from "@/components/cc/Background";
import { SwipeCard } from "@/components/cc/SwipeCard";
import { PostItemSheet } from "@/components/cc/PostItemSheet";
import { ClaimSheet } from "@/components/cc/ClaimSheet";
import { ChatDrawer } from "@/components/cc/ChatDrawer";
import { NotificationsDrawer, ProfileDrawer, ChatsDrawer } from "@/components/cc/Drawers";
import { store, useStore } from "@/lib/cc/store";
import { bestMatchFor, matchLabel } from "@/lib/cc/matching";
import type { Claim, Item } from "@/lib/cc/types";

export const Route = createFileRoute("/app")({ component: MainApp });

export function MainApp() {
  const navigate = useNavigate();
  const currentUserId = useStore((s) => s.currentUserId);
  const items = useStore((s) => s.items);
  const claims = useStore((s) => s.claims);
  const swiped = useStore((s) => s.swiped);
  const notifications = useStore((s) => s.notifications);

  const [tab, setTab] = useState<"lost" | "found">("lost");
  const [search, setSearch] = useState("");
  const [showPost, setShowPost] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showChats, setShowChats] = useState(false);
  const [claimItem, setClaimItem] = useState<Item | null>(null);
  const [chatClaim, setChatClaim] = useState<Claim | null>(null);
  const [chatItem, setChatItem] = useState<Item | null>(null);
  const [matchPopup, setMatchPopup] = useState<{ item: Item; score: number } | null>(null);

  useEffect(() => {
    if (!currentUserId) navigate({ to: "/" });
  }, [currentUserId, navigate]);

  const authUser = useStore((s) => s.authUser);
  const user =
    authUser && authUser.id === currentUserId
      ? authUser
      : store.users.find((u) => u.id === currentUserId) || null;

  const claimCounts = useMemo(() => {
    const m: Record<string, number> = {};
    claims.forEach((c) => {
      m[c.itemId] = (m[c.itemId] || 0) + 1;
    });
    return m;
  }, [claims]);

  const deck = useMemo(() => {
    if (!user) return [] as Array<{ item: Item; score?: number; label?: string | null }>;
    const filtered = items
      .filter((it) => it.type === tab)
      .filter((it) => it.status !== "reunited" && it.status !== "rejected")
      .filter((it) => !swiped[`${user.id}:${it.id}`])
      .filter((it) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return [it.title, it.description, it.location, it.category, it.color, ...it.tags]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });

    // try to find a counterpart match for each card based on user's own posts
    const myPosts = items.filter((i) => i.posterId === user.id);
    return filtered
      .map((it) => {
        let score: number | undefined;
        let label: string | null | undefined;
        const counterpart = myPosts.find((m) => m.type !== it.type);
        if (counterpart) {
          const m = bestMatchFor(it, [counterpart]);
          if (m) {
            score = m.score;
            label = matchLabel(m.score);
          }
        }
        // also surface universal match score by checking against all opposing posts
        if (!score) {
          const m = bestMatchFor(it, items);
          if (m && m.score >= 65) {
            score = m.score;
            label = matchLabel(m.score);
          }
        }
        return { item: it, score, label };
      })
      .sort((a, b) => {
        const aOwn = a.item.posterId === user.id;
        const bOwn = b.item.posterId === user.id;
        if (aOwn !== bOwn) return aOwn ? -1 : 1;
        return (b.score || 0) - (a.score || 0);
      });
  }, [items, tab, swiped, search, user]);

  if (!user) return null;

  function onSwipe(item: Item, dir: "left" | "right", score?: number) {
    if (!user) return;
    if (item.posterId === user.id) {
      if (dir === "right") {
        toast.info("This is your post. Others can claim it from their feed.");
        return;
      }
      store.swipe(user.id, item.id, dir);
      return;
    }
    store.swipe(user.id, item.id, dir);
    if (dir === "right") {
      setClaimItem(item);
      // matchScore passed via closure
      (item as Item & { _score?: number })._score = score;
    }
  }

  function openChatForClaim(claim: Claim, item: Item) {
    setChatClaim(claim);
    setChatItem(item);
  }

  const liveClaim = chatClaim ? claims.find((c) => c.id === chatClaim.id) || null : null;

  const unread = notifications.filter((n) => !n.read).length;
  const myChatsCount = claims.filter((c) => {
    const it = items.find((i) => i.id === c.itemId);
    return it && (c.claimantId === user.id || it.posterId === user.id);
  }).length;

  return (
    <div className="relative min-h-screen flex flex-col">
      <Background />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/60 border-b border-white/40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1">
            <div
              className="text-xl font-black"
              style={{
                background: "linear-gradient(135deg, var(--coral), var(--purple))",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              Campus Catch
            </div>
            <div className="text-[10px] text-muted-foreground -mt-0.5">Khoya kya? Catch karwa!</div>
          </div>
          <button
            onClick={() => {
              setShowNotifs(true);
              store.markNotificationsRead();
            }}
            className="relative w-10 h-10 rounded-full bg-white shadow flex items-center justify-center"
          >
            <Bell className="w-4 h-4" />
            {unread > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                style={{ background: "var(--coral)" }}
              >
                {unread}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowChats(true)}
            className="relative w-10 h-10 rounded-full bg-white shadow flex items-center justify-center"
            aria-label="Chats"
          >
            <MessageCircle className="w-4 h-4" />
            {myChatsCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                style={{ background: "var(--purple)" }}
              >
                {myChatsCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowProfile(true)}
            className="w-10 h-10 rounded-full text-white font-bold flex items-center justify-center shadow"
            style={{ background: user.avatarColor }}
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              user.name[0]
            )}
          </button>
        </div>

        <div className="max-w-md mx-auto px-4 pb-3 flex items-center gap-2">
          <div className="flex bg-white rounded-full p-1 shadow-sm">
            <TabBtn active={tab === "lost"} onClick={() => setTab("lost")} color="var(--coral)">
              Lost
            </TabBtn>
            <TabBtn active={tab === "found"} onClick={() => setTab("found")} color="var(--mint)">
              Found
            </TabBtn>
          </div>
          <div className="flex-1 flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blue bottle, wallet, ID card…"
              className="flex-1 bg-transparent outline-none text-sm"
            />
          </div>
        </div>
      </header>

      {/* Card stack */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col">
        <div className="relative w-full" style={{ height: "min(640px, 75vh)" }}>
          {deck.length === 0 ? (
            <EmptyDeck onReset={() => store.resetSwipes(user.id)} />
          ) : (
            <AnimatePresence>
              {deck
                .slice(0, 3)
                .reverse()
                .map((entry, idx, arr) => {
                  const stackIndex = arr.length - 1 - idx;
                  return (
                    <SwipeCard
                      key={entry.item.id}
                      item={entry.item}
                      matchScore={entry.score}
                      matchLabel={entry.label || undefined}
                      claimCount={claimCounts[entry.item.id]}
                      isOwn={entry.item.posterId === user.id}
                      isTop={stackIndex === 0}
                      index={stackIndex}
                      onSwipe={(dir) => onSwipe(entry.item, dir, entry.score)}
                      onChat={() => onSwipe(entry.item, "right", entry.score)}
                    />
                  );
                })}
            </AnimatePresence>
          )}
        </div>

        <div className="flex justify-center mt-4">
          <button
            onClick={() => setShowPost(true)}
            className="px-5 py-3 rounded-full text-white font-bold shadow-xl flex items-center gap-2 active:scale-95 transition"
            style={{ background: "linear-gradient(135deg, var(--coral), var(--purple))" }}
          >
            <Plus className="w-4 h-4" /> Post Item
          </button>
        </div>

        <div className="text-center mt-3 text-[10px] text-muted-foreground space-x-2">
          <button
            onClick={() => store.resetSwipes(user.id)}
            className="inline-flex items-center gap-1 underline"
          >
            <RotateCcw className="w-3 h-3" /> reset swipes
          </button>
          <button
            onClick={() => {
              store.logout();
              navigate({ to: "/" });
            }}
            className="inline-flex items-center gap-1 underline"
          >
            <LogOut className="w-3 h-3" /> logout
          </button>
        </div>
      </main>

      {/* Sheets / Drawers */}
      <PostItemSheet
        open={showPost}
        onClose={() => setShowPost(false)}
        user={user}
        onPosted={(item, match) => {
          toast.success("Posted! Looking for matches…");
          setTab(item.type);
          setSearch("");
          store.resetSwipes(user.id);
          if (match) {
            const cp = items.find((i) => i.id === match.item.id) || match.item;
            setMatchPopup({ item: cp, score: match.score });
          }
        }}
      />

      <ClaimSheet
        open={!!claimItem}
        onClose={() => setClaimItem(null)}
        item={claimItem}
        user={user}
        matchScore={(claimItem as (Item & { _score?: number }) | null)?._score}
        onSent={(claim) => {
          toast.success("Claim sent. Chat opened.");
          if (claimItem) {
            setChatClaim(claim);
            setChatItem(claimItem);
          }
        }}
      />

      <ChatDrawer
        open={!!chatClaim}
        onClose={() => {
          setChatClaim(null);
          setChatItem(null);
        }}
        claim={liveClaim}
        item={chatItem}
        user={user}
      />

      <NotificationsDrawer open={showNotifs} onClose={() => setShowNotifs(false)} />
      <ChatsDrawer
        open={showChats}
        onClose={() => setShowChats(false)}
        user={user}
        onOpenChat={(claim, item) => {
          setChatClaim(claim);
          setChatItem(item);
        }}
      />
      <ProfileDrawer
        open={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
        onOpenChat={(claim, item) => {
          setChatClaim(claim);
          setChatItem(item);
        }}
      />

      <MatchPopup
        popup={matchPopup}
        onClose={() => setMatchPopup(null)}
        onView={() => {
          if (!matchPopup) return;
          setTab(matchPopup.item.type);
          setMatchPopup(null);
        }}
      />
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean;
  onClick: () => void;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-bold transition ${active ? "text-white shadow" : "text-foreground/70"}`}
      style={active ? { background: color } : {}}
    >
      {children}
    </button>
  );
}

function EmptyDeck({ onReset }: { onReset: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 rounded-3xl bg-white/70 backdrop-blur shadow-inner">
      <div className="text-6xl mb-3">🎉</div>
      <div className="text-lg font-bold">You're all caught up!</div>
      <div className="text-sm text-muted-foreground mb-4">
        No more cards in this stack. Try the other tab, post an item, or reset.
      </div>
      <button
        onClick={onReset}
        className="px-4 py-2 rounded-full bg-foreground text-background text-sm font-semibold flex items-center gap-1"
      >
        <RotateCcw className="w-3 h-3" /> Reset swipes
      </button>
    </div>
  );
}

function MatchPopup({
  popup,
  onClose,
  onView,
}: {
  popup: { item: Item; score: number } | null;
  onClose: () => void;
  onView: () => void;
}) {
  useEffect(() => {
    if (popup) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.4 },
        colors: ["#ff6b6b", "#4ecdc4", "#a78bfa"],
      });
    }
  }, [popup]);
  return (
    <AnimatePresence>
      {popup && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.6, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: "spring", stiffness: 250, damping: 18 }}
            className="bg-card rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-5xl mb-2">🎯</div>
            <div className="text-2xl font-extrabold">Possible Catch Found!</div>
            <div className="text-sm text-muted-foreground mt-1">
              "{popup.item.title}" · match {popup.score}/100
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-2xl bg-muted font-semibold"
              >
                Later
              </button>
              <button
                onClick={onView}
                className="flex-1 py-2.5 rounded-2xl text-white font-bold"
                style={{ background: "linear-gradient(135deg, var(--coral), var(--purple))" }}
              >
                View it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
