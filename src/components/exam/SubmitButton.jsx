import React from "react";

const SubmitButton = ({ isSubmitting, isTimeUp }) => {
    return (
        <div className="flex items-center justify-center pt-4">
            <button
                type="submit"
                className="px-4 py-2 bg-[#474eac] text-white rounded hover:opacity-90 disabled:opacity-50"
                disabled={isSubmitting || isTimeUp}
            >
                {isSubmitting ? "Đang nộp..." : isTimeUp ? "Đã hết giờ" : "Nộp bài"}
            </button>
        </div>
    );
};

export default SubmitButton;