import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Heart, X, MessageCircle, MapPin, Clock, Tag, CheckCircle2 } from "lucide-react";
import type { Item } from "@/lib/cc/types";
import { ItemImage } from "./ItemImage";

interface Props {
  item: Item;
  matchScore?: number;
  matchLabel?: string | null;
  claimCount?: number;
  isOwn?: boolean;
  onSwipe: (dir: "left" | "right") => void;
  onChat: () => void;
  isTop: boolean;
  index: number;
}

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function SwipeCard({
  item,
  matchScore,
  matchLabel,
  claimCount,
  isOwn,
  onSwipe,
  onChat,
  isTop,
  index,
}: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const likeOpacity = useTransform(x, [40, 140], [0, 1]);
  const nopeOpacity = useTransform(x, [-140, -40], [1, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 120) onSwipe("right");
    else if (info.offset.x < -120) onSwipe("left");
  };

  return (
    <motion.div
      className="absolute inset-0 select-none"
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        zIndex: 10 - index,
        scale: 1 - index * 0.04,
        y: index * 10,
      }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={onDragEnd}
      whileTap={{ cursor: "grabbing" }}
    >
      <div className="relative h-full w-full rounded-3xl overflow-hidden bg-card shadow-2xl ring-1 ring-black/5 flex flex-col">
        <div className="relative h-[58%] w-full overflow-hidden">
          <ItemImage item={item} className="h-full w-full" />
          <div className="absolute top-3 left-3 flex gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-bold text-white shadow"
              style={{ background: item.type === "lost" ? "var(--coral)" : "var(--mint)" }}
            >
              {item.type === "lost" ? "LOST" : "FOUND"}
            </span>
            {matchLabel && (
              <span
                className="px-3 py-1 rounded-full text-xs font-bold text-white shadow animate-pop"
                style={{ background: "var(--purple)" }}
              >
                🎯 {matchLabel} · {matchScore}
              </span>
            )}
          </div>
          {claimCount && claimCount > 0 ? (
            <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-foreground shadow">
              {claimCount} {claimCount === 1 ? "claim" : "claims"}
            </span>
          ) : isOwn ? (
            <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-foreground shadow">
              Your post
            </span>
          ) : null}

          <motion.div
            style={{ opacity: isTop ? likeOpacity : 0 }}
            className="absolute top-8 right-8 px-4 py-2 rounded-2xl border-4 border-white text-white text-2xl font-black -rotate-12"
          >
            <span className="bg-mint px-3 py-1 rounded-xl">CLAIM ❤</span>
          </motion.div>
          <motion.div
            style={{ opacity: isTop ? nopeOpacity : 0 }}
            className="absolute top-8 left-8 px-4 py-2 rounded-2xl border-4 border-white text-white text-2xl font-black rotate-12"
          >
            <span className="bg-coral px-3 py-1 rounded-xl">SKIP ✕</span>
          </motion.div>
        </div>

        <div className="flex-1 p-4 flex flex-col gap-2 overflow-hidden">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-xl font-extrabold leading-tight">{item.title}</h3>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>

          <div className="flex flex-wrap gap-1.5 mt-1">
            <Chip icon={<MapPin className="w-3 h-3" />} text={item.location} bg="var(--sky)" />
            <Chip
              icon={<Clock className="w-3 h-3" />}
              text={timeAgo(item.dateTime)}
              bg="var(--sun)"
            />
            <Chip icon={<Tag className="w-3 h-3" />} text={item.category} bg="var(--lavender)" />
            <Chip text={item.color} bg="var(--pink)" />
          </div>

          <div className="mt-auto flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: "var(--purple)" }}
              >
                {item.posterName[0]}
              </div>
              <div className="text-xs">
                <div className="font-semibold flex items-center gap-1">
                  {item.posterName}
                  <CheckCircle2 className="w-3 h-3 text-sky-c" style={{ color: "var(--sky)" }} />
                </div>
                <div className="text-muted-foreground text-[10px]">
                  {isOwn ? "Visible to other students" : "Claim to start chat"}
                </div>
              </div>
            </div>
            {isTop && (
              <div className="flex gap-2">
                <button
                  onClick={() => onSwipe("left")}
                  className="w-11 h-11 rounded-full bg-white shadow-md ring-1 ring-black/5 flex items-center justify-center hover:scale-110 active:scale-95 transition"
                  aria-label="Skip"
                >
                  <X className="w-5 h-5" style={{ color: "var(--coral)" }} />
                </button>
                <button
                  onClick={onChat}
                  disabled={isOwn}
                  className="w-11 h-11 rounded-full bg-white shadow-md ring-1 ring-black/5 flex items-center justify-center hover:scale-110 active:scale-95 transition"
                  aria-label="Chat"
                >
                  <MessageCircle className="w-5 h-5" style={{ color: "var(--sky)" }} />
                </button>
                <button
                  onClick={() => onSwipe("right")}
                  disabled={isOwn}
                  className="w-11 h-11 rounded-full bg-white shadow-md ring-1 ring-black/5 flex items-center justify-center hover:scale-110 active:scale-95 transition"
                  aria-label="Claim"
                >
                  <Heart className="w-5 h-5" style={{ color: "var(--mint)" }} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Chip({ icon, text, bg }: { icon?: React.ReactNode; text: string; bg: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-foreground/80"
      style={{ background: `color-mix(in oklab, ${bg} 35%, white)` }}
    >
      {icon}
      {text}
    </span>
  );
}
