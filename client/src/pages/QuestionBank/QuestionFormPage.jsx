import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import QuestionForm from "../../components/QuestionForm/QuestionForm";
import {
  useCreateQuestion,
  useQuestion,
  useUpdateQuestion,
} from "../../hooks/useQuestions";
import styles from "./QuestionFormPage.module.css";

const QuestionFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const questionQuery = useQuestion(id);
  const createMutation = useCreateQuestion();
  const updateMutation = useUpdateQuestion();

  const handleSubmit = (payload, callbacks) => {
    if (isEdit) {
      updateMutation.mutate(
        { id, payload },
        {
          ...callbacks,
          onSuccess: () => {
            navigate("/instructor/question-bank", {
              replace: true,
              state: { successMessage: "Question updated successfully." },
            });
          },
        }
      );
      return;
    }

    createMutation.mutate(payload, {
      ...callbacks,
      onSuccess: () => {
        navigate("/instructor/question-bank", {
          replace: true,
          state: { successMessage: "Question created successfully." },
        });
      },
    });
  };

  return (
    <Layout>
      <h1 className={styles.title}>{isEdit ? "Edit Question" : "Add Question"}</h1>
      <p className={styles.subtitle}>
        Multiple Choice, True/False, and Short Answer questions are stored in your bank.
      </p>

      {isEdit && questionQuery.isLoading ? (
        <p className={styles.status}>Loading question...</p>
      ) : null}

      {isEdit && questionQuery.isError ? (
        <div className={styles.error}>
          {questionQuery.error?.message || "Unable to load this question."}
        </div>
      ) : null}

      {!isEdit || questionQuery.data ? (
        <QuestionForm
          initialQuestion={isEdit ? questionQuery.data : null}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          submitLabel={isEdit ? "Save Changes" : "Save Question"}
        />
      ) : null}
    </Layout>
  );
};

export default QuestionFormPage;
