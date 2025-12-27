import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

const resetPassword = async (userId, resetPassword) => {
    try {
        const response = await axiosInstance.put(`${WEB_BASE_URL}/auth/reset-password`, {
            userId,
            resetPassword,
        });

        return response.data;
    } catch (error) {
        // Ghi log chi tiết ra console (phục vụ debug)
        console.error("Reset password error:", error);

        // Nếu API trả về lỗi có response
        if (error.response) {
            const { status, data } = error.response;

            // Trả lỗi chi tiết cho phía UI xử lý
            throw new Error(data.message || `Lỗi ${status}: Không thể đặt lại mật khẩu.`);
        } else if (error.request) {
            // Lỗi không có response (ví dụ: mất kết nối mạng)
            throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.");
        } else {
            // Các lỗi khác (lỗi cục bộ, lỗi axios setup)
            throw new Error("Đã xảy ra lỗi không xác định khi đặt lại mật khẩu.");
        }
    }
};

export { resetPassword };
