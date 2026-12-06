import { notFound } from "next/navigation";
import { EXERCISES, youtube } from "@/data/exercises";
import { WORKOUTS } from "@/data/program";
import { EquipBadge, Header } from "@/components/ui";
import Figure from "@/components/Figure";
import { IconCheck, IconYoutube } from "@/components/icons";

export function generateStaticParams() {
  return EXERCISES.map((e) => ({ id: e.id }));
}

export default async function Page(props: PageProps<"/library/[id]">) {
  const { id } = await props.params;
  const e = EXERCISES.find((x) => x.id === id);
  if (!e) notFound();

  const usedIn = WORKOUTS.filter((w) =>
    [...w.warmup, ...w.main, ...w.cooldown].some((m) => m.ex === id || m.swap?.ex === id),
  );

  return (
    <main className="pb-tabbar">
      <Header title={e.name} back="/library" />
      <div className="px-5">
        <div className="glass overflow-hidden p-0">
          <Figure id={e.id} className="aspect-[3/2] w-full" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {e.kind === "stretch" ? <span className="pill">Stretch</span> : <EquipBadge eq={e.equipment} />}
          {e.muscles.map((m) => (
            <span key={m} className="pill" style={{ background: "rgba(255,159,10,.14)", color: "#c77700" }}>
              {m}
            </span>
          ))}
        </div>

        <ul className="glass mt-4 flex flex-col gap-2.5 p-4">
          {e.cues.map((c) => (
            <li key={c} className="flex items-center gap-2.5 text-[16px]">
              <span className="bg-good grid h-5 w-5 shrink-0 place-items-center rounded-full text-white">
                <IconCheck size={12} strokeWidth={3.2} />
              </span>
              {c}
            </li>
          ))}
        </ul>

        <a href={youtube(e.name)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4 w-full">
          <IconYoutube size={22} /> Watch on YouTube
        </a>

        {usedIn.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="section-label mr-1">In your plan</span>
            {usedIn.map((w) => (
              <a key={w.id} href={`/workout/${w.id}`} className="glass tap px-3 py-1.5 text-[13px] font-semibold">
                {w.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
