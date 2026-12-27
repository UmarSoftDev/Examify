import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createExamRequest,
  deleteExamRequest,
  getExamByIdRequest,
  getExamsRequest,
  updateExamRequest,
} from "../services/examService";

export const EXAMS_QUERY_KEY = ["exams"];

export const useExams = () => {
  return useQuery({
    queryKey: EXAMS_QUERY_KEY,
    queryFn: async () => {
      const data = await getExamsRequest();
      return data.exams || [];
    },
  });
};

export const useExam = (id) => {
  return useQuery({
    queryKey: ["exam", id],
    queryFn: async () => {
      const data = await getExamByIdRequest(id);
      return data.exam;
    },
    enabled: Boolean(id),
  });
};

export const useCreateExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExamRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAMS_QUERY_KEY });
    },
  });
};

export const useUpdateExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateExamRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: EXAMS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["exam", variables.id] });
    },
  });
};

export const useDeleteExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExamRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAMS_QUERY_KEY });
    },
  });
};
