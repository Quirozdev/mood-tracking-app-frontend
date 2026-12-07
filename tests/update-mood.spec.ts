import { registerAndCompleteOnboarding } from "./helpers/auth";
import test, { expect } from "@playwright/test";
import {
  getCurrentDate,
  formatDateToIsoStringWithoutTime,
} from "../src/shared/lib/dates";

test("an authenticated user can update an existing mood entry", async ({
  page,
}) => {
  const initialJournalEntry =
    "I had a productive day and enjoyed spending time with my friends.";

  const updatedJournalEntry =
    "After reflecting on my day, I feel extremely happy and well rested.";

  await registerAndCompleteOnboarding(page);

  await page.getByRole("button", { name: "Log today's mood" }).click();

  // Step 1
  await page.locator('input[type="radio"][value="happy"]').check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2
  await page.getByRole("checkbox", { name: /Calm/ }).check();
  await page.getByRole("checkbox", { name: /Joyful/ }).check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 3
  await page.getByPlaceholder("Today, I felt...").fill(initialJournalEntry);

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 4
  await page.locator('input[type="radio"][value="7-8_hours"]').check();

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(
    page.getByText(initialJournalEntry, { exact: true }),
  ).toBeVisible();

  // open existing mood entry for editing

  await page.getByRole("button", { name: "Log mood" }).click();

  await expect(
    page.getByRole("heading", { name: "Select a day" }),
  ).toBeVisible();

  const todayButton = page.locator(
    `[data-testid="mood-calendar-day"][data-date="${formatDateToIsoStringWithoutTime(getCurrentDate())}"]`,
  );

  await expect(todayButton).toHaveCount(1);
  await todayButton.click();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).toBeVisible();

  // Step 1: Existing mood
  await expect(
    page.locator('input[type="radio"][value="happy"]'),
  ).toBeChecked();

  // Edit the mood
  await page.locator('input[type="radio"][value="very_happy"]').check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2: Existing feelings
  const calmCheckbox = page.getByRole("checkbox", { name: /Calm/ });
  const joyfulCheckbox = page.getByRole("checkbox", { name: /Joyful/ });

  await expect(calmCheckbox).toBeChecked();
  await expect(joyfulCheckbox).toBeChecked();

  // Remove only Calm
  await calmCheckbox.uncheck();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 3: Existing journal entry
  const journalInput = page.getByPlaceholder("Today, I felt...");

  await expect(journalInput).toHaveValue(initialJournalEntry);

  // Update journal entry
  await journalInput.fill(updatedJournalEntry);

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 4: Existing sleep hours
  await expect(
    page.locator('input[type="radio"][value="7-8_hours"]'),
  ).toBeChecked();

  // Update sleep hours
  await page.locator('input[type="radio"][value="9+"]').check();

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Mood logged!")).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).not.toBeVisible();

  // Verify updated values
  await expect(page.getByText("Very Happy", { exact: true })).toBeVisible();

  await expect(
    page.getByText(updatedJournalEntry, { exact: true }),
  ).toBeVisible();

  await expect(page.getByText("#Joyful")).toBeVisible();

  await expect(page.getByText("#Calm")).not.toBeVisible();

  await expect(
    page.getByRole("paragraph").filter({ hasText: /^9\+/ }),
  ).toBeVisible();

  await expect(
    page.getByText(initialJournalEntry, { exact: true }),
  ).not.toBeVisible();
});
