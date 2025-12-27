import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import StudentViewExam from "../components/student_view_exam/StudentViewExam";

const StudentViewExamPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar showRegisterButton = {false} />
        <div className="flex-grow">
            <StudentViewExam />
        </div>
      <Footer />
    </div>
  );
};

export default StudentViewExamPage;
