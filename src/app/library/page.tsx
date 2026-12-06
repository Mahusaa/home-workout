"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EXERCISES, cap, thumb } from "@/lib/session";
import { Header, Segmented } from "@/components/ui";
import { IconChevron, IconSearch } from "@/components/icons";

type Filter = "all" | "dumbbell" | "none" | "stretch";

const GROUPS: Record<string, string> = {
  chest: "Chest",
  shoulders: "Shoulders",
  "middle back": "Back",
  lats: "Back",
  traps: "Back",
  "lower back": "Back",
  biceps: "Arms",
  triceps: "Arms",
  forearms: "Arms",
  quadriceps: "Legs",
  hamstrings: "Legs",
  calves: "Legs",
  glutes: "Glutes",
  abductors: "Legs",
  adductors: "Legs",
  abdominals: "Core",
};

export default function Library() {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("all");
  const [muscle, setMuscle] = useState<string | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      const isStretch = e.category === "stretching";
      if (f === "stretch" && !isStretch) return false;
      if (f === "dumbbell" && e.equipment !== "dumbbell") return false;
      if (f === "none" && (e.equipment !== "none" || isStretch)) return false;
      if (muscle && !e.primary.some((m) => GROUPS[m] === muscle)) return false;
      if (s && !`${e.name} ${e.primary.join(" ")}`.toLowerCase().includes(s)) return false;
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, f, muscle]);

  const muscles = [...new Set(Object.values(GROUPS))];

  return (
    <main className="pb-tabbar">
      <Header title="Exercises" kicker={`${EXERCISES.length} moves`} />

      <div className="flex flex-col gap-3 px-5">
        <label className="glass flex items-center gap-2 px-3 py-2.5">
          <IconSearch size={18} className="text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
            type="search"
            enterKeyHint="search"
          />
        </label>
        <Segmented<Filter>
          value={f}
          onChange={setF}
          options={[
            { value: "all", label: "All" },
            { value: "dumbbell", label: "Dumbbell" },
            { value: "none", label: "No equip." },
            { value: "stretch", label: "Stretch" },
          ]}
        />
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {muscles.map((m) => (
            <button
              key={m}
              onClick={() => setMuscle(muscle === m ? null : m)}
              className={`tap shrink-0 rounded-full px-3.5 py-1.5 text-[14px] font-medium ${
                muscle === m ? "bg-accent text-white" : "glass text-ink-2"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-4 px-5">
        <div className="glass divide-y divide-[var(--color-line)] px-3">
          {list.map((e) => (
            <Link key={e.id} href={`/library/${e.id}`} className="tap flex items-center gap-3 py-2.5">
              <div className="h-[56px] w-[84px] shrink-0 overflow-hidden rounded-[12px] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(e.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-semibold">{e.name}</p>
                <p className="text-muted truncate text-[13px]">
                  {e.category === "stretching" ? "Stretch" : e.equipment === "dumbbell" ? "Dumbbell" : "No equipment"} ·{" "}
                  {e.primary.map(cap).join(", ")}
                </p>
              </div>
              <IconChevron size={16} className="text-muted" />
            </Link>
          ))}
          {list.length === 0 && <p className="text-muted py-8 text-center text-[15px]">No exercises found</p>}
        </div>
      </section>
    </main>
  );
}
