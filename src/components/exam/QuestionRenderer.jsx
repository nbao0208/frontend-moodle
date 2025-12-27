import React from "react";
import { QuestionType } from "../../shared/enums/QuestionType";
import SingleChoiceQuestion from "./SingleChoiceQuestion";
import MultipleChoiceQuestion from "./MultipleChoiceQuestion";
import EssayQuestion from "./EssayQuestion";
import FileUploadQuestion from "./FileUploadQuestion";

const QuestionRenderer = ({
                              question,
                              index,
                              totalQuestions,
                              answers,
                              files,
                              onAnswerChange,
                              onFileChange,
                              onFileRemove,
                              isTimeUp,
                              isSubmitting
                          }) => {
    const renderQuestionContent = () => {
        switch (question.questionType) {
            case QuestionType.SINGLE_CHOICE:
                return (
                    <SingleChoiceQuestion
                        question={question}
                        answer={answers[question.questionId]}
                        onChange={(value) => onAnswerChange(question.questionId, value, "radio")}
                        disabled={isTimeUp || isSubmitting}
                    />
                );
            case QuestionType.MULTIPLE_CHOICE:
                return (
                    <MultipleChoiceQuestion
                        question={question}
                        answers={answers[question.questionId] || []}
                        onChange={(value) => onAnswerChange(question.questionId, value, "checkbox")}
                        disabled={isTimeUp || isSubmitting}
                    />
                );
            case QuestionType.ESSAY:
                return (
                    <EssayQuestion
                        value={answers[question.questionId] || ""}
                        onChange={(value) => onAnswerChange(question.questionId, value, "text")}
                        disabled={isTimeUp || isSubmitting}
                    />
                );
            case QuestionType.FILES:
                return (
                    <FileUploadQuestion
                        questionId={question.questionId}
                        files={files[question.questionId] || []}
                        onFileChange={onFileChange}
                        onFileRemove={onFileRemove}
                        disabled={isTimeUp || isSubmitting}
                    />
                );
            default:
                return <div>Loại câu hỏi không được hỗ trợ</div>;
        }
    };

    return (
        <div className={isTimeUp || isSubmitting ? 'opacity-60' : ''}>
            <p className="font-semibold">
                {index + 1}/{totalQuestions}
                <span className="block text-lg text-blue-700 font-bold">{question.title}</span>
                <span className="block">{question.description}</span>
                <span className="text-gray-500"> ({question.score} điểm)</span>
            </p>
            <div className="mt-2 space-y-2">
                {renderQuestionContent()}
            </div>
        </div>
    );
};

export default QuestionRenderer;