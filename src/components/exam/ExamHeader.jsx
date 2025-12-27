import React from "react";

const ExamHeader = ({ examData, answeredCount, totalQuestions, timeLeft, isTimeUp }) => {
    const formatTime = (s) =>
        `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    return (
        <div className="bg-[#474eac] text-white py-4 px-6 shadow sticky top-0 z-50">
            <div className="text-xl font-semibold">Đề thi: {examData.title}</div>
            <div className="flex items-center justify-between mt-1">
                <div>
                    <p className="text-sm">Mô tả: {examData.description}</p>
                    <p className="text-sm">Số câu hỏi: {examData.questions.length}</p>
                    <p className="text-sm">
                        Tiến độ: <span className="font-medium text-blue-300">
                            {answeredCount}/{totalQuestions} câu
                        </span>
                    </p>
                </div>
                <div className={`bg-white text-black px-4 py-1 rounded-lg border text-lg font-semibold shadow-md ${isTimeUp ? 'bg-red-100 text-red-600' : ''}`}>
                    {formatTime(timeLeft)}
                    {isTimeUp && <div className="text-xs">Hết giờ</div>}
                </div>
            </div>
        </div>
    );
};

export default ExamHeader;