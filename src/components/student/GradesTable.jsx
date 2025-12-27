// src/components/student/GradesTable.jsx

// Mapping status từ API sang tiếng Việt
const statusMapping = {
    "IN_PROGRESS": "Đang Học",
    "COMPLETE": "Hoàn Thành",
};

// Helper function để convert status
const getVietnameseStatus = (apiStatus) => {
    return statusMapping[apiStatus] || apiStatus;
};

const getStatusColor = (status) => {
    switch (status) {
        case "Hoàn thành":
            return "bg-green-100 text-green-600";
        default:
            return "bg-blue-100 text-blue-600"; // Mặc định cho "Đang học"
    }
};

const getScoreColor = (score) => {
    if (score >= 8) return "bg-blue-100 text-blue-600";
    if (score >= 7) return "bg-yellow-100 text-yellow-600";
    return "bg-red-100 text-red-600";
};

const GradesTable = ({ grades }) => {
    return (
        <table className="w-full bg-white rounded-lg shadow">
            <thead>
            <tr className="border-b">
                <th className="p-3 text-left">STT</th>
                <th className="p-3 text-left">Tên khóa học</th>
                <th className="p-3 text-center">Điểm</th>
                <th className="p-3 text-center">Trạng thái</th>
            </tr>
            </thead>
            <tbody>
            {grades.map((g, index) => {
                // Convert status từ API sang tiếng Việt
                const vietnameseStatus = getVietnameseStatus(g.status);

                return (
                    <tr key={g.courseId} className="border-b">
                        <td className="p-3">{index + 1}</td>
                        <td className="p-3">{g.courseName}</td>
                        <td className="p-3 text-center">
                            <span className={`px-3 py-1 rounded-full ${getScoreColor(g.finalScore)}`}>
                                {g.finalScore}
                            </span>
                        </td>
                        <td className="p-3 text-center">
                            <span className={`px-3 py-1 rounded-full ${getStatusColor(vietnameseStatus)}`}>
                                {vietnameseStatus}
                            </span>
                        </td>
                    </tr>
                );
            })}
            </tbody>
        </table>
    );
};

export default GradesTable;