import React from "react";
import QuestionRenderer from "./QuestionRenderer";
import SubmitButton from "./SubmitButton";
import { useIndexedDB } from "../../hooks/useIndexedDB";

const ExamForm = ({
                      examData,
                      answers,
                      files,
                      onAnswerChange,
                      onSubmit,
                      isTimeUp,
                      isSubmitting,
                      setFiles
                  }) => {
    const { putFiles } = useIndexedDB();

    const handleFileChange = async (qId, newFiles) => {
        const filesArray = Array.from(newFiles);

        setFiles((prev) => {
            const next = { ...prev, [qId]: [...(prev[qId] || []), ...filesArray] };
            putFiles(qId, next[qId]).catch((e) => console.warn("IDB put error:", e));
            return next;
        });
    };

    const handleFileRemove = (qId, index) => {
        setFiles((prev) => {
            const updated = [...(prev[qId] || [])];
            updated.splice(index, 1);
            const next = { ...prev, [qId]: updated };
            putFiles(qId, updated).catch((e) => console.warn("IDB put error:", e));
            return next;
        });
    };

    return (
        <div className="p-6 flex-1 max-w-4xl mx-auto w-full">
            <form className="space-y-8" onSubmit={(e) => onSubmit(e, "manual")}>
                {examData.questions.map((question, idx) => (
                    <QuestionRenderer
                        key={question.questionId}
                        question={question}
                        index={idx}
                        totalQuestions={examData.questions.length}
                        answers={answers}
                        files={files}
                        onAnswerChange={onAnswerChange}
                        onFileChange={handleFileChange}
                        onFileRemove={handleFileRemove}
                        isTimeUp={isTimeUp}
                        isSubmitting={isSubmitting}
                    />
                ))}
                <SubmitButton isSubmitting={isSubmitting} isTimeUp={isTimeUp} />
            </form>
        </div>
    );
};

export default ExamForm;