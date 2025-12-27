import React, { useEffect } from "react";
import Footer from "../components/layout/Footer";
import ExamHeader from "../components/exam/ExamHeader";
import TimeUpNotification from "../components/exam/TimeUpNotification";
import ExamForm from "../components/exam/ExamForm";
import { useExamState } from "../hooks/useExamState";
import { useExamSubmission } from "../hooks/useExamSubmission";
import { useExamTimer } from "../hooks/useExamTimer";
import { useExamBrowserEvents } from "../hooks/useExamBrowserEvents";

const Exam = () => {
    // Check authentication
    const accessToken = sessionStorage.getItem("accessToken");

    useEffect(() => {
        if (!accessToken) {
            window.location.href = "/";
        }
    }, [accessToken]);

    const test = sessionStorage.getItem("examId");
    useEffect(() => {
        if (!test) {
            window.location.href = "/";
        }
    });

    // State management
    const {
        examData,
        answers,
        setAnswers,
        files,
        setFiles,
        questionsAnswered,
        timeLeft,
        setTimeLeft,
        isSubmitting,
        setIsSubmitting,
        isTimeUp,
        setIsTimeUp,
        saveToSession,
        getAnsweredCount
    } = useExamState();


    // Submission logic
    const { handleSubmit, isSubmittedRef } = useExamSubmission(
        examData,
        questionsAnswered,
        files,
        isSubmitting
    );

    // Timer functionality
    const intervalRef = useExamTimer(
        timeLeft,
        setTimeLeft,
        isSubmitting,
        isSubmittedRef,
        (e, mode) => handleSubmit(e, mode, setIsSubmitting, intervalRef),
        setIsTimeUp,
        saveToSession
    );

    // Browser events (back button, page unload)
    useExamBrowserEvents(
        (e, mode) => handleSubmit(e, mode, setIsSubmitting, intervalRef),
        isSubmitting,
        isSubmittedRef,
        isTimeUp
    );

    // Handle answer changes
    const handleAnswerChange = (qId, value, type) => {
        if (isTimeUp || isSubmitting) return;

        setAnswers((prev) =>
            type === "checkbox"
                ? {
                    ...prev,
                    [qId]: prev[qId]?.includes(value)
                        ? prev[qId].filter((v) => v !== value)
                        : [...(prev[qId] || []), value],
                }
                : { ...prev, [qId]: value }
        );
    };

    const { answered: answeredCount, total: totalQuestions } = examData ? getAnsweredCount() : { answered: 0, total: 0 };

    if (!examData || timeLeft === null) {
        return <div className="text-center py-10">Đang tải đề thi...</div>;
    }

    return (
        <div className="min-h-screen bg-[#f9f9fb] flex flex-col justify-between">
            <ExamHeader
                examData={examData}
                answeredCount={answeredCount}
                totalQuestions={totalQuestions}
                timeLeft={timeLeft}
                isTimeUp={isTimeUp}
            />

            <TimeUpNotification isTimeUp={isTimeUp} />

            <ExamForm
                examData={examData}
                answers={answers}
                files={files}
                onAnswerChange={handleAnswerChange}
                onSubmit={(e, mode) => handleSubmit(e, mode, setIsSubmitting, intervalRef)}
                isTimeUp={isTimeUp}
                isSubmitting={isSubmitting}
                setFiles={setFiles}
            />

            <Footer />
        </div>
    );
};

export default Exam;