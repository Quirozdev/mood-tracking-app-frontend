import {
  FEEL_TAGS,
  MOOD_OPTIONS,
  SLEEP_HOURS_OPTIONS,
} from "@/features/mood/model/mood.constants";
import { logMoodSchema } from "@/features/mood/schemas/log-mood.schema";
import { describe, expect, it } from "vitest";

const createValidMoodEntry = () => ({
  day: "2026-01-08",
  mood: MOOD_OPTIONS[0].value,
  feelings: [FEEL_TAGS[0].value],
  journalEntry: "Had a great day!",
  sleepHours: SLEEP_HOURS_OPTIONS[0].value,
});

describe("logMoodSchema", () => {
  it("accepts valid mood entry data", () => {
    expect(logMoodSchema.safeParse(createValidMoodEntry()).success).toBe(true);
  });

  describe("day", () => {
    it.each(["2026-02-30", "2023-02-29", "2026-2-09", "invalid-date"])(
      "rejects invalid date: %s",
      (day) => {
        const result = logMoodSchema.safeParse({
          ...createValidMoodEntry(),
          day,
        });

        expect(result.success).toBe(false);
      },
    );

    it("accepts valid leap-year dates", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        day: "2024-02-29",
      });

      expect(result.success).toBe(true);
    });
  });

  describe("mood", () => {
    it("rejects an invalid mood", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry,
        mood: "invalid-mood",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("feelings", () => {
    it("rejects an empty feelings array", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        feelings: [],
      });

      expect(result.success).toBe(false);
    });

    it("accepts three feelings", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        feelings: Array(3).fill(FEEL_TAGS[0].value),
      });

      expect(result.success).toBe(true);
    });

    it("rejects more than three feelings", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        feelings: Array(4).fill(FEEL_TAGS[0].value),
      });

      expect(result.success).toBe(false);
    });

    it("rejects invalid feelings", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        feelings: ["invalid-feeling"],
      });

      expect(result.success).toBe(false);
    });
  });

  describe("journalEntry", () => {
    it("rejects an empty journal entry", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        journalEntry: "",
      });

      expect(result.success).toBe(false);
    });

    it("accepts journal entries with 150 characters", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        journalEntry: "a".repeat(150),
      });

      expect(result.success).toBe(true);
    });

    it("rejects journal entries longer than 150 characters", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        journalEntry: "a".repeat(151),
      });

      expect(result.success).toBe(false);
    });
  });

  describe("sleepHours", () => {
    it("rejects an invalid sleep duration", () => {
      const result = logMoodSchema.safeParse({
        ...createValidMoodEntry(),
        sleepHours: "invalid-sleep-duration",
      });

      expect(result.success).toBe(false);
    });
  });
});
