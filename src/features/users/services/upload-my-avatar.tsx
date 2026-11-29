import { api } from "@/api/client";
import type { User } from "@/features/users/model/user.types";

export async function uploadMyAvatar(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.put<User>("/users/me/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
}
