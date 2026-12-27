import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useSignup } from "../../hooks/useSignup";
import { BATCHES } from "../../utils/exams";
import { getDashboardPath } from "../../utils/roles";
import styles from "./Signup.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedSignupRoles = ["instructor", "student"];

const Signup = () => {
  const { data: user, isLoading } = useCurrentUser();
  const signupMutation = useSignup();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [batch, setBatch] = useState("");
  const [formError, setFormError] = useState("");

  if (isLoading) {
    return <div className={styles.formPanel}>Loading...</div>;
  }

  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setFormError("Name is required.");
      return;
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError("Please enter a valid email.");
      return;
    }

    if (!password) {
      setFormError("Password is required.");
      return;
    }

    if (!confirmPassword) {
      setFormError("Confirm password is required.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    if (!allowedSignupRoles.includes(role)) {
      setFormError("Invalid signup role.");
      return;
    }

    if (role === "student" && !batch) {
      setFormError("Please select your student batch.");
      return;
    }

    signupMutation.mutate(
      {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        password,
        role,
        batch: role === "student" ? batch : "",
      },
      {
        onError: (error) => {
          setFormError(error.message || "Unable to create account.");
        },
      }
    );
  };

  const errorMessage = formError || signupMutation.error?.message;

  return (
    <div className={styles.page}>
      <section className={styles.brandPanel}>
        <h1 className={styles.logo}>Examify</h1>
        <p className={styles.tagline}>
          Create an instructor or student account. Admin accounts are created separately.
        </p>
      </section>

      <section className={styles.formPanel}>
        <form className={styles.card} onSubmit={handleSubmit} noValidate>
          <h2 className={styles.title}>Create Your Examify Account</h2>
          <p className={styles.subtitle}>Instructors and students can register here.</p>

          {errorMessage ? <div className={styles.error}>{errorMessage}</div> : null}

          <label className={styles.field}>
            <span className={styles.label}>Full Name</span>
            <input
              className={styles.input}
              type="text"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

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
            <span className={styles.label}>Phone</span>
            <input
              className={styles.input}
              type="text"
              name="phone"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <input
              className={styles.input}
              type="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Confirm Password</span>
            <input
              className={styles.input}
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>

          {role === "student" ? (
            <label className={styles.field}>
              <span className={styles.label}>Student Batch</span>
              <select
                className={styles.input}
                name="batch"
                value={batch}
                onChange={(event) => setBatch(event.target.value)}
              >
                <option value="">Select a batch</option>
                {BATCHES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <fieldset className={styles.roleField}>
            <legend className={styles.roleLegend}>I am a:</legend>
            <div className={styles.roleGroup}>
              <label className={styles.roleOption}>
                <input
                  type="radio"
                  name="role"
                  value="instructor"
                  checked={role === "instructor"}
                  onChange={() => setRole("instructor")}
                />
                Instructor
              </label>
              <label className={styles.roleOption}>
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={role === "student"}
                  onChange={() => setRole("student")}
                />
                Student
              </label>
            </div>
          </fieldset>

          <button
            className={styles.button}
            type="submit"
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending ? "Creating account..." : "Create Account"}
          </button>

          <p className={styles.switch}>
            Already have an account?{" "}
            <Link className={styles.switchLink} to="/login">
              Login
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
};

export default Signup;
