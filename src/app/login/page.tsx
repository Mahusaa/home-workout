"use client";

import { useEffect, useState } from "react";
import Figure from "@/components/Figure";
import { signedIn } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMOS = ["star-jump", "bodyweight-squat", "pushups", "dumbbell-shoulder-press"];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [demoIdx, setDemoIdx] = useState(0);
  const demo = DEMOS[demoIdx];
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
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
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

  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col px-5">
      <div className="rise mt-4 flex flex-col items-center text-center">
        <Card className="w-full overflow-hidden p-0">
          <Figure key={demo} id={demo} className="rise aspect-[3/2] w-full" />
        </Card>
        <h1 className="large-title mt-6">Welcome back</h1>
        <p className="text-muted mt-1.5 text-[16px]">Sign in to keep your streak going.</p>
      </div>

      <form onSubmit={submit} className="rise mt-6 flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-3">
          <Field label="Username" id="username">
            <Input
              id="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="username"
              className="h-12"
              required
            />
          </Field>
          <Field label="Password" id="password">
            <div className="relative">
            <Input
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              className="h-12 pr-16"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShow((s) => !s)}
              className="text-primary absolute top-1/2 right-1.5 -translate-y-1/2"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? "Hide" : "Show"}
            </Button>
            </div>
          </Field>
        </div>

        {error && (
          <p role="alert" className="rounded-[12px] bg-[rgba(255,59,48,.1)] px-3 py-2 text-[14px] text-[#d70015]">
            {error}
          </p>
        )}

        <Button type="submit" size="xl" className="mt-1 w-full" disabled={busy || !email || !password}>
          {busy ? <Spinner /> : "Sign in"}
        </Button>
      </form>

      <p className="text-muted mt-auto pt-6 text-center text-[12px]">Private app · your workouts sync across your devices.</p>
    </main>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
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
