import { useQuery } from "@tanstack/react-query";
import {
  getAnalyticsOptionsRequest,
  getMyAnalyticsRequest,
  getOverviewAnalyticsRequest,
  getStudentAnalyticsRequest,
} from "../services/analyticsService";

export const useAnalyticsOptions = () => {
  return useQuery({
    queryKey: ["analytics-options"],
    queryFn: getAnalyticsOptionsRequest,
  });
};

export const useMyAnalytics = (filters) => {
  return useQuery({
    queryKey: ["analytics-me", filters],
    queryFn: () => getMyAnalyticsRequest(filters),
  });
};

export const useOverviewAnalytics = (filters) => {
  return useQuery({
    queryKey: ["analytics-overview", filters],
    queryFn: () => getOverviewAnalyticsRequest(filters),
  });
};

export const useStudentAnalytics = (studentId, filters) => {
  return useQuery({
    queryKey: ["analytics-student", studentId, filters],
    queryFn: () => getStudentAnalyticsRequest(studentId, filters),
    enabled: Boolean(studentId),
  });
};
