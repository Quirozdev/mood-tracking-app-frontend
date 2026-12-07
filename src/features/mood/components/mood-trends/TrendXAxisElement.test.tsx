import { TrendXAxisElement } from "@/features/mood/components/mood-trends/TrendXAxisElement";
import type { MoodPopOverProps } from "@/features/mood/components/MoodPopover";
import { createMoodEntryFixture } from "@/features/mood/test/fixtures/mood-entry.fixture";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/mood/components/MoodPopover", () => ({
  MoodPopOver: ({
    moodEntry,
    isPopOverVisible,
    position,
    onChangeVisibility,
  }: MoodPopOverProps) =>
    isPopOverVisible ? (
      <div
        role="dialog"
        aria-label="Mood details"
        data-testid="mood-popover"
        data-day={moodEntry.day}
        data-top={position.top}
        data-left={position.left}
        data-right={position.right}
        data-bottom={position.bottom}
      >
        <button type="button" onClick={onChangeVisibility}>
          Close popover
        </button>
      </div>
    ) : null,
}));

const HEIGHT_PER_Y_VALUE = 20;

function renderTrendElement(moodEntry = createMoodEntryFixture()) {
  return render(
    <TrendXAxisElement
      moodEntry={moodEntry}
      heightPerYValue={HEIGHT_PER_Y_VALUE}
    />,
  );
}

describe("TrendXAxisElement", () => {
  describe("rendering", () => {
    it("renders the correct mood icon", () => {
      renderTrendElement();

      expect(
        screen.getByRole("img", {
          name: "Happy face",
        }),
      ).toBeInTheDocument();
    });

    it("renders the correct month and day", () => {
      renderTrendElement();

      expect(screen.getByText("January")).toBeInTheDocument();

      expect(screen.getByText("05")).toBeInTheDocument();
    });

    it("renders the mood entry's date correctly", () => {
      renderTrendElement(
        createMoodEntryFixture({
          day: "2026-12-25",
        }),
      );

      expect(screen.getByText("December")).toBeInTheDocument();

      expect(screen.getByText("25")).toBeInTheDocument();
    });
  });

  describe("bar height", () => {
    it.each([
      {
        sleepHours: "0-2_hours",
        multiplier: 1,
      },
      {
        sleepHours: "3-4_hours",
        multiplier: 2,
      },
      {
        sleepHours: "5-6_hours",
        multiplier: 3,
      },
      {
        sleepHours: "7-8_hours",
        multiplier: 4,
      },
      {
        sleepHours: "9+",
        multiplier: 5,
      },
    ] as const)(
      "calculates the correct height for $sleepHours",
      ({ sleepHours, multiplier }) => {
        renderTrendElement(
          createMoodEntryFixture({
            sleepHours,
          }),
        );

        const moodIcon = screen.getByRole("img", {
          name: "Happy face",
        });

        const bar = moodIcon.parentElement;

        expect(bar).not.toBeNull();

        expect(bar).toHaveStyle({
          height: `${HEIGHT_PER_Y_VALUE * multiplier}px`,
        });
      },
    );
  });

  describe("popover", () => {
    it("does not display the popover initially", () => {
      renderTrendElement();

      expect(
        screen.queryByRole("dialog", {
          name: "Mood details",
        }),
      ).not.toBeInTheDocument();
    });

    it("opens the popover when clicking the mood bar", async () => {
      const user = userEvent.setup();

      renderTrendElement();

      await user.click(
        screen.getByRole("img", {
          name: "Happy face",
        }),
      );

      expect(
        screen.getByRole("dialog", {
          name: "Mood details",
        }),
      ).toBeInTheDocument();
    });

    it("passes the correct mood entry to the popover", async () => {
      const user = userEvent.setup();

      const moodEntry = createMoodEntryFixture({
        day: "2026-01-15",
      });

      renderTrendElement(moodEntry);

      await user.click(
        screen.getByRole("img", {
          name: "Happy face",
        }),
      );

      expect(screen.getByTestId("mood-popover")).toHaveAttribute(
        "data-day",
        "2026-01-15",
      );
    });

    it("passes the correct position to the popover", async () => {
      const user = userEvent.setup();

      renderTrendElement();

      const moodIcon = screen.getByRole("img", {
        name: "Happy face",
      });

      const bar = moodIcon.parentElement;

      if (!bar) {
        throw new Error("Mood bar was not found");
      }

      vi.spyOn(bar, "getBoundingClientRect").mockReturnValue({
        x: 10,
        y: 20,
        width: 50,
        height: 100,
        top: 20,
        right: 60,
        bottom: 120,
        left: 10,
        toJSON: () => ({}),
      });

      await user.click(moodIcon);

      const popover = screen.getByTestId("mood-popover");

      expect(popover).toHaveAttribute("data-top", "20");
      expect(popover).toHaveAttribute("data-left", "10");
      expect(popover).toHaveAttribute(
        "data-right",
        String(window.innerWidth - 60),
      );
      expect(popover).toHaveAttribute("data-bottom", "120");
    });

    it("closes the popover when its visibility callback is invoked", async () => {
      const user = userEvent.setup();

      renderTrendElement();

      await user.click(
        screen.getByRole("img", {
          name: "Happy face",
        }),
      );

      expect(
        screen.getByRole("dialog", {
          name: "Mood details",
        }),
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", {
          name: "Close popover",
        }),
      );

      waitFor(() => {
        expect(
          screen.queryByRole("dialog", {
            name: "Mood details",
          }),
        ).not.toBeInTheDocument();
      });
    });
  });
});
