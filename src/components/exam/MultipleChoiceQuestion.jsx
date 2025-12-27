import React from "react";

const MultipleChoiceQuestion = ({ question, answers, onChange, disabled }) => {
    return (
        <div>
            {question.choiceAnswers.map((item) => {
                const [key, value] = Object.entries(item)[0];
                return (
                    <label key={key} className="block">
                        <input
                            type="checkbox"
                            className="mr-2"
                            checked={answers.includes(key)}
                            onChange={() => onChange(key)}
                            disabled={disabled}
                        />
                        {value}
                    </label>
                );
            })}
        </div>
    );
};

export default MultipleChoiceQuestion;