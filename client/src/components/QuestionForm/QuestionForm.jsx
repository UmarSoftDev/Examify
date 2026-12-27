import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DIFFICULTIES, QUESTION_TYPES, SUBJECTS } from "../../utils/questions";
import styles from "./QuestionForm.module.css";

const EMPTY_OPTIONS = ["", "", "", ""];

/**
 * Conditional form: MCQ shows four options; True/False and Short Answer do not.
 */
const QuestionForm = ({ initialQuestion, onSubmit, isSubmitting, submitLabel }) => {
  const [type, setType] = useState("multiple-choice");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [subject, setSubject] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!initialQuestion) {
      return;
    }

    setType(initialQuestion.type || "multiple-choice");
    setQuestionText(initialQuestion.questionText || "");
    setSubject(initialQuestion.subject || "");
    setDifficulty(initialQuestion.difficulty || "easy");
    setCorrectAnswer(initialQuestion.correctAnswer || "");

    if (initialQuestion.type === "multiple-choice" && initialQuestion.options?.length === 4) {
      setOptions(initialQuestion.options);
    } else {
      setOptions(EMPTY_OPTIONS);
    }
  }, [initialQuestion]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setFormError("");

    if (nextType === "true-false") {
      setCorrectAnswer("True");
    } else if (nextType === "short-answer") {
      setCorrectAnswer("");
    } else {
      setCorrectAnswer("");
    }
  };

  const handleOptionChange = (index, value) => {
    setOptions((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedText = questionText.trim();
    const trimmedSubject = subject.trim();
    const trimmedAnswer = correctAnswer.trim();

    if (!trimmedText) {
      setFormError("Question text is required.");
      return;
    }

    if (!type) {
      setFormError("Question type is required.");
      return;
    }

    if (!trimmedSubject) {
      setFormError("Subject is required.");
      return;
    }

    if (!difficulty) {
      setFormError("Difficulty is required.");
      return;
    }

    let payload = {
      questionText: trimmedText,
      type,
      subject: trimmedSubject,
      difficulty,
      correctAnswer: trimmedAnswer,
      options: [],
    };

    if (type === "multiple-choice") {
      const trimmedOptions = options.map((option) => option.trim());

      if (trimmedOptions.some((option) => !option)) {
        setFormError("All four options are required.");
        return;
      }

      if (!trimmedAnswer) {
        setFormError("Correct answer is required.");
        return;
      }

      if (!trimmedOptions.includes(trimmedAnswer)) {
        setFormError("Correct answer must match one of the options.");
        return;
      }

      payload.options = trimmedOptions;
    }

    if (type === "true-false") {
      if (trimmedAnswer !== "True" && trimmedAnswer !== "False") {
        setFormError("Correct answer must be True or False.");
        return;
      }
      payload.options = ["True", "False"];
    }

    if (type === "short-answer") {
      if (!trimmedAnswer) {
        setFormError("Correct answer is required.");
        return;
      }
      payload.options = [];
    }

    onSubmit(payload, {
      onError: (error) => {
        setFormError(error.message || "Unable to save question.");
      },
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError ? <div className={styles.error}>{formError}</div> : null}

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Question Type</span>
          <select
            className={styles.select}
            value={type}
            onChange={(event) => handleTypeChange(event.target.value)}
          >
            {QUESTION_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Difficulty</span>
          <select
            className={styles.select}
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
          >
            {DIFFICULTIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>Question</span>
        <textarea
          className={styles.textarea}
          value={questionText}
          onChange={(event) => setQuestionText(event.target.value)}
        />
      </label>

      {type === "multiple-choice" ? (
        <>
          <div className={styles.options}>
            {["A", "B", "C", "D"].map((letter, index) => (
              <label key={letter} className={styles.optionRow}>
                <span className={styles.optionLetter}>{letter}</span>
                <input
                  className={styles.input}
                  type="text"
                  value={options[index]}
                  onChange={(event) => handleOptionChange(index, event.target.value)}
                />
              </label>
            ))}
          </div>

          <label className={styles.field}>
            <span className={styles.label}>Correct Answer</span>
            <select
              className={styles.select}
              value={correctAnswer}
              onChange={(event) => setCorrectAnswer(event.target.value)}
            >
              <option value="">Select the correct option</option>
              {options
                .filter((option) => option.trim())
                .map((option, index) => (
                  <option key={`${index}-${option.trim()}`} value={option.trim()}>
                    {option.trim()}
                  </option>
                ))}
            </select>
          </label>
        </>
      ) : null}

      {type === "true-false" ? (
        <label className={styles.field}>
          <span className={styles.label}>Correct Answer</span>
          <select
            className={styles.select}
            value={correctAnswer}
            onChange={(event) => setCorrectAnswer(event.target.value)}
          >
            <option value="True">True</option>
            <option value="False">False</option>
          </select>
        </label>
      ) : null}

      {type === "short-answer" ? (
        <label className={styles.field}>
          <span className={styles.label}>Correct Answer</span>
          <input
            className={styles.input}
            type="text"
            value={correctAnswer}
            onChange={(event) => setCorrectAnswer(event.target.value)}
          />
        </label>
      ) : null}

      <label className={styles.field}>
        <span className={styles.label}>Subject</span>
        <select
          className={styles.select}
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        >
          <option value="">Select a subject</option>
          {SUBJECTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.actions}>
        <button className={styles.submit} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        <Link className={styles.cancel} to="/instructor/question-bank">
          Cancel
        </Link>
      </div>
    </form>
  );
};

export default QuestionForm;
