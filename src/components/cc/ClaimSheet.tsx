import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import type { Item, User, Claim } from "@/lib/cc/types";
import { store } from "@/lib/cc/store";
import { ItemImage } from "./ItemImage";

export function ClaimSheet({
  open,
  onClose,
  item,
  user,
  matchScore,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  item: Item | null;
  user: User;
  matchScore?: number;
  onSent: (claim: Claim) => void;
}) {
  const [reason, setReason] = useState("");
  const [hidden, setHidden] = useState("");
  const [handover, setHandover] = useState("Cafeteria");
  const [message, setMessage] = useState("");

  function submit() {
    if (!item) return;
    const claim: Claim = {
      id: crypto.randomUUID(),
      itemId: item.id,
      claimantId: user.id,
      claimantName: user.name,
      reason: reason || "I think it's mine.",
      hiddenDetail: hidden,
      handover,
      message: message || "Hi, I think this might be mine!",
      status: "claim_requested",
      createdAt: Date.now(),
      matchScore,
      messages: [
        {
          id: crypto.randomUUID(),
          fromId: user.id,
          fromName: user.name,
          text: message || "Hi, I think this might be mine!",
          ts: Date.now(),
        },
      ],
    };
    store.addClaim(claim);
    onSent(claim);
    setReason("");
    setHidden("");
    setMessage("");
  }

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full sm:max-w-lg bg-card rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-extrabold">Claim this item</h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-3 p-3 rounded-2xl bg-muted/60 mb-3">
              <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                <ItemImage item={item} className="w-full h-full" />
              </div>
              <div className="flex-1">
                <div className="font-bold">{item.title}</div>
                <div className="text-xs text-muted-foreground">
                  by {item.posterName} · {item.location}
                </div>
                {matchScore != null && (
                  <div
                    className="mt-1 inline-block text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ background: "var(--purple)" }}
                  >
                    Match {matchScore}/100
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <Area
                label="Why do you think this is yours?"
                value={reason}
                onChange={setReason}
                placeholder="I lost my blue bottle near cafeteria around 2 PM"
              />
              <Area
                label="Hidden detail only owner would know"
                value={hidden}
                onChange={setHidden}
                placeholder="It has a small white sticker at the bottom"
              />
              <label className="block">
                <div className="text-xs font-semibold text-muted-foreground mb-1">
                  Preferred handover location
                </div>
                <input
                  value={handover}
                  onChange={(e) => setHandover(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-input bg-white"
                />
              </label>
              <Area
                label="Message to poster"
                value={message}
                onChange={setMessage}
                placeholder="Hi! Can we meet to verify?"
              />
              <button
                onClick={() => {
                  submit();
                  onClose();
                }}
                className="w-full py-3 rounded-2xl text-white font-bold shadow-lg active:scale-95 transition"
                style={{ background: "linear-gradient(135deg, var(--mint), var(--sky))" }}
              >
                Send Claim & Open Chat
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Area({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <div className="text-xs font-semibold text-muted-foreground mb-1">{label}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-xl border border-input bg-white min-h-[60px]"
      />
    </label>
  );
}
