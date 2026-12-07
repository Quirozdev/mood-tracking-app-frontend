import { MoodCalendar } from "@/features/mood/components/mood-calendar/MoodCalendar";
import { useGetMoodEntries } from "@/features/mood/hooks/use-get-mood-entries";
import { createMoodEntryFixture } from "@/features/mood/test/fixtures/mood-entry.fixture";
import type { Mood } from "@/features/mood/model/mood.types";
import {
  formatDateToIsoStringWithoutTime,
  getStartAndEndDateOfDateMonth,
} from "@/shared/lib/dates";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/mood/hooks/use-get-mood-entries", () => ({
  useGetMoodEntries: vi.fn(),
}));

type HighlightedDay = {
  day: number;
  mood: Mood;
};

type MockDateValue = {
  toDate: () => Date;
};

type MockDateCalendarProps = {
  loading?: boolean;
  renderLoading?: () => ReactNode;
  onChange?: (value: MockDateValue | null) => void;
  onMonthChange?: (month: MockDateValue) => void;
  slotProps?: {
    day?: {
      highlightedDays?: HighlightedDay[];
    };
  };
};

vi.mock("@mui/x-date-pickers/DateCalendar", () => ({
  DateCalendar: ({
    loading,
    renderLoading,
    onChange,
    onMonthChange,
    slotProps,
  }: MockDateCalendarProps) => {
    const highlightedDays = slotProps?.day?.highlightedDays ?? [];

    return (
      <div data-testid="date-calendar">
        {loading && renderLoading?.()}

        <div
          data-testid="highlighted-days"
          data-days={JSON.stringify(highlightedDays)}
        />

        <button
          type="button"
          onClick={() =>
            onChange?.({
              toDate: () => new Date(2026, 1, 15, 12),
            })
          }
        >
          Select date
        </button>

        <button type="button" onClick={() => onChange?.(null)}>
          Clear selection
        </button>

        <button
          type="button"
          onClick={() =>
            onMonthChange?.({
              toDate: () => new Date(2026, 2, 15, 12),
            })
          }
        >
          Change month
        </button>
      </div>
    );
  },
}));

vi.mock("@mui/x-date-pickers/DayCalendarSkeleton", () => ({
  DayCalendarSkeleton: () => <div data-testid="day-calendar-skeleton" />,
}));

const mockedUseGetMoodEntries = vi.mocked(useGetMoodEntries);

const mockOnPick = vi.fn();

const moodEntries = [
  createMoodEntryFixture({
    id: "entry-1",
    day: "2026-01-05",
  }),
  createMoodEntryFixture({
    id: "entry-2",
    day: "2026-01-19",
  }),
];

function mockMoodEntriesQuery(
  data: ReturnType<typeof createMoodEntryFixture>[] | undefined,
  isLoading = false,
) {
  mockedUseGetMoodEntries.mockReturnValue({
    data,
    isLoading,
  } as unknown as ReturnType<typeof useGetMoodEntries>);
}

function renderMoodCalendar() {
  return render(<MoodCalendar onPick={mockOnPick} />);
}

function getMonthRange(date: Date) {
  return getStartAndEndDateOfDateMonth(formatDateToIsoStringWithoutTime(date));
}

describe("MoodCalendar", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockMoodEntriesQuery([]);
  });

  describe("initialization", () => {
    it("requests mood entries for the current month", () => {
      renderMoodCalendar();

      const expectedRange = getMonthRange(new Date());

      expect(mockedUseGetMoodEntries).toHaveBeenCalledWith({
        from: expectedRange.startOfMonth,
        to: expectedRange.endOfMonth,
      });
    });
  });

  describe("loading state", () => {
    it("displays the calendar skeleton while loading", () => {
      mockMoodEntriesQuery(undefined, true);

      renderMoodCalendar();

      expect(screen.getByTestId("day-calendar-skeleton")).toBeInTheDocument();
    });

    it("does not display the calendar skeleton when loading is finished", () => {
      mockMoodEntriesQuery([]);

      renderMoodCalendar();

      expect(
        screen.queryByTestId("day-calendar-skeleton"),
      ).not.toBeInTheDocument();
    });
  });

  describe("highlighted days", () => {
    it("passes the correct highlighted days to the calendar", () => {
      mockMoodEntriesQuery(moodEntries);

      renderMoodCalendar();

      const expectedHighlightedDays = moodEntries.map((entry) => ({
        day: Number(entry.day.split("-")[2]),
        mood: entry.mood,
      }));

      const highlightedDays = screen.getByTestId("highlighted-days");

      expect(highlightedDays).toHaveAttribute(
        "data-days",
        JSON.stringify(expectedHighlightedDays),
      );
    });

    it("passes an empty array when there are no mood entries", () => {
      mockMoodEntriesQuery(undefined);

      renderMoodCalendar();

      expect(screen.getByTestId("highlighted-days")).toHaveAttribute(
        "data-days",
        JSON.stringify([]),
      );
    });
  });

  describe("date selection", () => {
    it("calls onPick with the selected date in ISO format", async () => {
      const user = userEvent.setup();

      renderMoodCalendar();

      await user.click(
        screen.getByRole("button", {
          name: "Select date",
        }),
      );

      const expectedDate = formatDateToIsoStringWithoutTime(
        new Date(2026, 1, 15, 12),
      );

      expect(mockOnPick).toHaveBeenCalledWith(expectedDate);
    });

    it("does not call onPick when the selected date is null", async () => {
      const user = userEvent.setup();

      renderMoodCalendar();

      await user.click(
        screen.getByRole("button", {
          name: "Clear selection",
        }),
      );

      expect(mockOnPick).not.toHaveBeenCalled();
    });
  });

  describe("month navigation", () => {
    it("requests mood entries for the newly selected month", async () => {
      const user = userEvent.setup();

      renderMoodCalendar();

      await user.click(
        screen.getByRole("button", {
          name: "Change month",
        }),
      );

      const expectedRange = getMonthRange(new Date(2026, 2, 15, 12));

      expect(mockedUseGetMoodEntries).toHaveBeenLastCalledWith({
        from: expectedRange.startOfMonth,
        to: expectedRange.endOfMonth,
      });
    });
  });
});
