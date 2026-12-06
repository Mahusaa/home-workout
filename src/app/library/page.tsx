"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EXERCISES, type Group } from "@/data/exercises";
import { Header, Segmented } from "@/components/ui";
import Figure from "@/components/Figure";
import { IconSearch } from "@/components/icons";

type Filter = "all" | "dumbbell" | "none" | "stretch";
const GROUPS: Group[] = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core", "Full body"];

export default function Library() {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("all");
  const [muscle, setMuscle] = useState<Group | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      if (f === "stretch" && e.kind !== "stretch") return false;
      if (f === "dumbbell" && e.equipment !== "dumbbell") return false;
      if (f === "none" && (e.equipment !== "none" || e.kind === "stretch")) return false;
      if (muscle && !e.muscles.includes(muscle)) return false;
      if (s && !e.name.toLowerCase().includes(s)) return false;
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, f, muscle]);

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
          {GROUPS.map((m) => (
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

      {/* animated grid */}
      <section className="mt-4 grid grid-cols-2 gap-3 px-5">
        {list.map((e) => (
          <Link key={e.id} href={`/library/${e.id}`} className="glass tap overflow-hidden">
            <Figure id={e.id} className="aspect-[3/2] w-full" />
            <div className="px-3 py-2.5">
              <p className="truncate text-[14px] font-semibold">{e.name}</p>
              <p className="text-muted truncate text-[12px]">
                {e.kind === "stretch" ? "Stretch" : e.equipment === "dumbbell" ? "Dumbbell" : "No equipment"}
              </p>
            </div>
          </Link>
        ))}
        {list.length === 0 && <p className="text-muted col-span-2 py-8 text-center text-[15px]">No exercises found</p>}
      </section>
    </main>
  );
}
