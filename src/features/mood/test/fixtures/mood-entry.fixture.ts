import type { GetMoodEntriesResponse } from "@/features/mood/model/mood.types";

export function createMoodEntryFixture(
  overrides: Partial<GetMoodEntriesResponse> = {},
): GetMoodEntriesResponse {
  return {
    id: "entry-1",
    day: "2024-01-05",
    mood: "happy",
    feelings: ["calm"],
    journalEntry: "Had a good day!",
    sleepHours: "7-8_hours",
    ...overrides,
  } satisfies GetMoodEntriesResponse;
}
