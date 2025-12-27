import axiosInstance from "../utils/axiosInstance";
import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { fontBase64 } from "../shared/constants/constants";

/**
 * Chuyển đổi nội dung hình ảnh thành docx/pdf.
 * API: POST /exam/transform
 * @param {File} file - File hình ảnh cần chuyển đổi (Required).
 * @returns {Promise} Kết quả trả về từ server (JSON chứa field prediction).
 */
export const transformExamContent = async (file) => {
    try {

        const formData = new FormData();

        // 2. Thêm file vào FormData (key là 'file' theo Swagger)
        formData.append("file", file);

        // 3. Gửi request POST
        // Lưu ý: Endpoint dựa trên hình ảnh Swagger bạn cung cấp
        const response = await axiosInstance.post("/exam/transform", formData, {
            timeout: 30000,
            headers: {
                // Axios thường tự động set Content-Type là multipart/form-data khi detect FormData,
                // nhưng khai báo rõ ràng giúp code dễ đọc hơn.
                'Content-Type': 'multipart/form-data',
            }
        });

        return response.data; // Trả về { prediction: "..." }
    } catch (error) {
        console.error("Transform content error:", {
            error: error.response?.data || error.message,
            fileInfo: {
                name: file?.name,
                size: file?.size,
                type: file?.type
            }
        });

        if (error.response) {
            const { status, data } = error.response;
            throw new Error(data.message || `Lỗi ${status}: Không thể chuyển đổi nội dung hình ảnh.`);
        } else if (error.request) {
            throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.");
        } else {
            throw new Error("Đã xảy ra lỗi không xác định khi chuyển đổi nội dung.");
        }
    }
};

/**
 * Chuyển đổi text thành File PDF (Client-side)
 * @param {string} text - Nội dung văn bản
 * @param {string} fileName - Tên file gốc (không có extension)
 * @returns {File} File PDF đã tạo
 */
export const convertTextToPdf = (text, fileName) => {
    const doc = new jsPDF();

    // --- CẤU HÌNH FONT TIẾNG VIỆT ---
    const fontName = "Roboto-Regular";
    const fontFile = "Roboto-Regular.ttf";

    // 1. Thêm file font vào hệ thống file ảo (VFS) của jsPDF
    doc.addFileToVFS(fontFile, fontBase64);

    // 2. Đăng ký font (tên font, tên hiển thị, style)
    doc.addFont(fontFile, fontName, "normal");

    // 3. Kích hoạt font vừa thêm
    doc.setFont(fontName);
    // ---------------------------------

    doc.setFontSize(12);

    // Xử lý text
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const maxWidth = pageWidth - (margin * 2);

    // splitTextToSize sẽ tự động xuống dòng dựa trên font đã set
    const splitText = doc.splitTextToSize(text, maxWidth);

    doc.text(splitText, margin, margin);

    const blob = doc.output('blob');
    return new File([blob], `${fileName}.pdf`, { type: "application/pdf", lastModified: Date.now() });
};

/**
 * Chuyển đổi text thành File DOCX (Client-side)
 * @param {string} text - Nội dung văn bản
 * @param {string} fileName - Tên file gốc (không có extension)
 * @returns {Promise<File>} File DOCX đã tạo
 */
export const convertTextToDocx = async (text, fileName) => {
    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                new Paragraph({
                    children: [
                        new TextRun(text),
                    ],
                }),
            ],
        }],
    });

    const blob = await Packer.toBlob(doc);
    return new File([blob], `${fileName}.docx`, {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        lastModified: Date.now()
    });
};