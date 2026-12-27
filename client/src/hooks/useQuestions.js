import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createQuestionRequest,
  deleteQuestionRequest,
  getQuestionByIdRequest,
  getQuestionsRequest,
  updateQuestionRequest,
} from "../services/questionService";

export const QUESTIONS_QUERY_KEY = ["questions"];

export const useQuestions = () => {
  return useQuery({
    queryKey: QUESTIONS_QUERY_KEY,
    queryFn: async () => {
      const data = await getQuestionsRequest();
      return data.questions || [];
    },
  });
};

export const useQuestion = (id) => {
  return useQuery({
    queryKey: ["question", id],
    queryFn: async () => {
      const data = await getQuestionByIdRequest(id);
      return data.question;
    },
    enabled: Boolean(id),
  });
};

/**
 * After create/update/delete, invalidate the question list so the bank refreshes.
 */
export const useCreateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createQuestionRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
    },
  });
};

export const useUpdateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateQuestionRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["question", variables.id] });
    },
  });
};

export const useDeleteQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuestionRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
    },
  });
};
