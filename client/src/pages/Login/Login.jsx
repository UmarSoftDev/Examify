import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useLogin } from "../../hooks/useLogin";
import { getDashboardPath } from "../../utils/roles";
import styles from "./Login.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const { data: user, isLoading } = useCurrentUser();
  const loginMutation = useLogin();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const successMessage = location.state?.successMessage;

  if (isLoading) {
    return <div className={styles.formPanel}>Loading...</div>;
  }

  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setFormError("Email and password are required.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    loginMutation.mutate(
      { email: trimmedEmail, password },
      {
        onError: (error) => {
          setFormError(error.message || "Unable to log in.");
        },
      }
    );
  };

  const errorMessage = formError || loginMutation.error?.message;

  return (
    <div className={styles.page}>
      <section className={styles.brandPanel}>
        <h1 className={styles.logo}>Examify</h1>
        <p className={styles.tagline}>
          Secure online examination portal.
        </p>
      </section>

      <section className={styles.formPanel}>
        <form className={styles.card} onSubmit={handleSubmit} noValidate>
          <h2 className={styles.title}>Sign in</h2>
          <p className={styles.subtitle}>Use your Examify account to continue.</p>

          {successMessage ? <div className={styles.success}>{successMessage}</div> : null}
          {errorMessage ? <div className={styles.error}>{errorMessage}</div> : null}

          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              className={styles.input}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <input
              className={styles.input}
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <button
            className={styles.button}
            type="submit"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : "Login"}
          </button>

          <p className={styles.switch}>
            Don&apos;t have an account?{" "}
            <Link className={styles.switchLink} to="/signup">
              Sign up
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
};

export default Login;
