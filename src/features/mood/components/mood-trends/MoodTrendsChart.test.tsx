import {
  MoodTrendsChart,
  type MoodTrendsChartProps,
} from "@/features/mood/components/mood-trends/MoodTrendsChart";
import type { GetMoodEntriesResponse } from "@/features/mood/model/mood.types";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock(
  "@/features/mood/components/mood-trends/EmptyTrendXAxisElement",
  () => ({
    EmptyTrendXAxisElement: ({ day }: { day: string }) => (
      <div data-testid="empty-day" data-day={day}>
        {day}
      </div>
    ),
  }),
);

vi.mock("@/features/mood/components/mood-trends/TrendXAxisElement", () => ({
  TrendXAxisElement: ({
    moodEntry,
    heightPerYValue,
  }: {
    moodEntry: GetMoodEntriesResponse;
    heightPerYValue: number;
  }) => (
    <div
      data-testid="mood-entry"
      data-day={moodEntry.day}
      data-height-per-y-value={heightPerYValue}
    >
      {moodEntry.day}
    </div>
  ),
}));

vi.mock("@/features/mood/components/mood-trends/TrendYAxisElement", () => ({
  TrendYAxisElement: ({ text }: { text: string }) => (
    <div data-testid="y-axis-element">{text}</div>
  ),
}));

function createMoodEntry(
  overrides: Partial<GetMoodEntriesResponse> = {},
): GetMoodEntriesResponse {
  return {
    id: "entry-1",
    day: "2026-01-10",
    mood: "happy",
    feelings: ["calm"],
    journalEntry: "Had a good day!",
    sleepHours: "7-8_hours",
    ...overrides,
  };
}

function renderChart(
  moodEntries: MoodTrendsChartProps["moodEntries"] = [],
  minimumBarsToShowBeforePreviousDay: MoodTrendsChartProps["minimumBarsToShowBeforePreviousDay"] = undefined,
  minimumBarsToShowBeforeAfterLastDay: MoodTrendsChartProps["minimumBarsToShowBeforeAfterLastDay"] = undefined,
) {
  return render(
    <MoodTrendsChart
      moodEntries={moodEntries}
      minimumBarsToShowBeforePreviousDay={minimumBarsToShowBeforePreviousDay}
      minimumBarsToShowBeforeAfterLastDay={minimumBarsToShowBeforeAfterLastDay}
    />,
  );
}

function getXAxisDays(container: HTMLElement) {
  const axis = container.querySelector(".scrollbar-thin");

  if (!axis) {
    throw new Error("X-axis container was not found");
  }

  return Array.from(axis.querySelectorAll<HTMLElement>("[data-day]")).map(
    (element) => element.dataset.day,
  );
}

describe("MoodTrendsChart", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe("rendering", () => {
    it("renders all five Y-axis labels", () => {
      renderChart();

      expect(
        screen
          .getAllByTestId("y-axis-element")
          .map((element) => element.textContent),
      ).toEqual([
        "9+ hours",
        "7-8 hours",
        "5-6 hours",
        "3-4 hours",
        "0-2 hours",
      ]);
    });

    it("renders all provided mood entries", () => {
      const moodEntries = [
        createMoodEntry({
          id: "entry-1",
          day: "2026-01-10",
        }),
        createMoodEntry({
          id: "entry-2",
          day: "2026-01-11",
        }),
        createMoodEntry({
          id: "entry-3",
          day: "2026-01-12",
        }),
      ];

      renderChart(moodEntries);

      expect(screen.getAllByTestId("mood-entry")).toHaveLength(3);

      expect(
        screen
          .getAllByTestId("mood-entry")
          .map((element) => element.getAttribute("data-day")),
      ).toEqual(["2026-01-10", "2026-01-11", "2026-01-12"]);
    });

    it("renders empty date placeholders when there are no mood entries", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 5, 15));

      renderChart();

      expect(screen.queryAllByTestId("mood-entry")).toHaveLength(0);

      expect(screen.getAllByTestId("empty-day")).toHaveLength(16);
    });

    it("uses the current date as the first placeholder when there are no mood entries", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 5, 15));

      const { container } = renderChart();

      const days = getXAxisDays(container);

      expect(days[0]).toBe("2026-06-15");
      expect(days[15]).toBe("2026-06-30");
    });
  });

  describe("previous dates", () => {
    it("renders the requested number of dates before the first mood entry", () => {
      const moodEntries = [
        createMoodEntry({ id: "entry-1", day: "2026-01-10" }),
      ];

      const { container } = renderChart(moodEntries, 2, 1);

      expect(getXAxisDays(container)).toEqual([
        "2026-01-08",
        "2026-01-09",
        "2026-01-10",
      ]);
    });

    it("does not generate previous dates when the minimum is zero", () => {
      const moodEntries = [
        createMoodEntry({
          day: "2026-01-10",
        }),
      ];

      const { container } = renderChart(moodEntries, 0, 1);

      expect(
        container.querySelectorAll('[data-testid="empty-day"]'),
      ).toHaveLength(0);
    });
  });

  describe("next dates", () => {
    it("generates additional dates to reach the configured number of bars", () => {
      const moodEntries = [
        createMoodEntry({
          id: "entry-1",
          day: "2026-01-10",
        }),
        createMoodEntry({
          id: "entry-2",
          day: "2026-01-11",
        }),
      ];

      const { container } = renderChart(moodEntries, 0, 5);

      expect(getXAxisDays(container)).toEqual([
        "2026-01-10",
        "2026-01-11",
        "2026-01-12",
        "2026-01-13",
        "2026-01-14",
      ]);
    });

    it("does not generate additional dates when the configured number of bars is already reached", () => {
      const moodEntries = [
        createMoodEntry({
          id: "entry-1",
          day: "2026-01-10",
        }),
        createMoodEntry({
          id: "entry-2",
          day: "2026-01-11",
        }),
      ];

      const { container } = renderChart(moodEntries, 0, 2);

      expect(getXAxisDays(container)).toEqual(["2026-01-10", "2026-01-11"]);
    });
  });
});
