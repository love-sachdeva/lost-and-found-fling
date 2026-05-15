import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Background } from "@/components/cc/Background";
import { store, useStore } from "@/lib/cc/store";

export const Route = createFileRoute("/")({ component: Login });

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              shape?: "rectangular" | "pill" | "circle" | "square";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              width?: string | number;
            },
          ) => void;
        };
      };
    };
  }
}

export function Login() {
  const navigate = useNavigate();
  const currentUserId = useStore((s) => s.currentUserId);
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (currentUserId) navigate({ to: "/app" });
  }, [currentUserId, navigate]);

  useEffect(() => {
    if (!googleClientId) return;
    let cancelled = false;

    function decodeJwtPayload(token: string) {
      const payload = token.split(".")[1];
      const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(normalized)
          .split("")
          .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join(""),
      );
      return JSON.parse(json) as { sub: string; name?: string; email?: string; picture?: string };
    }

    function initializeGoogle() {
      if (cancelled || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (!response.credential) {
            toast.error("Google did not return an identity token.");
            return;
          }
          try {
            store.signInWithGoogleProfile(decodeJwtPayload(response.credential));
            navigate({ to: "/app" });
          } catch {
            toast.error("Could not read the Google sign-in response.");
          }
        },
      });

      const container = document.getElementById("google-signin");
      if (container) {
        container.innerHTML = "";
        window.google.accounts.id.renderButton(container, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          width: 320,
        });
        setGoogleReady(true);
      }
    }

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setLoading(false);
      initializeGoogle();
    };
    script.onerror = () => {
      setLoading(false);
      toast.error("Could not load Google Sign-In.");
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [googleClientId, navigate]);

  function missingGoogleConfig() {
    toast.error("Missing VITE_GOOGLE_CLIENT_ID in .env.");
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-5 overflow-hidden">
      <Background />
      <FloatingIcons />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass rounded-[2rem] p-8 shadow-2xl ring-1 ring-white/40"
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 text-[11px] font-semibold uppercase text-foreground/70 mb-4">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--mint)" }} /> for
            college campuses
          </div>
          <motion.h1
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="font-display text-[3.25rem] leading-[0.95] font-bold"
            style={{
              background: "linear-gradient(135deg, var(--coral), var(--purple) 60%, var(--sky))",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            Campus Catch
          </motion.h1>
          <p className="font-hand text-2xl mt-1" style={{ color: "var(--purple)" }}>
            Khoya kya? Catch karwa!
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Post it · Swipe it · Match it · Claim it
          </p>
        </div>

        <div
          className="rounded-2xl p-4 mb-5 text-center"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in oklab, var(--sun) 35%, white), color-mix(in oklab, var(--coral) 25%, white))",
          }}
        >
          <div className="text-base font-bold font-display">Lost something on campus?</div>
          <div className="text-sm text-foreground/70">Swipe till you catch it. 🎯</div>
        </div>

        <div className="space-y-2 mb-5">
          <Step n="1" text="Sign in with Google" bg="var(--sky)" />
          <Step n="2" text="Swipe lost & found items" bg="var(--lavender)" />
          <Step n="3" text="Claim and chat safely" bg="var(--mint)" />
        </div>

        {googleClientId ? (
          <div className="min-h-11 flex justify-center">
            <div id="google-signin" className={googleReady ? "" : "hidden"} />
            {!googleReady && (
              <button
                disabled
                className="w-full py-3.5 rounded-2xl bg-white text-foreground font-semibold shadow-lg flex items-center justify-center gap-3 opacity-60"
              >
                <GoogleG />
                {loading ? "Loading Google…" : "Preparing Google…"}
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={missingGoogleConfig}
            className="w-full py-3.5 rounded-2xl bg-white text-foreground font-semibold shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-3"
          >
            <GoogleG />
            Continue with Google
          </button>
        )}

        <p className="text-[11px] text-center text-muted-foreground mt-5">
          Real accounts keep claims and chats tied to the right student.
        </p>
      </motion.div>
    </div>
  );
}

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.2 4 9.4 8.5 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.2C29.3 35.1 26.8 36 24 36c-5.3 0-9.8-3.4-11.4-8.1L6 33c3 6.5 9.8 11 18 11z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.4-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function Step({ n, text, bg }: { n: string; text: string; bg: string }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/70">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm font-display"
        style={{ background: bg }}
      >
        {n}
      </div>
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
          style={{ left: `${((i * 37) % 90) + 5}%`, top: `${((i * 53) % 80) + 8}%` }}
          animate={{ y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
        >
          {ic}
        </motion.div>
      ))}
    </>
  );
}
