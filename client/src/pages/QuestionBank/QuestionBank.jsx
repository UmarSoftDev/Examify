import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useDeleteQuestion, useQuestions } from "../../hooks/useQuestions";
import { formatDifficulty, formatQuestionType } from "../../utils/questions";
import styles from "./QuestionBank.module.css";

const formatDate = (value) => {
  if (!value) {
    return "";
  }
  return new Date(value).toLocaleDateString();
};

const QuestionBank = () => {
  const location = useLocation();
  const { data: questions, isLoading, isError } = useQuestions();
  const deleteMutation = useDeleteQuestion();
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handleDelete = (question) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    deleteMutation.mutate(question.id, {
      onSuccess: () => {
        setSuccessMessage("Question deleted successfully.");
      },
      onError: () => {
        setErrorMessage("Unable to delete this question. Please try again.");
      },
    });
  };

  return (
    <Layout>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Question Bank</h1>
          <p className={styles.subtitle}>
            Create, edit, and delete your own questions. Other instructors cannot see these.
          </p>
        </div>
        <Link className={styles.addButton} to="/instructor/question-bank/new">
          + Add Question
        </Link>
      </div>

      {successMessage ? (
        <div className={`${styles.message} ${styles.success}`}>{successMessage}</div>
      ) : null}
      {errorMessage ? (
        <div className={`${styles.message} ${styles.error}`}>{errorMessage}</div>
      ) : null}

      {isLoading ? <p className={styles.status}>Loading questions...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          Unable to load questions. Please try again.
        </div>
      ) : null}

      {!isLoading && !isError && questions && questions.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>Your Question Bank is empty.</h2>
          <p className={styles.emptyText}>
            Create your first question to get started.
          </p>
          <Link className={styles.addButton} to="/instructor/question-bank/new">
            + Add Question
          </Link>
        </div>
      ) : null}

      {!isLoading && !isError && questions && questions.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Question</th>
                <th>Type</th>
                <th>Subject</th>
                <th>Difficulty</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((question) => (
                <tr key={question.id}>
                  <td className={styles.questionText} data-label="Question">
                    {question.questionText}
                  </td>
                  <td data-label="Type">{formatQuestionType(question.type)}</td>
                  <td data-label="Subject">{question.subject}</td>
                  <td data-label="Difficulty">
                    {formatDifficulty(question.difficulty)}
                  </td>
                  <td data-label="Created">{formatDate(question.createdAt)}</td>
                  <td data-label="Actions">
                    <div className={styles.actions}>
                      <Link
                        className={styles.edit}
                        to={`/instructor/question-bank/edit/${question.id}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className={styles.delete}
                        onClick={() => handleDelete(question)}
                        disabled={deleteMutation.isPending}
                      >
                        Delete
                      </button>
                    </div>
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

export default QuestionBank;
