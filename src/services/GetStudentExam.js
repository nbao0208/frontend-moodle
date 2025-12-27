import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

/**
 * Retrieves the detailed result of a student's exam.
 * @param {string} studentId - The ID of the student.
 * @param {string} examId - The ID of the exam.
 * @returns {Promise<object>} A promise that resolves to the detailed exam result.
 */
export const getExamResult = async (studentId, examId) => {
    try {
        const response = await axiosInstance.post(`${WEB_BASE_URL}/exam/detail-result`, { studentId, examId });
        // console.log("Response from result:", response.data);
        return response.data;
    } catch (error) {
        console.error('Error getting exam result:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to get exam result');
    }
};