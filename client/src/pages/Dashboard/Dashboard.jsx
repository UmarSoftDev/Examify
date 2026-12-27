import Layout from "../../components/Layout/Layout";
import { Link } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useRoleDashboard } from "../../hooks/useRoleDashboard";
import { formatRoleLabel } from "../../utils/roles";
import styles from "./Dashboard.module.css";

const ROLE_COPY = {
  admin: {
    title: "System oversight",
    description:
      "You are signed in as an administrator. Open Analytics for institution-wide finalized exam performance.",
  },
  instructor: {
    title: "Exam creation workspace",
    description:
      "You are signed in as an instructor. Use the Question Bank, schedule exams, open Grade Sheets, and review Analytics for your classes.",
  },
  student: {
    title: "Exam taker portal",
    description:
      "You are signed in as a student. Open My Exams to sit papers, then My Performance for your finalized results.",
  },
};

const Dashboard = () => {
  const { data: user } = useCurrentUser();
  const dashboardQuery = useRoleDashboard(user?.role);
  const copy = ROLE_COPY[user?.role] || ROLE_COPY.student;

  return (
    <Layout>
      <h1 className={styles.welcome}>Welcome, {user?.name}</h1>
      <p className={styles.roleLine}>Role: {formatRoleLabel(user?.role)}</p>

      <div className={styles.grid}>
        <article className={styles.card}>
          <h2 className={styles.cardTitle}>{copy.title}</h2>
          <p className={styles.cardText}>{copy.description}</p>
          {user?.role === "admin" ? (
            <p className={styles.cardText}>
              <Link className={styles.actionLink} to="/admin/analytics">
                Open Analytics
              </Link>
            </p>
          ) : null}
          {user?.role === "instructor" ? (
            <p className={styles.cardText}>
              <Link className={styles.actionLink} to="/instructor/question-bank">
                Open Question Bank
              </Link>
              {" · "}
              <Link className={styles.actionLink} to="/instructor/exams">
                Manage Exams
              </Link>
              {" · "}
              <Link className={styles.actionLink} to="/instructor/grade-sheets">
                Grade Sheets
              </Link>
              {" · "}
              <Link className={styles.actionLink} to="/instructor/analytics">
                Analytics
              </Link>
            </p>
          ) : null}
          {user?.role === "student" ? (
            <p className={styles.cardText}>
              <Link className={styles.actionLink} to="/student/exams">
                Open My Exams
              </Link>
              {" · "}
              <Link className={styles.actionLink} to="/student/analytics">
                My Performance
              </Link>
            </p>
          ) : null}
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Account</h2>
          <p className={styles.cardText}>
            <strong>Name:</strong> {user?.name}
          </p>
          <p className={styles.cardText}>
            <strong>Email:</strong> {user?.email}
          </p>
          <p className={styles.cardText}>
            <strong>Role:</strong> {formatRoleLabel(user?.role)}
          </p>
        </article>
      </div>

     
    </Layout>
  );
};

export default Dashboard;
