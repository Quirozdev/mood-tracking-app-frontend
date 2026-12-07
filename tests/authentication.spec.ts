import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";

test("a new user can register, log in and complete onboarding", async ({
  page,
}) => {
  const email = `e2e-${randomUUID()}@example.com`;
  const password = "Password123!";

  // Register
  await page.goto("auth/register");

  await page
    .getByRole("textbox", {
      name: "Email address",
    })
    .fill(email);

  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: "Sign Up" }).click();

  await expect(page).toHaveURL(/\/auth\/login\/?$/);

  // Log in
  await page.getByRole("textbox", { name: "Email address" }).fill(email);

  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: "Log In" }).click();

  // Onboarding
  await expect(page).toHaveURL(/\/auth\/onboarding\/?$/);

  await expect(page.getByLabel("Name")).toBeVisible();

  await page.getByLabel("Name").fill("Test user");

  await page.locator('form button[type="submit"]').click();

  await expect(page).toHaveURL(/\/$/);
});
