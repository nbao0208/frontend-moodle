import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

/**
 * @param {string} teacherId - The ID of the teacher.
 * @param {string} examId - The ID of the exam.
 * @returns {Promise<object>} A promise that resolves to the API response containing student assignments.
 */
export const getAllExamAssignments = async (teacherId, examId) => {
  try {
    const response = await axiosInstance.post(
      `${WEB_BASE_URL}/exam/exam-assignments`,
      { teacherId, examId }
    );
    return response.data;
  } catch (error) {
    // console.error('Error getting all exam assignments:', error);
    // if (error.response) {
    //     console.error('Error response:', error.response.data);
    // }
    if (error.response.data.error.message == "Invalid teacher permission") {
      alert("Giáo viên không có quyền truy cập vào bài kiểm tra này.");
    }
    // throw new Error(error.response?.data?.message || error.message || 'Failed to get exam assignments');
  }
};

/**
 * @param {string} examAttemptId - The ID of the exam attempt.
 * @param {string} teacherId - The ID of the teacher.
 * @returns {Promise<object>} A promise that resolves to the detailed assignment data.
 */
export const getDetailAssignment = async (examAttemptId, teacherId) => {
  try {
    const response = await axiosInstance.get(
      `${WEB_BASE_URL}/exam/detail-assignment/${examAttemptId}/${teacherId}`
    );
    console.log("Response from getDetailAssignment:", response.data);
    return response.data;
  } catch (error) {
    // console.error('Error getting detailed assignment:', error);
    // if (error.response) {
    //     console.error('Error response:', error.response.data);
    // }
    // throw new Error(error.response?.data?.message || error.message || 'Failed to get detailed assignment');
  }
};

/**
 * Marks a student's completed exam.
 * @param {object} markingData - The data object containing marking information.
 * @param {string} markingData.teacherId - The ID of the teacher.
 * @param {string} markingData.studentId - The ID of the student.
 * @param {string} markingData.examId - The ID of the exam.
 * @param {Array<object>} markingData.markedQuestions - An array of objects for each question to be marked.
 * @param {string} markingData.teacherComment - An overall comment from the teacher.
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const markExam = async (markingData) => {
  try {
    const response = await axiosInstance.put(
      `${WEB_BASE_URL}/exam/mark`,
      markingData
    );
    return response.data;
  } catch (error) {
    // console.error('Error marking exam:', error);
    // if (error.response) {
    //     console.error('Error response:', error.response.data);
    // }
    if (error.response.data.error.message == "Exam was not graded yet") {
      alert("Chưa chấm bài.");
    }
    // throw new Error(error.response?.data?.message || error.message || 'Failed to mark exam');
  }
};
