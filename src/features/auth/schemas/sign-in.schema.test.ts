import { signInSchema } from "@/features/auth/schemas/sign-in.schema";
import { describe, expect, it } from "vitest";

const validCredentials = {
  email: "test@email.com",
  password: "password",
};

describe("signInSchema", () => {
  it("accepts valid credentials", () => {
    expect(signInSchema.safeParse(validCredentials).success).toBe(true);
  });

  describe("email", () => {
    it.each(["", "invalid-email", "test@", "@example.com"])(
      "rejects invalid email: %s",
      (email) => {
        const result = signInSchema.safeParse({
          ...validCredentials,
          email,
        });

        expect(result.success).toBe(false);
      },
    );

    it("rejects emails exceeding 255 characters", () => {
      const result = signInSchema.safeParse({
        ...validCredentials,
        email: `${"a".repeat(245)}@example.com`,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("password", () => {
    it("rejects an empty password", () => {
      const result = signInSchema.safeParse({
        ...validCredentials,
        password: "",
      });

      expect(result.success).toBe(false);
    });

    it("accepts a password with exactly 1 character", () => {
      const result = signInSchema.safeParse({
        ...validCredentials,
        password: "a",
      });

      expect(result.success).toBe(true);
    });

    it("accepts a password with exactly 55 characters", () => {
      const result = signInSchema.safeParse({
        ...validCredentials,
        password: "a".repeat(55),
      });

      expect(result.success).toBe(true);
    });

    it("rejects passwords exceeding 55 characters", () => {
      const result = signInSchema.safeParse({
        ...validCredentials,
        password: "a".repeat(56),
      });

      expect(result.success).toBe(false);
    });
  });
});
