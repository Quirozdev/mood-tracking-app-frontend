import { EmptyTrendXAxisElement } from "@/features/mood/components/mood-trends/EmptyTrendXAxisElement";
import { TrendXAxisElement } from "@/features/mood/components/mood-trends/TrendXAxisElement";
import { TrendYAxisElement } from "@/features/mood/components/mood-trends/TrendYAxisElement";
import type { GetMoodEntriesResponse } from "@/features/mood/model/mood.types";
import {
  formatDateToIsoStringWithoutTime,
  getNextDatesInIsoString,
  getPreviousDatesInIsoString,
  subtractDaysFromDate,
} from "@/shared/lib/dates";
import { useEffect, useRef, useState } from "react";

export interface MoodTrendsChartProps {
  moodEntries: GetMoodEntriesResponse[];
  minimumBarsToShowBeforePreviousDay?: number;
  minimumBarsToShowBeforeAfterLastDay?: number;
}

export function MoodTrendsChart({
  moodEntries,
  minimumBarsToShowBeforePreviousDay = 0,
  minimumBarsToShowBeforeAfterLastDay = 16,
}: MoodTrendsChartProps) {
  const yFirstAxisElementRef = useRef<HTMLDivElement>(null);
  const ySecondAxisElementRef = useRef<HTMLDivElement>(null);

  const [separation, setSeparation] = useState<number>(0);

  const { previousDays, nextDays } = getEmptyFilingDays();

  function getEmptyFilingDays() {
    const previousDay =
      moodEntries.length > 0
        ? moodEntries[0].day
        : formatDateToIsoStringWithoutTime(new Date());
    const nextDay =
      moodEntries.length > 0
        ? moodEntries[moodEntries.length - 1].day
        : formatDateToIsoStringWithoutTime(subtractDaysFromDate(new Date(), 1));

    const previousDays = getPreviousDatesInIsoString(
      previousDay,
      minimumBarsToShowBeforePreviousDay,
    ).reverse();

    const nextDays = getNextDatesInIsoString(
      nextDay,
      minimumBarsToShowBeforeAfterLastDay - moodEntries.length,
    );

    return { previousDays, nextDays };
  }

  useEffect(() => {
    // so i can dinamycally put x axis labels at exact position and to fill each bar dynamically with correct heights instead of hardcoded ones
    function calculateSeparationFromYAxisElements() {
      return (
        (ySecondAxisElementRef.current?.offsetTop || 0) -
        (yFirstAxisElementRef.current?.offsetTop || 0)
      );
    }

    setSeparation(calculateSeparationFromYAxisElements());
  }, [yFirstAxisElementRef, ySecondAxisElementRef]);

  return (
    <div className="flex gap-x-4">
      <div className="flex shrink-0 flex-col gap-y-10">
        <TrendYAxisElement text="9+ hours" ref={yFirstAxisElementRef} />
        <TrendYAxisElement text="7-8 hours" ref={ySecondAxisElementRef} />
        <TrendYAxisElement text="5-6 hours" />
        <TrendYAxisElement text="3-4 hours" />
        <TrendYAxisElement text="0-2 hours" />
      </div>
      <div className="flex w-full scrollbar-thin scrollbar-thumb-blue-200 items-end gap-x-4 self-end overflow-x-auto xl:gap-x-4.5">
        {previousDays.map((previousDay) => {
          return <EmptyTrendXAxisElement key={previousDay} day={previousDay} />;
        })}
        {moodEntries.map((moodEntry) => {
          return (
            <TrendXAxisElement
              key={moodEntry.id}
              moodEntry={moodEntry}
              heightPerYValue={separation}
            />
          );
        })}
        {nextDays.map((nextDay) => {
          return <EmptyTrendXAxisElement key={nextDay} day={nextDay} />;
        })}
      </div>
    </div>
  );
}
