import React from "react";

const TimeUpNotification = ({ isTimeUp }) => {
    if (!isTimeUp) return null;

    return (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mx-6 mt-4">
            <p className="font-bold">Thời gian làm bài đã kết thúc!</p>
            <p>Bài thi của bạn đang được tự động nộp. Vui lòng không thay đổi câu trả lời.</p>
        </div>
    );
};

export default TimeUpNotification;