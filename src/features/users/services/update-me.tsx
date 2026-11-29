import { api } from "@/api/client";
import type { UpdateUserInput, User } from "@/features/users/model/user.types";

export async function updateMe(updateUserInput: UpdateUserInput) {
  const { data } = await api.patch<User>("/users/me", updateUserInput);
  return data;
}
