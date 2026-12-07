import { expect, test } from "@playwright/test";
import { registerAndCompleteOnboarding } from "./helpers/auth";
import { ACCESS_TOKEN_KEY } from "../src/features/auth/model/auth.types";

function getProfileDropdownButton(page: import("@playwright/test").Page) {
  return page.locator("button").filter({
    has: page.locator('img[alt="Dropdown icon"]'),
  });
}

test("an authenticated user can log out", async ({ page }) => {
  await registerAndCompleteOnboarding(page);

  // Verify that the user is authenticated
  const accessToken = await page.evaluate(
    (key) => localStorage.getItem(key),
    ACCESS_TOKEN_KEY,
  );

  expect(accessToken).toBeTruthy();

  await getProfileDropdownButton(page).click();

  const logoutButton = page.getByRole("button", {
    name: "Logout",
    exact: true,
  });

  await expect(logoutButton).toBeVisible();

  await logoutButton.click();

  await expect(page).toHaveURL(/\/auth\/login\/?$/);

  await expect(page.getByLabel("Email address")).toBeVisible();

  await expect(page.getByLabel("Password")).toBeVisible();

  // Verify that the access token was removed
  await expect
    .poll(() =>
      page.evaluate((key) => localStorage.getItem(key), ACCESS_TOKEN_KEY),
    )
    .toBeNull();

  await page.goto("./");

  await expect(page).toHaveURL(/\/auth\/login\/?$/);

  await expect(page.getByLabel("Email address")).toBeVisible();
});
