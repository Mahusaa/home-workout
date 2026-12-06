import { notFound } from "next/navigation";
import { EXERCISES, cap, media } from "@/lib/session";
import { WORKOUTS } from "@/data/program";
import { EquipBadge, Header } from "@/components/ui";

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
          <div className="aspect-[3/2] w-full overflow-hidden rounded-[22px] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media(e.id)} alt={`${e.name} demo`} className="h-full w-full object-cover" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {e.category === "stretching" ? <span className="pill">Stretch</span> : <EquipBadge eq={e.equipment} />}
          <span className="pill">{cap(e.level)}</span>
          {e.primary.map((m) => (
            <span key={m} className="pill" style={{ background: "rgba(255,159,10,.14)", color: "#c77700" }}>
              {cap(m)}
            </span>
          ))}
          {e.secondary.map((m) => (
            <span key={m} className="pill">
              {cap(m)}
            </span>
          ))}
        </div>

        <p className="section-label mt-6 mb-2 px-1">How to do it</p>
        <ol className="glass flex flex-col gap-3 p-4">
          {e.instructions.map((s, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-snug text-ink-2">
              <span className="bg-accent grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>

        {usedIn.length > 0 && (
          <>
            <p className="section-label mt-6 mb-2 px-1">In your plan</p>
            <div className="flex flex-wrap gap-2">
              {usedIn.map((w) => (
                <a key={w.id} href={`/workout/${w.id}`} className="glass tap px-3.5 py-2 text-[14px] font-semibold">
                  {w.title}
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
