import { type MoodEntry } from "../../src/features/mood/model/mood.types";
import { type Page } from "@playwright/test";

export async function fillMoodForm(page: Page, values: MoodEntry) {
  // Step 1
  await page.locator(`input[type="radio"][value="${values.mood}"]`).check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2
  await page.getByRole("checkbox", { name: /Calm/ }).check();
  await page.getByRole("checkbox", { name: /Joyful/ }).check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 3
  await page.getByPlaceholder("Today, I felt...").fill(values.journalEntry);

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 4
  await page
    .locator(`input[type="radio"][value="${values.sleepHours}"]`)
    .check();

  await page.getByRole("button", { name: "Submit" }).click();
}
