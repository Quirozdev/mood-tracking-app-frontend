import { signUpSchema } from "@/features/auth/schemas/sign-up.schema";
import { describe, expect, it } from "vitest";

const validCredentials = {
  email: "test@email.com",
  password: "Password1234.",
};

describe("signUpSchema", () => {
  it("accepts valid credentials", () => {
    expect(signUpSchema.safeParse(validCredentials).success).toBe(true);
  });

  describe("email", () => {
    it.each(["", "invalid-email", "test@", "@example.com", "test@example"])(
      "rejects invalid email %s",
      (email) => {
        const result = signUpSchema.safeParse({
          ...validCredentials,
          email,
        });

        expect(result.success).toBe(false);
      },
    );

    it("accepts an email with exactly 255 characters", () => {
      const email = `${"a".repeat(243)}@example.com`;

      const result = signUpSchema.safeParse({
        ...validCredentials,
        email,
      });

      expect(result.success).toBe(true);
    });

    it("rejects emails exceeding 255 characters", () => {
      const email = `${"a".repeat(244)}@example.com`;

      const result = signUpSchema.safeParse({
        ...validCredentials,
        email,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("password", () => {
    it("accepts a password with exactly 8 characters", () => {
      const result = signUpSchema.safeParse({
        ...validCredentials,
        password: "Aa1!abcd",
      });

      expect(result.success).toBe(true);
    });

    it("accepts a password with exactly 55 characters", () => {
      const result = signUpSchema.safeParse({
        ...validCredentials,
        password: `Aa1!abcd${"a".repeat(47)}`,
      });

      expect(result.success).toBe(true);
    });

    it.each([
      ["Aa1!abc", "At least 8 characters"],
      [`Aa1!abcd${"a".repeat(48)}`, "55 characters maximum"],
      ["password123!", "At least one uppercase letter"],
      ["PASSWORD123!", "At least one lowercase letter"],
      ["Password!!!", "At least one digit"],
      ["Password123", "At least one special character"],
    ])(
      "rejects passwords violating a requirement",
      (password, expectedMessage) => {
        const result = signUpSchema.safeParse({
          ...validCredentials,
          password,
        });

        expect(result.success).toBe(false);

        if (!result.success) {
          expect(result.error.issues).toContainEqual(
            expect.objectContaining({
              path: ["password"],
              message: expectedMessage,
            }),
          );
        }
      },
    );

    it.each([
      "-",
      "#",
      "!",
      "$",
      "@",
      "£",
      "%",
      "^",
      "&",
      "*",
      "(",
      ")",
      "_",
      "+",
      "|",
      "~",
      "=",
      "`",
      "{",
      "}",
      "[",
      "]",
      ":",
      '"',
      ";",
      "'",
      "<",
      ">",
      "?",
      ",",
      ".",
      "/",
      "\\",
      " ",
    ])("accepts passwords containing the special character %j", (symbol) => {
      const result = signUpSchema.safeParse({
        ...validCredentials,
        password: `Password123${symbol}`,
      });

      expect(result.success).toBe(true);
    });

    it("rejects passwords containing unsupported special characters", () => {
      const result = signUpSchema.safeParse({
        ...validCredentials,
        password: "Password123€",
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["password"],
            message: "At least one special character",
          }),
        );
      }
    });
  });
});
