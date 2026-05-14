import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Background } from "@/components/cc/Background";
import { store, useStore } from "@/lib/cc/store";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const currentUserId = useStore((s) => s.currentUserId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUserId) navigate({ to: "/app" });
  }, [currentUserId, navigate]);

  async function signInGoogle() {
    setLoading(true);
    try {
      const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (res.error) {
        toast.error("Google sign-in failed. Try again.");
        setLoading(false);
        return;
      }
      if (res.redirected) return; // browser redirects
      navigate({ to: "/app" });
    } catch {
      toast.error("Google sign-in failed.");
      setLoading(false);
    }
  }

  function tryDemo() {
    store.login("riya");
    navigate({ to: "/app" });
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-5 overflow-hidden">
      <Background />
      <FloatingIcons />

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass rounded-[2rem] p-8 shadow-2xl ring-1 ring-white/40"
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 text-[11px] font-semibold tracking-wide uppercase text-foreground/70 mb-4">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--mint)" }} /> for college campuses
          </div>
          <motion.h1
            initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="font-display text-[3.25rem] leading-[0.95] font-bold tracking-tight"
            style={{ background: "linear-gradient(135deg, var(--coral), var(--purple) 60%, var(--sky))", WebkitBackgroundClip: "text", color: "transparent" }}
          >
            Campus Catch
          </motion.h1>
          <p className="font-hand text-2xl mt-1" style={{ color: "var(--purple)" }}>Khoya kya? Catch karwa!</p>
          <p className="text-sm text-muted-foreground mt-1">Post it · Swipe it · Match it · Claim it</p>
        </div>

        <div className="rounded-2xl p-4 mb-5 text-center"
          style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--sun) 35%, white), color-mix(in oklab, var(--coral) 25%, white))" }}>
          <div className="text-base font-bold font-display">Lost something on campus?</div>
          <div className="text-sm text-foreground/70">Swipe till you catch it. 🎯</div>
        </div>

        <div className="space-y-2 mb-5">
          <Step n="1" text="Sign in with your Google account" bg="var(--sky)" />
          <Step n="2" text="Swipe lost & found items" bg="var(--lavender)" />
          <Step n="3" text="Claim and chat safely" bg="var(--mint)" />
        </div>

        <button
          onClick={signInGoogle}
          disabled={loading}
          className="w-full py-3.5 rounded-2xl bg-white border-2 border-foreground/10 font-semibold mb-2 active:scale-[0.98] hover:border-foreground/20 transition flex items-center justify-center gap-3 disabled:opacity-60"
        >
          <GoogleG />
          {loading ? "Opening Google…" : "Continue with Google"}
        </button>

        <button
          onClick={tryDemo}
          className="w-full py-3.5 rounded-2xl text-white font-semibold shadow-lg active:scale-[0.98] transition font-display tracking-tight"
          style={{ background: "linear-gradient(135deg, var(--coral), var(--purple))" }}
        >
          Try as Demo Student
        </button>

        <p className="text-[11px] text-center text-muted-foreground mt-5">
          🔒 Open to all students · Verified by Google
        </p>
      </motion.div>
    </div>
  );
}

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.3 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.3 29 4.5 24 4.5 16.3 4.5 9.7 8.8 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.7 13-4.6l-6-5c-2 1.4-4.4 2.1-7 2.1-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.6 39.1 16.2 43.5 24 43.5z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.5l6 5C40.7 35.8 43.5 30.4 43.5 24c0-1.2-.1-2.4-.4-3.5z"/>
    </svg>
  );
}

function Step({ n, text, bg }: { n: string; text: string; bg: string }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/70">
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm font-display" style={{ background: bg }}>{n}</div>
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
          style={{ left: `${(i * 37) % 90 + 5}%`, top: `${(i * 53) % 80 + 8}%` }}
          animate={{ y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
        >
          {ic}
        </motion.div>
      ))}
    </>
  );
}
