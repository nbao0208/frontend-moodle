import axiosInstance from "../utils/axiosInstance";
const API_BASE = "http://localhost:8080/api/v1/part";

export const createExam = (payload) => {
  const isFormData =
    typeof FormData !== "undefined" && payload instanceof FormData;

  return axiosInstance.post("/exam", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
};

export const updateExam = (payload) => {
  const isFormData =
    typeof FormData !== "undefined" && payload instanceof FormData;

  return axiosInstance.put("/exam/update", payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
};

export const viewExam = (payload) => {
  // payload: { examId: string, userId: string }
  return axiosInstance.post("/exam/view", payload);
};

export const deleteExam = (examId, teacherId) => {
  return axiosInstance.delete(`/exam/${examId}/${teacherId}`);
};

export const startExam = (payload) => {
  return axiosInstance.post(`${API_BASE}/attempt`, payload);
};

export const getAllStudentsOfExam = ({ teacherId, examId }) => {
  return axiosInstance.post(`${API_BASE}/exam-assignments`, {
    teacherId,
    examId,
  });
};

export const getStudentExamResult = ({ studentId, examId }) => {
  return axiosInstance.post(`${API_BASE}/detail-result`, { studentId, examId });
};
