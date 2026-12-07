import { expect, test, type Page } from "@playwright/test";
import { registerAndCompleteOnboarding } from "./helpers/auth";

const UPDATED_NAME = "Updated User";

function getProfileDropdownButton(page: Page) {
  return page.locator("button").filter({
    has: page.locator('img[alt="Dropdown icon"]'),
  });
}

async function openProfileSettings(page: Page) {
  await getProfileDropdownButton(page).click();

  await page.getByRole("button", { name: "Settings", exact: true }).click();

  await expect(page.getByLabel("Name")).toBeVisible();
}

test.describe("Profile management", () => {
  test("allows a user to update their name", async ({ page }) => {
    await registerAndCompleteOnboarding(page);

    await openProfileSettings(page);

    const nameInput = page.getByLabel("Name");

    await expect(nameInput).toHaveValue("Test user");

    // Update the name
    await nameInput.fill(UPDATED_NAME);

    await page.locator('form button[type="submit"]').click();

    await expect(
      page.getByText("Name updated successfully!", { exact: true }),
    ).toBeVisible();

    await expect(nameInput).not.toBeVisible();

    // Reload to verify persistence
    await page.reload();

    await getProfileDropdownButton(page).click();

    await expect(page.getByText(UPDATED_NAME, { exact: true })).toBeVisible();
  });

  test("allows a user to upload and persist an avatar", async ({ page }) => {
    await registerAndCompleteOnboarding(page);

    await openProfileSettings(page);

    // Prepare a small valid PNG image
    const avatarBuffer = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/WZcAAAAASUVORK5CYII=",
      "base64",
    );

    await page.locator('input[type="file"]').setInputFiles({
      name: "avatar.png",
      mimeType: "image/png",
      buffer: avatarBuffer,
    });

    await expect(page.locator('form img[src^="blob:"]')).toBeVisible();

    await page.locator('form button[type="submit"]').click();

    await expect(
      page.getByText("Name updated successfully!", { exact: true }),
    ).toBeVisible();

    await expect(
      page.getByText("Avatar updated successfully!", { exact: true }),
    ).toBeVisible();

    await expect(page.getByLabel("Name")).not.toBeVisible();

    // Reload to fetch the persisted avatar from the backend
    await page.reload();

    const profileButton = getProfileDropdownButton(page);
    const profileAvatar = profileButton.locator("img").first();

    await expect(profileAvatar).toBeVisible();

    await expect(profileAvatar).toHaveAttribute("src", /^https?:\/\//);
  });
});
