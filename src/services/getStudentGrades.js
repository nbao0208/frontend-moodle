import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

export const getStudentGrades = async (studentId, page = 0, size = 10) => {
    try {
        const response = await axiosInstance.get(
            `${WEB_BASE_URL}/user/grade/${studentId}/${page}/${size}`,
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error("Error fetching student grades:", error);
        throw error;
    }
};
