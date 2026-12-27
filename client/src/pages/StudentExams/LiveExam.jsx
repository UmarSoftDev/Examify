import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import {
  useSaveStudentAnswer,
  useStartStudentExam,
  useStudentAttempt,
  useSubmitStudentExam,
} from "../../hooks/useStudentExams";
import {
  getStudentAttemptRequest,
  saveStudentAnswerRequest,
} from "../../services/studentExamService";
import {
  formatRemainingTime,
  getQuestionStatus,
  STATUS_LABELS,
} from "../../utils/questionStatus";
import styles from "./LiveExam.module.css";

const paletteClass = {
  unanswered: styles.unanswered,
  answered: styles.answered,
  review: styles.review,
  "answered-review": styles.answeredReview,
};

const LiveExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const startMutation = useStartStudentExam();
  const saveMutation = useSaveStudentAnswer();
  const submitMutation = useSubmitStudentExam();
  const { data, isLoading, isError, error } = useStudentAttempt(id, !startMutation.isPending);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [saveError, setSaveError] = useState("");
  const initializedRef = useRef(false);
  const saveTimerRef = useRef(null);
  const submittingRef = useRef(false);
  const startTriedRef = useRef(false);
  const answersRef = useRef(answers);
  const currentIndexRef = useRef(0);
  const questionsRef = useRef([]);

  const exam = data?.exam;
  const questions = data?.questions || [];
  const attempt = data?.attempt;

  answersRef.current = answers;
  currentIndexRef.current = currentIndex;
  questionsRef.current = questions;
  const currentQuestion = questions[currentIndex];

  // Restore saved answers and remaining time from the server (survives refresh).
  useEffect(() => {
    if (!attempt || initializedRef.current) {
      return;
    }

    const nextAnswers = {};
    (attempt.answers || []).forEach((item) => {
      nextAnswers[item.questionId] = {
        answer: item.answer || "",
        markedForReview: Boolean(item.markedForReview),
      };
    });

    setAnswers(nextAnswers);
    setRemainingSeconds(attempt.remainingSeconds);
    initializedRef.current = true;

    if (attempt.status !== "in-progress") {
      navigate(`/student/exams/${id}/result`, {
        replace: true,
        state: { autoSubmitted: attempt.status === "auto-submitted" },
      });
    }
  }, [attempt, id, navigate]);

  // If no attempt exists yet, start one (for example after a direct URL open).
  useEffect(() => {
    if (!isLoading && isError && error?.status === 404 && !startTriedRef.current) {
      startTriedRef.current = true;
      startMutation.mutate(id, {
        onError: () => {
          navigate(`/student/exams/${id}`, { replace: true });
        },
      });
    }
  }, [error, id, isError, isLoading, navigate, startMutation]);

  // Local countdown. End time comes from the server, so a refresh does not reset it.
  useEffect(() => {
    if (remainingSeconds === null) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current === null) {
          return current;
        }
        return Math.max(0, current - 1);
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [remainingSeconds === null]);

  // Re-check remaining time with the server so a changed computer clock cannot keep the exam open.
  useEffect(() => {
    if (!id || !attempt || attempt.status !== "in-progress") {
      return undefined;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const result = await getStudentAttemptRequest(id);
        if (typeof result.attempt?.remainingSeconds === "number") {
          setRemainingSeconds(result.attempt.remainingSeconds);
        }
        if (result.attempt?.status && result.attempt.status !== "in-progress") {
          navigate(`/student/exams/${id}/result`, {
            replace: true,
            state: { autoSubmitted: result.attempt.status === "auto-submitted" },
          });
        }
      } catch (pollError) {
        if (pollError.status === 403) {
          navigate(`/student/exams/${id}/result`, { replace: true });
        }
      }
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [attempt, id, navigate]);

  const submitExam = (autoSubmit) => {
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const finishSubmit = () => {
      submitMutation.mutate(
        { examId: id, autoSubmit },
        {
          onSuccess: (result) => {
            navigate(`/student/exams/${id}/result`, {
              replace: true,
              state: {
                autoSubmitted: result.attempt?.status === "auto-submitted",
                message: result.message,
              },
            });
          },
          onError: (submitError) => {
            submittingRef.current = false;
            setSaveError(submitError.message || "Unable to submit the exam.");
          },
        }
      );
    };

    const question = questionsRef.current[currentIndexRef.current];
    const pending = question ? answersRef.current[question.id] : null;

    if (!question || !pending) {
      finishSubmit();
      return;
    }

    saveStudentAnswerRequest({
      examId: id,
      questionId: question.id,
      answer: pending.answer,
      markedForReview: pending.markedForReview,
    })
      .catch(() => {})
      .finally(finishSubmit);
  };

  useEffect(() => {
    if (remainingSeconds === 0 && attempt?.status === "in-progress") {
      submitExam(true);
    }
  }, [remainingSeconds, attempt?.status]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const counts = useMemo(() => {
    let answered = 0;
    questions.forEach((question) => {
      const value = answers[question.id]?.answer || "";
      if (String(value).trim()) {
        answered += 1;
      }
    });
    return {
      answered,
      unanswered: Math.max(0, questions.length - answered),
    };
  }, [answers, questions]);

  const persistAnswer = (questionId, nextValue) => {
    saveMutation.mutate(
      {
        examId: id,
        questionId,
        answer: nextValue.answer,
        markedForReview: nextValue.markedForReview,
      },
      {
        onSuccess: (result) => {
          setSaveError("");
          if (typeof result.remainingSeconds === "number") {
            setRemainingSeconds(result.remainingSeconds);
          }
        },
        onError: (saveErr) => {
          setSaveError(saveErr.message || "Unable to save this answer.");
          if (saveErr.status === 403) {
            navigate(`/student/exams/${id}/result`, { replace: true });
          }
        },
      }
    );
  };

  const updateCurrentAnswer = (partial, immediate = true) => {
    if (!currentQuestion) {
      return;
    }

    const questionId = currentQuestion.id;
    const previous = answers[questionId] || { answer: "", markedForReview: false };
    const nextValue = { ...previous, ...partial };

    setAnswers((current) => ({
      ...current,
      [questionId]: nextValue,
    }));

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    // Short answers are saved after a short pause; choices are saved immediately.
    if (immediate) {
      persistAnswer(questionId, nextValue);
    } else {
      saveTimerRef.current = window.setTimeout(() => {
        persistAnswer(questionId, nextValue);
      }, 400);
    }
  };

  const goToQuestion = (index) => {
    if (index < 0 || index >= questions.length) {
      return;
    }
    setCurrentIndex(index);
  };

  if (isLoading || startMutation.isPending) {
    return (
      <Layout wide>
        <p className={styles.status}>Loading examination...</p>
      </Layout>
    );
  }

  if (isError && error?.status !== 404) {
    return (
      <Layout wide>
        <div className={styles.error}>{error?.message || "Unable to load this exam."}</div>
      </Layout>
    );
  }

  if (!exam || !currentQuestion) {
    return (
      <Layout wide>
        <p className={styles.status}>Preparing your exam...</p>
      </Layout>
    );
  }

  const currentState = answers[currentQuestion.id] || { answer: "", markedForReview: false };
  const timerUrgent = remainingSeconds !== null && remainingSeconds <= 5 * 60;

  return (
    <Layout wide>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{exam.title}</h1>
          <p className={styles.meta}>
            {exam.subject} · Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div className={`${styles.timer} ${timerUrgent ? styles.timerUrgent : ""}`}>
          <span className={styles.timerLabel}>Time remaining</span>
          {formatRemainingTime(remainingSeconds || 0)}
        </div>
      </div>

      {saveError ? <div className={styles.error}>{saveError}</div> : null}

      <div className={styles.layout}>
        <section className={styles.card}>
          <p className={styles.questionNumber}>
            Question {currentIndex + 1} · {currentQuestion.type.replace("-", " ")}
          </p>
          <p className={styles.questionText}>{currentQuestion.questionText}</p>

          {currentQuestion.type === "short-answer" ? (
            <textarea
              className={styles.textarea}
              value={currentState.answer}
              onChange={(event) =>
                updateCurrentAnswer({ answer: event.target.value }, false)
              }
              placeholder="Type your answer here"
            />
          ) : (
            <div className={styles.options}>
              {(currentQuestion.options || []).map((option) => (
                <label key={option} className={styles.option}>
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    checked={currentState.answer === option}
                    onChange={() => updateCurrentAnswer({ answer: option }, true)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}

          <div className={styles.navButtons}>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => goToQuestion(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => goToQuestion(currentIndex + 1)}
              disabled={currentIndex === questions.length - 1}
            >
              Next
            </button>
            <button
              type="button"
              className={styles.reviewButton}
              onClick={() =>
                updateCurrentAnswer({ markedForReview: !currentState.markedForReview }, true)
              }
            >
              {currentState.markedForReview ? "Unmark review" : "Mark for review"}
            </button>
            <button
              type="button"
              className={styles.submitButton}
              onClick={() => setShowSubmitDialog(true)}
            >
              Submit Exam
            </button>
          </div>
          <p className={styles.saveHint}>
            {saveMutation.isPending ? "Saving answer..." : "Answers are saved as you work."}
          </p>
        </section>

        <aside className={styles.sideCard}>
          <h2 className={styles.sideTitle}>Question palette</h2>
          <div className={styles.palette}>
            {questions.map((question, index) => {
              const state = answers[question.id] || { answer: "", markedForReview: false };
              const status = getQuestionStatus(state.answer, state.markedForReview);
              return (
                <button
                  key={question.id}
                  type="button"
                  className={`${styles.paletteButton} ${paletteClass[status]} ${
                    index === currentIndex ? styles.current : ""
                  }`}
                  onClick={() => goToQuestion(index)}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className={styles.legend}>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <div key={key} className={styles.legendItem}>
                <span
                  className={`${styles.swatch} ${
                    key === "answered-review" ? styles.answeredReview : paletteClass[key]
                  }`}
                />
                {label}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {showSubmitDialog ? (
        <div className={styles.overlay}>
          <div className={styles.dialog}>
            <h2 className={styles.dialogTitle}>Submit exam?</h2>
            <p className={styles.dialogText}>
              Answered questions: {counts.answered}
            </p>
            <p className={styles.dialogText}>
              Unanswered questions: {counts.unanswered}
            </p>
            <p className={styles.dialogText}>
              You cannot change answers after submitting.
            </p>
            <div className={styles.dialogActions}>
              <button
                type="button"
                className={styles.cancel}
                onClick={() => setShowSubmitDialog(false)}
                disabled={submitMutation.isPending}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.confirm}
                onClick={() => submitExam(false)}
                disabled={submitMutation.isPending}
              >
                {submitMutation.isPending ? "Submitting..." : "Confirm submit"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </Layout>
  );
};

export default LiveExam;
