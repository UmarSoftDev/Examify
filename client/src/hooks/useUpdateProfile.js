import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfileRequest } from "../services/authService";
import { CURRENT_USER_QUERY_KEY } from "./useCurrentUser";

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfileRequest,
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, data.user);
    },
  });
};
