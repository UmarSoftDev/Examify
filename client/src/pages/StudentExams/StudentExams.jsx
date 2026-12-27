import { Link } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useStudentExams } from "../../hooks/useStudentExams";
import { formatExamDate, formatStartTime } from "../../utils/exams";
import styles from "./StudentExams.module.css";

const AVAILABILITY_LABELS = {
  available: "Available now",
  "in-progress": "In progress",
  upcoming: "Not started yet",
  ended: "Ended",
  submitted: "Submitted",
};

const getBadgeClass = (availability) => {
  if (availability === "in-progress") {
    return styles.inProgress;
  }
  if (availability === "available") {
    return styles.available;
  }
  if (availability === "upcoming") {
    return styles.upcoming;
  }
  if (availability === "ended") {
    return styles.ended;
  }
  return styles.submitted;
};

const StudentExams = () => {
  const { data, isLoading, isError, error } = useStudentExams();
  const exams = data?.exams || [];
  const batch = data?.batch || "";

  return (
    <Layout>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>My Exams</h1>
          <p className={styles.subtitle}>
            {batch
              ? `Exams assigned to ${batch}.`
              : "Choose your batch in Profile to see exams for your class."}
          </p>
        </div>
      </div>

      {!batch ? (
        <div className={`${styles.message} ${styles.note}`}>
          Set your batch in Profile so you can access exams assigned to your class.{" "}
          <Link to="/profile">Open Profile</Link>
        </div>
      ) : null}

      {isLoading ? <p className={styles.status}>Loading exams...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {error?.message || "Unable to load exams. Please try again."}
        </div>
      ) : null}

      {!isLoading && !isError && exams.length === 0 && batch ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No exams assigned yet.</h2>
          <p className={styles.emptyText}>
            When an instructor schedules an exam for {batch}, it will appear here.
          </p>
        </div>
      ) : null}

      {!isLoading && !isError && exams.length > 0 ? (
        <div className={styles.list}>
          {exams.map((exam) => (
            <article key={exam.id} className={styles.card}>
              <h2 className={styles.cardTitle}>{exam.title}</h2>
              <p className={styles.meta}>Subject: {exam.subject}</p>
              <p className={styles.meta}>Date: {formatExamDate(exam.examDate)}</p>
              <p className={styles.meta}>Start Time: {formatStartTime(exam.startTime)}</p>
              <p className={styles.meta}>Duration: {exam.duration} minutes</p>
              <p className={styles.meta}>Total questions: {exam.questionCount}</p>
              <span className={`${styles.badge} ${getBadgeClass(exam.availability)}`}>
                {AVAILABILITY_LABELS[exam.availability] || exam.availability}
              </span>
              {exam.availability === "submitted" && exam.resultStatus ? (
                <p className={styles.meta}>
                  Result: {exam.gradingComplete ? exam.resultStatus : "Pending evaluation"}
                </p>
              ) : null}
              {exam.message ? <p className={styles.meta}>{exam.message}</p> : null}
              <div className={styles.actions}>
                {exam.availability === "available" || exam.availability === "in-progress" ? (
                  <Link className={styles.button} to={`/student/exams/${exam.id}`}>
                    {exam.availability === "in-progress" ? "Continue Exam" : "View Instructions"}
                  </Link>
                ) : null}
                {exam.availability === "submitted" ? (
                  <Link className={styles.button} to={`/student/exams/${exam.id}/result`}>
                    View Result
                  </Link>
                ) : null}
                {exam.availability === "upcoming" || exam.availability === "ended" ? (
                  <Link className={styles.secondary} to={`/student/exams/${exam.id}`}>
                    View details
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </Layout>
  );
};

export default StudentExams;
