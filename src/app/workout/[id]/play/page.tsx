import { notFound } from "next/navigation";
import { WORKOUTS, getWorkout } from "@/data/program";
import Player from "./Player";

export function generateStaticParams() {
  return WORKOUTS.map((w) => ({ id: w.id }));
}

export default async function Page(props: PageProps<"/workout/[id]/play">) {
  const { id } = await props.params;
  if (!getWorkout(id)) notFound();
  return <Player id={id} />;
}
