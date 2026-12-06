import type { FEEL_TAGS } from "@/features/mood/model/mood.constants";

export type Mood = "very_sad" | "sad" | "neutral" | "happy" | "very_happy";

export type SleepHours =
  "0-2_hours" | "3-4_hours" | "5-6_hours" | "7-8_hours" | "9+";

export type FeelTagValue = (typeof FEEL_TAGS)[number]["value"];

export interface MoodEntry {
  id: string;
  day: string;
  mood: Mood;
  feelings: string[];
  journalEntry: string;
  sleepHours: SleepHours;
  createdAt: string;
  updatedAt: string | null;
}

export interface GetMoodEntriesInput {
  from?: string;
  to?: string;
}

export interface LogMoodInput {
  mood: Mood;
  feelings: string[];
  journalEntry: string;
  sleepHours: SleepHours;
}

export interface MoodAverages {
  mood: {
    last: {
      value: Mood;
      average: number;
      days: number;
    };
    previous: {
      value: Mood;
      average: number;
      days: number;
    };
  };
  sleepHours: {
    last: {
      value: SleepHours;
      average: number;
      days: number;
    };
    previous: {
      value: SleepHours;
      average: number;
      days: number;
    };
  };
}

export type GetMoodEntriesResponse = Omit<MoodEntry, "createdAt" | "updatedAt">;
