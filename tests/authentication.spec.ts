import { test } from "@playwright/test";
import { registerAndCompleteOnboarding } from "./helpers/auth";

test("a new user can register, log in and complete onboarding", async ({
  page,
}) => {
  await registerAndCompleteOnboarding(page);
});
