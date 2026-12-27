import { Link } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useExams } from "../../hooks/useExams";
import { formatExamDate, formatStartTime } from "../../utils/exams";
import styles from "./GradeSheet.module.css";

const GradeSheets = () => {
  const { data: exams, isLoading, isError } = useExams();

  return (
    <Layout>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Grade Sheets</h1>
          <p className={styles.subtitle}>
            Select an exam you created to view student scores and evaluate short answers.
          </p>
        </div>
      </div>

      {isLoading ? <p className={styles.status}>Loading exams...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          Unable to load exams. Please try again.
        </div>
      ) : null}

      {!isLoading && !isError && exams && exams.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No exams created yet.</h2>
          <p className={styles.emptyText}>Create an exam first, then student results will appear here.</p>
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
              <p className={styles.meta}>Batch: {exam.batch}</p>
              <p className={styles.meta}>Passing Marks: {exam.passingMarks}</p>
              <p className={styles.meta}>Questions: {exam.questionCount}</p>
              <div className={styles.actions}>
                <Link className={styles.view} to={`/instructor/grade-sheets/${exam.id}`}>
                  Open Grade Sheet
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </Layout>
  );
};

export default GradeSheets;
