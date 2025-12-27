// src/services/Part.js
import axiosInstance from "../utils/axiosInstance";

const API_BASE = "http://localhost:8080/api/v1/part";

// Lấy tất cả part trong khóa học
export const getPartsByCourse = async (courseId) => {
  const res = await axiosInstance.get(
    `${API_BASE}/all-parts/course/${courseId}`
  );
  return res.data;
};

// Tạo part mới
export const createPart = async ({
  courseId,
  teacherId,
  name,
  description,
}) => {
  const res = await axiosInstance.post(`${API_BASE}/create`, {
    courseId,
    teacherId,
    name,
    description,
  });
  return res.data;
};

// Cập nhật part
export const updatePart = async ({ partId, teacherId, name, description }) => {
  const res = await axiosInstance.put(`${API_BASE}/update`, {
    partId,
    teacherId,
    name,
    description,
  });
  return res.data;
};

// Xóa part
export const deletePart = async (partId, teacherId) => {
  const res = await axiosInstance.delete(
    `${API_BASE}/delete/${partId}/${teacherId}`
  );
  return res.data;
};

// Lấy chi tiết part
export const getPartDetail = async (partId) => {
  const res = await axiosInstance.get(`${API_BASE}/${partId}`);
  return res.data;
};
