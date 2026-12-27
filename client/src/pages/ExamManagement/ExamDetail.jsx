import { Link, useParams } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import { useExam } from "../../hooks/useExams";
import { formatExamDate, formatStartTime } from "../../utils/exams";
import { formatDifficulty, formatQuestionType } from "../../utils/questions";
import styles from "./ExamDetail.module.css";

const ExamDetail = () => {
  const { id } = useParams();
  const { data: exam, isLoading, isError, error } = useExam(id);

  return (
    <Layout>
      <h1 className={styles.title}>Exam Details</h1>
      <p className={styles.subtitle}>
        Students in this batch can sit the exam during the scheduled window.
      </p>

      {isLoading ? <p className={styles.status}>Loading exam...</p> : null}

      {isError ? (
        <div className={styles.error}>
          {error?.message || "Unable to load this exam."}
        </div>
      ) : null}

      {exam ? (
        <article className={styles.card}>
          <h2>{exam.title}</h2>
          {exam.description ? <p className={styles.meta}>{exam.description}</p> : null}
          <p className={styles.meta}>Subject: {exam.subject}</p>
          <p className={styles.meta}>Date: {formatExamDate(exam.examDate)}</p>
          <p className={styles.meta}>Start Time: {formatStartTime(exam.startTime)}</p>
          <p className={styles.meta}>Duration: {exam.duration} minutes</p>
          <p className={styles.meta}>Passing Marks: {exam.passingMarks}</p>
          <p className={styles.meta}>Batch: {exam.batch}</p>
          <p className={styles.meta}>Number of Questions: {exam.questionCount}</p>

          <h3 className={styles.sectionTitle}>Selected Questions</h3>
          {exam.questions && exam.questions.length > 0
            ? exam.questions.map((question) => (
                <div key={question.id} className={styles.question}>
                  <p className={styles.questionText}>{question.questionText}</p>
                  <p className={styles.details}>
                    {formatQuestionType(question.type)} | {question.subject} |{" "}
                    {formatDifficulty(question.difficulty)}
                  </p>
                </div>
              ))
            : (
                <p className={styles.details}>No questions selected.</p>
              )}

          <div className={styles.actions}>
            <Link className={`${styles.link} ${styles.edit}`} to={`/instructor/exams/edit/${exam.id}`}>
              Edit
            </Link>
            <Link className={`${styles.link} ${styles.edit}`} to={`/instructor/grade-sheets/${exam.id}`}>
              Grade Sheet
            </Link>
            <Link className={`${styles.link} ${styles.back}`} to="/instructor/exams">
              Back to Exams
            </Link>
          </div>
        </article>
      ) : null}
    </Layout>
  );
};

export default ExamDetail;
