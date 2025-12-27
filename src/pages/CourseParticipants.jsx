// src/pages/CourseParticipants.jsx
import React, { useEffect, useState } from "react";
import { getCourseParticipants } from "../services/getCourseParticipants";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import ParticipantsSearch from "../components/course_management/ParticipantsSearch";
import ParticipantsTable from "../components/course_management/ParticipantsTable";
import ParticipantsPagination from "../components/course_management/ParticipantsPagination";

const CourseParticipants = () => {
    const accessToken = sessionStorage.getItem("accessToken");
    useEffect(() => {
        if (!accessToken) {
            window.location.href = "/";
        }
    }, [accessToken]);
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [size] = useState(10);
    const [totalElements, setTotalElements] = useState(0);

    const courseId = sessionStorage.getItem("courseId");

    useEffect(() => {
        const fetchParticipants = async () => {
            if (!courseId) {
                console.error("Không tìm thấy courseId trong sessionStorage");
                return;
            }
            setLoading(true);
            try {
                const data = await getCourseParticipants(courseId, page, size);
                setParticipants(data.data.content);
                setTotalElements(data.data.totalElements);
            } catch (error) {
                console.error("Failed to fetch participants:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchParticipants();
    }, [courseId, page, size]);

    return (
        <div className="flex flex-col min-h-screen">
            <NavBar showRegisterButton={false} />
            <main className="flex-1 p-6 bg-white rounded-lg shadow max-w-6xl w-full mx-auto">
                <h1 className="text-2xl font-bold mb-2">Danh sách học sinh khóa học</h1>
                <p className="text-gray-500 mb-4">
                    Quản lý thông tin và trạng thái học tập của học sinh
                </p>

                <ParticipantsSearch search={search} setSearch={setSearch} />

                {loading ? (
                    <p>Đang tải...</p>
                ) : (
                    <ParticipantsTable
                        participants={participants}
                        page={page}
                        size={size}
                        search={search}
                    />
                )}

                <ParticipantsPagination
                    page={page}
                    size={size}
                    totalElements={totalElements}
                    setPage={setPage}
                />
            </main>
            <Footer />
        </div>
    );
};

export default CourseParticipants;
