import { Link, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useGradeSheet } from "../../hooks/useResults";
import styles from "./GradeSheet.module.css";

const statusClass = (status) => {
  if (status === "Passed") {
    return styles.passed;
  }
  if (status === "Failed") {
    return styles.failed;
  }
  if (status === "Pending") {
    return styles.pending;
  }
  return styles.muted;
};

const displayValue = (value) => (value === null || value === undefined ? "—" : value);

const GradeSheet = () => {
  const { examId } = useParams();
  const { data, isLoading, isError, error } = useGradeSheet(examId);
  const exam = data?.exam;
  const rows = data?.rows || [];

  return (
    <Layout wide>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Grade Sheet</h1>
          <p className={styles.subtitle}>
            {exam
              ? `${exam.title} · ${exam.subject} · Batch ${exam.batch}`
              : "Consolidated scores for students assigned to this exam."}
          </p>
        </div>
        <Link className={styles.back} to="/instructor/grade-sheets">
          Back to exams
        </Link>
      </div>

      {isLoading ? <p className={styles.status}>Loading grade sheet...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {error?.message || "Unable to load this grade sheet."}
        </div>
      ) : null}

      {exam && rows.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No students in this batch yet.</h2>
          <p className={styles.emptyText}>
            Students in {exam.batch} will appear here after they are registered.
          </p>
        </div>
      ) : null}

      {exam && rows.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Obtained Marks</th>
                <th>Total Marks</th>
                <th>Percentage</th>
                <th>Status</th>
                <th>Correct</th>
                <th>Incorrect</th>
                <th>Unanswered</th>
                <th>Pending</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.studentId}>
                  <td data-label="Student">
                    <strong>{row.studentName}</strong>
                    <div className={styles.meta}>{row.studentEmail}</div>
                  </td>
                  <td data-label="Obtained Marks">{displayValue(row.obtainedMarks)}</td>
                  <td data-label="Total Marks">{displayValue(row.totalMarks)}</td>
                  <td data-label="Percentage">
                    {row.percentage === null || row.percentage === undefined
                      ? "—"
                      : `${row.percentage}%`}
                  </td>
                  <td data-label="Status">
                    <span className={`${styles.badge} ${statusClass(row.resultStatus)}`}>
                      {row.resultStatus}
                    </span>
                  </td>
                  <td data-label="Correct">{displayValue(row.correctCount)}</td>
                  <td data-label="Incorrect">{displayValue(row.incorrectCount)}</td>
                  <td data-label="Unanswered">{displayValue(row.unansweredCount)}</td>
                  <td data-label="Pending">
                    {row.pendingCount ? `${row.pendingCount} pending` : displayValue(row.pendingCount)}
                  </td>
                  <td data-label="Actions">
                    {row.attemptId ? (
                      <Link
                        className={styles.back}
                        to={`/instructor/grade-sheets/${examId}/attempts/${row.attemptId}`}
                      >
                        {row.pendingCount ? "Evaluate" : "View"}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </Layout>
  );
};

export default GradeSheet;
