import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import TeacherDashboard from "../components/get_all_exam/GetAllExam";

const GetAllExam = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar showRegisterButton = {false} />
        <div className="flex-grow">
            <TeacherDashboard />
        </div>
      <Footer />
    </div>
  );
};

export default GetAllExam;
