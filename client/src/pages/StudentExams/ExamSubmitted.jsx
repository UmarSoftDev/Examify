import { Navigate, useLocation, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useStudentAttempt } from "../../hooks/useStudentExams";
import styles from "./ExamSubmitted.module.css";

const ExamSubmitted = () => {
  const { id } = useParams();
  const location = useLocation();
  const { data, isLoading, isError, error } = useStudentAttempt(id);
  const attempt = data?.attempt;

  if (attempt && attempt.status !== "in-progress") {
    return <Navigate to={`/student/exams/${id}/result`} replace state={location.state} />;
  }

  if (attempt?.status === "in-progress") {
    return <Navigate to={`/student/exams/${id}/take`} replace />;
  }

  return (
    <Layout>
      <h1 className={styles.title}>Exam submitted</h1>
      <p className={styles.subtitle}>Opening your result...</p>
      {isLoading ? <p className={styles.status}>Loading confirmation...</p> : null}
      {isError ? (
        <div className={styles.error}>{error?.message || "Unable to load this submission."}</div>
      ) : null}
    </Layout>
  );
};

export default ExamSubmitted;
