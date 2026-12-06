import { notFound } from "next/navigation";
import { WORKOUTS, getWorkout } from "@/data/program";
import WorkoutDetail from "./WorkoutDetail";

export function generateStaticParams() {
  return WORKOUTS.map((w) => ({ id: w.id }));
}

export default async function Page(props: PageProps<"/workout/[id]">) {
  const { id } = await props.params;
  if (!getWorkout(id)) notFound();
  return <WorkoutDetail id={id} />;
}
