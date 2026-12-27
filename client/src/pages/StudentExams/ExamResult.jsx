import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useStudentResult } from "../../hooks/useResults";
import { formatQuestionType } from "../../utils/questions";
import styles from "./ExamResult.module.css";

const statusClass = (resultStatus, gradingComplete) => {
  if (!gradingComplete || resultStatus === "Pending") {
    return styles.pending;
  }
  if (resultStatus === "Passed") {
    return styles.passed;
  }
  return styles.failed;
};

const feedbackLabel = (item) => {
  if (item.evaluationStatus === "pending") {
    return "Pending manual evaluation";
  }
  if (item.evaluationStatus === "manually-graded") {
    return `Manually evaluated (${item.marksAwarded} / ${item.maxMarks})`;
  }
  if (item.evaluationStatus === "correct") {
    return "Correct answer";
  }
  if (item.evaluationStatus === "incorrect") {
    return "Incorrect answer";
  }
  return "Unanswered question";
};

const ExamResult = () => {
  const { id } = useParams();
  const location = useLocation();
  const { data: user } = useCurrentUser();
  const { data, isLoading, isError, error } = useStudentResult(id);
  const exam = data?.exam;
  const result = data?.result;
  const student = data?.student || user;

  if (error?.status === 403 && error?.message?.includes("after you submit")) {
    return <Navigate to={`/student/exams/${id}/take`} replace />;
  }

  return (
    <Layout>
      <h1 className={styles.title}>Exam result</h1>
      <p className={styles.subtitle}>
        Your score is stored on the server and remains available after you log out or refresh.
      </p>

      {isLoading ? <p className={styles.status}>Loading result...</p> : null}

      {isError && error?.status !== 403 ? (
        <div className={styles.error}>{error?.message || "Unable to load this result."}</div>
      ) : null}

      {exam && result ? (
        <>
          <article className={styles.card}>
            {location.state?.message ? (
              <div className={styles.success}>{location.state.message}</div>
            ) : null}

            <h2>{exam.title}</h2>
            <p className={styles.meta}>Subject: {exam.subject}</p>
            <p className={styles.meta}>Student: {student?.name}</p>
            <p className={styles.meta}>Email: {student?.email}</p>
            <p className={styles.meta}>Passing marks: {exam.passingMarks}</p>

            <div className={styles.grid}>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Total questions</p>
                <p className={styles.statValue}>{result.totalQuestions}</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Total possible marks</p>
                <p className={styles.statValue}>{result.totalMarks}</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Automatically obtained marks</p>
                <p className={styles.statValue}>{result.autoObtainedMarks}</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Obtained marks</p>
                <p className={styles.statValue}>{result.obtainedMarks}</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Percentage</p>
                <p className={styles.statValue}>{result.percentage}%</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statLabel}>Correct / Incorrect / Unanswered</p>
                <p className={styles.statValue}>
                  {result.correctCount} / {result.incorrectCount} / {result.unansweredCount}
                </p>
              </div>
            </div>

            <p className={styles.meta}>
              Status:{" "}
              <span className={`${styles.badge} ${statusClass(result.resultStatus, result.gradingComplete)}`}>
                {result.gradingComplete ? result.resultStatus : "Pending manual evaluation"}
              </span>
            </p>

            {!result.gradingComplete ? (
              <p className={styles.note}>
                This result is provisional. {result.pendingCount} short-answer question
                {result.pendingCount === 1 ? "" : "s"} still need instructor evaluation.
                The percentage shown is based on questions that have already been graded.
                Pass/Fail is not final until evaluation is complete.
              </p>
            ) : null}
          </article>

          <article className={styles.card}>
            <h3 className={styles.sectionTitle}>Question feedback</h3>
            {(result.evaluations || []).map((item, index) => (
              <div key={item.questionId} className={styles.question}>
                <p className={styles.questionText}>
                  {index + 1}. {item.questionText}
                </p>
                <p className={styles.details}>{formatQuestionType(item.questionType)}</p>
                <p className={styles.details}>
                  Your answer: {item.studentAnswer ? item.studentAnswer : "Not answered"}
                </p>
                {item.correctAnswer ? (
                  <p className={styles.details}>Correct answer: {item.correctAnswer}</p>
                ) : null}
                <p className={styles.details}>{feedbackLabel(item)}</p>
                <p className={styles.details}>
                  Marks: {item.marksAwarded} / {item.maxMarks}
                </p>
              </div>
            ))}
          </article>

          <div className={styles.actions}>
            <Link className={styles.link} to="/student/exams">
              Back to My Exams
            </Link>
            <Link className={`${styles.link} ${styles.secondary}`} to="/student">
              Dashboard
            </Link>
          </div>
        </>
      ) : null}
    </Layout>
  );
};

export default ExamResult;
