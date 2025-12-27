import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

const attemptExam = async (examId, userId) => {
    try {
        const response = await axiosInstance.post(`${WEB_BASE_URL}/exam/attempt`, {
            examId,
            userId,
        });

        return response.data;
    } catch (error) {
        console.error("Fetch attempt error:", error);
        if(error.response?.data?.error?.message === "Student already attempted"){
            // Set flag để bypass browser events
            window.isAlreadyAttempted = true;

            alert("Bạn đã làm bài kiểm tra này!");

            // Delay một chút để đảm bảo alert hiện trước khi redirect
            setTimeout(() => {
                window.location.href = "/part_manage/:courseName";
            }, 100);

            return; // Exit early
        }
        if (error.response) {
            const { status, data } = error.response;
            throw new Error(data.message || `Lỗi ${status}: Không thể bắt đầu bài kiểm tra.`);
        } else if (error.request) {
            throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.");
        } else {
            throw new Error("Đã xảy ra lỗi không xác định khi bắt đầu bài kiểm tra.");
        }
    }
};

export { attemptExam };