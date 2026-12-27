import { useState } from "react";
import Layout from "../../components/Layout/Layout";
import { useAnalyticsOptions, useMyAnalytics } from "../../hooks/useAnalytics";
import StudentReportView from "./StudentReportView";
import styles from "./Analytics.module.css";

const MyAnalytics = () => {
  const [subject, setSubject] = useState("");
  const optionsQuery = useAnalyticsOptions();
  const reportQuery = useMyAnalytics({ subject });

  return (
    <Layout wide>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>My performance</h1>
          <p className={styles.subtitle}>
            Finalized exam results only. Pending or unsubmitted papers are not included.
          </p>
        </div>
      </div>

      {reportQuery.isLoading ? <p className={styles.status}>Loading your report...</p> : null}

      {reportQuery.isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {reportQuery.error?.message || "Unable to load your performance report."}
        </div>
      ) : null}

      {reportQuery.data ? (
        <StudentReportView
          report={reportQuery.data}
          subjectFilter={subject}
          onSubjectChange={setSubject}
          subjects={optionsQuery.data?.subjects || []}
        />
      ) : null}
    </Layout>
  );
};

export default MyAnalytics;
