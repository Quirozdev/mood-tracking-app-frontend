import { AverageCard } from "@/features/mood/components/mood-averages/AverageCard";
import type { MoodAverages } from "@/features/mood/model/mood.types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function createMoodData(
  last: Partial<MoodAverages["mood"]["last"]> = {},
  previous: Partial<MoodAverages["mood"]["previous"]> = {},
): MoodAverages["mood"] {
  return {
    last: {
      value: "happy",
      average: 1,
      days: 5,
      ...last,
    },
    previous: {
      value: "neutral",
      average: 0,
      days: 5,
      ...previous,
    },
  };
}

function createSleepData(
  last: Partial<MoodAverages["sleepHours"]["last"]> = {},
  previous: Partial<MoodAverages["sleepHours"]["previous"]> = {},
): MoodAverages["sleepHours"] {
  return {
    last: {
      value: "7-8_hours",
      average: 3,
      days: 5,
      ...last,
    },
    previous: {
      value: "5-6_hours",
      average: 2,
      days: 5,
      ...previous,
    },
  };
}

function renderMoodCard(data = createMoodData()) {
  return render(<AverageCard title="Average Mood" type="mood" data={data} />);
}

function renderSleepCard(data = createSleepData()) {
  return render(
    <AverageCard title="Average Sleep" type="sleepHours" data={data} />,
  );
}

describe("AverageCard", () => {
  describe("empty state", () => {
    it("renders the mood empty state when fewer than five check-ins exist", () => {
      renderMoodCard(createMoodData({ days: 4 }));

      expect(screen.getByText("Keep tracking!")).toBeInTheDocument();

      expect(
        screen.getByText("Log 5 check-ins to see your average mood."),
      ).toBeInTheDocument();
    });

    it("renders the sleep empty state when fewer than five check-ins exist", () => {
      renderSleepCard(createSleepData({ days: 4 }));

      expect(screen.getByText("Not enough data yet!")).toBeInTheDocument();

      expect(
        screen.getByText("Track 5 nights to view average sleep."),
      ).toBeInTheDocument();
    });
  });

  describe("minimum check-in threshold", () => {
    it("displays the mood average when exactly five check-ins exist", () => {
      renderMoodCard(createMoodData({ days: 5 }));

      expect(screen.getByText("Last 5 Check-ins")).toBeInTheDocument();

      expect(
        screen.getByRole("img", { name: "Happy face" }),
      ).toBeInTheDocument();
    });

    it("displays the sleep average when exactly five check-ins exist", () => {
      renderSleepCard(createSleepData({ days: 5 }));

      expect(screen.getByText("7-8 hours")).toBeInTheDocument();

      expect(screen.getByText("Last 5 Check-ins")).toBeInTheDocument();
    });
  });

  describe("previous check-ins", () => {
    it("displays how many additional check-ins are needed for mood comparison", () => {
      renderMoodCard(createMoodData({ days: 5 }, { days: 3 }));

      expect(
        screen.getByText(
          "Log at least 2 more check-ins to compare your latest five check-ins with the five before them.",
        ),
      ).toBeInTheDocument();
    });

    it("displays how many additional check-ins are needed for sleep comparison", () => {
      renderSleepCard(createSleepData({ days: 5 }, { days: 4 }));

      expect(
        screen.getByText(
          "Log at least 1 more check-ins to compare your latest five check-ins with the five before them.",
        ),
      ).toBeInTheDocument();
    });
  });

  describe("mood metadata", () => {
    it("displays the correct mood icon and label", () => {
      renderMoodCard(createMoodData({ value: "very_happy" }));

      expect(
        screen.getByRole("img", { name: "Very happy face" }),
      ).toBeInTheDocument();

      expect(screen.getByText("Very happy face")).toBeInTheDocument();
    });
  });

  describe("sleep metadata", () => {
    it("displays the correct sleep duration label", () => {
      renderSleepCard(createSleepData({ value: "9+" }));

      expect(screen.getByText("9+ hours")).toBeInTheDocument();
    });
  });

  describe("mood trends", () => {
    it.each([
      {
        description: "increase",
        lastAverage: 2,
        previousAverage: 1,
        expectedText: "Increase from the previous 5 check-ins",
      },
      {
        description: "decrease",
        lastAverage: -1,
        previousAverage: 0,
        expectedText: "Decrease from the previous 5 check-ins",
      },
      {
        description: "no change",
        lastAverage: 1,
        previousAverage: 1,
        expectedText: "Same as the previous 5 check-ins",
      },
    ])(
      "displays the correct mood trend when there is a $description",
      ({ lastAverage, previousAverage, expectedText }) => {
        renderMoodCard(
          createMoodData(
            { average: lastAverage },
            { average: previousAverage },
          ),
        );

        expect(screen.getByText(expectedText)).toBeInTheDocument();
      },
    );
  });

  describe("sleep trends", () => {
    it.each([
      {
        description: "increase",
        lastAverage: 3,
        previousAverage: 2,
        expectedText: "Increase from the previous 5 check-ins",
      },
      {
        description: "decrease",
        lastAverage: 1,
        previousAverage: 2,
        expectedText: "Decrease from the previous 5 check-ins",
      },
      {
        description: "no change",
        lastAverage: 2,
        previousAverage: 2,
        expectedText: "Same as the previous 5 check-ins",
      },
    ])(
      "displays the correct sleep trend when there is a $description",
      ({ lastAverage, previousAverage, expectedText }) => {
        renderSleepCard(
          createSleepData(
            { average: lastAverage },
            { average: previousAverage },
          ),
        );

        expect(screen.getByText(expectedText)).toBeInTheDocument();
      },
    );

    it("uses the previous check-in count when averages are equal", () => {
      renderSleepCard(
        createSleepData({ average: 2, days: 7 }, { average: 2, days: 5 }),
      );

      expect(
        screen.getByText("Same as the previous 5 check-ins"),
      ).toBeInTheDocument();
    });
  });
});
