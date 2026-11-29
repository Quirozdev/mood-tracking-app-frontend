import { uploadMyAvatar } from "@/features/users/services/upload-my-avatar";
import { useMutation } from "@tanstack/react-query";

export function useUploadMyAvatar() {
  return useMutation({
    mutationFn: ({ file }: { file: File }) => {
      return uploadMyAvatar(file);
    },
  });
}
