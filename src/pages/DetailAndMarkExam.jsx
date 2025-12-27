import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import TeacherMarkingPage from "../components/detail_and_mark_exam/DetailAndMarkExam";  

const DetailAndMarkExam = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar showRegisterButton = {false} />
        <div className="flex-grow">
            <TeacherMarkingPage />
        </div>
      <Footer />
    </div>
  );
};

export default DetailAndMarkExam;
