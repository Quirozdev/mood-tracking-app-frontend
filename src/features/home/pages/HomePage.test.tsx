import { HomePage } from "@/features/home/pages/HomePage";
import { useGetAveragesByLastCheckIns } from "@/features/mood/hooks/use-get-averages-by-last-check-ins";
import { useGetMoodEntries } from "@/features/mood/hooks/use-get-mood-entries";
import { useGetMoodEntryByDay } from "@/features/mood/hooks/use-get-mood-entry-by-day";
import type { GetMoodEntriesResponse } from "@/features/mood/model/mood.types";
import { createMoodEntryFixture } from "@/features/mood/test/fixtures/mood-entry.fixture";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/mood/hooks/use-get-mood-entry-by-day", () => ({
  useGetMoodEntryByDay: vi.fn(),
}));

vi.mock("@/features/mood/hooks/use-get-mood-entries", () => ({
  useGetMoodEntries: vi.fn(),
}));

vi.mock("@/features/mood/hooks/use-get-averages-by-last-check-ins", () => ({
  useGetAveragesByLastCheckIns: vi.fn(),
}));

vi.mock("@/features/home/components/HeroSection", () => ({
  HeroSection: () => <div data-testid="hero-section"></div>,
}));

vi.mock("@/features/mood/components/mood-averages/AveragesSection", () => ({
  AveragesSection: ({ averages }: { averages: unknown }) => (
    <div
      data-testid="averages-section"
      data-has-data={averages !== undefined}
    ></div>
  ),
}));

vi.mock("@/features/mood/components/mood-trends/TrendsSection", () => ({
  TrendsSection: ({
    moodEntries,
  }: {
    moodEntries: GetMoodEntriesResponse[];
  }) => (
    <div
      data-testid="trends-section"
      data-entry-count={moodEntries.length}
    ></div>
  ),
}));

vi.mock(
  "@/features/mood/components/mood-averages/AveragesSectionSkeleton",
  () => ({
    AveragesSectionSkeleton: () => (
      <div data-testid="averages-section-skeleton"></div>
    ),
  }),
);

vi.mock("@/features/mood/components/mood-trends/TrendsSectionSkeleton", () => ({
  TrendsSectionSkeleton: () => (
    <div data-testid="trends-section-skeleton"></div>
  ),
}));

vi.mock("@/shared/components/Skeleton", () => ({
  Skeleton: () => <div data-testid="today-mood-skeleton"></div>,
}));

vi.mock("@/features/mood/components/mood-log/LogMoodOnAnyDay", () => ({
  LogMoodOnAnyDay: () => <div data-testid="log-mood-on-any-day"></div>,
}));

vi.mock("@/features/mood/components/mood-log/MoodLogSection", () => ({
  MoodLogSection: ({ moodEntry }: { moodEntry: { day: string } }) => (
    <div data-testid="mood-log-section" data-day={moodEntry.day}></div>
  ),
}));

vi.mock("@/features/mood/components/mood-log/LogMoodForm", () => ({
  LogMoodForm: ({
    initialValues,
    onClose,
  }: {
    initialValues: GetMoodEntriesResponse | null | undefined;
    onClose: () => void;
  }) => (
    <div
      data-testid="log-mood-form"
      data-initial-day={initialValues?.day ?? ""}
    >
      <button type="button" onClick={onClose}>
        Close mood form
      </button>
    </div>
  ),
}));

const mockedUseGetMoodEntryByDay = vi.mocked(useGetMoodEntryByDay);
const mockedUseGetMoodEntries = vi.mocked(useGetMoodEntries);
const mockedUseGetAveragesByLastCheckIns = vi.mocked(
  useGetAveragesByLastCheckIns,
);

const moodEntry = createMoodEntryFixture({ day: "2026-01-05" });

const moodEntries = [
  moodEntry,
  createMoodEntryFixture({
    id: "entry-2",
    day: "2026-01-06",
  }),
];

function mockMoodEntryQuery(
  data: GetMoodEntriesResponse | null,
  isLoading = false,
) {
  mockedUseGetMoodEntryByDay.mockReturnValue({
    data,
    isLoading,
  } as unknown as ReturnType<typeof useGetMoodEntryByDay>);
}

