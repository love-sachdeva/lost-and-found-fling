import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Check, HelpCircle, Ban } from "lucide-react";
import confetti from "canvas-confetti";
import type { Claim, Item, User } from "@/lib/cc/types";
import { store } from "@/lib/cc/store";

const STATUS_LABEL: Record<Claim["status"], { text: string; color: string }> = {
  claim_requested: { text: "Claim Requested", color: "var(--sun)" },
  more_proof: { text: "More Proof Needed", color: "var(--coral)" },
  rejected: { text: "Rejected", color: "var(--coral)" },
  accepted: { text: "Reunited 🎉", color: "var(--mint)" },
};

export function ChatDrawer({
  open,
  onClose,
  claim,
  item,
  user,
}: {
  open: boolean;
  onClose: () => void;
  claim: Claim | null;
  item: Item | null;
  user: User;
}) {
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [claim?.messages.length, open]);

  if (!claim || !item)
    return (
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>
    );

  const isPoster = user.id === item.posterId;

  function send() {
    if (!text.trim() || !claim) return;
    store.sendChat(claim.id, user, text.trim());
    setText("");
  }

  function accept() {
    if (!claim) return;
    store.setClaimStatus(claim.id, "accepted");
    confetti({
      particleCount: 160,
      spread: 90,
      origin: { y: 0.6 },
      colors: ["#ff6b6b", "#4ecdc4", "#ffe66d", "#a78bfa", "#f472b6"],
    });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full sm:max-w-lg bg-card rounded-t-3xl sm:rounded-3xl flex flex-col max-h-[92vh] h-[85vh]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex items-center gap-3">
              <div className="flex-1">
                <div className="font-bold">{item.title}</div>
                <div className="text-xs text-muted-foreground">
                  {claim.claimantName} ↔ {item.posterName}
                </div>
              </div>
              <span
                className="text-[10px] font-bold px-2 py-1 rounded-full text-white"
                style={{ background: STATUS_LABEL[claim.status].color }}
              >
                {STATUS_LABEL[claim.status].text}
              </span>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {claim.hiddenDetail && isPoster && (
              <div
                className="mx-4 mt-3 p-3 rounded-xl text-xs"
                style={{ background: "color-mix(in oklab, var(--sun) 35%, white)" }}
              >
                <b>Hidden detail from claimant:</b> {claim.hiddenDetail}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {claim.messages.map((m) => {
                const mine = m.fromId === user.id;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${mine ? "rounded-br-sm text-white" : "rounded-bl-sm bg-muted"}`}
                      style={mine ? { background: "var(--sky)" } : {}}
                    >
                      {!mine && (
                        <div className="text-[10px] font-bold opacity-70 mb-0.5">{m.fromName}</div>
                      )}
                      {m.text}
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            {isPoster && claim.status !== "accepted" && claim.status !== "rejected" && (
              <div className="px-4 pb-2 flex gap-2">
                <button
                  onClick={accept}
                  className="flex-1 py-2 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-1"
                  style={{ background: "var(--mint)" }}
                >
                  <Check className="w-4 h-4" /> Accept
                </button>
                <button
                  onClick={() => store.setClaimStatus(claim.id, "more_proof")}
                  className="flex-1 py-2 rounded-xl text-foreground font-bold text-sm flex items-center justify-center gap-1"
                  style={{ background: "color-mix(in oklab, var(--sun) 60%, white)" }}
                >
                  <HelpCircle className="w-4 h-4" /> More proof
                </button>
                <button
                  onClick={() => store.setClaimStatus(claim.id, "rejected")}
                  className="flex-1 py-2 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-1"
                  style={{ background: "var(--coral)" }}
                >
                  <Ban className="w-4 h-4" /> Reject
                </button>
              </div>
            )}

            <div className="p-3 border-t flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Type a message…"
                className="flex-1 px-4 py-2 rounded-full border border-input bg-white"
              />
              <button
                onClick={send}
                className="w-11 h-11 rounded-full text-white flex items-center justify-center"
                style={{ background: "var(--purple)" }}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
