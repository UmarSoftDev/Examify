import { useQuery } from "@tanstack/react-query";
import { getCurrentUserRequest } from "../services/authService";

export const CURRENT_USER_QUERY_KEY = ["currentUser"];

/**
 * React Query hook for the logged-in user.
 * A 401 from GET /api/auth/me is treated as "not logged in", not an error.
 */
export const useCurrentUser = () => {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: async () => {
      const data = await getCurrentUserRequest();
      return data.user || null;
    },
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
};
