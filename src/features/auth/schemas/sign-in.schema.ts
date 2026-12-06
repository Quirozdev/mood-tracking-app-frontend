import * as z from "zod";

export const signInSchema = z.object({
  email: z.email().max(255),
  password: z
    .string()
    .min(1, { error: "At least 1 character" })
    .max(55, { error: "55 characters maximum" }),
});
