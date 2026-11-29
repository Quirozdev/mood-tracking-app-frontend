import type { UpdateUserInput } from "@/features/users/model/user.types";
import { updateMe } from "@/features/users/services/update-me";
import { useMutation } from "@tanstack/react-query";

export function useUpdateMe() {
  return useMutation({
    mutationFn: ({ updateUserInput }: { updateUserInput: UpdateUserInput }) => {
      return updateMe(updateUserInput);
    },
  });
}
