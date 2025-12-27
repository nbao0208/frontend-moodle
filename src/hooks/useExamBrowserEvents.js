import { useEffect } from "react";

export const useExamBrowserEvents = (handleSubmit, isSubmitting, isSubmittedRef, isTimeUp) => {
    // History manipulation to handle back button
    useEffect(() => {
        if (window.history && window.history.pushState) {
            window.history.pushState(null, null, window.location.href);

            window.onpopstate = function (event) {
                // ✅ Check if user already attempted - bypass confirm
                if (window.isAlreadyAttempted) {
                    return; // Let the navigation happen naturally
                }

                if (isSubmittedRef.current || isSubmitting) {
                    return;
                }

                const confirmSubmit = window.confirm("Bạn có chắc chắn muốn nộp bài không?");

                if (confirmSubmit) {
                    handleSubmit(null, "back");
                } else {
                    window.history.pushState(null, null, window.location.href);
                }
            };
        }

        return () => {
            window.onpopstate = null;
        };
    }, [handleSubmit, isSubmitting, isSubmittedRef]);

    // beforeunload / pagehide events
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            // ✅ Check if user already attempted - bypass warning
            if (window.isAlreadyAttempted) {
                return; // Don't show warning
            }

            if (isSubmittedRef.current) return;
            if (isSubmitting) return;
            if (isTimeUp) return;

            e.preventDefault();
            e.returnValue = "Bạn có chắc muốn rời trang? Bài làm có thể chưa được nộp.";
        };

        const handlePageHide = (e) => {
            // ✅ Don't auto-submit if already attempted
            if (window.isAlreadyAttempted) {
                return;
            }

            if (!e.persisted && !isSubmittedRef.current && !isSubmitting) {
                handleSubmit(null, "unload");
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        window.addEventListener("pagehide", handlePageHide);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            window.removeEventListener("pagehide", handlePageHide);
        };
    }, [handleSubmit, isSubmitting, isTimeUp, isSubmittedRef]);

    // ✅ Cleanup function để reset flag khi component unmount
    useEffect(() => {
        return () => {
            // Reset flag when leaving exam page
            if (window.isAlreadyAttempted) {
                delete window.isAlreadyAttempted;
            }
        };
    }, []);
};