function mockAveragesQuery(isLoading = false) {
  mockedUseGetAveragesByLastCheckIns.mockReturnValue({
    data: {},
    isLoading,
  } as unknown as ReturnType<typeof useGetAveragesByLastCheckIns>);
}

function mockMoodEntriesQuery(
  data: GetMoodEntriesResponse[],
  isLoading = false,
) {
  mockedUseGetMoodEntries.mockReturnValue({
    data,
    isLoading,
  } as unknown as ReturnType<typeof useGetMoodEntries>);
}

function renderHomePage() {
  return render(<HomePage />);
}

describe("HomePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockMoodEntryQuery(null);
    mockAveragesQuery();
    mockMoodEntriesQuery(moodEntries);
  });

  describe("rendering", () => {
    it("renders the hero section", () => {
      renderHomePage();

      expect(screen.getByTestId("hero-section")).toBeInTheDocument();
    });

    it("requests averages for the last five check-ins", () => {
      renderHomePage();

      expect(mockedUseGetAveragesByLastCheckIns).toHaveBeenCalledWith(5);
    });
  });

  describe("today's mood", () => {
    it("displays a skeleton while fetching today's mood entry", () => {
      mockMoodEntryQuery(null, true);

      renderHomePage();

      expect(
        screen.queryByRole("button", { name: "Log today's mood" }),
      ).not.toBeInTheDocument();

      expect(screen.queryByTestId("mood-log-section")).not.toBeInTheDocument();
    });

    it("displays the button when there is no mood entry for today", () => {
      renderHomePage();

      expect(
        screen.getByRole("button", { name: "Log today's mood" }),
      ).toBeInTheDocument();

      expect(screen.queryByTestId("mood-log-section")).not.toBeInTheDocument();
    });

    it("opens the mood logging form when clicking the button", async () => {
      const user = userEvent.setup();

      renderHomePage();

      await user.click(
        screen.getByRole("button", { name: "Log today's mood" }),
      );

      expect(screen.getByTestId("log-mood-form")).toBeInTheDocument();
    });

    it("closes the mood logging form when its close callback is invoked", async () => {
      const user = userEvent.setup();

      renderHomePage();

      await user.click(
        screen.getByRole("button", { name: "Log today's mood" }),
      );

      expect(screen.getByTestId("log-mood-form")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Close mood form" }));

      expect(screen.queryByTestId("log-mood-form")).not.toBeInTheDocument();
    });

    it("displays today's mood entry when one exists", () => {
      mockMoodEntryQuery(moodEntry);

      renderHomePage();

      expect(screen.getByTestId("log-mood-on-any-day")).toBeInTheDocument();

      expect(screen.getByTestId("mood-log-section")).toHaveAttribute(
        "data-day",
        moodEntry.day,
      );

      expect(
        screen.queryByRole("button", { name: "Log today's mood" }),
      ).not.toBeInTheDocument();
    });
  });

  describe("averages section", () => {
    it("displays a skeleton while fetching averages", () => {
      mockAveragesQuery(true);

      renderHomePage();

      expect(
        screen.getByTestId("averages-section-skeleton"),
      ).toBeInTheDocument();

      expect(screen.getByTestId("trends-section")).toBeInTheDocument();
    });

    it("displays the averages section when averages are loaded", () => {
      renderHomePage();

      expect(screen.getByTestId("averages-section")).toBeInTheDocument();

      expect(
        screen.queryByTestId("averages-section-skeleton"),
      ).not.toBeInTheDocument();
    });
  });

  describe("trends section", () => {
    it("displays a skeleton while fetching mood entries", () => {
      mockMoodEntriesQuery(moodEntries, true);

      renderHomePage();

      expect(screen.getByTestId("trends-section-skeleton")).toBeInTheDocument();

      expect(screen.getByTestId("averages-section")).toBeInTheDocument();
    });

    it("displays the trends section when mood entries are loaded", () => {
      renderHomePage();

      expect(screen.getByTestId("trends-section")).toBeInTheDocument();

      expect(screen.getByTestId("trends-section")).toHaveAttribute(
        "data-entry-count",
        "2",
      );

      expect(
        screen.queryByTestId("trends-section-skeleton"),
      ).not.toBeInTheDocument();
    });
  });
});
