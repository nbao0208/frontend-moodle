import axiosInstance from "../utils/axiosInstance";
import { WEB_BASE_URL } from "../shared/constants/constants";

/**
 * Fetches all courses from the backend with pagination.
 * Corresponds to: GET /api/v1/course/get/{page}/{size}
 * @param {number} page - Page number (default: 0)
 * @param {number} size - Page size (default: 100 to get all courses)
 * @returns {Promise<Array>} A promise that resolves to an array of course objects.
 */
export const getAllCourses = async (page = 0, size = 100) => {
    try {
        const response = await axiosInstance.get(`${WEB_BASE_URL}/course/get/${page}/${size}`);
        
        // console.log('API Response:', response.data);
        return response.data.data || [];
        
    } catch (error) {
        console.error('Error fetching courses:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch courses');
    }
};

/**
 * Creates a new course on the backend.
 * Corresponds to: POST /api/v1/course
 * @param {object} courseData - The data for the new course.
 * @returns {Promise<object>} A promise that resolves to the newly created course data.
 */
export const createNewCourse = async (courseData) => {
    try {
        const response = await axiosInstance.post(`${WEB_BASE_URL}/course`, courseData);
        return response.data;
    } catch (error) {
        console.error('Error creating course:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to create course');
    }
};

/**
 * Updates a course on the backend.
 * Corresponds to: PUT /api/v1/course/update
 * @param {object} updateData - The data for updating the course.
 * @param {string} updateData.courseId - The ID of the course to update.
 * @param {string} updateData.teacherUpdateId - The ID of the teacher performing the update.
 * @param {Array<string>} [updateData.extraTeacherIds] - Array of additional teacher IDs to assign.
 * @param {Array<string>} [updateData.deletedTeacherIds] - Array of teacher IDs to remove.
 * @param {string} [updateData.name] - New name for the course.
 * @param {number} [updateData.maxStudents] - New maximum number of students.
 * @returns {Promise<object>} A promise that resolves to the updated course data.
 */
export const updateCourse = async (updateData) => {
    try {
        const response = await axiosInstance.put(`${WEB_BASE_URL}/course/update`, updateData);
        return response.data;
    } catch (error) {
        console.error('Error updating course:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        if(error.response.data.error.message == "Teacher is already in course"){
            alert("Giáo viên đã có trong khóa học này. Vui lòng kiểm tra lại.");
        }
        else if(error.response.data.error.message == "Invalid teacher permission"){
            alert("Giáo viên không có trong khóa học này. Vui lòng kiểm tra lại.");
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to update course');
    }
};

/**
 * Registers a user for a specific course.
 * Corresponds to: POST /api/v1/course/register
 * @param {string} userId - The ID of the user to register.
 * @param {string} courseId - The ID of the course to register for.
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const registerCourse = async (userId, courseId) => {
    try {
        const response = await axiosInstance.post(`${WEB_BASE_URL}/course/register`, { userId, courseId });
        return response.data;
    } catch (error) {
        console.error('Error registering course:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        if(error.response.data.error.message == "Cannot register course"){
            alert("Khóa học hiện tại đã đầy.");
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to register for course');
    }
};

/**
 * Disenrolls (unregisters) a student from a specific course.
 * Corresponds to: PUT /api/v1/course/disenroll
 * @param {string} studentId - The ID of the student to disenroll.
 * @param {string} courseId - The ID of the course to disenroll from.
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const disenrollCourse = async (studentId, courseId) => {
    try {
        const response = await axiosInstance.put(`${WEB_BASE_URL}/course/disenroll`, { studentId, courseId });
        return response.data;
    } catch (error) {
        console.error('Error disenrolling course:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to disenroll from course');
    }
};

/**
 * Fetches courses for a specific user with pagination.
 * Corresponds to: GET /api/v1/course/user/{user_id}/{page}/{size}
 * @param {string} userId - The ID of the user.
 * @param {number} page - Page number (default: 0)
 * @param {number} size - Page size (default: 100 to get all courses)
 * @returns {Promise<Array>} A promise that resolves to an array of course objects.
 */
export const getCoursesByUser = async (userId, page = 0, size = 100) => {
    try {
        const response = await axiosInstance.get(`${WEB_BASE_URL}/course/user/${userId}/${page}/${size}`);
        
        // console.log('User courses response:', response.data);
        
        return response.data.data || [];
    } catch (error) {
        console.error('Error fetching user courses:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch user courses');
    }
};

/**
 * Finds a teacher by their email address.
 * Corresponds to: GET /api/v1/user/teacher/{teacher_email}
 * @param {string} teacherEmail - The email of the teacher to find.
 * @returns {Promise<object>} A promise that resolves to teacher information.
 */
export const findTeacherByEmail = async (teacherEmail) => {
    try {
        const response = await axiosInstance.get(`${WEB_BASE_URL}/user/teacher/${teacherEmail}`);
        
        const apiData = response.data.data;
        if (apiData && apiData.teacherId && apiData.teacherName) {
            return {
                id: apiData.teacherId,
                name: apiData.teacherName,
                email: teacherEmail
            };
        } else {
            throw new Error("Dữ liệu giáo viên không đầy đủ từ API.");
        }
    } catch (error) {
        if (error.response && error.response.status === 404) {
            throw new Error("Không tìm thấy giáo viên với email này.");
        }
        console.error('Error finding teacher:', error);
        throw new Error(error.response?.data?.message || error.message || 'Failed to find teacher');
    }
};

/**
 * Deletes a course. This must be done by a teacher of the course.
 * Corresponds to: DELETE /api/v1/course/{course_id}/{teacher_id}
 * @param {string} courseId - The ID of the course to delete.
 * @param {string} teacherId - The ID of the teacher performing the deletion.
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const deleteCourse = async (courseId, teacherId) => {
    try {
        const response = await axiosInstance.delete(`${WEB_BASE_URL}/course/${courseId}/${teacherId}`);
        return response.data || { success: true };
    } catch (error) {
        console.error('Error deleting course:', error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to delete course');
    }
};

/**
 * Fetches all participants (students) for a specific course with pagination.
 * Corresponds to: GET /api/v1/course/participants/{course_id}/{page}/{size}
 * @param {string} courseId - The ID of the course.
 * @param {number} page - Page number (default: 0)
 * @param {number} size - Page size (default: 100 to get all participants)
 * @returns {Promise<Array>} A promise that resolves to an array of participant objects.
 */
export const getCourseParticipants = async (courseId, page = 0, size = 100) => {
    try {
        const response = await axiosInstance.get(`${WEB_BASE_URL}/course/participants/${courseId}/${page}/${size}`);
        
        // console.log(`Participants for course ${courseId}:`, response.data);

        return response.data.data.content || [];
        
    } catch (error) {
        console.error(`Error fetching participants for course ${courseId}:`, error);
        if (error.response) {
            console.error('Error response:', error.response.data);
        }
        throw new Error(error.response?.data?.message || error.message || 'Failed to fetch course participants');
    }
};