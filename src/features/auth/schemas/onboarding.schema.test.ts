import { onboardingSchema } from "@/features/auth/schemas/onboarding.schema";
import { describe, expect, it } from "vitest";

describe("onboardingSchema", () => {
  it("accepts a valid name", () => {
    const result = onboardingSchema.safeParse({
      name: "John Doe",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty name", () => {
    const result = onboardingSchema.safeParse({
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a name with exactly 255 characters", () => {
    const result = onboardingSchema.safeParse({
      name: "a".repeat(255),
    });

    expect(result.success).toBe(true);
  });

  it("rejects names exceeding 255 characters", () => {
    const result = onboardingSchema.safeParse({
      name: "a".repeat(256),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          code: "too_big",
          path: ["name"],
        }),
      );
    }
  });
});
