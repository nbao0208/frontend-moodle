// src/pages/StudentGrades.jsx
import React, { useEffect, useState } from "react";
import { getStudentGrades } from "../services/getStudentGrades";
import Navbar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import GradesSearch from "../components/student/GradesSearch";
import GradesTable from "../components/student/GradesTable";
import GradesAverage from "../components/student/GradesAverage";

const StudentGrades = () => {
    const accessToken = sessionStorage.getItem("accessToken");
    useEffect(() => {
        if (!accessToken) {
            window.location.href = "/";
        }
    }, [accessToken]);
    const [grades, setGrades] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [averageScore, setAverageScore] = useState(0);



    useEffect(() => {
        const fetchData = async () => {
            try {
                const userId = sessionStorage.getItem("userId");
                const res = await getStudentGrades(userId, 0, 20);

                const content = res.data?.content || [];
                setGrades(content);

                if (content.length > 0) {
                    const avg =
                        content.reduce((sum, g) => sum + g.finalScore, 0) / content.length;
                    setAverageScore(avg.toFixed(1));
                }
            } catch (error) {
                console.error("Error loading student grades:", error);
            }
        };

        fetchData();
    }, []);

    const filteredGrades = grades.filter((g) =>
        g.courseName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <Navbar showRegisterButton={false} />
            <div className="p-6 bg-gray-50 min-h-screen">
                <h1 className="text-2xl font-bold mb-2">Điểm số khóa học của học sinh</h1>
                <p className="mb-4 text-gray-500">
                    Theo dõi kết quả học tập và tiến độ của học sinh trong các khóa học đã đăng ký
                </p>

                <GradesSearch searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

                <GradesTable grades={filteredGrades} />

                <GradesAverage averageScore={averageScore} />
            </div>
            <Footer />
        </>
    );
};

export default StudentGrades;
