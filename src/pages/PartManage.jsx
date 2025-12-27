// src/pages/PartManage.jsx
import React, { useEffect, useState } from "react";
import PartItem from "../components/part/PartItem";
import Footer from "../components/layout/Footer";
import NavBar from "../components/layout/NavBar";
import { useNavigate } from "react-router-dom";
import PartFormModal from "../components/part/PartFormModal";
import {
  getPartsByCourse,
  createPart,
  updatePart,
  deletePart,
  getPartDetail,
} from "../services/Part";
import {
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaDownload,
  FaPlus,
  FaUsers,
  FaBook,
  FaCog,
  FaChartLine,
} from "react-icons/fa";
import { getCourseId, getUserId, isTeacher } from "../utils/auth";
import {
  uploadDocument,
  updateDocument,
  deleteDocument,
} from "../services/Document";
import QuizCreateButton from "../components/exam/QuizCreateButton";
import { getCourseParticipants } from "../services/CourseService";

function PartManage() {
  const [parts, setParts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [partToDelete, setPartToDelete] = useState(null);
  const [partToEdit, setPartToEdit] = useState(null);
  const [partToView, setPartToView] = useState(null);
  const navigate = useNavigate();

  const [documentsByPart, setDocumentsByPart] = useState({});
  const [examsByPart, setExamsByPart] = useState({}); // NEW: lưu danh sách bài kiểm tra theo part

  useEffect(() => {
    const timeout = setTimeout(() => {
      const courseId = getCourseId();
      const teacherId = getUserId();

      if (!courseId || !teacherId) {
        alert("Bạn cần chọn khóa học trước khi vào.");
        navigate("/course");
        return;
      }

      const fetchParts = async () => {
        try {
          const res = await getPartsByCourse(courseId);
          setParts(res.data.parts || []);
        } catch (error) {
          console.error("Lỗi khi lấy danh sách part:", error);
        }
      };

      fetchParts();
    }, 300);

    return () => clearTimeout(timeout);
  }, [navigate]);

  const toggleExpand = (id) => {
    setParts((prev) =>
      prev.map((p) =>
        (p.partId || p.id) === id ? { ...p, expanded: !p.expanded } : p
      )
    );
  };

  const handleCreatePart = async (newPart) => {
    const courseId = getCourseId();
    const teacherId = getUserId();

    try {
      await createPart({ ...newPart, courseId, teacherId });
      const refreshed = await getPartsByCourse(courseId);
      setParts(refreshed.data.parts || []);
      setShowModal(false);
    } catch (error) {
      console.error("Tạo part thất bại:", error);
      if (
        error?.response?.data?.error?.message === "Invalid teacher permission"
      ) {
        alert("Bạn không có quyền tạo thư mục trong khóa học này.");
      }
    }
  };

  const handleUpdatePart = async (updatedPart) => {
    const teacherId = getUserId();
    const courseId = getCourseId();

    if (!teacherId) {
      alert("Thiếu thông tin giáo viên.");
      return;
    }

    try {
      await updatePart({
        partId: updatedPart.partId || updatedPart.partId,
        teacherId,
        name: updatedPart.name,
        description: updatedPart.description,
      });

      const refreshed = await getPartsByCourse(courseId);
      setParts(refreshed.data.parts || refreshed.data.data?.parts || []);
      setPartToEdit(null);
    } catch (error) {
      console.error("Lỗi từ backend:", error.response?.data);
      const msg = error?.response?.data?.message || "Cập nhật thất bại";
      alert(msg);
    }
  };

  const confirmDeletePart = async () => {
    const teacherId = getUserId();
    const courseId = getCourseId();

    if (!teacherId) {
      alert("Thiếu thông tin giáo viên. Vui lòng đăng nhập lại.");
      return;
    }

    try {
      const partId = partToDelete?.id || partToDelete?.partId;
      await deletePart(partId, teacherId);
      const refreshed = await getPartsByCourse(courseId);
      setParts(refreshed.data.parts || refreshed.data.data?.parts || []);
      setPartToDelete(null);
    } catch (error) {
      console.error("Lỗi từ backend:", error.response?.data);
      const msg = error?.response?.data?.message || "Xoá part thất bại";
      alert(msg);
    }
  };

  // Load cả documents + exams cho 1 part
  const loadDocuments = async (partId) => {
    try {
      const res = await getPartDetail(partId);
      const documents = res.data?.documents || [];
      const exams = res.data?.exams || []; // NEW

      setDocumentsByPart((prev) => ({
        ...prev,
        [partId]: documents,
      }));

      setExamsByPart((prev) => ({
        ...prev,
        [partId]: exams,
      }));
    } catch (err) {
      console.error("Lỗi khi load dữ liệu từ getPartDetail:", err);
    }
  };

  const handleUploadDocument = async (partId, file, description) => {
    const teacherId = getUserId();
    const courseId = getCourseId();

    if (!file || !(file instanceof File) || !file.name) {
      alert("Tệp không hợp lệ");
      return;
    }

    try {
      await uploadDocument({ partId, teacherId, file, description });
      const updatedParts = await getPartsByCourse(courseId);
      setParts(updatedParts.data.parts || []);
      alert("Tải lên tệp thành công");
    } catch (error) {
      console.error("Lỗi khi upload tài liệu:", error);
      alert("Upload tài liệu thất bại");
    }
  };

  const handleDeleteDocument = async (documentId, partId) => {
    const teacherId = getUserId();

    const confirmDelete = window.confirm("Bạn có chắc muốn xoá tài liệu này?");
    if (!confirmDelete) return;

    try {
      await deleteDocument(documentId, teacherId);
      await loadDocuments(partId);
      alert("Xoá tài liệu thành công");
    } catch (err) {
      console.error("Lỗi xoá tài liệu:", err);
      alert("Xoá tài liệu thất bại");
    }
  };

  const handleUpdateDocument = async ({
    documentId,
    teacherId,
    description,
  }) => {
    try {
      await updateDocument({ documentId, teacherId, description });
      alert("Cập nhật tài liệu thành công");
    } catch (error) {
      console.error("Lỗi khi cập nhật tài liệu:", error);
      alert("Cập nhật tài liệu thất bại");
    }
  };

  const handleOpenParticipants = async () => {
    sessionStorage.setItem("courseId", getCourseId());
    navigate("/participants");
  };

  // Calculate course statistics
  const totalDocuments = Object.values(documentsByPart).reduce(
    (sum, docs) => sum + docs.length,
    0
  );
  const totalExams = Object.values(examsByPart).reduce(
    (sum, exams) => sum + exams.length,
    0
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <NavBar showRegisterButton={false} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="w-1/4 bg-white p-6 border-r border-gray-200 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Nội dung khóa học
          </h2>
          <ul className="space-y-2">
            {parts.map((part) => (
              <li
                key={part.partId || part.id}
                className="p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                onClick={() => toggleExpand(part.partId || part.id)}
              >
                <div className="flex items-center">
                  <span className="text-blue-500 mr-2">
                    {part.expanded ? (
                      <FaChevronDown size={12} />
                    ) : (
                      <FaChevronUp size={12} />
                    )}
                  </span>
                  <span className="text-gray-700 font-medium">{part.name}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Main Content */}
        <div className="w-3/4 px-8 py-6">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  {sessionStorage.getItem("courseName") || "Khoá học"}
                </h1>
                <p className="text-gray-500">Quản lý nội dung giảng dạy</p>
              </div>
              {isTeacher() && (
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-md"
                  onClick={() => setShowModal(true)}
                >
                  <FaPlus /> Tạo mục mới
                </button>
              )}
            </div>

            {/* Course Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 mr-4">
                    <FaBook className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Số chương</p>
                    <p className="text-xl font-semibold text-gray-800">
                      {parts.length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 mr-4">
                    <FaDownload className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tài liệu</p>
                    <p className="text-xl font-semibold text-gray-800">
                      {totalDocuments}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 mr-4">
                    <FaChartLine className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bài kiểm tra</p>
                    <p className="text-xl font-semibold text-gray-800">
                      {totalExams}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-indigo-100 mr-4">
                    <FaUsers className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Học viên</p>
                    <p className="text-xl font-semibold text-gray-800">--</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm font-medium"
                onClick={handleOpenParticipants}
                title="Xem danh sách học viên của khóa học"
              >
                <FaUsers className="text-sm" />
                Danh sách học viên
              </button>

              {isTeacher() && <></>}
            </div>
          </div>

          {/* Course Content */}
          <div className="space-y-4">
            {Array.isArray(parts) &&
              parts.map((part) => {
                const partId = part.id || part.partId;
                return (
                  <PartItem
                    key={partId}
                    part={part}
                    isTeacher={isTeacher()}
                    onInfoClick={() => {
                      setPartToView(part);
                      // Khi mở modal xem thông tin, load luôn documents + exams
                      loadDocuments(partId);
                    }}
                    onDeleteClick={() => setPartToDelete(part)}
                    onEditClick={() => setPartToEdit(part)}
                    onToggle={() => toggleExpand(partId)}
                    documents={documentsByPart[partId] || []}
                    onLoadDocuments={() => loadDocuments(partId)}
                    onUploadDocument={handleUploadDocument}
                    onUpdateDocument={updateDocument}
                    onDeleteDocument={handleDeleteDocument}
                    exams={examsByPart[partId] || []}
                    onLoadExams={() => loadDocuments(partId)}
                  />
                );
              })}
          </div>

          {/* Empty State */}
          {parts.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <FaBook className="text-gray-400 text-xl" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Chưa có nội dung nào
              </h3>
              <p className="text-gray-500 mb-6">
                Bắt đầu tạo chương đầu tiên cho khóa học của bạn
              </p>
              {isTeacher() && (
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors mx-auto"
                  onClick={() => setShowModal(true)}
                >
                  <FaPlus /> Tạo chương đầu tiên
                </button>
              )}
            </div>
          )}

          {/* Modal: Tạo mới */}
          {showModal && (
            <PartFormModal
              onClose={() => setShowModal(false)}
              onCreate={handleCreatePart}
            />
          )}

          {/* Modal: Xoá */}
          {partToDelete && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md relative">
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                  onClick={() => setPartToDelete(null)}
                >
                  &times;
                </button>
                <div className="flex items-start gap-3 mb-5">
                  <div className="bg-red-100 p-3 rounded-full">
                    <FaTrash className="text-red-500 text-xl" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Xác nhận xóa</h3>
                    <p className="text-gray-600 mt-1">
                      Bạn có chắc muốn xóa phần "{partToDelete.name}"?
                      <br />
                      <span className="text-sm">
                        Hành động này không thể hoàn tác.
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                    onClick={() => setPartToDelete(null)}
                  >
                    Hủy
                  </button>
                  <button
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    onClick={confirmDeletePart}
                  >
                    Xác nhận xóa
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal: Chỉnh sửa */}
          {partToEdit && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Chỉnh sửa phần
                  </h2>
                  <button
                    className="text-gray-500 hover:text-gray-700"
                    onClick={() => setPartToEdit(null)}
                  >
                    &times;
                  </button>
                </div>
                <div className="mb-4">
                  <label className="block font-medium text-gray-700 mb-1">
                    Tên phần
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={partToEdit.name}
                    onChange={(e) =>
                      setPartToEdit({ ...partToEdit, name: e.target.value })
                    }
                  />
                </div>
                <div className="mb-4">
                  <label className="block font-medium text-gray-700 mb-1">
                    Mô tả
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={partToEdit.description}
                    onChange={(e) =>
                      setPartToEdit({
                        ...partToEdit,
                        description: e.target.value,
                      })
                    }
                    rows={4}
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                    onClick={() => setPartToEdit(null)}
                  >
                    Hủy
                  </button>
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    onClick={() => handleUpdatePart(partToEdit)}
                  >
                    Lưu thay đổi
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal: Xem thông tin */}
          {partToView && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative">
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                  onClick={() => setPartToView(null)}
                >
                  &times;
                </button>

                <div className="border-b pb-4 mb-4">
                  <h2 className="text-xl font-bold text-blue-600">
                    {partToView.name}
                  </h2>
                  <p className="text-gray-500">Chi tiết phần học</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="col-span-2">
                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Mô tả
                      </h3>
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {partToView.description || (
                          <span className="text-gray-400">Không có mô tả</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Tài liệu đính kèm
                      </h3>
                      <div className="space-y-3">
                        {(
                          documentsByPart[partToView.partId || partToView.id] ||
                          []
                        ).length === 0 ? (
                          <p className="text-gray-400 italic">
                            Không có tài liệu nào
                          </p>
                        ) : (
                          documentsByPart[
                            partToView.partId || partToView.id
                          ].map((doc) => (
                            <div
                              key={doc.documentId}
                              className="border border-gray-200 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium">
                                    {doc.fileName || "Không rõ"}
                                  </p>
                                  <p className="text-sm text-gray-500 mt-1">
                                    {doc.description || (
                                      <span className="italic">
                                        Không có mô tả
                                      </span>
                                    )}
                                  </p>
                                </div>
                                {doc.fileUrl && (
                                  <a
                                    href={doc.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                  >
                                    <FaDownload /> Tải xuống
                                  </a>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h3 className="font-semibold text-gray-700 mb-3">
                      Thông tin bổ sung
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-500">Ngày tạo</p>
                        <p className="font-medium">--/--/----</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">
                          Lần cập nhật cuối
                        </p>
                        <p className="font-medium">--/--/----</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Số tài liệu</p>
                        <p className="font-medium">
                          {
                            (
                              documentsByPart[
                                partToView.partId || partToView.id
                              ] || []
                            ).length
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BÀI KIỂM TRA */}
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-700">
                      Bài kiểm tra
                    </h3>
                    {isTeacher() && (
                      <QuizCreateButton
                        partId={partToView?.id || partToView?.partId}
                        onCreated={() =>
                          loadDocuments(partToView?.id || partToView?.partId)
                        }
                      />
                    )}
                  </div>

                  {(examsByPart[partToView?.partId || partToView?.id] || [])
                    .length === 0 ? (
                    <p className="text-gray-500">Chưa có bài kiểm tra nào</p>
                  ) : (
                    <ul className="space-y-2">
                      {examsByPart[partToView?.partId || partToView?.id].map(
                        (exam) => (
                          <li
                            key={exam.examId || exam.id}
                            className="bg-white/70 border border-yellow-200 rounded p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
                          >
                            <div>
                              <div className="font-medium">
                                {exam.title || "Bài kiểm tra"}
                                {exam.published === false && (
                                  <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                                    Nháp
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-600">
                                Điểm: {exam.totalScore ?? 0} • Thời gian:{" "}
                                {exam.timeLimit ?? 0} phút
                              </div>
                              {(exam.beginDate || exam.endDate) && (
                                <div className="text-xs text-gray-500">
                                  {exam.beginDate || "--/--/----"} →{" "}
                                  {exam.endDate || "--/--/----"}
                                </div>
                              )}
                            </div>
                            {/* Chỗ này sau có thể thêm nút View/Mark/Delete */}
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default PartManage;
