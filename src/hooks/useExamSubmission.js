import { useCallback, useRef } from "react";
import { submitExam } from "../services/SubmitExam";
import { useIndexedDB } from "./useIndexedDB";
import { QuestionType } from "../shared/enums/QuestionType";

export const useExamSubmission = (examData, questionsAnswered, files, isSubmitting) => {
    const isSubmittedRef = useRef(false);
    const hasShownTimeoutAlert = useRef(false);
    const { clearAll } = useIndexedDB();

    const getMimeType = (filename) => {
        const extension = filename.split(".").pop().toLowerCase();
        const mimeTypes = {
            pdf: "application/pdf",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            doc: "application/msword",
            docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            xls: "application/vnd.ms-excel",
            xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        };
        return mimeTypes[extension];
    };

    const showSubmitAlert = (mode, success = true) => {
        if (!success) {
            alert("Đã có lỗi xảy ra khi nộp bài. Vui lòng thử lại.");
            return;
        }

        if (mode === "timeout") {
            if (!hasShownTimeoutAlert.current) {
                hasShownTimeoutAlert.current = true;
                alert("Hết giờ! Bài thi đã được tự động nộp thành công!");
            }
        } else if (mode === "manual") {
            alert("Đã nộp bài thành công!");
        } else if (mode === "back") {
            alert("Bài thi đã được nộp thành công!");
        }
    };

    const navigateAfterSubmit = (mode) => {
        if (mode === "manual" || mode === "timeout" || mode === "back") {
            setTimeout(() => {
                window.location.href = "/part_manage/:courseName";
            }, mode === "timeout" ? 1500 : 500);
        }
    };

    const cleanupAfterSubmit = async () => {
        try {
            sessionStorage.removeItem("answers");
            sessionStorage.removeItem("timeLeft");
            sessionStorage.removeItem("files");
            sessionStorage.removeItem("examData");
            sessionStorage.removeItem("isAttempt");
            await clearAll();
        } catch (error) {
            console.warn("Cleanup error:", error);
        }
    };

    const handleSubmit = useCallback(
        async (e, mode = "manual", setIsSubmitting, intervalRef) => {
            if (e) e.preventDefault();

            if (isSubmittedRef.current) {
                console.log("Already submitted, ignoring submit request");
                window.location.href = "/part_manage/:courseName";
                return;
            }
            if (isSubmitting && mode !== "unload") {
                console.log("Already submitting, ignoring submit request");
                return;
            }

            console.log(`Starting submit with mode: ${mode}`);

            if (mode !== "unload") {
                setIsSubmitting(true);
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                }
            }

            const examId = sessionStorage.getItem("examId");
            const userId = sessionStorage.getItem("userId");

            if (!examId || !userId || !examData) {
                console.error("Missing examId, userId, or examData");
                if (mode !== "unload") setIsSubmitting(false);
                return;
            }

            // ✅ Build files array với đúng format
            let allFiles = [];
            Object.entries(files).forEach(([questionId, fileList]) => {
                (fileList || []).forEach((file) => {
                    if (!(file instanceof File)) return;
                    const originalFileName = file.name;
                    const lastDotIndex = originalFileName.lastIndexOf(".");
                    const fileNameWithoutExt =
                        lastDotIndex !== -1 ? originalFileName.slice(0, lastDotIndex) : originalFileName;
                    const fileExtension =
                        lastDotIndex !== -1 ? originalFileName.slice(lastDotIndex + 1) : "";

                    const newFileName = `${fileNameWithoutExt}_${questionId}.${fileExtension}`;
                    const renamedFile = new File([file], newFileName, {
                        type: getMimeType(newFileName) || file.type,
                        lastModified: file.lastModified || Date.now(),
                    });
                    allFiles.push(renamedFile);
                });
            });

            // ✅ Build questionsAnswered - LOẠI TRỪ câu hỏi FILES
            const filteredQuestionsAnswered = questionsAnswered.filter((qa) => {
                // Tìm question tương ứng
                const question = examData.questions.find(q => q.questionId === qa.questionId);
                // Chỉ giữ lại câu hỏi KHÔNG phải là FILES
                return question && question.questionType !== QuestionType.FILES;
            });

            const requestData = {
                userId,
                examId,
                questionsAnswered: filteredQuestionsAnswered  // ✅ Sử dụng filtered array
            };

            try {
                // ✅ Gửi files và requestData (requestData đã không chứa câu hỏi FILES)
                console.log(JSON.stringify(requestData, null, 2));
                console.log(allFiles);
                await submitExam(allFiles, requestData);
                console.log(`Submit successful with mode: ${mode}`);

                isSubmittedRef.current = true;
                await cleanupAfterSubmit();
                showSubmitAlert(mode, true);
                navigateAfterSubmit(mode);

            } catch (err) {
                console.error("Submit error:", err);
                showSubmitAlert(mode, false);
                if (mode !== "unload") {
                    setIsSubmitting(false);
                    isSubmittedRef.current = false;
                }
            }
        },
        [questionsAnswered, files, examData, isSubmitting, clearAll]
    );

    return {
        handleSubmit,
        isSubmittedRef,
        hasShownTimeoutAlert
    };
};