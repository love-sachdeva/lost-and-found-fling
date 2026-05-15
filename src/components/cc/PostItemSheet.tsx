import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import { store } from "@/lib/cc/store";
import { bestMatchFor, matchLabel } from "@/lib/cc/matching";
import { averageHashFromDataUrl, fileToDataUrl } from "@/lib/cc/image";
import type { Item, ItemType, User } from "@/lib/cc/types";

const CATEGORIES = [
  "Bottle",
  "Wallet",
  "ID Card",
  "Earbuds",
  "Keys",
  "Calculator",
  "Bag",
  "Charger",
  "Notebook",
  "Watch",
  "Umbrella",
  "Sunglasses",
];
const COLORS = ["Blue", "Black", "White", "Red", "Silver", "Pink", "Yellow", "Green"];
const LOCATIONS = [
  "Cafeteria",
  "Library",
  "Seminar Hall",
  "Classroom B204",
  "Parking",
  "Exam Hall",
  "B-block",
  "Auditorium",
];

function toDatetimeLocal(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function PostItemSheet({
  open,
  onClose,
  user,
  onPosted,
}: {
  open: boolean;
  onClose: () => void;
  user: User;
  onPosted: (item: Item, match: ReturnType<typeof bestMatchFor>) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<ItemType>("lost");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [dateValue, setDateValue] = useState(toDatetimeLocal());
  const [imageUrl, setImageUrl] = useState("");
  const [imageHash, setImageHash] = useState("");
  const [imageBusy, setImageBusy] = useState(false);

  function reset() {
    setStep(1);
    setType("lost");
    setTitle("");
    setDescription("");
    setLocation(LOCATIONS[0]);
    setCategory(CATEGORIES[0]);
    setColor(COLORS[0]);
    setDateValue(toDatetimeLocal());
    setImageUrl("");
    setImageHash("");
    setImageBusy(false);
  }

  const suggestion = title.toLowerCase().includes("bottle")
    ? "Blue Milton water bottle near cafeteria."
    : title.toLowerCase().includes("wallet")
      ? "Black leather wallet with college ID."
      : title.trim()
        ? `${color} ${title} near ${location}.`
        : "";

  const tags = [
    color.toLowerCase(),
    category.toLowerCase(),
    ...title.toLowerCase().split(/\s+/),
    location.toLowerCase(),
  ].filter(Boolean);

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setImageBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const hash = await averageHashFromDataUrl(dataUrl);
      setImageUrl(dataUrl);
      setImageHash(hash);
    } finally {
      setImageBusy(false);
    }
  }

  function submit() {
    const item: Item = {
      id: crypto.randomUUID(),
      type,
      title: title.trim() || `${color} ${category}`,
      description: description.trim() || suggestion,
      imageUrl,
      imageHash,
      location,
      dateTime: new Date(dateValue).toISOString(),
      category,
      color,
      posterId: user.id,
      posterName: user.name,
      status: "open",
      tags,
    };
    store.addItem(item);
    const match = bestMatchFor(item, store.state.items);
    if (match) {
      const label = matchLabel(match.score);
      store.addNotification(
        `Possible catch found for "${item.title}" — ${label} ${match.score}/100`,
      );
    }
    onPosted(item, match);
    reset();
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full sm:max-w-lg bg-card rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-extrabold">Post Item</h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === 1 && (
              <div className="grid grid-cols-2 gap-3">
                <BigChoice
                  label="I Lost Something"
                  emoji="😢"
                  bg="var(--coral)"
                  onClick={() => {
                    setType("lost");
                    setStep(2);
                  }}
                />
                <BigChoice
                  label="I Found Something"
                  emoji="🎉"
                  bg="var(--mint)"
                  onClick={() => {
                    setType("found");
                    setStep(2);
                  }}
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <Field label="Title">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Blue bottle"
                    className="w-full px-3 py-2 rounded-xl border border-input bg-white"
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Where, when, any unique detail…"
                    className="w-full px-3 py-2 rounded-xl border border-input bg-white min-h-[70px]"
                  />
                </Field>
                <Field label="Photo">
                  <div className="flex items-center gap-3 rounded-2xl border border-input bg-white p-2">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt="Selected item preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl">
                          📷
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhoto(e.currentTarget.files?.[0])}
                        className="w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-foreground file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-background"
                      />
                      <div className="mt-1 text-[10px] text-muted-foreground">
                        {imageBusy
                          ? "Reading photo and creating image fingerprint…"
                          : imageHash
                            ? "Photo ready with visual matching."
                            : "Optional, but it improves match quality."}
                      </div>
                    </div>
                  </div>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category">
                    <Select value={category} onChange={setCategory} options={CATEGORIES} />
                  </Field>
                  <Field label="Color">
                    <Select value={color} onChange={setColor} options={COLORS} />
                  </Field>
                </div>
                <Field label="Location">
                  <Select value={location} onChange={setLocation} options={LOCATIONS} />
                </Field>
                <Field label={type === "lost" ? "When did you lose it?" : "When did you find it?"}>
                  <input
                    type="datetime-local"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-input bg-white"
                  />
                </Field>

                {suggestion && (
                  <div
                    className="rounded-2xl p-3 bg-lavender/40"
                    style={{ background: "color-mix(in oklab, var(--lavender) 35%, white)" }}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold mb-1">
                      <Sparkles className="w-3 h-3" /> Smart Assist
                    </div>
                    <div className="text-sm">{suggestion}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {tags.slice(0, 5).map((t, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setDescription(suggestion)}
                        className="text-xs px-3 py-1 rounded-full bg-foreground text-background"
                      >
                        Use suggestion
                      </button>
                      <button
                        onClick={() => {}}
                        className="text-xs px-3 py-1 rounded-full bg-white"
                      >
                        Keep mine
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 rounded-2xl bg-muted font-semibold"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => {
                      submit();
                      onClose();
                    }}
                    disabled={imageBusy || !dateValue}
                    className="flex-[2] py-3 rounded-2xl text-white font-bold shadow-lg active:scale-95 transition"
                    style={{ background: "linear-gradient(135deg, var(--coral), var(--purple))" }}
                  >
                    Post & Find Matches
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs font-semibold text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-xl border border-input bg-white"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
function BigChoice({
  label,
  emoji,
  bg,
  onClick,
}: {
  label: string;
  emoji: string;
  bg: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-3xl p-6 text-left text-white shadow-lg active:scale-95 transition flex flex-col gap-2"
      style={{
        background: `linear-gradient(135deg, ${bg}, color-mix(in oklab, ${bg} 60%, black))`,
      }}
    >
      <div className="text-4xl">{emoji}</div>
      <div className="font-extrabold text-lg leading-tight">{label}</div>
    </button>
  );
}
