"use client";

import { useEffect, useState } from "react";
import Figure from "@/components/Figure";
import { signedIn } from "@/lib/store";

type Mode = "signin" | "signup";

const DEMOS = ["star-jump", "bodyweight-squat", "pushups", "dumbbell-shoulder-press"];

export default function Login() {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [demoIdx, setDemoIdx] = useState(0);
  const demo = DEMOS[demoIdx];
  // rotate the hero animation every few seconds
  useEffect(() => {
    const t = setInterval(() => setDemoIdx((i) => (i + 1) % DEMOS.length), 4200);
    return () => clearInterval(t);
  }, []);

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const res = await fetch(mode === "signin" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        return;
      }
      signedIn(data.user);
      location.replace("/");
    } catch {
      setError("You're offline. Connect to the internet to sign in.");
    } finally {
      setBusy(false);
    }
  }

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
  };

  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col px-5">
      {/* hero */}
      <div className="rise mt-4 flex flex-col items-center text-center">
        <div className="glass w-full overflow-hidden p-0">
          <Figure key={demo} id={demo} className="rise aspect-[3/2] w-full" />
        </div>
        <h1 className="large-title mt-6">{mode === "signin" ? "Welcome back" : "Let's get moving"}</h1>
        <p className="text-muted mt-1.5 text-[16px]">
          {mode === "signin" ? "Sign in to keep your streak going." : "5 workouts a week. Dumbbells optional."}
        </p>
      </div>

      {/* card */}
      <form onSubmit={submit} className="glass rise mt-6 flex flex-col gap-3 p-4" noValidate>
        <div className="flex rounded-[12px] bg-[rgba(118,118,128,.12)] p-[3px]" role="tablist">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={`flex-1 rounded-[9px] py-2 text-[14px] font-semibold transition-all ${
                mode === m ? "bg-white text-ink shadow-[0_3px_8px_rgba(0,0,0,.08)]" : "text-ink-2"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[var(--color-line)] overflow-hidden rounded-[14px] bg-white/80">
          {mode === "signup" && (
            <Field label="Name">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="given-name"
                placeholder="Your first name"
                className="input"
              />
            </Field>
          )}
          <Field label="Email">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="you@example.com"
              className="input"
              required
            />
          </Field>
          <Field label="Password">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={show ? "text" : "password"}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
              className="input"
              required
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="text-accent shrink-0 px-1 text-[14px] font-medium"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? "Hide" : "Show"}
            </button>
          </Field>
        </div>

        {error && (
          <p role="alert" className="rounded-[12px] bg-[rgba(255,59,48,.1)] px-3 py-2 text-[14px] text-[#d70015]">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary mt-1 w-full disabled:opacity-60" disabled={busy || !email || !password}>
          {busy ? <Spinner /> : mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <p className="text-muted text-center text-[13px]">
          {mode === "signin" ? "New here? " : "Already have an account? "}
          <button
            type="button"
            className="text-accent font-semibold"
            onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </form>

      <p className="text-muted mt-auto pt-6 text-center text-[12px]">Your workouts sync across your devices.</p>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-h-[52px] items-center gap-3 px-3.5">
      <span className="w-[76px] shrink-0 text-[15px] font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

function Spinner() {
  return (
    <span
      className="inline-block h-5 w-5 animate-spin rounded-full border-[2.5px] border-white/40 border-t-white"
      aria-label="Loading"
    />
  );
}
