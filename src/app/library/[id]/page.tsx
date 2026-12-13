import { notFound } from "next/navigation";
import { EXERCISES } from "@/data/exercises";
import { VideoButton } from "@/components/VideoSheet";
import { WORKOUTS } from "@/data/program";
import { EquipBadge, Header } from "@/components/ui";
import Figure from "@/components/Figure";
import { IconCheck } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
        <Card className="overflow-hidden p-0">
          <Figure id={e.id} className="aspect-[3/2] w-full" />
        </Card>

        <div className="mt-4 flex flex-wrap gap-2">
          {e.kind === "stretch" ? <Badge variant="secondary">Stretch</Badge> : <EquipBadge eq={e.equipment} />}
          {e.muscles.map((m) => (
            <Badge key={m} variant="orange">
              {m}
            </Badge>
          ))}
        </div>

        <ul className={cn(cardClass, "mt-4 flex flex-col gap-2.5 p-4")}>
          {e.cues.map((c) => (
            <li key={c} className="flex items-center gap-2.5 text-[16px]">
              <span className="bg-good grid h-5 w-5 shrink-0 place-items-center rounded-full text-white">
                <IconCheck size={12} strokeWidth={3.2} />
              </span>
              {c}
            </li>
          ))}
        </ul>

        <VideoButton exId={e.id} name={e.name} className="mt-4 w-full" />

        {usedIn.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="section-label mr-1">In your plan</span>
            {usedIn.map((w) => (
              <Button key={w.id} asChild variant="outline" size="sm" className="rounded-full">
                <a href={`/workout/${w.id}`}>{w.title}</a>
              </Button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
