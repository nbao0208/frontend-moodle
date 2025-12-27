// src/components/exam/StudentAssignmentModal.jsx
import React, { useEffect, useState } from "react";
import {
  FaTimes,
  FaSave,
  FaFileUpload,
  FaDownload,
  FaCheckCircle,
  FaRegCircle,
} from "react-icons/fa";
import { getExamResult } from "../../services/GetStudentExam";
import { modifyStudentAssignment } from "../../services/AssignmentService";

const StudentAssignmentModal = ({ open, onClose, studentId, examId }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examData, setExamData] = useState(null);

  // State lưu trữ dữ liệu bài làm (được khởi tạo từ API)
  const [edits, setEdits] = useState({});

  useEffect(() => {
    if (open && studentId && examId) {
      fetchExamDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, studentId, examId]);

  const fetchExamDetail = async () => {
    setLoading(true);
    try {
      const res = await getExamResult(studentId, examId);
      const responseData = res.data?.data || res.data || {};
      setExamData(responseData);

      // --- KHỞI TẠO STATE TỪ DỮ LIỆU CŨ ---
      const initialEdits = {};
      if (responseData.questions) {
        responseData.questions.forEach((q) => {
          // 1. Lấy danh sách ID các đáp án đã chọn (selected === true)
          const preSelectedIds = q.answers
            ? q.answers
                .filter((a) => a.selected === true)
                .map((a) => a.answerId)
            : [];

          // 2. Đổ dữ liệu vào state edits
          initialEdits[q.questionId] = {
            content: q.content || "", // Nội dung essay cũ
            files: [], // Luôn rỗng vì browser không cho set sẵn file từ URL
            selectedChoiceIds: preSelectedIds, // Checkbox/Radio sẽ tự tick theo mảng này
          };
        });
      }
      setEdits(initialEdits);
    } catch (error) {
      console.error("Failed to load exam result:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleContentChange = (qId, value) => {
    setEdits((prev) => ({
      ...prev,
      [qId]: { ...prev[qId], content: value },
    }));
  };

  const handleFileChange = (qId, fileList) => {
    setEdits((prev) => ({
      ...prev,
      [qId]: { ...prev[qId], files: Array.from(fileList) },
    }));
  };

  const handleChoiceChange = (qId, type, answerId) => {
    setEdits((prev) => {
      const currentIds = prev[qId]?.selectedChoiceIds || [];
      let newIds = [];

      if (type === "SINGLE_CHOICE") {
        newIds = [answerId];
      } else {
        if (currentIds.includes(answerId)) {
          newIds = currentIds.filter((id) => id !== answerId);
        } else {
          newIds = [...currentIds, answerId];
        }
      }
      return {
        ...prev,
        [qId]: { ...prev[qId], selectedChoiceIds: newIds },
      };
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const allFilesToUpload = [];
      const updatedFileQuestions = [];
      const updateQuestions = [];

      if (examData?.questions) {
        examData.questions.forEach((q) => {
          // Lấy dữ liệu từ state (đã có sẵn dữ liệu cũ do logic fetchExamDetail ở trên)
          const editData = edits[q.questionId];
          if (!editData) return;

          // --- XỬ LÝ CÂU HỎI DẠNG FILES ---
          if (q.questionType === "FILES") {
            // LOGIC MỚI: Chỉ xử lý khi người dùng CÓ chọn file mới
            if (editData.files && editData.files.length > 0) {
              // 1. Đưa ID vào danh sách cần cập nhật
              if (!updatedFileQuestions.includes(q.questionId)) {
                updatedFileQuestions.push(q.questionId);
              }

              // 2. Xử lý rename và gom file vào mảng upload
              editData.files.forEach((originalFile) => {
                // Fix lỗi substring -1 ở backend: Luôn đảm bảo tách ext an toàn
                const nameParts = originalFile.name.split(".");
                // Nếu file không có đuôi (length=1), ext là rỗng
                const ext = nameParts.length > 1 ? nameParts.pop() : "";
                const baseName = nameParts.join(".").replace(/_/g, "-").trim();

                // Format tên file
                const newFileName = `${baseName}_${q.questionId}${
                  ext ? "." + ext : ""
                }`;

                const renamedFile = new File([originalFile], newFileName, {
                  type: originalFile.type,
                });
                allFilesToUpload.push(renamedFile);
              });
            }
            // Nếu không có file mới (else), ta KHÔNG làm gì cả -> updatedFileQuestions sẽ không có ID này
          }

          // --- XỬ LÝ CÂU HỎI DẠNG ESSAY / TRẮC NGHIỆM ---
          else {
            updateQuestions.push({
              questionId: q.questionId,
              // Essay: lấy content hiện tại (cũ hoặc mới sửa)
              answerContent:
                q.questionType === "ESSAY" ? editData.content : null,
              // Choice: lấy danh sách ID đã chọn (cũ hoặc mới chọn)
              choiceAnswerIds: editData.selectedChoiceIds || [],
            });
          }
        });
      }

      // Tạo Payload JSON
      const requestPayload = {
        studentId: studentId,
        examId: examId,
        updatedFileQuestions: updatedFileQuestions, // Chỉ chứa ID của những câu có upload file mới
        updateQuestions: updateQuestions,
      };

      console.log(
        "📤 Sending JSON Payload:",
        JSON.stringify(requestPayload, null, 2)
      );

      // Gọi API modifyStudentAssignment với file (nếu có) và JSON request
      await modifyStudentAssignment(allFilesToUpload, requestPayload);

      alert("Cập nhật bài làm thành công!");
      onClose();
    } catch (error) {
      console.error("Update failed:", error);
      alert("Thất bại: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isSelected = (qId, answerId) => {
    // Hàm này giúp UI hiển thị đúng trạng thái checked/unchecked
    // dựa trên state edits (đã được sync với API).
    const ids = edits[qId]?.selectedChoiceIds || [];
    return ids.includes(answerId);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            {loading
              ? "Đang tải..."
              : `Sửa bài: ${examData?.title || "Bài làm"}`}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
          {loading ? (
            <div className="text-center py-10">Đang tải dữ liệu bài làm...</div>
          ) : (
            <div className="space-y-6">
              {!examData?.questions || examData.questions.length === 0 ? (
                <div className="text-center text-gray-500 italic">
                  Không có dữ liệu câu hỏi.
                </div>
              ) : null}

              {examData?.questions?.map((q, index) => (
                <div
                  key={q.questionId}
                  className="bg-white p-4 rounded shadow-sm border border-gray-200"
                >
                  {/* ... (Phần hiển thị Title/Description giữ nguyên) ... */}
                  <div className="flex justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">
                      Câu {index + 1}: {q.title}
                      <span className="text-xs font-normal text-gray-500 ml-2">
                        ({q.score} điểm) -{" "}
                        <span className="text-blue-600 font-bold">
                          {q.questionType}
                        </span>
                      </span>
                    </h3>
                  </div>
                  {q.description && (
                    <div className="text-gray-600 mb-3 text-sm italic">
                      {q.description}
                    </div>
                  )}

                  <div className="mt-3 border-t pt-3">
                    {/* DẠNG 1: FILES */}
                    {q.questionType === "FILES" && (
                      <div>
                        {/* Hiển thị file CŨ đã nộp (chỉ để xem) */}
                        {q.fileUrls && q.fileUrls.length > 0 && (
                          <div className="mb-3">
                            <p className="text-xs text-gray-500 mb-1">
                              File đã nộp (hiện tại):
                            </p>
                            <ul className="list-disc ml-5 text-sm">
                              {q.fileUrls.map((url, idx) => (
                                <li key={idx} className="truncate">
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 hover:underline flex items-center gap-1"
                                  >
                                    <FaDownload size={10} /> Xem file {idx + 1}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className="mt-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Cập nhật file mới (Để trống nếu muốn giữ file cũ):
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer w-fit px-3 py-1.5 bg-gray-200 hover:bg-gray-300 rounded text-sm transition text-gray-700">
                            <FaFileUpload /> <span>Chọn file từ máy tính</span>
                            <input
                              type="file"
                              multiple
                              className="hidden"
                              onChange={(e) =>
                                handleFileChange(q.questionId, e.target.files)
                              }
                            />
                          </label>
                          {/* Hiển thị tên file MỚI chuẩn bị upload */}
                          {edits[q.questionId]?.files?.length > 0 && (
                            <div className="mt-1 text-xs text-green-600">
                              Đã chọn mới:{" "}
                              {edits[q.questionId].files
                                .map((f) => f.name)
                                .join(", ")}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* DẠNG 2: ESSAY */}
                    {q.questionType === "ESSAY" && (
                      <div>
                        <textarea
                          className="w-full border rounded p-2 text-sm focus:outline-none focus:border-blue-500"
                          rows={4}
                          value={edits[q.questionId]?.content || ""}
                          onChange={(e) =>
                            handleContentChange(q.questionId, e.target.value)
                          }
                          placeholder="Nhập câu trả lời..."
                        />
                      </div>
                    )}

                    {/* DẠNG 3: TRẮC NGHIỆM */}
                    {(q.questionType === "SINGLE_CHOICE" ||
                      q.questionType === "MULTIPLE_CHOICE") && (
                      <div className="space-y-2">
                        {q.answers?.map((option, idx) => {
                          const checked = isSelected(
                            q.questionId,
                            option.answerId
                          );

                          return (
                            <div
                              key={option.answerId || idx}
                              className={`flex items-center p-2 rounded border cursor-pointer transition-colors ${
                                checked
                                  ? "bg-blue-50 border-blue-300"
                                  : "hover:bg-gray-50 border-gray-200"
                              }`}
                              onClick={() =>
                                handleChoiceChange(
                                  q.questionId,
                                  q.questionType,
                                  option.answerId
                                )
                              }
                            >
                              <div
                                className={`mr-3 ${
                                  checked ? "text-blue-600" : "text-gray-300"
                                }`}
                              >
                                {checked ? <FaCheckCircle /> : <FaRegCircle />}
                              </div>
                              <span className="text-sm text-gray-800">
                                {option.content}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-100"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || loading}
            className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
          >
            {submitting ? (
              "Đang lưu..."
            ) : (
              <>
                <FaSave /> Cập nhật
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentAssignmentModal;
