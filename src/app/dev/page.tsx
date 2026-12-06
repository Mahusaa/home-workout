"use client";

import Figure from "@/components/Figure";
import { ANIMS } from "@/data/anims";
import { EXERCISES } from "@/data/exercises";
import { compile, keyTimes } from "@/lib/rig";

/** contact sheet of every key pose — for checking animations */
export default function Dev() {
  return (
    <main className="p-3 pb-32">
      {EXERCISES.map((e) => {
        const a = ANIMS[e.id];
        if (!a) return <p key={e.id} className="text-red-600">MISSING {e.id}</p>;
        const times = keyTimes(compile(a));
        return (
          <section key={e.id} data-ex={e.id} className="mb-2">
            <p className="text-[11px] font-semibold">{e.id}</p>
            <div className="flex gap-1">
              {times.map((t, i) => (
                <Figure key={i} id={e.id} at={t} className="w-[24%] rounded border border-black/10" />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
