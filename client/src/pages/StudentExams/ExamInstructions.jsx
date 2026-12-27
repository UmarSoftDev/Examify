import { Link, useNavigate, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useStartStudentExam, useStudentExam } from "../../hooks/useStudentExams";
import { formatExamDate, formatStartTime } from "../../utils/exams";
import styles from "./ExamInstructions.module.css";

const ExamInstructions = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useStudentExam(id);
  const startMutation = useStartStudentExam();

  const exam = data?.exam;
  const canStart = Boolean(data?.canStart);

  const handleStart = () => {
    startMutation.mutate(id, {
      onSuccess: () => {
        navigate(`/student/exams/${id}/take`, { replace: true });
      },
    });
  };

  return (
    <Layout>
      <h1 className={styles.title}>Exam Instructions</h1>
      <p className={styles.subtitle}>Read the instructions carefully before you start.</p>

      {isLoading ? <p className={styles.status}>Loading exam...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {error?.message || "Unable to load this exam."}
        </div>
      ) : null}

      {exam ? (
        <article className={styles.card}>
          {data?.message ? (
            <div
              className={`${styles.message} ${
                data.availability === "ended" || data.availability === "submitted"
                  ? styles.error
                  : styles.note
              }`}
            >
              {data.message}
            </div>
          ) : null}

          <h2>{exam.title}</h2>
          <p className={styles.meta}>Subject: {exam.subject}</p>
          <p className={styles.meta}>Date: {formatExamDate(exam.examDate)}</p>
          <p className={styles.meta}>Start Time: {formatStartTime(exam.startTime)}</p>
          <p className={styles.meta}>Duration: {exam.duration} minutes</p>
          <p className={styles.meta}>Total questions: {exam.questionCount}</p>

          <h3 className={styles.sectionTitle}>Important instructions</h3>
          <ul className={styles.instructions}>
            <li>The exam timer starts when you click Start Exam and continues even if you refresh the page.</li>
            <li>Answer one question at a time. You can move between questions at any time.</li>
            <li>Your answers are saved as you go. You can mark questions for review.</li>
            <li>Do not close the browser until you submit. If time runs out, the exam is submitted automatically.</li>
            <li>You can submit this exam only once. After submission you cannot change answers.</li>
          </ul>

          {startMutation.isError ? (
            <div className={`${styles.message} ${styles.error}`}>
              {startMutation.error?.message || "Unable to start this exam."}
            </div>
          ) : null}

          <div className={styles.actions}>
            {canStart ? (
              <button
                type="button"
                className={styles.start}
                onClick={handleStart}
                disabled={startMutation.isPending}
              >
                {data.availability === "in-progress"
                  ? startMutation.isPending
                    ? "Opening..."
                    : "Continue Exam"
                  : startMutation.isPending
                    ? "Starting..."
                    : "Start Exam"}
              </button>
            ) : null}
            {data?.availability === "submitted" ? (
              <Link className={styles.start} to={`/student/exams/${id}/result`}>
                View Result
              </Link>
            ) : null}
            <Link className={styles.back} to="/student/exams">
              Back to My Exams
            </Link>
          </div>
        </article>
      ) : null}
    </Layout>
  );
};

export default ExamInstructions;
