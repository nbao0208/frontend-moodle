import React from "react";

const EssayQuestion = ({ value, onChange, disabled }) => {
    return (
        <textarea
            className="w-full mt-2 border rounded p-2 h-40 resize-none"
            placeholder="Nhập câu trả lời..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            readOnly={disabled}
        />
    );
};

export default EssayQuestion;