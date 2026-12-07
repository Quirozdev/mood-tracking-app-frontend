import {
  addDaysFromDate,
  extractDateComponentsFromIsoStringDateWithoutTime,
  formatDateString,
  formatDateToIsoStringWithoutTime,
  getCurrentDate,
  getDayFromDateString,
  getMonthNameFromDateString,
  getNextDatesInIsoString,
  getPreviousDatesInIsoString,
  getStartAndEndDateOfDateMonth,
  subtractDaysFromDate,
} from "@/shared/lib/dates";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("getCurrentDate", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the current date", () => {
    const currentDate = new Date(2026, 11, 4);

    vi.useFakeTimers();
    vi.setSystemTime(currentDate);

    expect(getCurrentDate()).toEqual(currentDate);
  });
});

describe("extractDateComponentsFromIsoStringDateWithoutTime", () => {
  it("extracts date components correctly", () => {
    expect(
      extractDateComponentsFromIsoStringDateWithoutTime("2026-03-09"),
    ).toEqual({ year: 2026, month: 2, day: 9 });
  });

  it("returns zero-based month", () => {
    expect(
      extractDateComponentsFromIsoStringDateWithoutTime("2026-01-15").month,
    ).toBe(0);
  });
});

describe("formatDateToIsoStringWithoutTime", () => {
  it("formats dates using YYYY-MM-DD", () => {
    expect(formatDateToIsoStringWithoutTime(new Date(2026, 0, 5))).toBe(
      "2026-01-05",
    );
  });

  it("does not add unnecessary zeros to double-digit values", () => {
    expect(formatDateToIsoStringWithoutTime(new Date(2026, 10, 25))).toBe(
      "2026-11-25",
    );
  });
});

describe("subtractDaysFromDate", () => {
  it("subtracts days correctly", () => {
    const date = new Date(2026, 0, 15);

    expect(
      formatDateToIsoStringWithoutTime(subtractDaysFromDate(date, 5)),
    ).toBe("2026-01-10");
  });

  it("handles month boundaries", () => {
    const date = new Date(2026, 2, 1);

    expect(
      formatDateToIsoStringWithoutTime(subtractDaysFromDate(date, 1)),
    ).toBe("2026-02-28");
  });

  it("does not mutate the original date", () => {
    const date = new Date(2026, 0, 15);

    subtractDaysFromDate(date, 5);

    expect(formatDateToIsoStringWithoutTime(date)).toBe("2026-01-15");
  });
});

describe("addDaysFromDate", () => {
  it("adds days correctly", () => {
    const date = new Date(2026, 0, 15);

    expect(formatDateToIsoStringWithoutTime(addDaysFromDate(date, 5))).toBe(
      "2026-01-20",
    );
  });

  it("handles month boundaries", () => {
    const date = new Date(2026, 0, 31);

    expect(formatDateToIsoStringWithoutTime(addDaysFromDate(date, 1))).toBe(
      "2026-02-01",
    );
  });

  it("handles year boundaries", () => {
    const date = new Date(2026, 11, 31);

    expect(formatDateToIsoStringWithoutTime(addDaysFromDate(date, 1))).toBe(
      "2027-01-01",
    );
  });

  it("does not mutate the original date", () => {
    const date = new Date(2026, 0, 15);

    addDaysFromDate(date, 5);

    expect(formatDateToIsoStringWithoutTime(date)).toBe("2026-01-15");
  });
});

describe("getMonthNameFromDateString", () => {
  it.each([
    ["2026-01-15", "January"],
    ["2026-02-15", "February"],
    ["2026-03-15", "March"],
    ["2026-04-15", "April"],
    ["2026-05-15", "May"],
    ["2026-06-15", "June"],
    ["2026-07-15", "July"],
    ["2026-08-15", "August"],
    ["2026-09-15", "September"],
    ["2026-10-15", "October"],
    ["2026-11-15", "November"],
    ["2026-12-15", "December"],
  ])("returns the correct month for %s", (date, expected) => {
    expect(getMonthNameFromDateString(date)).toBe(expected);
  });
});

describe("getDayFromDateString", () => {
  it("pads single-digit days with zero", () => {
    expect(getDayFromDateString("2026-01-05")).toBe("05");
  });

  it("does not pad double-digit days", () => {
    expect(getDayFromDateString("2026-01-15")).toBe("15");
  });
});

describe("getPreviousDatesInIsoString", () => {
  it("returns the requested number of previous dates", () => {
    expect(getPreviousDatesInIsoString("2026-03-05", 3)).toEqual([
      "2026-03-04",
      "2026-03-03",
      "2026-03-02",
    ]);
  });

  it("handles month boundaries", () => {
    expect(getPreviousDatesInIsoString("2026-03-02", 3)).toEqual([
      "2026-03-01",
      "2026-02-28",
      "2026-02-27",
    ]);
  });

  it("handles year boundaries", () => {
    expect(getPreviousDatesInIsoString("2026-01-02", 2)).toEqual([
      "2026-01-01",
      "2025-12-31",
    ]);
  });

  it("returns an empty array when previous is zero", () => {
    expect(getPreviousDatesInIsoString("2026-03-05", 0)).toEqual([]);
  });
});

describe("getNextDatesInIsoString", () => {
  it("returns the requested number of next dates", () => {
    expect(getNextDatesInIsoString("2026-03-05", 3)).toEqual([
      "2026-03-06",
      "2026-03-07",
      "2026-03-08",
    ]);
  });

  it("handles month boundaries", () => {
    expect(getNextDatesInIsoString("2026-02-27", 3)).toEqual([
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
    ]);
  });

  it("handles year boundaries", () => {
    expect(getNextDatesInIsoString("2026-12-30", 3)).toEqual([
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
  });

  it("returns an empty array when next is zero", () => {
    expect(getNextDatesInIsoString("2026-03-05", 0)).toEqual([]);
  });
});

describe("formatDateString", () => {
  it("formats a date using the provided format", () => {
    expect(formatDateString("2026-02-09", "MMMM D, YYYY")).toBe(
      "February 9, 2026",
    );
  });

  it("supports different date formats", () => {
    expect(formatDateString("2026-02-09", "DD/MM/YYYY")).toBe("09/02/2026");
  });
});

describe("getStartAndEndDateOfDateMonth", () => {
  it.each([
    ["2026-02-15", "2026-02-01", "2026-02-28"],
    ["2024-02-15", "2024-02-01", "2024-02-29"],
    ["2026-03-15", "2026-03-01", "2026-03-31"],
    ["2026-01-15", "2026-01-01", "2026-01-31"],
    ["2026-12-31", "2026-12-01", "2026-12-31"],
  ])(
    "returns the correct boundaries for %s",
    (referenceDate, startOfMonth, endOfMonth) => {
      expect(getStartAndEndDateOfDateMonth(referenceDate)).toEqual({
        startOfMonth,
        endOfMonth,
      });
    },
  );
});
