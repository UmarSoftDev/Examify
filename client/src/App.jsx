import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import QuestionBank from "./pages/QuestionBank/QuestionBank";
import QuestionFormPage from "./pages/QuestionBank/QuestionFormPage";
import ExamManagement from "./pages/ExamManagement/ExamManagement";
import ExamFormPage from "./pages/ExamManagement/ExamFormPage";
import ExamDetail from "./pages/ExamManagement/ExamDetail";
import StudentExams from "./pages/StudentExams/StudentExams";
import ExamInstructions from "./pages/StudentExams/ExamInstructions";
import LiveExam from "./pages/StudentExams/LiveExam";
import ExamSubmitted from "./pages/StudentExams/ExamSubmitted";
import ExamResult from "./pages/StudentExams/ExamResult";
import GradeSheets from "./pages/GradeSheet/GradeSheets";
import GradeSheet from "./pages/GradeSheet/GradeSheet";
import EvaluateAttempt from "./pages/GradeSheet/EvaluateAttempt";
import AnalyticsDashboard from "./pages/Analytics/AnalyticsDashboard";
import MyAnalytics from "./pages/Analytics/MyAnalytics";
import StudentAnalyticsPage from "./pages/Analytics/StudentAnalyticsPage";
import { useCurrentUser } from "./hooks/useCurrentUser";
import { getDashboardPath } from "./utils/roles";

const HomeRedirect = () => {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <div style={{ padding: "48px", textAlign: "center" }}>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPath(user.role)} replace />;
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AnalyticsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics/students/:studentId"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <StudentAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/question-bank"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <QuestionBank />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/question-bank/new"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <QuestionFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/question-bank/edit/:id"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <QuestionFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/exams"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <ExamManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/exams/new"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <ExamFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/exams/edit/:id"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <ExamFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/exams/:id"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <ExamDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/grade-sheets"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <GradeSheets />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/grade-sheets/:examId"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <GradeSheet />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/grade-sheets/:examId/attempts/:attemptId"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <EvaluateAttempt />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/analytics"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <AnalyticsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/analytics/students/:studentId"
        element={
          <ProtectedRoute allowedRoles={["instructor"]}>
            <StudentAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentExams />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <ExamInstructions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/take"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <LiveExam />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/submitted"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <ExamSubmitted />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/result"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <ExamResult />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/analytics"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <MyAnalytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
