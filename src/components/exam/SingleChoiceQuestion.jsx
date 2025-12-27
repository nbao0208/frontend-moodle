import React from "react";

const SingleChoiceQuestion = ({ question, answer, onChange, disabled }) => {
    return (
        <div>
            {question.choiceAnswers.map((item) => {
                const [key, value] = Object.entries(item)[0];
                return (
                    <label key={key} className="block">
                        <input
                            type="radio"
                            name={`q-${question.questionId}`}
                            className="mr-2"
                            value={key}
                            checked={answer === key}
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

export default SingleChoiceQuestion;