import test, { expect } from "@playwright/test";
import { registerAndCompleteOnboarding } from "./helpers/auth";

test("an authenticated user can log today's mood", async ({ page }) => {
  const journalEntry =
    "I had a productive day and enjoyed spending time with my friends.";

  await registerAndCompleteOnboarding(page);

  const logMoodButton = page.getByRole("button", { name: "Log today's mood" });

  await expect(logMoodButton).toBeVisible();

  await logMoodButton.click();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).toBeVisible();

  // Step 1

  await expect(
    page.getByRole("heading", { name: "How was your mood today?" }),
  ).toBeVisible();

  await page.locator('input[type="radio"][value="happy"]').check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2
  await expect(
    page.getByRole("heading", { name: "How did you feel?" }),
  ).toBeVisible();

  await page.getByRole("checkbox", { name: /Calm/ }).check();
  await page.getByRole("checkbox", { name: /Joyful/ }).check();

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 3
  await expect(
    page.getByRole("heading", { name: "Write about your day..." }),
  ).toBeVisible();

  await page.getByPlaceholder("Today, I felt...").fill(journalEntry);

  await page.getByRole("button", { name: "Continue" }).click();

  // Step 4
  await expect(
    page.getByRole("heading", {
      name: "How many hours did you sleep last night?",
    }),
  ).toBeVisible();

  await page.locator('input[type="radio"][value="7-8_hours"]').check();

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Mood logged!")).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Log your mood" }),
  ).not.toBeVisible();

  await expect(page.getByText("Happy", { exact: true })).toBeVisible();

  await expect(
    page.getByRole("paragraph").filter({ hasText: "7-8 hours" }),
  ).toBeVisible();

  await expect(page.getByText(journalEntry, { exact: true })).toBeVisible();

  await expect(page.getByText("#Calm")).toBeVisible();
  await expect(page.getByText("#Joyful")).toBeVisible();

  await expect(logMoodButton).not.toBeVisible();
});
