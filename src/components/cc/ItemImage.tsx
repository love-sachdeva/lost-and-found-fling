import { useState } from "react";
import type { Item } from "@/lib/cc/types";

const CATEGORY_COLORS: Record<string, string> = {
  Bottle: "var(--sky)",
  Wallet: "var(--coral)",
  "ID Card": "var(--mint)",
  Earbuds: "var(--lavender)",
  Keys: "var(--sun)",
  Calculator: "var(--pink)",
  Bag: "var(--purple)",
  Charger: "var(--mint)",
  Notebook: "var(--coral)",
  Watch: "var(--sky)",
  Umbrella: "var(--lavender)",
  Sunglasses: "var(--sun)",
};

const CATEGORY_EMOJI: Record<string, string> = {
  Bottle: "🧴",
  Wallet: "👛",
  "ID Card": "🪪",
  Earbuds: "🎧",
  Keys: "🔑",
  Calculator: "🧮",
  Bag: "🎒",
  Charger: "🔌",
  Notebook: "📓",
  Watch: "⌚",
  Umbrella: "☂️",
  Sunglasses: "🕶️",
};

export function ItemImage({ item, className = "" }: { item: Item; className?: string }) {
  const [errored, setErrored] = useState(false);
  const fallbackBg = CATEGORY_COLORS[item.category] || "var(--lavender)";
  const emoji = CATEGORY_EMOJI[item.category] || "✨";

  if (errored || !item.imageUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center text-center ${className}`}
        style={{
          background: `linear-gradient(135deg, ${fallbackBg}, color-mix(in oklab, ${fallbackBg} 60%, white))`,
        }}
      >
        <div className="text-7xl mb-2 drop-shadow-sm">{emoji}</div>
        <div className="text-foreground/80 text-sm font-medium px-4">{item.title}</div>
      </div>
    );
  }

  return (
    <img
      src={item.imageUrl}
      alt={item.title}
      onError={() => setErrored(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
