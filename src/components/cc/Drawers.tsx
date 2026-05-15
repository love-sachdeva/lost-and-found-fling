import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useStore } from "@/lib/cc/store";
import type { Claim, Item, User } from "@/lib/cc/types";

export function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const notifications = useStore((s) => s.notifications);
  return (
    <SideDrawer open={open} onClose={onClose} title="Notifications">
      {notifications.length === 0 && (
        <div className="text-center text-muted-foreground text-sm mt-10">
          No notifications yet 📭
        </div>
      )}
      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className="p-3 rounded-2xl bg-muted/70 text-sm">
            {n.channel && (
              <div className="mb-1 inline-flex rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase text-muted-foreground">
                {n.channel === "whatsapp"
                  ? "WhatsApp-style"
                  : n.channel === "email"
                    ? "Email-style"
                    : "App"}
              </div>
            )}
            <div>{n.text}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {new Date(n.ts).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </SideDrawer>
  );
}

export function ChatsDrawer({
  open,
  onClose,
  user,
  onOpenChat,
}: {
  open: boolean;
  onClose: () => void;
  user: User;
  onOpenChat: (claim: Claim, item: Item) => void;
}) {
  const items = useStore((s) => s.items);
  const claims = useStore((s) => s.claims);
  const myChats = claims
    .filter((c) => {
      const it = items.find((i) => i.id === c.itemId);
      if (!it) return false;
      return c.claimantId === user.id || it.posterId === user.id;
    })
    .sort((a, b) => {
      const at = a.messages[a.messages.length - 1]?.ts || a.createdAt;
      const bt = b.messages[b.messages.length - 1]?.ts || b.createdAt;
      return bt - at;
    });

  return (
    <SideDrawer open={open} onClose={onClose} title="Chats">
      {myChats.length === 0 && (
        <div className="text-center text-muted-foreground text-sm mt-10">
          <div className="text-4xl mb-2">💬</div>
          No chats yet. Swipe right on something to start one.
        </div>
      )}
      <div className="space-y-2">
        {myChats.map((c) => {
          const it = items.find((i) => i.id === c.itemId);
          if (!it) return null;
          const last = c.messages[c.messages.length - 1];
          const isPoster = it.posterId === user.id;
          const other = isPoster ? c.claimantName : it.posterName;
          return (
            <button
              key={c.id}
              onClick={() => {
                onOpenChat(c, it);
                onClose();
              }}
              className="w-full text-left p-3 rounded-2xl bg-muted/60 hover:bg-muted transition flex gap-3 items-center"
            >
              <div
                className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold font-display"
                style={{ background: isPoster ? "var(--coral)" : "var(--sky)" }}
              >
                {other[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold truncate">{other}</div>
                  <div className="text-[10px] text-muted-foreground flex-shrink-0">
                    {statusEmoji(c.status)}
                  </div>
                </div>
                <div className="text-[11px] text-muted-foreground truncate">{it.title}</div>
                {last && (
                  <div className="text-xs truncate text-foreground/80 mt-0.5">
                    {last.fromName}: {last.text}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </SideDrawer>
  );
}

function statusEmoji(s: Claim["status"]) {
  switch (s) {
    case "accepted":
      return "🎉";
    case "rejected":
      return "❌";
    case "more_proof":
      return "❓";
    default:
      return "💬";
  }
}

export function ProfileDrawer({
  open,
  onClose,
  user,
  onOpenChat,
}: {
  open: boolean;
  onClose: () => void;
  user: User;
  onOpenChat: (claim: Claim, item: Item) => void;
}) {
  const items = useStore((s) => s.items);
  const claims = useStore((s) => s.claims);

  const myPosts = items.filter((i) => i.posterId === user.id);
  const myClaims = claims.filter((c) => c.claimantId === user.id);
  const reunited = items.filter((i) => i.posterId === user.id && i.status === "reunited");

  return (
    <SideDrawer open={open} onClose={onClose} title="Profile">
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-extrabold"
          style={{ background: user.avatarColor }}
        >
          {user.name[0]}
        </div>
        <div>
          <div className="font-bold flex items-center gap-1">
            {user.name}{" "}
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full text-white"
              style={{ background: "var(--sky)" }}
            >
              verified
            </span>
          </div>
          <div className="text-xs text-muted-foreground">{user.email}</div>
          <div
            className="text-[10px] uppercase font-bold mt-0.5"
            style={{ color: "var(--purple)" }}
          >
            {user.role}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4 text-center">
        <Stat n={myPosts.length} label="Posts" bg="var(--sky)" />
        <Stat n={myClaims.length} label="Claims" bg="var(--lavender)" />
        <Stat n={reunited.length} label="Reunited" bg="var(--mint)" />
      </div>

      <Section title="My posts">
        {myPosts.length === 0 && <Empty text="You haven't posted anything yet." />}
        {myPosts.map((it) => (
          <ItemRow key={it.id} item={it} />
        ))}
      </Section>

      <Section title="My claims">
        {myClaims.length === 0 && <Empty text="You haven't claimed anything yet." />}
        {myClaims.map((c) => {
          const it = items.find((i) => i.id === c.itemId);
          if (!it) return null;
          return (
            <button
              key={c.id}
              onClick={() => {
                onOpenChat(c, it);
                onClose();
              }}
              className="w-full text-left p-3 rounded-2xl bg-muted/60 mb-2 flex justify-between items-center"
            >
              <div>
                <div className="text-sm font-semibold">{it.title}</div>
                <div className="text-[10px] text-muted-foreground">
                  {c.status.replace("_", " ")}
                </div>
              </div>
              <span className="text-xs">Open chat →</span>
            </button>
          );
        })}
      </Section>

      {user.role === "security" && <SecurityPanel onOpenChat={onOpenChat} onClose={onClose} />}
    </SideDrawer>
  );
}

function SecurityPanel({
  onOpenChat,
  onClose,
}: {
  onOpenChat: (claim: Claim, item: Item) => void;
  onClose: () => void;
}) {
  const items = useStore((s) => s.items);
  const claims = useStore((s) => s.claims);
  const grouped: Record<string, Claim[]> = {};
  claims.forEach((c) => {
    (grouped[c.itemId] ||= []).push(c);
  });
  const multi = Object.entries(grouped).filter(([, cs]) => cs.length > 1);
  const reunitedCount = items.filter((i) => i.status === "reunited").length;

  return (
    <Section title="Security overview">
      <div className="text-xs text-muted-foreground mb-2">
        {reunitedCount} reunited · {claims.length} total claims
      </div>
      {multi.length === 0 ? (
        <Empty text="No items with multiple claimants." />
      ) : (
        multi.map(([itemId, cs]) => {
          const it = items.find((i) => i.id === itemId);
          if (!it) return null;
          return (
            <div key={itemId} className="p-3 rounded-2xl bg-muted/60 mb-2">
              <div className="text-sm font-semibold">
                {it.title} · {cs.length} claimants
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                ⚠ Check hidden detail before approving.
              </div>
              <div className="mt-2 space-y-1">
                {cs.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onOpenChat(c, it);
                      onClose();
                    }}
                    className="block w-full text-left text-xs px-2 py-1 rounded-lg bg-white"
                  >
                    {c.claimantName} · "{c.hiddenDetail || c.message}"
                  </button>
                ))}
              </div>
            </div>
          );
        })
      )}
    </Section>
  );
}

function Stat({ n, label, bg }: { n: number; label: string; bg: string }) {
  return (
    <div
      className="rounded-2xl p-3"
      style={{ background: `color-mix(in oklab, ${bg} 35%, white)` }}
    >
      <div className="text-xl font-extrabold">{n}</div>
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
    </div>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="text-xs font-bold uppercase text-muted-foreground mb-2">{title}</div>
      {children}
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="text-xs text-muted-foreground italic">{text}</div>;
}
function ItemRow({ item }: { item: Item }) {
  return (
    <div className="p-3 rounded-2xl bg-muted/60 mb-2 flex items-center justify-between">
      <div>
        <div className="text-sm font-semibold">{item.title}</div>
        <div className="text-[10px] text-muted-foreground">
          {item.type.toUpperCase()} · {item.status.replace("_", " ")}
        </div>
      </div>
      <span
        className="text-[10px] px-2 py-0.5 rounded-full text-white"
        style={{
          background:
            item.status === "reunited"
              ? "var(--mint)"
              : item.status === "open"
                ? "var(--sky)"
                : "var(--sun)",
        }}
      >
        {item.status}
      </span>
    </div>
  );
}

function SideDrawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full sm:max-w-sm h-full bg-card overflow-y-auto p-5"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold">{title}</h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
