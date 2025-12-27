// src/components/course/ParticipantsTable.jsx

// Mapping status từ API sang tiếng Việt
const statusMapping = {
    "IN_PROGRESS": "Đang Học",
    "COMPLETE": "Hoàn Thành",
};

const statusColors = {
    "Đang Học": { bg: "bg-blue-100", text: "text-blue-600" },
    "Hoàn Thành": { bg: "bg-green-100", text: "text-green-600" },
};

const scoreColors = (score) => {
    if (score >= 8.5) return "bg-blue-100 text-blue-600";
    if (score >= 7) return "bg-yellow-100 text-yellow-600";
    return "bg-red-100 text-red-600";
};

// Helper function để convert status
const getVietnameseStatus = (apiStatus) => {
    return statusMapping[apiStatus] || apiStatus;
};

const ParticipantsTable = ({ participants, page, size, search }) => {
    const filteredParticipants = participants.filter((p) =>
        p.fullName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <table className="w-full border-collapse">
            <thead>
            <tr className="bg-gray-100 text-left">
                <th className="p-3">STT</th>
                <th className="p-3">Họ và tên</th>
                <th className="p-3">Điểm</th>
                <th className="p-3">Trạng thái</th>
            </tr>
            </thead>
            <tbody>
            {filteredParticipants.map((student, index) => {
                // Convert status từ API sang tiếng Việt
                const vietnameseStatus = getVietnameseStatus(student.status);

                return (
                    <tr key={student.userId} className="border-b">
                        <td className="p-3">{page * size + index + 1}</td>
                        <td className="p-3 font-medium text-blue-700">{student.fullName}</td>
                        <td className="p-3">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${scoreColors(
                                    student.finalScore
                                )}`}
                            >
                                {student.finalScore}
                            </span>
                        </td>
                        <td className="p-3">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    statusColors[vietnameseStatus]?.bg || "bg-gray-100"
                                } ${statusColors[vietnameseStatus]?.text || "text-gray-600"}`}
                            >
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

export default ParticipantsTable;