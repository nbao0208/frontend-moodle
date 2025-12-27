import { useState, useEffect, useRef, useCallback } from "react";
import { QuestionType } from "../shared/enums/QuestionType";
import { attemptExam } from "../services/AttemptExam";
import { useIndexedDB } from "./useIndexedDB";

export const useExamState = () => {
    const [examData, setExamData] = useState(null);
    const [answers, setAnswers] = useState({});
    const [files, setFiles] = useState({});
    const [questionsAnswered, setQuestionsAnswered] = useState([]);
    const [timeLeft, setTimeLeft] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isTimeUp, setIsTimeUp] = useState(false);

    const hasFetched = useRef(false);
    const { getAllFiles } = useIndexedDB();

    const saveToSession = (key, value) => {
        sessionStorage.setItem(key, JSON.stringify(value));
    };

    const restoreStoredData = async (data) => {
        const storedAnswers = sessionStorage.getItem("answers");
        const storedTime = parseInt(sessionStorage.getItem("timeLeft"));

        if (storedAnswers) setAnswers(JSON.parse(storedAnswers));

        try {
            const restoredFiles = await getAllFiles();
            setFiles(restoredFiles || {});
        } catch (e) {
            console.warn("Không thể khôi phục file từ IndexedDB:", e);
        }

        setTimeLeft(!isNaN(storedTime) && storedTime > 0 ? storedTime : data.timeLimit * 60);
    };

    const getAnsweredCount = useCallback(() => {
        if (!examData) return { answered: 0, total: 0 };

        let answered = 0;
        const total = examData.questions.length;

        examData.questions.forEach(q => {
            let hasAnswer = false;

            if (q.questionType === QuestionType.ESSAY) {
                const answer = answers[q.questionId];
                hasAnswer = answer && answer.trim().length > 0;
            } else if (q.questionType === QuestionType.SINGLE_CHOICE) {
                hasAnswer = answers[q.questionId] && answers[q.questionId].length > 0;
            } else if (q.questionType === QuestionType.MULTIPLE_CHOICE) {
                const answer = answers[q.questionId];
                hasAnswer = answer && Array.isArray(answer) && answer.length > 0;
            } else if (q.questionType === QuestionType.FILES) {
                const questionFiles = files[q.questionId];
                hasAnswer = questionFiles && questionFiles.length > 0;
            }

            if (hasAnswer) answered++;
        });

        return { answered, total };
    }, [examData, answers, files]);

    // Initialize exam
    useEffect(() => {
        const initializeExam = async () => {
            if (hasFetched.current) return;
            hasFetched.current = true;
            try {
                const examId = sessionStorage.getItem("examId");
                const userId = sessionStorage.getItem("userId");
                if (!examId || !userId) return;

                const isAttempt = sessionStorage.getItem("isAttempt") === "true";
                if (isAttempt) {
                    const storedExamData = sessionStorage.getItem("examData");
                    if (storedExamData) {
                        const parsed = JSON.parse(storedExamData);
                        setExamData(parsed);
                        await restoreStoredData(parsed);
                        return;
                    }
                }
                const { data } = await attemptExam(examId, userId);
                setExamData(data);
                sessionStorage.setItem("isAttempt", "true");
                sessionStorage.setItem("examData", JSON.stringify(data));
                await restoreStoredData(data);
            } catch (err) {
                console.error("Init exam error:", err);
            }
        };
        initializeExam();
    }, [getAllFiles]);

    // Build questionsAnswered + persist answers
    useEffect(() => {
        if (!examData) return;
        const processed = examData.questions.map((q) => {
            let answerContent = "";
            let choiceAnswerIds = [];

            if (q.questionType === QuestionType.ESSAY) {
                answerContent = answers[q.questionId] || "";
            } else if (q.questionType === QuestionType.SINGLE_CHOICE) {
                if (answers[q.questionId]) choiceAnswerIds = [answers[q.questionId]];
            } else if (q.questionType === QuestionType.MULTIPLE_CHOICE) {
                choiceAnswerIds = answers[q.questionId] || [];
            }
            return { questionId: q.questionId, answerContent, choiceAnswerIds };
        });
        setQuestionsAnswered(processed);
        saveToSession("answers", answers);
    }, [answers, examData]);

    return {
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
    };
};