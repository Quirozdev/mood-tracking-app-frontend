import test, { expect } from "@playwright/test";

test.describe("Authentication protection", () => {
  test("redirects unauthenticated users from the homepage to login", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(page).toHaveURL(/\/auth\/login\/?$/);

    await expect(page.getByLabel("Email address")).toBeVisible();

    await expect(page.getByLabel("Password")).toBeVisible();
  });

  test("redirects unauthenticated users from onboarding to login", async ({
    page,
  }) => {
    await page.goto("auth/onboarding");

    await expect(page).toHaveURL(/\/auth\/login\/?$/);

    await expect(page.getByLabel("Email address")).toBeVisible();
  });
});
