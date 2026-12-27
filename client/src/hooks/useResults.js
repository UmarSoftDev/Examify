import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  evaluateShortAnswerRequest,
  getAttemptEvaluationRequest,
  getGradeSheetRequest,
  getStudentResultRequest,
} from "../services/resultService";

export const useStudentResult = (examId) => {
  return useQuery({
    queryKey: ["student-result", examId],
    queryFn: async () => {
      const data = await getStudentResultRequest(examId);
      return data;
    },
    enabled: Boolean(examId),
  });
};

export const useGradeSheet = (examId) => {
  return useQuery({
    queryKey: ["grade-sheet", examId],
    queryFn: async () => {
      const data = await getGradeSheetRequest(examId);
      return data;
    },
    enabled: Boolean(examId),
  });
};

export const useAttemptEvaluation = (examId, attemptId) => {
  return useQuery({
    queryKey: ["attempt-evaluation", examId, attemptId],
    queryFn: async () => {
      const data = await getAttemptEvaluationRequest(examId, attemptId);
      return data;
    },
    enabled: Boolean(examId) && Boolean(attemptId),
  });
};

export const useEvaluateShortAnswer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: evaluateShortAnswerRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["grade-sheet", variables.examId] });
      queryClient.invalidateQueries({
        queryKey: ["attempt-evaluation", variables.examId, variables.attemptId],
      });
    },
  });
};
