// src/hooks/useAuthHandlers.js

import { register } from "../services/register";
import { useNavigate } from "react-router-dom";
import { login } from "../services/Login";
import { getUserById } from "../services/ShowInfoService";

export const useAuthHandlers = () => {
  const navigate = useNavigate();

  // ---------- REGISTER ----------
  const handleRegister = async (formData) => {
    try {
      const res = await register(formData);
      const { accessToken, refreshToken, userId } = res.data;

      if (accessToken && userId) {
        // ✅ Lưu vào sessionStorage
        sessionStorage.setItem("accessToken", accessToken);
        sessionStorage.setItem("refreshToken", refreshToken);
        sessionStorage.setItem("userId", userId);

        alert("Đăng ký thành công!");
        navigate("/"); // hoặc "/" tuỳ logic bạn
      } else {
        alert("Đăng ký không thành công! Dữ liệu phản hồi không hợp lệ.");
      }

      return res;
    } catch (error) {
      console.error("Đăng ký thất bại:", error);
      alert("Đăng ký thất bại! Kiểm tra lại dữ liệu hoặc máy chủ.");
    }
  };

  // ---------- LOGIN ----------
  const handleLogin = async ({ username, password }) => {
    try {
      // B1: Gọi API đăng nhập
      const res = await login(username, password);
      const { accessToken, refreshToken, userId } = res.data.data;

      // ✅ Lưu token vào sessionStorage
      sessionStorage.setItem("accessToken", accessToken);
      sessionStorage.setItem("refreshToken", refreshToken);
      sessionStorage.setItem("userId", userId);

      // B2: Gọi API lấy thông tin user
      const userInfo = await getUserById(userId, accessToken);
      const roles = userInfo.roles || [];

      if (roles.length === 0) {
        alert("Tài khoản không có quyền truy cập!");
        return;
      }

      // ✅ Lưu thông tin người dùng
      sessionStorage.setItem("roles", roles[0]); // "TEACHER"
      sessionStorage.setItem("roleId", userInfo.roleId || ""); // nếu có
      sessionStorage.setItem(
        "username",
        userInfo.fullName || userInfo.username || ""
      );

      // ✅ Debug log
      console.log("✅ Đăng nhập thành công. Role =", roles[0]);
      console.log("🔍 Full userInfo =", userInfo);

      alert("Đăng nhập thành công!");
      navigate("/"); // hoặc "/part"
    } catch (err) {
      console.error("Login thất bại:", err);
      if (err.response) {
        console.error("Lỗi trả về từ server:", err.response.data);
      }
      alert("Đăng nhập không thành công!");
    }
  };

  return {
    handleRegister,
    handleLogin,
  };
};
