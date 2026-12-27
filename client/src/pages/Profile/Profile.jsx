import { useEffect, useState } from "react";
import Layout from "../../components/Layout/Layout";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useUpdateProfile } from "../../hooks/useUpdateProfile";
import { BATCHES } from "../../utils/exams";
import { formatRoleLabel } from "../../utils/roles";
import styles from "./Profile.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Profile = () => {
  const { data: user } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [batch, setBatch] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setBatch(user.batch || "");
    }
  }, [user]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setFormError("Name is required.");
      return;
    }

    if (!trimmedEmail) {
      setFormError("Email is required.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (user?.role === "student" && !batch) {
      setFormError("Please select your student batch.");
      return;
    }

    updateProfile.mutate(
      {
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim(),
        batch: user?.role === "student" ? batch : undefined,
      },
      {
        onSuccess: () => {
          setSuccessMessage("Profile updated successfully.");
        },
        onError: (error) => {
          setFormError(error.message || "Unable to update profile.");
        },
      }
    );
  };

  const errorMessage = formError || updateProfile.error?.message;

  return (
    <Layout>
      <h1 className={styles.title}>Profile</h1>
      <p className={styles.subtitle}>View and update your account details.</p>

      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        {errorMessage ? (
          <div className={`${styles.message} ${styles.error}`}>{errorMessage}</div>
        ) : null}
        {successMessage ? (
          <div className={`${styles.message} ${styles.success}`}>{successMessage}</div>
        ) : null}

        <label className={styles.field}>
          <span className={styles.label}>Name</span>
          <input
            className={styles.input}
            type="text"
            name="name"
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
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>

        {user?.role === "student" ? (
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

        <label className={styles.field}>
          <span className={styles.label}>Role (not editable)</span>
          <input
            className={styles.readonly}
            type="text"
            value={formatRoleLabel(user?.role)}
            readOnly
          />
        </label>

        <button
          className={styles.button}
          type="submit"
          disabled={updateProfile.isPending}
        >
          {updateProfile.isPending ? "Saving..." : "Save"}
        </button>
      </form>
    </Layout>
  );
};

export default Profile;
