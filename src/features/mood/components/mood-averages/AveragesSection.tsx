import { AverageCard } from "@/features/mood/components/mood-averages/AverageCard";
import type { MoodAverages } from "@/features/mood/model/mood.types";
import clsx from "clsx";

interface Props extends React.ComponentPropsWithRef<"section"> {
  averages: MoodAverages;
}

export function AveragesSection({ averages, className }: Props) {
  return (
    <section
      className={clsx(
        "bg-neutral-0 rounded-16 box-border flex flex-col gap-y-6 border border-blue-100 px-4 py-5 md:px-5 md:py-6",
        className,
      )}
    >
      <AverageCard type="mood" data={averages.mood} title="Average Mood" />
      <AverageCard
        type="sleepHours"
        data={averages.sleepHours}
        title="Average Sleep"
      />
    </section>
  );
}
