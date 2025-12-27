// src/services/AssignmentService.js
import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

export const modifyStudentAssignment = async (files, requestData) => {
  try {
    const formData = new FormData();

    // 1. Xử lý key 'files'
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });
    } else {
      // Gửi blob rỗng để backend không báo lỗi thiếu part 'files'
      const emptyBlob = new Blob([], { type: "application/octet-stream" });
      formData.append("files", emptyBlob, "");
    }

    // 2. Xử lý key 'request'
    const jsonBlob = new Blob([JSON.stringify(requestData)], {
      type: "application/json",
    });
    formData.append("request", jsonBlob);

    // 3. Gọi API
    const response = await axiosInstance.put(
      `${WEB_BASE_URL}/exam/modify/student/assignment`,
      formData
    );

    return response.data;
  } catch (error) {
    console.error("Modify assignment error:", error);
    const msg =
      error.response?.data?.message ||
      error.response?.data?.error?.message ||
      "Lỗi cập nhật.";
    throw new Error(msg);
  }
};
