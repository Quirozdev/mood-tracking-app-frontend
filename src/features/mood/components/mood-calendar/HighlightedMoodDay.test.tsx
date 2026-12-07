import { HighlightedMoodDay } from "@/features/mood/components/mood-calendar/HighlightedMoodDay";
import { createMoodEntryFixture } from "@/features/mood/test/fixtures/mood-entry.fixture";
import { getMoodOptionData } from "@/features/mood/lib/mood";
import dayjs, { type Dayjs } from "dayjs";
import type { ComponentProps, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@mui/material/Badge", () => ({
  default: ({
    children,
    badgeContent,
  }: {
    children: ReactNode;
    badgeContent?: ReactNode;
  }) => (
    <div data-testid="mood-badge">
      {children}
      {badgeContent}
    </div>
  ),
}));

vi.mock("@mui/x-date-pickers/PickerDay", () => ({
  PickerDay: ({
    day,
    outsideCurrentMonth,
    selected,
    disabled,
  }: {
    day: Dayjs;
    outsideCurrentMonth: boolean;
    selected?: boolean;
    disabled?: boolean;
  }) => (
    <button
      type="button"
      data-testid="picker-day"
      data-day={day.format("YYYY-MM-DD")}
      data-outside-current-month={String(outsideCurrentMonth)}
      data-selected={String(selected ?? false)}
      disabled={disabled}
    >
      {day.date()}
    </button>
  ),
}));

type Props = ComponentProps<typeof HighlightedMoodDay>;

const moodEntry = createMoodEntryFixture({
  day: "2024-01-05",
});

const mood = moodEntry.mood;

function renderHighlightedMoodDay(overrides: Partial<Props> = {}) {
  const props: Props = {
    day: dayjs("2024-01-05"),
    outsideCurrentMonth: false,
    isFirstVisibleCell: false,
    isLastVisibleCell: false,
    onDaySelect: vi.fn(),
    ...overrides,
  };

  return render(<HighlightedMoodDay {...props} />);
}

describe("HighlightedMoodDay", () => {
  describe("highlighting", () => {
    it("displays the correct mood icon when the day has a highlighted mood", () => {
      const metadata = getMoodOptionData(mood);

      renderHighlightedMoodDay({
        highlightedDays: [
          {
            day: 5,
            mood,
          },
        ],
      });

      const moodIcon = screen.getByRole("img", {
        name: metadata.label,
      });

      expect(moodIcon).toHaveAttribute("src", metadata.icon);
    });

    it("does not display a mood icon when the day has no highlighted mood", () => {
      renderHighlightedMoodDay({
        highlightedDays: [
          {
            day: 10,
            mood,
          },
        ],
      });

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });

    it("does not display a mood icon when the day belongs to another month", () => {
      renderHighlightedMoodDay({
        outsideCurrentMonth: true,
        highlightedDays: [
          {
            day: 5,
            mood,
          },
        ],
      });

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });
  });

  describe("PickerDay", () => {
    it("passes the correct day and props to PickerDay", () => {
      renderHighlightedMoodDay({
        day: dayjs("2024-01-15"),
        outsideCurrentMonth: false,
        selected: true,
        disabled: true,
      });

      const pickerDay = screen.getByTestId("picker-day");

      expect(pickerDay).toHaveAttribute("data-day", "2024-01-15");

      expect(pickerDay).toHaveAttribute("data-outside-current-month", "false");

      expect(pickerDay).toHaveAttribute("data-selected", "true");

      expect(pickerDay).toBeDisabled();
    });
  });
});
