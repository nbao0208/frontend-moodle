import React, { useState, useRef } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf, faFileWord, faImage, faTimes, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { transformExamContent, convertTextToPdf, convertTextToDocx } from "../../services/ImageTransform"; // Đảm bảo đường dẫn đúng

const FileUploadQuestion = ({ questionId, files, onFileChange, onFileRemove, disabled }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    // State cho Modal lựa chọn
    const [showFormatModal, setShowFormatModal] = useState(false);
    const [currentImageName, setCurrentImageName] = useState("");

    // Ref để lưu hàm resolve của Promise, giúp "pause" vòng lặp đợi người dùng chọn
    const modalResolverRef = useRef(null);

    const validateFileSize = (file) => {
        const maxSize = 5 * 1024 * 1024; // 5MB
        return file.size <= maxSize;
    };

    const getMimeType = (filename) => {
        const extension = filename.split(".").pop().toLowerCase();
        const mimeTypes = {
            pdf: "application/pdf",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        };
        return mimeTypes[extension];
    };

    // --- Logic Modal Promise ---

    /**
     * Hàm này mở Modal và trả về một Promise.
     * Vòng lặp sẽ "dừng" ở đây cho đến khi Promise được resolve (khi người dùng bấm nút).
     */
    const askUserForFormat = (fileName) => {
        setCurrentImageName(fileName);
        setShowFormatModal(true);
        return new Promise((resolve) => {
            modalResolverRef.current = resolve;
        });
    };

    const handleModalSelection = (choice) => {
        setShowFormatModal(false);
        if (modalResolverRef.current) {
            modalResolverRef.current(choice); // 'pdf', 'docx', hoặc 'original'
            modalResolverRef.current = null;
        }
    };

    // --- Logic Xử lý File ---

    const handleConversion = async (file, targetFormat) => {
        try {
            setIsProcessing(true);
            const data = await transformExamContent(file);
            const textContent = data.prediction || "";
            const fileNameBase = file.name.substring(0, file.name.lastIndexOf("."));

            let newFile;
            if (targetFormat === 'pdf') {
                newFile = convertTextToPdf(textContent, fileNameBase);
            } else {
                newFile = await convertTextToDocx(textContent, fileNameBase);
            }
            return newFile;
        } catch (error) {
            console.error("Conversion failed:", error);
            alert(`Chuyển đổi thất bại: ${error.message}. Giữ lại file ảnh gốc.`);
            return file;
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileChange = async (newFiles) => {
        if (disabled || isProcessing) return;

        const filesArray = Array.from(newFiles);
        const invalidFiles = filesArray.filter(file => !validateFileSize(file));

        if (invalidFiles.length > 0) {
            const fileNames = invalidFiles.map(f => f.name).join(', ');
            alert(`Các file sau vượt quá giới hạn 5MB:\n${fileNames}`);
            return;
        }

        const processedFiles = [];

        // Dùng vòng lặp for...of để có thể sử dụng await bên trong
        for (const file of filesArray) {
            const extension = file.name.split(".").pop().toLowerCase();
            const isImage = ['jpg', 'jpeg', 'png'].includes(extension);

            let finalFile = file;

            if (isImage) {
                // Thay vì window.confirm/prompt, ta gọi hàm mở Modal và await kết quả
                const userChoice = await askUserForFormat(file.name);

                if (userChoice === 'pdf' || userChoice === 'docx') {
                    finalFile = await handleConversion(file, userChoice);
                }
                // Nếu userChoice là 'original', giữ nguyên finalFile là file ảnh gốc
            }

            // Chuẩn hóa file object (đặc biệt quan trọng nếu file do convert tạo ra)
            if (!(finalFile instanceof File)) {
                // Fallback an toàn nếu convert trả về Blob
                const type = getMimeType(finalFile.name) || finalFile.type;
                finalFile = new File([finalFile], finalFile.name, { type, lastModified: Date.now() });
            }

            processedFiles.push(finalFile);
        }

        onFileChange(questionId, processedFiles);
    };

    return (
        <div>
            {/* Loading Overlay */}
            {isProcessing && (
                <div className="fixed inset-0 bg-black bg-opacity-40 z-[60] flex items-center justify-center">
                    <div className="bg-white px-6 py-4 rounded-lg shadow-xl flex items-center gap-3">
                        <FontAwesomeIcon icon={faSpinner} spin className="text-blue-600 text-xl" />
                        <span className="font-medium text-gray-700">Đang xử lý chuyển đổi...</span>
                    </div>
                </div>
            )}

            {/* Custom Format Selection Modal */}
            {showFormatModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-[50] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in-up">
                        <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
                            <h3 className="font-bold text-lg">Phát hiện hình ảnh</h3>
                            <button
                                onClick={() => handleModalSelection('original')}
                                className="text-white hover:text-gray-200"
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <div className="p-6">
                            <p className="text-gray-700 mb-2">
                                Bạn vừa tải lên file: <span className="font-semibold text-blue-800">{currentImageName}</span>
                            </p>
                            <p className="text-gray-600 text-sm mb-6">
                                Hệ thống có thể chuyển đổi nội dung trong ảnh này sang dạng văn bản. Bạn muốn xử lý thế nào?
                            </p>

                            <div className="grid grid-cols-1 gap-3">
                                {/* Lựa chọn 1: PDF */}
                                <button
                                    onClick={() => handleModalSelection('pdf')}
                                    className="flex items-center justify-between p-3 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition-colors group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center group-hover:bg-red-200">
                                            <FontAwesomeIcon icon={faFilePdf} />
                                        </div>
                                        <div className="text-left">
                                            <span className="block font-semibold text-gray-800">Chuyển sang PDF</span>
                                            <span className="text-xs text-gray-500">Tốt cho việc đọc và in ấn</span>
                                        </div>
                                    </div>
                                    <span className="text-red-600 text-sm font-medium">Chọn &rarr;</span>
                                </button>

                                {/* Lựa chọn 2: Word */}
                                <button
                                    onClick={() => handleModalSelection('docx')}
                                    className="flex items-center justify-between p-3 border border-blue-200 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-200">
                                            <FontAwesomeIcon icon={faFileWord} />
                                        </div>
                                        <div className="text-left">
                                            <span className="block font-semibold text-gray-800">Chuyển sang Word</span>
                                            <span className="text-xs text-gray-500">Tốt cho việc chỉnh sửa</span>
                                        </div>
                                    </div>
                                    <span className="text-blue-600 text-sm font-medium">Chọn &rarr;</span>
                                </button>

                                {/* Lựa chọn 3: Giữ nguyên */}
                                <button
                                    onClick={() => handleModalSelection('original')}
                                    className="flex items-center justify-between p-3 border border-gray-200 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group mt-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center group-hover:bg-gray-300">
                                            <FontAwesomeIcon icon={faImage} />
                                        </div>
                                        <div className="text-left">
                                            <span className="block font-semibold text-gray-800">Giữ nguyên file ảnh</span>
                                            <span className="text-xs text-gray-500">Không chuyển đổi</span>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Dropzone Area */}
            <div
                className={`mt-4 border border-dashed border-gray-400 rounded-lg p-6 text-center bg-white ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'hover:border-blue-500 transition-colors'}`}
                onDrop={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    handleFileChange(e.dataTransfer.files);
                }}
                onDragOver={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                }}
            >
                <p className="text-gray-600 mb-2">
                    {disabled ? "Không thể thay đổi file" : "Kéo & thả file hoặc chọn file"}
                </p>
                <p className="text-xs text-gray-500 mb-4">
                    Định dạng: .pdf, .docx, .jpg, .jpeg, .png | tối đa 5MB mỗi file
                </p>
                <label
                    className={`inline-block px-4 py-2 bg-[#474eac] text-white rounded ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-90 shadow-md transform hover:scale-105 transition-all'}`}>
                    Chọn file
                    <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx,.jpg,.jpeg,.png"
                        multiple
                        disabled={disabled}
                        onChange={(e) => {
                            handleFileChange(e.target.files);
                            e.target.value = null;
                        }}
                    />
                </label>
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div className="mt-4 space-y-2">
                    <p className="text-sm font-medium text-gray-700">Files đã chọn:</p>
                    {files.map((file, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between border p-3 rounded-lg bg-green-50 shadow-sm"
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                {/* Icon hiển thị dựa trên loại file */}
                                {file.name.endsWith('.pdf') && <FontAwesomeIcon icon={faFilePdf} className="text-red-500" />}
                                {file.name.endsWith('.docx') && <FontAwesomeIcon icon={faFileWord} className="text-blue-500" />}
                                {['jpg', 'jpeg', 'png'].some(ext => file.name.endsWith(ext)) && <FontAwesomeIcon icon={faImage} className="text-purple-500" />}

                                <span className="text-sm text-green-800 truncate max-w-[200px] sm:max-w-xs" title={file.name}>
                                    {file.name}
                                </span>
                                <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                                </span>
                            </div>
                            <button
                                type="button"
                                className={`text-red-500 hover:text-red-700 hover:bg-red-100 p-1.5 rounded transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                onClick={() => onFileRemove(questionId, i)}
                                disabled={disabled}
                                title="Xóa file này"
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FileUploadQuestion;