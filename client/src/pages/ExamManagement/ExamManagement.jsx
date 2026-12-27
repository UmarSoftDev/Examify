import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useDeleteExam, useExams } from "../../hooks/useExams";
import { formatExamDate, formatStartTime } from "../../utils/exams";
import styles from "./ExamManagement.module.css";

const ExamManagement = () => {
  const location = useLocation();
  const { data: exams, isLoading, isError } = useExams();
  const deleteMutation = useDeleteExam();
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handleDelete = (exam) => {
    const confirmed = window.confirm("Are you sure you want to delete this exam?");

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    deleteMutation.mutate(exam.id, {
      onSuccess: () => {
        setSuccessMessage("Exam deleted successfully.");
      },
      onError: () => {
        setErrorMessage("Unable to delete this exam. Please try again.");
      },
    });
  };

  return (
    <Layout>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Exam Management</h1>
          <p className={styles.subtitle}>
            Schedule exams, set duration and passing marks, and select questions from your bank.
          </p>
        </div>
        <Link className={styles.addButton} to="/instructor/exams/new">
          + Create Exam
        </Link>
      </div>

      {successMessage ? (
        <div className={`${styles.message} ${styles.success}`}>{successMessage}</div>
      ) : null}
      {errorMessage ? (
        <div className={`${styles.message} ${styles.error}`}>{errorMessage}</div>
      ) : null}

      {isLoading ? <p className={styles.status}>Loading exams...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          Unable to load exams. Please try again.
        </div>
      ) : null}

      {!isLoading && !isError && exams && exams.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No exams created yet.</h2>
          <p className={styles.emptyText}>Create your first exam to get started.</p>
          <Link className={styles.addButton} to="/instructor/exams/new">
            + Create Exam
          </Link>
        </div>
      ) : null}

      {!isLoading && !isError && exams && exams.length > 0 ? (
        <div className={styles.list}>
          {exams.map((exam) => (
            <article key={exam.id} className={styles.card}>
              <h2 className={styles.cardTitle}>{exam.title}</h2>
              <p className={styles.meta}>Subject: {exam.subject}</p>
              <p className={styles.meta}>Date: {formatExamDate(exam.examDate)}</p>
              <p className={styles.meta}>Start Time: {formatStartTime(exam.startTime)}</p>
              <p className={styles.meta}>Duration: {exam.duration} minutes</p>
              <p className={styles.meta}>Passing Marks: {exam.passingMarks}</p>
              <p className={styles.meta}>Batch: {exam.batch}</p>
              <p className={styles.meta}>Questions: {exam.questionCount}</p>
              <div className={styles.actions}>
                <Link className={styles.view} to={`/instructor/exams/${exam.id}`}>
                  View
                </Link>
                <Link className={styles.view} to={`/instructor/grade-sheets/${exam.id}`}>
                  Grade Sheet
                </Link>
                <Link className={styles.edit} to={`/instructor/exams/edit/${exam.id}`}>
                  Edit
                </Link>
                <button
                  type="button"
                  className={styles.delete}
                  onClick={() => handleDelete(exam)}
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </Layout>
  );
};

export default ExamManagement;
