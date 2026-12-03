import { Button } from "@/shared/components/Button";
import { HeroSection } from "@/features/home/components/HeroSection";
import { AveragesSection } from "@/features/mood/components/mood-averages/AveragesSection";
import { TrendsSection } from "@/features/mood/components/mood-trends/TrendsSection";
import { useState } from "react";
import { Overlay } from "@/shared/components/Overlay";
import { LogMoodForm } from "@/features/mood/components/mood-log/LogMoodForm";
import { useGetMoodEntryByDay } from "@/features/mood/hooks/use-get-mood-entry-by-day";
import {
  formatDateToIsoStringWithoutTime,
  getCurrentDate,
} from "@/shared/lib/dates";
import { MoodLogSection } from "@/features/mood/components/mood-log/MoodLogSection";
import { useGetMoodEntries } from "@/features/mood/hooks/use-get-mood-entries";
import type {
  GetMoodEntriesResponse,
  MoodAverages,
} from "@/features/mood/model/mood.types";
import { LogMoodOnAnyDay } from "@/features/mood/components/mood-log/LogMoodOnAnyDay";
import { useGetAveragesByLastCheckIns } from "@/features/mood/hooks/use-get-averages-by-last-check-ins";
import { AveragesSectionSkeleton } from "@/features/mood/components/mood-averages/AveragesSectionSkeleton";
import { TrendsSectionSkeleton } from "@/features/mood/components/mood-trends/TrendsSectionSkeleton";
import { Skeleton } from "@/shared/components/Skeleton";

export function HomePage() {
  const [isLogMoodFormVisible, setIsLogMoodFormVisible] =
    useState<boolean>(false);

  const currentDate = getCurrentDate();

  const { data: todayMoodEntry, isLoading: isLoadingMoodEntry } =
    useGetMoodEntryByDay(formatDateToIsoStringWithoutTime(currentDate));

  const { data: averages, isLoading: isLoadingAverages } =
    useGetAveragesByLastCheckIns(5);

  const { data: moodEntries, isLoading: isLoadingMoodEntries } =
    useGetMoodEntries();

  return (
    <div className="flex flex-col gap-y-12 xl:gap-y-16">
      <HeroSection />

      {isLoadingMoodEntry ? (
        <Skeleton className="rounded-10 h-13 w-fit min-w-40 self-center" />
      ) : !todayMoodEntry ? (
        <Button
          className="w-fit self-center"
          onClick={() => {
            setIsLogMoodFormVisible(true);
          }}
        >
          Log today's mood
        </Button>
      ) : (
        <>
          <LogMoodOnAnyDay />
          <MoodLogSection moodEntry={todayMoodEntry} />
        </>
      )}

      <div className="flex flex-col gap-8 xl:flex-row">
        {isLoadingAverages ? (
          <AveragesSectionSkeleton />
        ) : (
          <AveragesSection
            averages={averages as MoodAverages}
            className="shrink-0"
          />
        )}

        {isLoadingMoodEntries ? (
          <TrendsSectionSkeleton className="flex-1" />
        ) : (
          <TrendsSection
            moodEntries={moodEntries as GetMoodEntriesResponse[]}
            className="flex-1"
          />
        )}
      </div>

      <Overlay
        isVisible={isLogMoodFormVisible}
        onVisibilityChange={setIsLogMoodFormVisible}
        className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="mx-auto flex max-h-[calc(100dvh-2rem)] max-w-xl justify-center">
          <LogMoodForm
            initialValues={todayMoodEntry}
            onClose={() => setIsLogMoodFormVisible(false)}
          />
        </div>
      </Overlay>
    </div>
  );
}
