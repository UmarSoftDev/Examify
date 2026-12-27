import { formatExamDate } from "../../utils/exams";
import { PerformanceTrendChart, SubjectPerformanceChart } from "./AnalyticsCharts";
import styles from "./Analytics.module.css";

const statusClass = (status) => {
  if (status === "Passed") {
    return styles.passed;
  }
  if (status === "Failed") {
    return styles.failed;
  }
  return "";
};

const StudentReportView = ({ report, subjectFilter, onSubjectChange, subjects, backLink }) => {
  const summary = report?.summary;
  const student = report?.student;

  return (
    <>
      {backLink}

      <article className={styles.card}>
        <h2 className={styles.cardTitle}>{student?.name || "Student"}</h2>
        <p className={styles.meta}>Email: {student?.email}</p>
        {student?.batch ? <p className={styles.meta}>Batch: {student.batch}</p> : null}

        <div className={styles.field} style={{ maxWidth: 280, marginTop: 12 }}>
          <label className={styles.label} htmlFor="subject-filter">
            Filter by subject
          </label>
          <select
            id="subject-filter"
            className={styles.select}
            value={subjectFilter}
            onChange={(event) => onSubjectChange(event.target.value)}
          >
            <option value="">All subjects</option>
            {(subjects || []).map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </article>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Exams attempted</p>
          <p className={styles.statValue}>{summary?.totalAttempted || 0}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Passed</p>
          <p className={styles.statValue}>{summary?.totalPassed || 0}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Failed</p>
          <p className={styles.statValue}>{summary?.totalFailed || 0}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Average percentage</p>
          <p className={styles.statValue}>{summary?.averagePercentage || 0}%</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Highest marks</p>
          <p className={styles.statValue}>
            {summary?.highestMarks === null || summary?.highestMarks === undefined
              ? "—"
              : summary.highestMarks}
          </p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Lowest marks</p>
          <p className={styles.statValue}>
            {summary?.lowestMarks === null || summary?.lowestMarks === undefined
              ? "—"
              : summary.lowestMarks}
          </p>
        </div>
      </div>

      <div className={styles.charts}>
        <SubjectPerformanceChart
          subjects={(report?.subjects || []).map((item) => ({
            ...item,
            studentsEvaluated: item.examCount,
          }))}
        />
        <PerformanceTrendChart trend={report?.trend || []} />
      </div>

      <article className={styles.card}>
        <h3 className={styles.cardTitle}>Examination history</h3>
        {(report?.history || []).length === 0 ? (
          <p className={styles.meta}>No finalized exam results match this filter.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Obtained Marks</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(report.history || []).map((item) => (
                  <tr key={item.examId}>
                    <td data-label="Exam">
                      <strong>{item.exam}</strong>
                      <div className={styles.meta}>{formatExamDate(item.examDate)}</div>
                    </td>
                    <td data-label="Subject">{item.subject}</td>
                    <td data-label="Obtained Marks">
                      {item.obtainedMarks} / {item.totalMarks}
                    </td>
                    <td data-label="Percentage">{item.percentage}%</td>
                    <td data-label="Status">
                      <span className={`${styles.badge} ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </>
  );
};

export default StudentReportView;
