import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../services/authService";
import { CURRENT_USER_QUERY_KEY } from "./useCurrentUser";
import { getDashboardPath } from "../utils/roles";

export const useLogin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, data.user);
      navigate(getDashboardPath(data.user.role), { replace: true });
    },
  });
};
