import * as z from "zod";

export const signUpSchema = z.object({
  email: z.email().max(255),
  password: z
    .string()
    .min(8, { error: "At least 8 characters" })
    .max(55, { error: "55 characters maximum" })
    .regex(/[A-Z]/, {
      error: "At least one uppercase letter",
    })
    .regex(/[a-z]/, {
      error: "At least one lowercase letter",
    })
    .regex(/[0-9]/, {
      error: "At least one digit",
    })
    .regex(/[-#!$@£%^&*()_+|~=`{}[\]:";'<>?,./\\ ]/, {
      error: "At least one special character",
    }),
});
