import { useQuery } from "@tanstack/react-query";
import { getRoleDashboardRequest } from "../services/authService";

/**
 * Loads the role-specific demo API so frontend and backend
 * authorization can be shown together on the dashboard.
 */
export const useRoleDashboard = (role) => {
  return useQuery({
    queryKey: ["roleDashboard", role],
    queryFn: () => getRoleDashboardRequest(role),
    enabled: Boolean(role),
    retry: false,
  });
};
