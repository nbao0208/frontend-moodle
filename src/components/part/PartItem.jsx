// src/components/part/PartItem.jsx
import React, { useEffect, useState } from "react";
import {
  FaInfoCircle,
  FaTrash,
  FaEdit,
  FaChevronDown,
  FaChevronUp,
  FaSave,
  FaEye,
  FaClipboardCheck,
  FaChartBar,
  FaPlay,
} from "react-icons/fa";
import { getUserId } from "../../utils/auth";
import QuizCreateButton from "../exam/QuizCreateButton";
import ExamEditModal from "../exam/ExamEditModal";
import StudentAssignmentModal from "../exam/StudentAssignmentModal";
import {
  viewExam,
  deleteExam,
  startExam,
  getAllStudentsOfExam,
} from "../../services/Exam"; //Đứa nào làm attempt nhớ sửa chỗ này
import { useNavigate } from "react-router-dom";

const PartItem = ({
  part,
  isTeacher, // boolean từ props
  onInfoClick,
  onDeleteClick,
  onEditClick,
  onToggle,

  // Documents
  documents = [],
  onLoadDocuments,
  onUploadDocument,
  onUpdateDocument,
  onDeleteDocument,

  // Exams
  exams = [],
  onLoadExams,
}) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [editingDoc, setEditingDoc] = useState(null);
  const [editDescription, setEditDescription] = useState("");

  const [examToEdit, setExamToEdit] = useState(null);
  const [openEditModal, setOpenEditModal] = useState(false);

  const [examToView, setExamToView] = useState(null);
  const [openViewModal, setOpenViewModal] = useState(false);

  const [docsLoaded, setDocsLoaded] = useState(false);
  const [examsLoaded, setExamsLoaded] = useState(false);

  const [openStudentEditModal, setOpenStudentEditModal] = useState(false);
  const [selectedExamForEdit, setSelectedExamForEdit] = useState(null);
  const navigate = useNavigate();
  const currentUserId = getUserId;

  useEffect(() => {
    if (part.expanded) {
      if (!docsLoaded) {
        onLoadDocuments?.();
        setDocsLoaded(true);
      }
      if (!examsLoaded) {
        onLoadExams?.();
        setExamsLoaded(true);
      }
    }
  }, [part.expanded, docsLoaded, examsLoaded, onLoadDocuments, onLoadExams]);

  const handleUpload = () => {
    const partId = part.id || part.partId;
    if (!file) return;
    onUploadDocument?.(partId, file, description);
    setFile(null);
    setDescription("");
  };

  const handleStartEdit = (doc) => {
    setEditingDoc(doc.documentId);
    setEditDescription(doc.description || "");
  };

  const handleCancelEdit = () => {
    setEditingDoc(null);
    setEditDescription("");
  };

  const handleSaveEdit = async (documentId) => {
    const teacherId = getUserId();
    try {
      await onUpdateDocument?.({
        documentId,
        teacherId,
        description: editDescription,
      });
      setEditingDoc(null);
      setEditDescription("");
      onLoadDocuments?.();
    } catch (error) {
      console.error("Error updating document:", error);
    }
  };

  const partId = part.id || part.partId;

  const handleViewExam = async (examId) => {
    try {
      const userId = getUserId();
      const res = await viewExam({ examId, userId });
      setExamToView(res.data?.data);
      setOpenViewModal(true);
    } catch (error) {
      console.error("Lỗi khi xem exam:", error);
      alert("Không thể tải bài kiểm tra");
    }
  };

  // true nếu item là đáp án đã bị xóa (BE có thể trả isDeleted / is_deleted / deleted)
  // true nếu item là đáp án đã bị xóa (BE có thể trả isDeleted / is_deleted / deleted)
  const isAnswerDeleted = (item) => {
    if (!item) return false;
    // Dạng mới: { key: "uuid", value: { content, correct, isDeleted } }
    if (typeof item === "object" && "key" in item && "value" in item) {
      const v = item.value || {};
      return !!(v.isDeleted ?? v.is_deleted ?? v.deleted);
    }
    // Dạng { "<uuid>": { content, correct, isDeleted } }
    if (
      typeof item === "object" &&
      !("content" in item) &&
      !("value" in item)
    ) {
      const key = Object.keys(item)[0];
      const val = item[key] || {};
      return !!(val.isDeleted ?? val.is_deleted ?? val.deleted);
    }
    // Dạng phẳng { answerId, content, correct, isDeleted }
    return !!(item.isDeleted ?? item.is_deleted ?? item.deleted);
  };

  const normalizeViewAnswers = (raw = []) =>
    raw
      .filter((item) => !isAnswerDeleted(item))
      .map((item, i) => {
        // { key, value: { content, correct } }
        if (
          item &&
          typeof item === "object" &&
          "key" in item &&
          "value" in item
        ) {
          return {
            id: item.key,
            content: item.value?.content ?? "",
            correct: !!item.value?.correct,
          };
        }
        // { "<uuid>": { content, correct } }
        if (
          item &&
          typeof item === "object" &&
          !("content" in item) &&
          !("value" in item)
        ) {
          const key = Object.keys(item)[0];
          const val = item[key] || {};
          return {
            id: key,
            content: val.content ?? "",
            correct: !!val.correct,
          };
        }
        // phẳng
        return {
          id: item?.answerId || item?.id || item?.key || i,
          content:
            item?.content ??
            item?.value?.content ??
            item?.text ??
            item?.label ??
            item?.answer ??
            "",
          correct: !!(item?.correct ?? item?.value?.correct),
        };
      });

  const handleStartAttempt = async (examId, userId) => {
    try {
      sessionStorage.setItem("examId", examId);
      sessionStorage.setItem("userId", userId);
      navigate("/attempt", {
        state: { examId, userId },
      });
    } catch (error) {
      console.error("Lỗi khi bắt đầu làm bài:", error);
      alert("Không thể bắt đầu làm bài. Vui lòng thử lại.");
    }
  };

  const handleGoAllStudents = async (examId) => {
    const teacherId = getUserId();
    sessionStorage.setItem("teacherId", teacherId);
    sessionStorage.setItem("examId", examId);
    try {
      navigate("/get_all_exam", {
        state: { examId, teacherId },
      });
    } catch (e) {
      console.error("Load danh sách thí sinh thất bại:", e);
      // fallback: vẫn điều hướng, trang đích tự fetch
    }
  };

  const handleStudentViewResult = async (examId) => {
    try {
      const studentId = getUserId();
      const courseName = sessionStorage.getItem("courseName");
      sessionStorage.setItem("examId", examId);
      sessionStorage.setItem("studentId", studentId);
      sessionStorage.setItem("CourseName", courseName);
      navigate("/student_view", { state: { examId, studentId, courseName } });
    } catch (e) {
      console.error("Lấy kết quả thất bại:", e);
      alert("Không thể tải kết quả bài làm. Vui lòng thử lại.");
    }
  };

  const handleEditExam = async (exam) => {
    try {
      const userId = getUserId();
      const res = await viewExam({
        examId: exam.examId || exam.id,
        userId,
      });
      const data = res.data?.data || {};

      const examForEdit = {
        examId: exam.examId || exam.id,
        title: data.title || "",
        description: data.description || "",
        beginDate: data.beginDate,
        endDate: data.endDate,
        timeLimit: data.timeLimit ?? 0,
        totalScore: data.totalScore ?? 0,
        published: data.published ?? true,
        questions: (data.questions || []).map((q) => {
          const raw = q.answers ?? q.choiceAnswers ?? [];
          const rawFiltered = raw.filter((item) => !isAnswerDeleted(item));

          const answers = rawFiltered.map((item) => {
            // { key, value }
            if (
              item &&
              typeof item === "object" &&
              "key" in item &&
              "value" in item
            ) {
              return {
                answerId: item.key,
                content: item.value?.content ?? "",
                correct: !!item.value?.correct,
              };
            }
            // { "<uuid>": { ... } }
            if (
              item &&
              typeof item === "object" &&
              !("content" in item) &&
              !("value" in item)
            ) {
              const key = Object.keys(item)[0];
              const val = item[key] || {};
              return {
                answerId: key,
                content: val.content ?? "",
                correct: !!val.correct,
              };
            }
            // phẳng
            return {
              answerId: item?.answerId || item?.id || item?.key,
              content:
                item?.content ??
                item?.value?.content ??
                item?.text ??
                item?.label ??
                item?.answer ??
                "",
              correct: !!(item?.correct ?? item?.value?.correct),
            };
          });

          return {
            questionId: q.questionId || q.id,
            $isNew: !(q.questionId || q.id),
            title: q.title || "",
            description: q.description || "",
            questionType: q.questionType || "SINGLE_CHOICE",
            score: q.score ?? 0,
            answers, // <- Clean answers array without deleted ones
          };
        }),
      };

      setExamToEdit(examForEdit);
      setOpenEditModal(true);
    } catch (e) {
      console.error("Load exam for edit failed:", e);
      alert("Không tải được nội dung bài kiểm tra để chỉnh sửa.");
    }
  };

  const handleDeleteExam = (examId) => {
    if (window.confirm("Bạn có chắc muốn xóa bài kiểm tra này?")) {
      deleteExam(examId, getUserId())
        .then(() => {
          alert("Đã xóa bài kiểm tra thành công");
          onLoadExams?.();
        })
        .catch(() => alert("Xóa thất bại"));
    }
  };

  // HÀM MỚI: Xử lý khi học sinh bấm "Sửa bài"
  const handleStudentEditExam = (examId) => {
    setSelectedExamForEdit(examId);
    setOpenStudentEditModal(true);
  };

  return (
    <div className="bg-gray-100 p-4 mb-4 rounded shadow relative">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">{part.name}</h3>
          <p className="text-sm text-gray-600">{part.description}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onInfoClick} title="Xem thông tin">
            <FaInfoCircle />
          </button>
          {isTeacher && (
            <>
              <button onClick={onDeleteClick} title="Xóa phần">
                <FaTrash />
              </button>
              <button onClick={onEditClick} title="Chỉnh sửa phần">
                <FaEdit />
              </button>
            </>
          )}
          <button
            onClick={onToggle}
            title={part.expanded ? "Thu gọn" : "Mở rộng"}
          >
            {part.expanded ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
      </div>

      {part.expanded && (
        <div className="mt-4 space-y-6">
          {/* --- Tài liệu --- */}
          <section>
            <h4 className="font-semibold text-blue-700 mb-2">Tài liệu</h4>
            <ul className="space-y-2 text-sm">
              {documents.length === 0 ? (
                <li className="italic text-gray-500">Chưa có tài liệu nào.</li>
              ) : (
                documents.map((doc) => (
                  <div
                    key={doc.documentId}
                    className="flex justify-between items-start border p-3 rounded bg-gray-50 mb-2"
                  >
                    {/* Bên trái: thông tin tài liệu */}
                    <div className="flex-1">
                      <p>
                        <strong>Tên file:</strong> {doc.name || doc.fileName}
                      </p>

                      {editingDoc === doc.documentId ? (
                        <div className="mt-2">
                          <textarea
                            className="w-full border rounded px-2 py-1 text-sm"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2 mt-2">
                            <button
                              className="bg-green-500 text-white px-2 py-1 rounded text-sm flex items-center gap-1"
                              onClick={() => handleSaveEdit(doc.documentId)}
                            >
                              <FaSave size={12} /> Lưu
                            </button>
                            <button
                              className="bg-gray-300 text-gray-700 px-2 py-1 rounded text-sm"
                              onClick={handleCancelEdit}
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p>
                          <strong>Mô tả:</strong>{" "}
                          {doc.description || <i>(Không có mô tả)</i>}
                        </p>
                      )}

                      {(doc.url || doc.fileUrl) && (
                        <p>
                          <strong>Xem tài liệu:</strong>{" "}
                          <a
                            href={doc.url || doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline"
                          >
                            Tại đây
                          </a>
                        </p>
                      )}
                    </div>

                    {isTeacher && (
                      <div className="flex flex-col gap-2">
                        {editingDoc !== doc.documentId && (
                          <button
                            className="text-sm text-blue-600 hover:underline"
                            onClick={() => handleStartEdit(doc)}
                          >
                            [Sửa mô tả]
                          </button>
                        )}
                        <button
                          className="text-sm text-red-600 hover:underline"
                          onClick={() =>
                            onDeleteDocument?.(doc.documentId, partId)
                          }
                        >
                          [Xóa tài liệu]
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </ul>

            {isTeacher && (
              <div className="mt-4">
                <h5 className="text-sm font-semibold mb-1">
                  Thêm tài liệu mới:
                </h5>
                <input
                  type="file"
                  className="mb-1 block w-full text-sm"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <textarea
                  className="w-full border rounded px-2 py-1 text-sm"
                  placeholder="Mô tả tài liệu (tuỳ chọn)"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
                <button
                  className="bg-green-500 text-white px-3 py-1 mt-1 rounded text-sm"
                  onClick={handleUpload}
                >
                  Tải lên
                </button>
              </div>
            )}
          </section>

          {/* --- Bài kiểm tra --- */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-amber-700">Bài kiểm tra</h4>
              {isTeacher && (
                <QuizCreateButton
                  partId={partId}
                  onCreated={() => onLoadExams?.()}
                  buttonClassName="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded text-sm"
                />
              )}
            </div>

            {exams.length === 0 ? (
              <p className="text-sm text-gray-500 italic">
                Chưa có bài kiểm tra nào.
              </p>
            ) : (
              <div className="space-y-4">
                {exams.map((exam) => (
                  <div
                    key={exam.examId || exam.id}
                    className="bg-white border border-amber-200 rounded-lg p-4 shadow-sm"
                  >
                    {/* Header thông tin exam */}
                    <div className="mb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-semibold text-lg text-gray-800">
                            {exam.title || "Bài kiểm tra"}
                            {exam.published === false && (
                              <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                                Nháp
                              </span>
                            )}
                          </h5>

                          {(exam.beginDate || exam.endDate) && (
                            <div className="text-sm text-gray-500 mt-1">
                              📅 {exam.beginDate || "--/--/----"} →{" "}
                              {exam.endDate || "--/--/----"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons - Responsive layout */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Teacher actions */}
                      {isTeacher && (
                        <div className="flex flex-wrap gap-2 flex-1">
                          <button
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                            onClick={() =>
                              handleViewExam(exam.examId || exam.id)
                            }
                            title="Xem chi tiết bài kiểm tra"
                          >
                            <FaEye className="text-xs" />
                            Xem
                          </button>

                          <button
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition-colors"
                            onClick={() => handleEditExam(exam)}
                            title="Chỉnh sửa bài kiểm tra"
                          >
                            <FaEdit className="text-xs" />
                            Sửa
                          </button>

                          <button
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                            onClick={() =>
                              handleDeleteExam(exam.examId || exam.id)
                            }
                            title="Xóa bài kiểm tra"
                          >
                            <FaTrash className="text-xs" />
                            Xóa
                          </button>

                          <button
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                            onClick={() =>
                              handleGoAllStudents(exam.examId || exam.id)
                            }
                            title="Xem danh sách thí sinh và chấm bài"
                          >
                            <FaClipboardCheck className="text-xs" />
                            Chấm bài
                          </button>
                        </div>
                      )}

                      {/* Student/Common actions */}
                      {isTeacher === false && (
                        <div className="flex flex-wrap gap-2 sm:justify-end">
                          <button
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-green-500 text-white hover:bg-green-600 transition-colors shadow-sm"
                            onClick={() =>
                              handleStartAttempt(
                                exam.examId || exam.id,
                                getUserId()
                              )
                            }
                            title="Bắt đầu làm bài kiểm tra"
                          >
                            <FaPlay className="text-xs" />
                            Làm bài
                          </button>

                          <button
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-sky-500 text-white hover:bg-sky-600 transition-colors shadow-sm"
                            onClick={() =>
                              handleStudentViewResult(exam.examId || exam.id)
                            }
                            title="Xem kết quả bài làm"
                          >
                            <FaChartBar className="text-xs" />
                            Xem kết quả
                          </button>

                          <button
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-amber-500 text-white hover:bg-amber-600 transition-colors shadow-sm"
                            onClick={() =>
                              handleStudentEditExam(exam.examId || exam.id)
                            }
                            title="Xem lại và sửa bài đã nộp"
                          >
                            <FaEdit className="text-xs" />
                            Sửa bài
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modal sửa exam */}
      <ExamEditModal
        open={openEditModal}
        onClose={() => setOpenEditModal(false)}
        exam={examToEdit}
        onSaved={() => {
          onLoadExams?.();
        }}
      />

      {/* Modal xem exam */}
      {openViewModal && examToView && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">Xem bài kiểm tra</h3>
              <button
                className="p-2 rounded hover:bg-gray-100"
                onClick={() => {
                  setOpenViewModal(false);
                  setExamToView(null);
                }}
              >
                &times;
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <div className="text-xl font-semibold">{examToView.title}</div>
                <div className="text-gray-600">{examToView.description}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {examToView.beginDate} → {examToView.endDate} • Thời gian:{" "}
                  {examToView.timeLimit} phút • Tổng điểm:{" "}
                  {examToView.totalScore}
                </div>
              </div>

              <div className="space-y-3">
                {(examToView.questions || []).map((q, idx) => (
                  <div key={idx} className="border rounded-lg p-3 bg-gray-50">
                    <div className="font-medium">
                      Câu {idx + 1}: {q.title} ({q.score} điểm)
                    </div>
                    {q.description && (
                      <div className="text-sm text-gray-600">
                        {q.description}
                      </div>
                    )}
                    {(() => {
                      const raw = q.answers ?? q.choiceAnswers ?? [];
                      const answers = normalizeViewAnswers(raw);
                      return answers.length > 0 ? (
                        <ul className="mt-2 list-disc ml-6">
                          {answers.map((opt, i) => (
                            <li
                              key={opt.id || i}
                              className={
                                opt.correct
                                  ? "font-semibold text-green-700"
                                  : ""
                              }
                            >
                              {opt.content?.trim() ? (
                                opt.content
                              ) : (
                                <span className="text-gray-400 italic">
                                  (Không có nội dung)
                                </span>
                              )}
                              {opt.correct ? " (đúng)" : ""}
                            </li>
                          ))}
                        </ul>
                      ) : null;
                    })()}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t flex justify-end">
              <button
                className="px-4 py-2 rounded-md border"
                onClick={() => {
                  setOpenViewModal(false);
                  setExamToView(null);
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL MỚI: Student Assignment Edit */}
      {openStudentEditModal && selectedExamForEdit && (
        <StudentAssignmentModal
          open={openStudentEditModal}
          onClose={() => {
            setOpenStudentEditModal(false);
            setSelectedExamForEdit(null);
          }}
          studentId={getUserId()}
          examId={selectedExamForEdit}
        />
      )}
    </div>
  );
};

export default PartItem;
