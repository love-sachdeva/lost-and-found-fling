import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Background } from "@/components/cc/Background";
import { store, useStore } from "@/lib/cc/store";
import { toast } from "sonner";

export const Route = createFileRoute("/")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const currentUserId = useStore((s) => s.currentUserId);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (currentUserId) navigate({ to: "/app" });
  }, [currentUserId, navigate]);

  function loginAs(id: string) {
    store.login(id);
    navigate({ to: "/app" });
  }

  function continueWithEmail() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.endsWith("@campus.edu")) {
      toast.error("Use your college email to keep Campus Catch safe.");
      return;
    }
    const user = store.users.find((u) => u.email === trimmed);
    if (user) loginAs(user.id);
    else { store.login("riya"); navigate({ to: "/app" }); }
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-5 overflow-hidden">
      <Background />
      {/* Floating doodle icons */}
      <FloatingIcons />

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass rounded-3xl p-7 shadow-2xl ring-1 ring-white/40"
      >
        <div className="text-center mb-5">
          <motion.h1
            initial={{ scale: 0.8 }} animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-5xl font-black tracking-tight"
            style={{ background: "linear-gradient(135deg, var(--coral), var(--purple), var(--sky))", WebkitBackgroundClip: "text", color: "transparent" }}
          >
            Campus Catch
          </motion.h1>
          <p className="mt-1 text-base font-semibold text-foreground/70">Khoya kya? Catch karwa!</p>
          <p className="text-xs text-muted-foreground mt-0.5">Post it. Swipe it. Match it. Claim it.</p>
        </div>

        <div className="rounded-2xl p-4 mb-5 text-center"
          style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--sun) 35%, white), color-mix(in oklab, var(--coral) 25%, white))" }}>
          <div className="text-base font-bold">Lost something on campus?</div>
          <div className="text-sm text-foreground/70">Swipe till you catch it. 🎯</div>
        </div>

        <div className="space-y-2 mb-5">
          <Step n="1" text="Login with college ID" bg="var(--sky)" />
          <Step n="2" text="Swipe lost / found items" bg="var(--lavender)" />
          <Step n="3" text="Claim and chat safely" bg="var(--mint)" />
        </div>

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@campus.edu"
          className="w-full px-4 py-3 rounded-2xl border border-input bg-white mb-2"
        />

        <button
          onClick={continueWithEmail}
          className="w-full py-3 rounded-2xl bg-white border-2 border-foreground/10 font-bold mb-2 active:scale-95 transition flex items-center justify-center gap-2"
        >
          <span className="text-lg">G</span> Continue with Google
        </button>
        <button
          onClick={() => loginAs("riya")}
          className="w-full py-3 rounded-2xl text-white font-bold shadow-lg active:scale-95 transition"
          style={{ background: "linear-gradient(135deg, var(--coral), var(--purple))" }}
        >
          Try Demo as Student
        </button>

        <p className="text-[11px] text-center text-muted-foreground mt-4">
          🔒 Only verified college students can post, claim, and chat.
        </p>

        <div className="mt-3 text-[10px] text-center text-muted-foreground">
          Demo accounts: riya@campus.edu · arjun@campus.edu · neha@campus.edu · security@campus.edu
        </div>
      </motion.div>
    </div>
  );
}

function Step({ n, text, bg }: { n: string; text: string; bg: string }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/70">
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: bg }}>{n}</div>
      <div className="text-sm font-semibold">{text}</div>
    </div>
  );
}

function FloatingIcons() {
  const icons = ["🎒", "🔑", "🧴", "🎧", "👛", "🪪", "🧮", "📓", "⌚", "☂️"];
  return (
    <>
      {icons.map((ic, i) => (
        <motion.div
          key={i}
          className="absolute text-3xl pointer-events-none select-none opacity-70"
          style={{
            left: `${(i * 37) % 90 + 5}%`,
            top: `${(i * 53) % 80 + 8}%`,
          }}
          animate={{ y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
        >
          {ic}
        </motion.div>
      ))}
    </>
  );
}
