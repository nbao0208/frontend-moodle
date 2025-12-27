import { useEffect, useRef } from "react";

export const useExamTimer = (timeLeft, setTimeLeft, isSubmitting, isSubmittedRef, handleSubmit, setIsTimeUp, saveToSession) => {
    const intervalRef = useRef(null);
    const isTimeoutHandledRef = useRef(false); // ✅ Flag riêng để ngăn multiple timeout calls

    useEffect(() => {
        if (!timeLeft || isSubmitting || isSubmittedRef.current) return;

        intervalRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;

                    // ✅ Chỉ handle timeout một lần duy nhất
                    if (!isSubmittedRef.current && !isTimeoutHandledRef.current) {
                        isTimeoutHandledRef.current = true; // Ngăn timeout calls tiếp theo
                        setIsTimeUp(true);
                        handleSubmit(null, "timeout");
                    }
                    return 0;
                }
                saveToSession("timeLeft", prev - 1);
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [timeLeft, handleSubmit, isSubmitting, isSubmittedRef, setIsTimeUp, setTimeLeft, saveToSession]);

    return intervalRef;
};