"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EXERCISES, type Group } from "@/data/exercises";
import { Header } from "@/components/ui";
import Figure from "@/components/Figure";
import { IconSearch } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
        <div className="relative">
          <IconSearch size={18} className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="pl-9"
            type="search"
            enterKeyHint="search"
            aria-label="Search exercises"
          />
        </div>
        <Tabs value={f} onValueChange={(v) => setF(v as Filter)}>
          <TabsList className="w-full">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="dumbbell">Dumbbell</TabsTrigger>
            <TabsTrigger value="none">No equip.</TabsTrigger>
            <TabsTrigger value="stretch">Stretch</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {GROUPS.map((m) => (
            <Button
              key={m}
              size="sm"
              variant={muscle === m ? "default" : "outline"}
              onClick={() => setMuscle(muscle === m ? null : m)}
              className="rounded-full font-medium"
            >
              {m}
            </Button>
          ))}
        </div>
      </div>

      {/* animated grid */}
      <section className="mt-4 grid grid-cols-2 gap-3 px-5">
        {list.map((e) => (
          <Link key={e.id} href={`/library/${e.id}`} className={cn(cardClass, "tap overflow-hidden")}>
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
