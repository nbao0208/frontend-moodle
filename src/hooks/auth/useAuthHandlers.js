import { useNavigate } from "react-router-dom";
import { login } from "../../services/Login";
import { forgotPassword } from "../../services/ForgotPassword";
import { resetPassword } from "../../services/ResetPassword";

export const useAuthHandlers = () => {
    const navigate = useNavigate();

    const handleLogin = async (username, password) => {
        try {
            const res = await login(username, password);
            sessionStorage.setItem("accessToken", res.data.accessToken);
            sessionStorage.setItem("refreshToken", res.data.refreshToken);
            sessionStorage.setItem("userId", res.data.userId);
            alert("Đăng nhập thành công!");
            navigate("/");
            return res;
        } catch (err) {
            console.error("Lỗi đăng nhập:", err);
            alert("Đăng nhập thất bại. Vui lòng kiểm tra lại.");
        }
    };

    const handleForgotPassword = async (email) => {
        try {
            const res = await forgotPassword(email);
            sessionStorage.setItem("userId", res.data.userId);
            sessionStorage.setItem("confirmCode", res.data.confirmCode);
            alert("Đã gửi mã xác nhận thành công. Vui lòng kiểm tra email!");
            navigate("/reset-password");
            return res;
        } catch (error) {
            console.error("Lỗi gửi mã:", error);
            alert("Gửi mã thất bại. Vui lòng kiểm tra lại email.");
        }
    };

    const handleResetPassword = async (inputConfirmCode, newPassword) => {
        const savedCode = sessionStorage.getItem("confirmCode");
        const userId = sessionStorage.getItem("userId");

        if (!savedCode || !userId) {
            alert("Thiếu thông tin xác thực. Vui lòng gửi lại email xác nhận.");
            return;
        }

        if (inputConfirmCode !== savedCode) {
            alert("Mã xác nhận không hợp lệ hoặc đã hết hạn.");
            return;
        }

        try {
            await resetPassword(userId, newPassword);
            alert("Đổi mật khẩu thành công!");
            navigate("/login");
        } catch (error) {
            console.error("Lỗi đổi mật khẩu:", error);
            alert("Không thể đặt lại mật khẩu. Vui lòng thử lại.");
        }
    };

    return {
        handleLogin,
        handleForgotPassword,
        handleResetPassword,
    };
};
