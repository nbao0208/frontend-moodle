import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ShowInformation from "./pages/ShowInformation";
import Register from "./pages/Register";
import Home from "./pages/Home";
import ResetPassword from "./pages/ResetPassword";
import PublicRoute from "./components/router/PublicRoute";
import CourseManagement from "./pages/CourseManagement";
import PartManage from "./pages/PartManage";
import GetAllExam from "./pages/GetAllExam";
import DetailAndMarkExam from "./pages/DetailAndMarkExam";
import StudentViewExamPage from "./components/student_view_exam/StudentViewExam";
import Exam from "./pages/Exam";
import CourseParticipants from "./pages/CourseParticipants";
import StudentGrades from "./pages/StudentGrades";

function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect từ "/" sang "/home" */}
        <Route path="/" element={<Navigate to="/home" />} />

        {/* Các route cụ thể */}
        <Route path="/home" element={<Home />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route path="/info" element={<ShowInformation />} />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/course" element={<CourseManagement />} />
        <Route path="/part_manage/:courseName" element={<PartManage />} />
        <Route path="/attempt" element={<Exam />} />
        <Route path="/participants" element={<CourseParticipants />} />
        <Route path="/grades" element={<StudentGrades />} />

        <Route path="/get_all_exam" element={<GetAllExam />} />
        <Route path="/mark" element={<DetailAndMarkExam />} />
        <Route path="/student_view" element={<StudentViewExamPage />} />
      </Routes>
    </Router>
  );
}

export default App;