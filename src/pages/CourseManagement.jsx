import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import CourseManagementPage from "../components/course_management/CourseManagement";    

const CourseManagement = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* <NavBar showRegisterButton = {false} /> */}
        <div className="flex-grow">
            <CourseManagementPage />
        </div>
      <Footer />
    </div>
  );
};

export default CourseManagement;
