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
import { LoadingFullScreen } from "@/shared/components/LoadingFullScreen";
import { useGetMoodEntries } from "@/features/mood/hooks/use-get-mood-entries";
import type {
  GetMoodEntriesResponse,
  MoodAverages,
} from "@/features/mood/model/mood.types";
import { LogMoodOnAnyDay } from "@/features/mood/components/mood-log/LogMoodOnAnyDay";
import { useGetAveragesByLastCheckIns } from "@/features/mood/hooks/use-get-averages-by-last-check-ins";
import { AveragesSectionSkeleton } from "@/features/mood/components/mood-averages/AveragesSectionSkeleton";
import { TrendsSectionSkeleton } from "@/features/mood/components/mood-trends/TrendsSectionSkeleton";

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

  if (isLoadingMoodEntry) {
    return <LoadingFullScreen />;
  }

  return (
    <div className="flex flex-col gap-y-12 xl:gap-y-16">
      <HeroSection />

      {!todayMoodEntry && (
        <Button
          className="w-fit self-center"
          onClick={() => {
            setIsLogMoodFormVisible(true);
          }}
        >
          Log today's mood
        </Button>
      )}
      {todayMoodEntry && (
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
      >
        <div className="mx-auto max-w-xl">
          <LogMoodForm
            initialValues={todayMoodEntry}
            onClose={() => setIsLogMoodFormVisible(false)}
          />
        </div>
      </Overlay>
    </div>
  );
}
