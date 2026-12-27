import { NavLink } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useLogout } from "../../hooks/useLogout";
import { formatRoleLabel, getDashboardPath } from "../../utils/roles";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();

  const dashboardPath = getDashboardPath(user?.role);
  const roleClass =
    user?.role === "admin"
      ? styles.roleAdmin
      : user?.role === "instructor"
        ? styles.roleInstructor
        : styles.roleStudent;

  return (
    <header className={styles.header}>
      <NavLink to={dashboardPath} className={styles.brand}>
        Examify
      </NavLink>

      <nav className={styles.nav}>
        <NavLink
          to={dashboardPath}
          end
          className={({ isActive }) =>
            isActive ? `${styles.link} ${styles.linkActive}` : styles.link
          }
        >
          Dashboard
        </NavLink>
        {user?.role === "instructor" ? (
          <NavLink
            to="/instructor/question-bank"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            Question Bank
          </NavLink>
        ) : null}
        {user?.role === "instructor" ? (
          <NavLink
            to="/instructor/exams"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            Exams
          </NavLink>
        ) : null}
        {user?.role === "instructor" ? (
          <NavLink
            to="/instructor/grade-sheets"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            Grade Sheets
          </NavLink>
        ) : null}
        {user?.role === "instructor" ? (
          <NavLink
            to="/instructor/analytics"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            Analytics
          </NavLink>
        ) : null}
        {user?.role === "admin" ? (
          <NavLink
            to="/admin/analytics"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            Analytics
          </NavLink>
        ) : null}
        {user?.role === "student" ? (
          <NavLink
            to="/student/exams"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            My Exams
          </NavLink>
        ) : null}
        {user?.role === "student" ? (
          <NavLink
            to="/student/analytics"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.linkActive}` : styles.link
            }
          >
            My Performance
          </NavLink>
        ) : null}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            isActive ? `${styles.link} ${styles.linkActive}` : styles.link
          }
        >
          Profile
        </NavLink>
      </nav>

      <div className={styles.right}>
        {user?.role ? (
          <span className={`${styles.role} ${roleClass}`}>
            {formatRoleLabel(user.role)}
          </span>
        ) : null}
        <button
          type="button"
          className={styles.logout}
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
        >
          {logoutMutation.isPending ? "Logging out..." : "Logout"}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
