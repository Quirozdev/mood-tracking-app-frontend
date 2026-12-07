import VerySadFaceWhiteIcon from "@/assets/images/icon-very-sad-white.svg";
import SadFaceWhiteIcon from "@/assets/images/icon-sad-white.svg";
import NeutralFaceWhiteIcon from "@/assets/images/icon-neutral-white.svg";
import HappyFaceWhiteIcon from "@/assets/images/icon-happy-white.svg";
import VeryHappyFaceWhiteIcon from "@/assets/images/icon-very-happy-white.svg";
import {
  getMoodQuote,
  getMetadata,
  getMoodOptionData,
  getSleepHoursOptionData,
  getFeelTagOptionData,
} from "@/features/mood/lib/mood";
import {
  FEEL_TAGS,
  MOOD_OPTIONS,
  MOOD_QUOTES,
  SLEEP_HOURS_OPTIONS,
} from "@/features/mood/model/mood.constants";
import type { Mood } from "@/features/mood/model/mood.types";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getMoodQuote", () => {
  it.each(MOOD_OPTIONS)(
    "returns the first quote for mood $value when random is zero",
    ({ value }) => {
      vi.spyOn(Math, "random").mockReturnValue(0);

      expect(getMoodQuote(value)).toBe(MOOD_QUOTES[value][0]);
    },
  );

  it.each(MOOD_OPTIONS)(
    "returns the last quote for mood $value when random is close to one",
    ({ value }) => {
      vi.spyOn(Math, "random").mockReturnValue(0.999999);

      const quotes = MOOD_QUOTES[value];

      expect(getMoodQuote(value)).toBe(quotes[quotes.length - 1]);
    },
  );
});

describe("getMetadata", () => {
  const metadataCases = [
    {
      mood: "very_sad",
      expected: {
        icon: VerySadFaceWhiteIcon,
        alt: "Very sad face",
        colorClass: "bg-red-300",
      },
    },
    {
      mood: "sad",
      expected: {
        icon: SadFaceWhiteIcon,
        alt: "Sad face",
        colorClass: "bg-indigo-200",
      },
    },
    {
      mood: "neutral",
      expected: {
        icon: NeutralFaceWhiteIcon,
        alt: "Neutral face",
        colorClass: "bg-blue-300",
      },
    },
    {
      mood: "happy",
      expected: {
        icon: HappyFaceWhiteIcon,
        alt: "Happy face",
        colorClass: "bg-green-300",
      },
    },
    {
      mood: "very_happy",
      expected: {
        icon: VeryHappyFaceWhiteIcon,
        alt: "Very happy face",
        colorClass: "bg-amber-300",
      },
    },
  ] satisfies {
    mood: Mood;
    expected: ReturnType<typeof getMetadata>;
  }[];

  it.each(metadataCases)(
    "returns correct metadata for $mood",
    ({ mood, expected }) => {
      expect(getMetadata(mood)).toEqual(expected);
    },
  );
});

describe("getMoodOptionData", () => {
  it.each(MOOD_OPTIONS)(
    "returns the correct option for mood $value",
    (option) => {
      expect(getMoodOptionData(option.value)).toEqual(option);
    },
  );
});

describe("getSleepHoursOptionData", () => {
  it.each(SLEEP_HOURS_OPTIONS)(
    "returns the correct option for sleep duration $value",
    (option) => {
      expect(getSleepHoursOptionData(option.value)).toEqual(option);
    },
  );
});

describe("getFeelTagOptionData", () => {
  it.each(FEEL_TAGS)(
    "returns the correct option for feeling $value",
    (option) => {
      expect(getFeelTagOptionData(option.value)).toEqual(option);
    },
  );
});
