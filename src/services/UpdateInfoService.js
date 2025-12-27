import axios from "axios";
import { WEB_BASE_URL } from "../shared/constants/constants";

export const updateUserInfo = async (data, token) => {
  try {
    const response = await axios.put(`${WEB_BASE_URL}/user/update`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
    return response.data.data;
  } catch (error) {
    console.error("Lỗi khi cập nhật người dùng:", error);
    throw error;
  }
};
