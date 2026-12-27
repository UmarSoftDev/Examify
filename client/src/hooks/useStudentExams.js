import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getStudentAttemptRequest,
  getStudentExamRequest,
  getStudentExamsRequest,
  saveStudentAnswerRequest,
  startStudentExamRequest,
  submitStudentExamRequest,
} from "../services/studentExamService";

export const STUDENT_EXAMS_QUERY_KEY = ["student-exams"];

export const useStudentExams = () => {
  return useQuery({
    queryKey: STUDENT_EXAMS_QUERY_KEY,
    queryFn: async () => {
      const data = await getStudentExamsRequest();
      return {
        exams: data.exams || [],
        batch: data.batch || "",
        message: data.message || "",
      };
    },
  });
};

export const useStudentExam = (id) => {
  return useQuery({
    queryKey: ["student-exam", id],
    queryFn: async () => {
      const data = await getStudentExamRequest(id);
      return data;
    },
    enabled: Boolean(id),
  });
};

export const useStudentAttempt = (id, enabled = true) => {
  return useQuery({
    queryKey: ["student-attempt", id],
    queryFn: async () => {
      const data = await getStudentAttemptRequest(id);
      return data;
    },
    enabled: Boolean(id) && enabled,
  });
};

export const useStartStudentExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: startStudentExamRequest,
    onSuccess: (_data, examId) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_EXAMS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["student-exam", examId] });
      queryClient.invalidateQueries({ queryKey: ["student-attempt", examId] });
    },
  });
};

export const useSaveStudentAnswer = () => {
  return useMutation({
    mutationFn: saveStudentAnswerRequest,
  });
};

export const useSubmitStudentExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitStudentExamRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_EXAMS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["student-exam", variables.examId] });
      queryClient.invalidateQueries({ queryKey: ["student-attempt", variables.examId] });
      queryClient.invalidateQueries({ queryKey: ["student-result", variables.examId] });
    },
  });
};
