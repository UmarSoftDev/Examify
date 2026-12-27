import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import ExamForm from "../../components/ExamForm/ExamForm";
import { useCreateExam, useExam, useUpdateExam } from "../../hooks/useExams";
import styles from "./ExamFormPage.module.css";

const ExamFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const examQuery = useExam(id);
  const createMutation = useCreateExam();
  const updateMutation = useUpdateExam();

  const handleSubmit = (payload, callbacks) => {
    if (isEdit) {
      updateMutation.mutate(
        { id, payload },
        {
          ...callbacks,
          onSuccess: () => {
            navigate("/instructor/exams", {
              replace: true,
              state: { successMessage: "Exam updated successfully." },
            });
          },
        }
      );
      return;
    }

    createMutation.mutate(payload, {
      ...callbacks,
      onSuccess: () => {
        navigate("/instructor/exams", {
          replace: true,
          state: { successMessage: "Exam created successfully." },
        });
      },
    });
  };

  return (
    <Layout>
      <h1 className={styles.title}>{isEdit ? "Edit Exam" : "Create Exam"}</h1>
      <p className={styles.subtitle}>
        Configure the schedule, passing marks, batch, and questions from your Question Bank.
      </p>

      {isEdit && examQuery.isLoading ? (
        <p className={styles.status}>Loading exam...</p>
      ) : null}

      {isEdit && examQuery.isError ? (
        <div className={styles.error}>
          {examQuery.error?.message || "Unable to load this exam."}
        </div>
      ) : null}

      {!isEdit || examQuery.data ? (
        <ExamForm
          initialExam={isEdit ? examQuery.data : null}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          submitLabel={isEdit ? "Save Changes" : "Create Exam"}
        />
      ) : null}
    </Layout>
  );
};

export default ExamFormPage;
