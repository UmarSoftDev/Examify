import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAnalyticsOptions, useOverviewAnalytics } from "../../hooks/useAnalytics";
import { formatExamDate } from "../../utils/exams";
import {
  ClassPerformanceChart,
  PassFailChart,
  SubjectPerformanceChart,
} from "./AnalyticsCharts";
import styles from "./Analytics.module.css";

const emptyFilters = {
  batch: "",
  subject: "",
  examId: "",
  from: "",
  to: "",
};

const AnalyticsDashboard = () => {
  const { data: user } = useCurrentUser();
  const [filters, setFilters] = useState(emptyFilters);
  const optionsQuery = useAnalyticsOptions();
  const overviewQuery = useOverviewAnalytics(filters);
  const studentBase =
    user?.role === "admin" ? "/admin/analytics/students" : "/instructor/analytics/students";

  const exams = optionsQuery.data?.exams || [];
  const examChoices = useMemo(() => {
    return exams.filter((exam) => {
      if (filters.batch && exam.batch !== filters.batch) {
        return false;
      }
      if (filters.subject && exam.subject !== filters.subject) {
        return false;
      }
      return true;
    });
  }, [exams, filters.batch, filters.subject]);

  const updateFilter = (key, value) => {
    setFilters((current) => {
      const next = { ...current, [key]: value };

      if (key === "batch" || key === "subject") {
        const stillVisible = exams.some((exam) => {
          if (exam.id !== next.examId) {
            return false;
          }
          if (next.batch && exam.batch !== next.batch) {
            return false;
          }
          if (next.subject && exam.subject !== next.subject) {
            return false;
          }
          return true;
        });

        if (!stillVisible) {
          next.examId = "";
        }
      }

      return next;
    });
  };

  const classStats = overviewQuery.data?.classStats;
  const subjects = overviewQuery.data?.subjects || [];
  const examRows = overviewQuery.data?.exams || [];
  const students = overviewQuery.data?.students || [];
  const examResults = overviewQuery.data?.examResults || [];

  return (
    <Layout wide>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Reporting and analytics</h1>
          <p className={styles.subtitle}>
            {user?.role === "admin"
              ? "Institution-wide finalized results. Pending and unsubmitted attempts are excluded."
              : "Analytics for exams you created. Pending and unsubmitted attempts are excluded."}
          </p>
        </div>
      </div>

      <article className={styles.card}>
        <h2 className={styles.cardTitle}>Filters</h2>
        <div className={styles.filters}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="batch">
              Batch / class
            </label>
            <select
              id="batch"
              className={styles.select}
              value={filters.batch}
              onChange={(event) => updateFilter("batch", event.target.value)}
            >
              <option value="">All batches</option>
              {(optionsQuery.data?.batches || []).map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="subject">
              Subject
            </label>
            <select
              id="subject"
              className={styles.select}
              value={filters.subject}
              onChange={(event) => updateFilter("subject", event.target.value)}
            >
              <option value="">All subjects</option>
              {(optionsQuery.data?.subjects || []).map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="examId">
              Examination
            </label>
            <select
              id="examId"
              className={styles.select}
              value={filters.examId}
              onChange={(event) => updateFilter("examId", event.target.value)}
            >
              <option value="">All exams</option>
              {examChoices.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="from">
              From date
            </label>
            <input
              id="from"
              className={styles.input}
              type="date"
              value={filters.from}
              onChange={(event) => updateFilter("from", event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="to">
              To date
            </label>
            <input
              id="to"
              className={styles.input}
              type="date"
              value={filters.to}
              onChange={(event) => updateFilter("to", event.target.value)}
            />
          </div>
        </div>
      </article>

      {overviewQuery.isLoading ? <p className={styles.status}>Loading analytics...</p> : null}

      {overviewQuery.isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {overviewQuery.error?.message || "Unable to load analytics."}
        </div>
      ) : null}

      {classStats ? (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Students in scope</p>
              <p className={styles.statValue}>{classStats.totalStudents}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Students who attempted</p>
              <p className={styles.statValue}>{classStats.studentsAttempted}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Class average</p>
              <p className={styles.statValue}>{classStats.classAverage}%</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Highest / lowest</p>
              <p className={styles.statValue}>
                {classStats.resultCount
                  ? `${classStats.highestScore}% / ${classStats.lowestScore}%`
                  : "—"}
              </p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Passed</p>
              <p className={styles.statValue}>{classStats.passed}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Failed</p>
              <p className={styles.statValue}>{classStats.failed}</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Pass percentage</p>
              <p className={styles.statValue}>{classStats.passPercentage}%</p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statLabel}>Fail percentage</p>
              <p className={styles.statValue}>{classStats.failPercentage}%</p>
            </div>
          </div>

          {classStats.resultCount === 0 ? (
            <div className={styles.empty}>
              No finalized results match these filters. Charts stay empty so averages are not
              shown as zero by mistake.
            </div>
          ) : null}

          <div className={styles.charts}>
            <ClassPerformanceChart stats={classStats} />
            <PassFailChart stats={classStats} />
            <div className={styles.chartFull}>
              <SubjectPerformanceChart subjects={subjects} />
            </div>
          </div>

          <article className={styles.card}>
            <h3 className={styles.cardTitle}>Subject-wise performance</h3>
            {subjects.length === 0 ? (
              <p className={styles.meta}>No subjects found for the current filters.</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Exams</th>
                      <th>Students evaluated</th>
                      <th>Average %</th>
                      <th>Highest</th>
                      <th>Lowest</th>
                      <th>Pass %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((item) => (
                      <tr key={item.subject}>
                        <td data-label="Subject">{item.subject}</td>
                        <td data-label="Exams">{item.examCount}</td>
                        <td data-label="Students evaluated">{item.studentsEvaluated}</td>
                        <td data-label="Average %">{item.averagePercentage}%</td>
                        <td data-label="Highest">{item.highestScore}%</td>
                        <td data-label="Lowest">{item.lowestScore}%</td>
                        <td data-label="Pass %">{item.passPercentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <article className={styles.card}>
            <h3 className={styles.cardTitle}>Exam performance</h3>
            {examRows.length === 0 ? (
              <p className={styles.meta}>No exams match these filters.</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Exam</th>
                      <th>Subject</th>
                      <th>Attempted</th>
                      <th>Average %</th>
                      <th>Passed</th>
                      <th>Failed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examRows.map((exam) => (
                      <tr key={exam.id}>
                        <td data-label="Exam">
                          <strong>{exam.title}</strong>
                          <div className={styles.meta}>
                            {exam.batch} · {formatExamDate(exam.examDate)}
                          </div>
                        </td>
                        <td data-label="Subject">{exam.subject}</td>
                        <td data-label="Attempted">{exam.studentsAttempted}</td>
                        <td data-label="Average %">{exam.averagePercentage}%</td>
                        <td data-label="Passed">{exam.passed}</td>
                        <td data-label="Failed">{exam.failed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          {filters.examId ? (
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Students on the selected exam</h3>
              {examResults.length === 0 ? (
                <p className={styles.meta}>
                  Nobody has a finalized result for this exam yet.
                </p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Obtained Marks</th>
                        <th>Percentage</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {examResults.map((row) => (
                        <tr key={row.studentId}>
                          <td data-label="Student">
                            <Link className={styles.link} to={`${studentBase}/${row.studentId}`}>
                              {row.studentName}
                            </Link>
                            <div className={styles.meta}>{row.studentEmail}</div>
                          </td>
                          <td data-label="Obtained Marks">
                            {row.obtainedMarks} / {row.totalMarks}
                          </td>
                          <td data-label="Percentage">{row.percentage}%</td>
                          <td data-label="Status">
                            <span
                              className={`${styles.badge} ${
                                row.status === "Passed" ? styles.passed : styles.failed
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          ) : null}

          <article className={styles.card}>
            <h3 className={styles.cardTitle}>Individual student reports</h3>
            {students.length === 0 ? (
              <p className={styles.meta}>
                Student reports appear here after finalized results exist.
              </p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Attempted</th>
                      <th>Average %</th>
                      <th>Passed</th>
                      <th>Failed</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id}>
                        <td data-label="Student">
                          <strong>{student.name}</strong>
                          <div className={styles.meta}>
                            {student.email}
                            {student.batch ? ` · ${student.batch}` : ""}
                          </div>
                        </td>
                        <td data-label="Attempted">{student.attempted}</td>
                        <td data-label="Average %">{student.averagePercentage}%</td>
                        <td data-label="Passed">{student.passed}</td>
                        <td data-label="Failed">{student.failed}</td>
                        <td data-label="Report">
                          <Link className={styles.link} to={`${studentBase}/${student.id}`}>
                            View report
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </>
      ) : null}
    </Layout>
  );
};

export default AnalyticsDashboard;
