import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuestions } from "../../hooks/useQuestions";
import { BATCHES, toDateInputValue } from "../../utils/exams";
import { formatDifficulty, formatQuestionType, SUBJECTS } from "../../utils/questions";
import styles from "./ExamForm.module.css";

const ExamForm = ({ initialExam, onSubmit, isSubmitting, submitLabel }) => {
  const { data: questions, isLoading: questionsLoading, isError: questionsError } =
    useQuestions();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("60");
  const [passingMarks, setPassingMarks] = useState("0");
  const [batch, setBatch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!initialExam) {
      return;
    }

    setTitle(initialExam.title || "");
    setDescription(initialExam.description || "");
    setSubject(initialExam.subject || "");
    setExamDate(toDateInputValue(initialExam.examDate));
    setStartTime(initialExam.startTime || "");
    setDuration(String(initialExam.duration ?? "60"));
    setPassingMarks(String(initialExam.passingMarks ?? "0"));
    setBatch(initialExam.batch || "");
    setSelectedIds((initialExam.questions || []).map((question) => question.id));
  }, [initialExam]);

  const toggleQuestion = (id) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();
    const durationNumber = Number(duration);
    const passingNumber = Number(passingMarks);

    if (!trimmedTitle) {
      setFormError("Exam title is required.");
      return;
    }

    if (!trimmedSubject) {
      setFormError("Subject is required.");
      return;
    }

    if (!examDate) {
      setFormError("Please enter a valid exam date.");
      return;
    }

    if (!startTime) {
      setFormError("Please enter a valid start time.");
      return;
    }

    if (!Number.isInteger(durationNumber) || durationNumber <= 0) {
      setFormError("Duration must be a number greater than 0.");
      return;
    }

    if (!Number.isInteger(passingNumber) || passingNumber < 0) {
      setFormError("Passing marks must be 0 or greater.");
      return;
    }

    if (!batch) {
      setFormError("Student batch is required.");
      return;
    }

    if (selectedIds.length === 0) {
      setFormError("Please select at least one question.");
      return;
    }

    if (passingNumber > selectedIds.length) {
      setFormError(
        "Passing marks cannot be greater than the number of selected questions."
      );
      return;
    }

    onSubmit(
      {
        title: trimmedTitle,
        description: description.trim(),
        subject: trimmedSubject,
        examDate,
        startTime: startTime.slice(0, 5),
        duration: durationNumber,
        passingMarks: passingNumber,
        batch,
        questions: selectedIds,
      },
      {
        onError: (error) => {
          setFormError(error.message || "Unable to save exam.");
        },
      }
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError ? <div className={styles.error}>{formError}</div> : null}

      <label className={styles.field}>
        <span className={styles.label}>Exam Title</span>
        <input
          className={styles.input}
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Description (optional)</span>
        <textarea
          className={styles.textarea}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>

      <div className={styles.row}>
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

        <label className={styles.field}>
          <span className={styles.label}>Student Batch</span>
          <select
            className={styles.select}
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
      </div>

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Exam Date</span>
          <input
            className={styles.input}
            type="date"
            value={examDate}
            onChange={(event) => setExamDate(event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Start Time</span>
          <input
            className={styles.input}
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
          />
        </label>
      </div>

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Duration (minutes)</span>
          <input
            className={styles.input}
            type="number"
            min="1"
            step="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Passing Marks</span>
          <input
            className={styles.input}
            type="number"
            min="0"
            step="1"
            value={passingMarks}
            onChange={(event) => setPassingMarks(event.target.value)}
          />
        </label>
      </div>

      <h2 className={styles.sectionTitle}>Select Questions</h2>

      {questionsLoading ? <p>Loading questions...</p> : null}
      {questionsError ? (
        <div className={styles.error}>Unable to load questions. Please try again.</div>
      ) : null}

      {!questionsLoading && questions && questions.length === 0 ? (
        <div className={styles.emptyBank}>
          Your Question Bank is empty. Add questions first, then create an exam.
        </div>
      ) : null}

      {questions && questions.length > 0 ? (
        <div className={styles.questionList}>
          {questions.map((question) => (
            <label key={question.id} className={styles.questionItem}>
              <input
                type="checkbox"
                checked={selectedIds.includes(question.id)}
                onChange={() => toggleQuestion(question.id)}
              />
              <span>
                <p className={styles.questionText}>{question.questionText}</p>
                <p className={styles.meta}>
                  {formatQuestionType(question.type)} | {question.subject} |{" "}
                  {formatDifficulty(question.difficulty)}
                </p>
              </span>
            </label>
          ))}
        </div>
      ) : null}

      <div className={styles.actions}>
        <button className={styles.submit} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        <Link className={styles.cancel} to="/instructor/exams">
          Cancel
        </Link>
      </div>
    </form>
  );
};

export default ExamForm;
