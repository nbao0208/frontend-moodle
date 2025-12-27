import axiosInstance from "../utils/axiosInstance";

/**
 * Gửi bài thi lên server với hỗ trợ đa file và metadata.
 * File phải được đổi tên ở phía component trước khi gọi hàm này.
 * @param {Array<File>} files - Danh sách file đã được đổi tên và chuẩn bị.
 * @param {Object} requestData - Dữ liệu bài thi.
 * @returns {Promise} Kết quả từ server.
 */
export const submitExam = async (files = [], requestData) => {
    try {
        const formData = new FormData();

        // 2. Xử lý các files đã được chuẩn bị ở component
        files.forEach((file) => {
            if (!(file instanceof File)) {
                console.warn('Invalid file object:', file);
                return;
            }
            // Thêm file đã chuẩn bị vào FormData
            formData.append("files", file, file.name);
        });

        // 3. Chuẩn bị dữ liệu JSON của bài thi
        const payload = {
            studentId: requestData.userId,
            examId: requestData.examId,
            questionsAnswered: requestData.questionsAnswered.map(q => ({
                ...q,
                // Đảm bảo choiceAnswerIds là mảng
                choiceAnswerIds: Array.isArray(q.choiceAnswerIds)
                    ? q.choiceAnswerIds
                    : [q.choiceAnswerIds].filter(Boolean)
            }))
        };

        // 4. Thêm dữ liệu JSON vào FormData dưới dạng Blob
        const metadataBlob = new Blob(
            [JSON.stringify(payload)],
            { type: 'application/json' }
        );
        formData.append("request", metadataBlob, "metadata.json");

        // 5. Gửi request POST
        const response = await axiosInstance.post("/exam/submit", formData, {
            timeout: 30000,
            headers: {
                'Accept': 'application/json'
            }
        });

        return response.data;
    } catch (error) {
        console.error("Submission error:", {
            error: error.response?.data || error.message,
            request: {
                examId: requestData?.examId,
                filesCount: files?.length
            }
        });

        if (error.response) {
            const { status, data } = error.response;
            throw new Error(data.message || `Lỗi ${status}: Không thể nộp bài kiểm tra.`);
        } else if (error.request) {
            throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.");
        } else {
            throw new Error("Đã xảy ra lỗi không xác định khi nộp bài kiểm tra.");
        }
    }
};