import clsx from "clsx";
import type { GetMoodEntriesResponse } from "@/features/mood/model/mood.types";
import { MoodTrendsChart } from "@/features/mood/components/mood-trends/MoodTrendsChart";

interface Props extends React.ComponentPropsWithRef<"section"> {
  moodEntries: GetMoodEntriesResponse[];
}

export function TrendsSection({ moodEntries, className }: Props) {
  return (
    <section
      className={clsx(
        "bg-neutral-0 rounded-16 box-border flex min-w-0 flex-col gap-y-8 border border-blue-100 px-4 py-5 md:px-5 md:py-8 xl:px-8",
        className,
      )}
    >
      <span className="text-preset-3-mobile md:text-preset-3 text-neutral-900">
        Mood and sleep trends
      </span>

      <MoodTrendsChart moodEntries={moodEntries} />
    </section>
  );
}
