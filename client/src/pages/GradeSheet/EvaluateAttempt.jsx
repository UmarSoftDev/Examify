import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useAttemptEvaluation, useEvaluateShortAnswer } from "../../hooks/useResults";
import { formatQuestionType } from "../../utils/questions";
import styles from "./GradeSheet.module.css";

const EvaluateAttempt = () => {
  const { examId, attemptId } = useParams();
  const { data, isLoading, isError, error } = useAttemptEvaluation(examId, attemptId);
  const evaluateMutation = useEvaluateShortAnswer();
  const [marksByQuestion, setMarksByQuestion] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const exam = data?.exam;
  const student = data?.student;
  const attempt = data?.attempt;
  const evaluations = data?.evaluations || [];

  const handleSave = (item) => {
    const raw =
      marksByQuestion[item.questionId] !== undefined
        ? marksByQuestion[item.questionId]
        : item.marksAwarded;
    const marksAwarded = Number(raw);

    setErrorMessage("");
    setSuccessMessage("");

    evaluateMutation.mutate(
      {
        examId,
        attemptId,
        questionId: item.questionId,
        marksAwarded,
      },
      {
        onSuccess: (result) => {
          setSuccessMessage(result.message || "Marks saved.");
        },
        onError: (saveError) => {
          setErrorMessage(saveError.message || "Unable to save marks.");
        },
      }
    );
  };

  return (
    <Layout>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Evaluate answers</h1>
          <p className={styles.subtitle}>
            Assign marks for short-answer questions. Marks cannot exceed the question maximum.
          </p>
        </div>
        <Link className={styles.back} to={`/instructor/grade-sheets/${examId}`}>
          Back to grade sheet
        </Link>
      </div>

      {isLoading ? <p className={styles.status}>Loading attempt...</p> : null}

      {isError ? (
        <div className={`${styles.message} ${styles.error}`}>
          {error?.message || "Unable to load this attempt."}
        </div>
      ) : null}

      {successMessage ? (
        <div className={`${styles.message} ${styles.success}`}>{successMessage}</div>
      ) : null}
      {errorMessage ? <div className={`${styles.message} ${styles.error}`}>{errorMessage}</div> : null}

      {exam && attempt ? (
        <article className={styles.card} style={{ marginBottom: 16 }}>
          <h2 className={styles.cardTitle}>{exam.title}</h2>
          <p className={styles.meta}>Subject: {exam.subject}</p>
          <p className={styles.meta}>
            Student: {student?.name} ({student?.email})
          </p>
          <p className={styles.meta}>
            Auto marks: {attempt.autoObtainedMarks} · Obtained: {attempt.obtainedMarks} /{" "}
            {attempt.totalMarks} · {attempt.percentage}%
          </p>
          <p className={styles.meta}>
            Status: {attempt.gradingComplete ? attempt.resultStatus : "Pending manual evaluation"}
          </p>
        </article>
      ) : null}

      {evaluations.map((item, index) => (
        <article key={item.questionId} className={styles.question}>
          <p className={styles.questionText}>
            {index + 1}. {item.questionText}
          </p>
          <p className={styles.details}>{formatQuestionType(item.questionType)}</p>
          <p className={styles.details}>
            Student answer: {item.studentAnswer ? item.studentAnswer : "Not answered"}
          </p>
          {item.questionType === "short-answer" ? (
            <p className={styles.details}>Model answer: {item.modelAnswer}</p>
          ) : (
            <p className={styles.details}>Correct answer: {item.modelAnswer}</p>
          )}
          <p className={styles.details}>
            Current marks: {item.marksAwarded} / {item.maxMarks} · {item.evaluationStatus}
          </p>

          {item.questionType === "short-answer" ? (
            <div className={styles.formRow}>
              <input
                className={styles.input}
                type="number"
                min="0"
                max={item.maxMarks}
                step="1"
                value={
                  marksByQuestion[item.questionId] !== undefined
                    ? marksByQuestion[item.questionId]
                    : item.marksAwarded
                }
                onChange={(event) =>
                  setMarksByQuestion((current) => ({
                    ...current,
                    [item.questionId]: event.target.value,
                  }))
                }
              />
              <button
                type="button"
                className={styles.save}
                onClick={() => handleSave(item)}
                disabled={evaluateMutation.isPending}
              >
                {evaluateMutation.isPending ? "Saving..." : "Save marks"}
              </button>
            </div>
          ) : null}
        </article>
      ))}
    </Layout>
  );
};

export default EvaluateAttempt;
