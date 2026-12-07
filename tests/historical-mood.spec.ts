import { expect, test, type Page } from "@playwright/test";
import { registerAndCompleteOnboarding } from "./helpers/auth";
import { fillMoodForm } from "./helpers/fill-log-mood-form";
import {
  formatDateToIsoStringWithoutTime,
  getCurrentDate,
} from "../src/shared/lib/dates";
import type { MoodEntry } from "../src/features/mood/model/mood.types";

const initialMood = {
  mood: "happy",
  journalEntry: "Today was a productive day.",
  sleepHours: "7-8_hours",
};

const historicalMood = {
  mood: "very_happy",
  journalEntry: "Yesterday was an amazing day. I spent time with friends.",
  sleepHours: "9+",
};

function getPreviousDay() {
  const currentDate = getCurrentDate();
  const previousDate = new Date(currentDate.getTime());

  previousDate.setDate(previousDate.getDate() - 1);

  return {
    date: formatDateToIsoStringWithoutTime(previousDate),
    isPreviousMonth:
      previousDate.getMonth() !== currentDate.getMonth() ||
      previousDate.getFullYear() !== currentDate.getFullYear(),
  };
}

async function openMoodFormForDate(
  page: Page,
  date: string,
  isPreviousMonth: boolean,
) {
  await page.getByRole("button", { name: "Log mood" }).click();

  await expect(
    page.getByRole("heading", { name: "Select a day" }),
  ).toBeVisible();

  if (isPreviousMonth) {
    await page.getByRole("button", { name: "Previous month" }).click();
  }

  const dateButton = page.locator(
    `[data-testid="mood-calendar-day"][data-date="${date}"]`,
  );

  await expect(dateButton).toBeVisible();
  await dateButton.click();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).toBeVisible();
}

test("an authenticated user can log a mood for a previous day", async ({
  page,
}) => {
  const previousDay = getPreviousDay();

  await registerAndCompleteOnboarding(page);

  await page
    .getByRole("button", {
      name: "Log today's mood",
    })
    .click();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).toBeVisible();

  await fillMoodForm(page, initialMood as MoodEntry);

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).not.toBeVisible();

  await expect(page.getByRole("button", { name: "Log mood" })).toBeVisible();

  await openMoodFormForDate(
    page,
    previousDay.date,
    previousDay.isPreviousMonth,
  );

  await fillMoodForm(page, historicalMood as MoodEntry);

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).not.toBeVisible();

  await openMoodFormForDate(
    page,
    previousDay.date,
    previousDay.isPreviousMonth,
  );

  // Step 1
  await expect(
    page.locator('input[type="radio"][value="very_happy"]'),
  ).toBeChecked();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2
  await expect(page.getByRole("checkbox", { name: /Calm/ })).toBeChecked();

  await expect(page.getByRole("checkbox", { name: /Joyful/ })).toBeChecked();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 3
  await expect(page.getByPlaceholder("Today, I felt...")).toHaveValue(
    historicalMood.journalEntry,
  );

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 4
  await expect(page.locator('input[type="radio"][value="9+"]')).toBeChecked();
});
