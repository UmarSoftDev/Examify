import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useStudentAnalytics } from "../../hooks/useAnalytics";
import { getDashboardPath } from "../../utils/roles";
import StudentReportView from "./StudentReportView";
import styles from "./Analytics.module.css";

const StudentAnalyticsPage = () => {
  const { studentId } = useParams();
  const { data: user } = useCurrentUser();
  const [subject, setSubject] = useState("");
  const reportQuery = useStudentAnalytics(studentId, { subject });
  const analyticsHome =
    user?.role === "admin" ? "/admin/analytics" : "/instructor/analytics";

  const subjects = [
    ...new Set((reportQuery.data?.history || []).map((item) => item.subject).filter(Boolean)),
  ];

  return (
    <Layout wide>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Student performance</h1>
          <p className={styles.subtitle}>
            Finalized results for exams you are authorized to manage.
          </p>
        </div>
        <Link className={styles.back} to={analyticsHome || getDashboardPath(user?.role)}>
          Back to analytics
        </Link>
      </div>

      {reportQuery.isLoading ? <p className={styles.status}>Loading student report...</p> : null}

      {reportQuery.isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {reportQuery.error?.message || "Unable to load this student's analytics."}
        </div>
      ) : null}

      {reportQuery.data ? (
        <StudentReportView
          report={reportQuery.data}
          subjectFilter={subject}
          onSubjectChange={setSubject}
          subjects={subjects}
        />
      ) : null}
    </Layout>
  );
};

export default StudentAnalyticsPage;
