import React, { useState, useEffect, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHome, faPlusCircle, faSearch, faArrowLeft, faArrowRight,
    faUserMinus, faUserPlus, faPenToSquare, faTrashCan, faTimesCircle,
    faSpinner, faTools, faFilePdf, faFileWord, faCloudUploadAlt
} from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate } from 'react-router-dom';
import { HomeIcon } from '@heroicons/react/24/solid';
import IconWithText from '../common/IconWithText';

// Import custom hook và các service API
import useUserInfo from '../../hooks/useUserInfo';
import {
    getAllCourses,
    createNewCourse,
    registerCourse,
    getCoursesByUser,
    deleteCourse,
    updateCourse,
    disenrollCourse,
    findTeacherByEmail
} from '../../services/CourseService';

// Import service chuyển đổi (Giả định file này nằm cùng thư mục services)
import { transformExamContent, convertTextToPdf, convertTextToDocx } from '../../services/ImageTransform';

// --- Sub-components ---

// 1. ImageConverter Component (UI cho phần Tools)
const ImageConverter = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isConverting, setIsConverting] = useState(false);
    const [error, setError] = useState(null);

    // Xử lý khi chọn file
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Vui lòng chỉ chọn file hình ảnh.');
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setError('File quá lớn. Vui lòng chọn file dưới 5MB.');
                return;
            }
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError(null);
        }
    };

    // Hàm tiện ích tải file xuống
    const downloadFile = (file) => {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // Xử lý chuyển đổi
    const handleConvert = async (format) => {
        if (!selectedFile) return;
        setIsConverting(true);
        setError(null);

        try {
            // 1. Gọi API lấy nội dung text từ ảnh
            const data = await transformExamContent(selectedFile);
            const textContent = data.prediction || "Không tìm thấy nội dung văn bản.";
            const fileNameBase = selectedFile.name.substring(0, selectedFile.name.lastIndexOf("."));

            // 2. Tạo file kết quả
            let resultFile;
            if (format === 'pdf') {
                resultFile = convertTextToPdf(textContent, fileNameBase);
            } else {
                resultFile = await convertTextToDocx(textContent, fileNameBase);
            }

            // 3. Tải xuống
            downloadFile(resultFile);

        } catch (err) {
            console.error(err);
            setError(err.message || 'Có lỗi xảy ra trong quá trình chuyển đổi.');
        } finally {
            setIsConverting(false);
        }
    };

    const handleClear = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setError(null);
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-center">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">Chuyển đổi Hình ảnh sang Tài liệu</h3>
                <p className="text-sm text-blue-600 mb-6">
                    Tải lên hình ảnh đề thi hoặc tài liệu, hệ thống sẽ trích xuất văn bản và cho phép bạn tải về dưới dạng PDF hoặc DOCX.
                </p>

                {!selectedFile ? (
                    <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-blue-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-blue-50 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <FontAwesomeIcon icon={faCloudUploadAlt} className="w-10 h-10 mb-3 text-blue-400" />
                            <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Nhấn để tải lên</span> hoặc kéo thả file vào đây</p>
                            <p className="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 5MB)</p>
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                ) : (
                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                        <div className="flex items-start gap-4">
                            {previewUrl && (
                                <img src={previewUrl} alt="Preview" className="w-24 h-24 object-cover rounded border" />
                            )}
                            <div className="flex-grow text-left">
                                <h4 className="font-medium text-gray-800">{selectedFile.name}</h4>
                                <p className="text-sm text-gray-500 mb-2">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                <button onClick={handleClear} className="text-sm text-red-500 hover:underline">
                                    <FontAwesomeIcon icon={faTrashCan} /> Xóa file
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center border-t pt-4">
                            <button
                                onClick={() => handleConvert('pdf')}
                                disabled={isConverting}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 min-w-[160px]"
                            >
                                {isConverting ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faFilePdf} />}
                                Xuất ra PDF
                            </button>
                            <button
                                onClick={() => handleConvert('docx')}
                                disabled={isConverting}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50 min-w-[160px]"
                            >
                                {isConverting ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faFileWord} />}
                                Xuất ra Word
                            </button>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mt-4 p-3 bg-red-100 text-red-700 rounded text-sm">
                        <FontAwesomeIcon icon={faTimesCircle} className="mr-2" />
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
};

// 2. Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{title}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <FontAwesomeIcon icon={faTimesCircle} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

// 3. CourseCard Component
const CourseCard = ({ course, role, onRegister, onUnregister, onEdit, onDelete, currentUserId, currentUserEmail, onNavigateToParts }) => {
    const [isLoading, setIsLoading] = useState(false);
    const { formData: userInfo, errorMessage: userError } = useUserInfo();

    const handleRegister = async (e) => {
        e.stopPropagation();
        setIsLoading(true);
        try {
            await onRegister(course.id);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUnregister = async (e) => {
        e.stopPropagation();
        setIsLoading(true);
        try {
            await onUnregister(course.id);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        if (window.confirm(`Bạn có chắc chắn muốn xóa khóa học "${course.name}"? Hành động này không thể hoàn tác.`)) {
            setIsLoading(true);
            try {
                await onDelete(course.id);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleEdit = (e) => {
        e.stopPropagation();
        onEdit(course);
    };

    // Logic canManageCourse
    let canManageCourse = (role === 'TEACHER') &&
        course.assignedTeacherIds?.some(teacherId =>
            teacherId && teacherId.id?.split(',').includes(currentUserId));

    if (role === 'ADMIN') {
        canManageCourse = true;
    }

    return (
        <div
            className="bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow flex flex-col cursor-pointer"
            onClick={() => {
                if (course.assignedTeacherIds?.some(teacherId => teacherId.id === currentUserId) || course.isRegistered) {
                    onNavigateToParts(course.id, course.name, currentUserId, role, course);
                }
            }}
        >
            <div className="w-full h-40 bg-blue-500 flex items-center justify-center text-white text-center font-bold text-xl p-4 overflow-hidden">
                <span className="truncate">{course.name}</span>
            </div>

            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-semibold mb-2 text-gray-800">{course.name}</h3>
                <p className="text-sm text-gray-600 mb-2">
                    <strong>Giáo viên:</strong> {course.assignedTeachers?.map(t => t.name || t.id).join(', ') || 'N/A'}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                    <strong>Số học sinh tối đa:</strong> {course.maxStudents}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                    <strong>Số lượng học sinh:</strong> {course.studyingStudents}
                </p>

                <div className="mt-auto flex gap-2">
                    {!canManageCourse && (
                        <>
                            {course.isRegistered ? (
                                <button
                                    onClick={handleUnregister}
                                    disabled={isLoading}
                                    className="flex items-center gap-1 px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faUserMinus} />}
                                    Hủy đăng ký
                                </button>
                            ) : (
                                <button
                                    onClick={handleRegister}
                                    disabled={isLoading}
                                    className="flex items-center gap-1 px-3 py-2 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faUserPlus} />}
                                    Đăng ký
                                </button>
                            )}
                        </>
                    )}

                    {canManageCourse && (
                        <>
                            <button
                                onClick={handleEdit}
                                className="flex items-center gap-1 px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                            >
                                <FontAwesomeIcon icon={faPenToSquare} />
                                Chỉnh sửa
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isLoading}
                                className="flex items-center gap-1 px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors disabled:opacity-50"
                            >
                                {isLoading ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faTrashCan} />}
                                Xóa
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// 4. Main Component: CourseManagementPage
const CourseManagementPage = () => {
    // State Management
    const [courses, setCourses] = useState([]);
    const [userCourses, setUserCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentView, setCurrentView] = useState('all_courses'); // 'all_courses' | 'my_courses' | 'tools'
    const [searchQuery, setSearchQuery] = useState('');

    // States cho việc phân trang và hiển thị
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);

    // State cho việc quản lý giáo viên trong modal chỉnh sửa
    const [teachersToAdd, setTeachersToAdd] = useState([]);
    const [teachersToDelete, setTeachersToDelete] = useState([]);

    const [teacherEmailInput, setTeacherEmailInput] = useState('');
    const [teacherEmailToDeleteInput, setTeacherEmailToDeleteInput] = useState('');
    const [addingTeacher, setAddingTeacher] = useState(false);
    const [removingTeacher, setRemovingTeacher] = useState(false);

    const { formData: userInfo, errorMessage: userError } = useUserInfo();
    const [currentUserRole, setCurrentUserRole] = useState(null);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [currentUserEmail, setCurrentUserEmail] = useState(null);

    const navigate = useNavigate();
    const ITEMS_PER_PAGE = 6;

    // --- Data Fetching Functions ---
    const fetchAllCourses = async (page = 0, size = 100) => {
        try {
            const apiResponse = await getAllCourses(page, size);
            const apiCourses = apiResponse.content || [];

            const formattedCourses = apiCourses.map(course => {
                const assignedTeachersNames = (course.assignedTeachers || []).map(teacherId => ({
                    name: teacherId
                }));

                const assignedTeacherIds = (course.assignedTeacherIds || []).map(teacherId => ({
                    id: teacherId,
                }));

                return {
                    id: course.id,
                    name: course.name,
                    maxStudents: course.maxStudents,
                    studyingStudents: course.studyingStudents,
                    assignedTeachers: assignedTeachersNames,
                    assignedTeacherIds: assignedTeacherIds,
                    isRegistered: false
                };
            });

            setCourses(formattedCourses);
            setTotalElements(apiResponse.totalElements || formattedCourses.length);
            setTotalPages(Math.ceil((apiResponse.totalElements || formattedCourses.length) / ITEMS_PER_PAGE));
        } catch (err) {
            throw new Error(err.message || 'Không thể tải danh sách khóa học.');
        }
    };

    const fetchUserCourses = async (userId) => {
        try {
            const apiResponse = await getCoursesByUser(userId);
            const apiUserCourses = apiResponse.content || [];

            setUserCourses(apiUserCourses);

            setCourses(prevCourses =>
                prevCourses.map(course => ({
                    ...course,
                    isRegistered: apiUserCourses.some(userCourse => userCourse.id === course.id)
                }))
            );
        } catch (err) {
            console.error('Lỗi khi tải khóa học của user:', err);
        }
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            await fetchAllCourses();
            const userId = sessionStorage.getItem("userId");
            if (userId) {
                await fetchUserCourses(userId);
            }
        } catch (err) {
            setError(err.message);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (userInfo && userInfo.roles && userInfo.roles.length > 0) {
            const primaryRole = userInfo.roles[0].toUpperCase();
            setCurrentUserRole(primaryRole);
            const userId = sessionStorage.getItem("userId");
            setCurrentUserId(userId);
            setCurrentUserEmail(userInfo.email);
        }
    }, [userInfo]);

    useEffect(() => {
        if (editingCourse) {
            setTeachersToAdd([]);
            setTeachersToDelete([]);
        } else {
            setTeachersToAdd([]);
            setTeachersToDelete([]);
        }
    }, [editingCourse]);

    // --- Course Actions ---
    const handleAddCourse = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const courseName = formData.get('courseName');
        const maxStudents = parseInt(formData.get('maxStudents'));

        const teacherId = sessionStorage.getItem("userId");
        if (!teacherId) {
            alert("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            return;
        }

        const newCourseData = {
            teacherCreateId: teacherId,
            name: courseName,
            maxStudents: maxStudents,
        };

        try {
            await createNewCourse(newCourseData);
            alert(`Tạo khóa học "${courseName}" thành công!`);
            setAddModalOpen(false);
            e.target.reset();
            await fetchData();
        } catch (err) {
            alert(`Lỗi khi tạo khóa học: ${err.message}`);
            console.error(err);
        }
    };

    const handleRegisterCourse = async (courseId) => {
        const userId = sessionStorage.getItem("userId");
        if (!userId) {
            alert("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            return;
        }

        try {
            await registerCourse(userId, courseId);
            alert("Đăng ký khóa học thành công!");
            await fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleUnregisterCourse = async (courseId) => {
        const userId = sessionStorage.getItem("userId");
        if (!userId) {
            alert("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            return;
        }

        try {
            await disenrollCourse(userId, courseId);
            alert("Hủy đăng ký khóa học thành công!");
            await fetchData();
        } catch (err) {
            alert(`Lỗi khi hủy đăng ký khóa học: ${err.message}`);
            console.error(err);
        }
    };

    const handleEditCourse = (course) => {
        setEditingCourse(course);
        setEditModalOpen(true);
    };

    // --- Teacher Management Logic ---
    const handleAddTeacherToList = async () => {
        if (!teacherEmailInput) {
            alert("Vui lòng nhập email giáo viên.");
            return;
        }
        setAddingTeacher(true);
        try {
            const teacherInfo = await findTeacherByEmail(teacherEmailInput);

            if (teacherInfo) {
                const newTeacherId = teacherInfo.id;
                const newTeacherName = teacherInfo.name || newTeacherId;
                const isAlreadyAssignedOriginal = editingCourse?.assignedTeachers?.some(t =>
                    t.name.toLowerCase() === newTeacherName.toLowerCase()
                );
                const isAlreadyMarkedForAdd = teachersToAdd.some(t => t.id === newTeacherId);
                const isMarkedForDeletion = teachersToDelete.some(t => t.id === newTeacherId);

                if (isAlreadyAssignedOriginal) {
                    alert(`Giáo viên ${newTeacherName} đã có trong khóa học.`);
                } else if (isAlreadyMarkedForAdd) {
                    alert(`Giáo viên ${newTeacherName} đã được đánh dấu để thêm.`);
                } else if (isMarkedForDeletion) {
                    setTeachersToDelete(prev => prev.filter(t => t.id !== newTeacherId));
                    setTeachersToAdd(prev => [...prev, { id: newTeacherId, name: newTeacherName }]);
                    alert(`Giáo viên ${newTeacherName} đã được chuyển từ trạng thái 'Xóa' sang 'Thêm'.`);
                } else {
                    setTeachersToAdd(prev => [...prev, { id: newTeacherId, name: newTeacherName }]);
                    alert(`Giáo viên ${newTeacherName} đã được đánh dấu để thêm.`);
                }
                setTeacherEmailInput('');
            } else {
                alert("Không tìm thấy thông tin giáo viên với email này.");
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message;
            alert(errorMessage || "Không thể tìm thấy giáo viên với email này.");
        } finally {
            setAddingTeacher(false);
        }
    };

    const handleAddTeacherToDeleteList = async () => {
        if (!teacherEmailToDeleteInput) {
            alert("Vui lòng nhập email giáo viên để xóa.");
            return;
        }
        setRemovingTeacher(true);
        try {
            const teacherInfo = await findTeacherByEmail(teacherEmailToDeleteInput);

            if (teacherInfo) {
                const teacherId = teacherInfo.id;
                const teacherName = teacherInfo.name || teacherId;

                if (teacherId === currentUserId) {
                    alert("Bạn không thể xóa chính mình khỏi khóa học.");
                    return;
                }

                const isAlreadyMarkedForDeletion = teachersToDelete.some(t => t.id === teacherId);
                const isMarkedForAdding = teachersToAdd.some(t => t.id === teacherId);

                if (isAlreadyMarkedForDeletion) {
                    alert("Giáo viên này đã được đánh dấu để xóa.");
                } else if (isMarkedForAdding) {
                    setTeachersToAdd(prev => prev.filter(t => t.id !== teacherId));
                    alert(`Giáo viên ${teacherName} đã được hủy thao tác thêm.`);
                } else {
                    setTeachersToDelete(prev => [...prev, { id: teacherId, name: teacherName }]);
                    alert(`Giáo viên ${teacherName} đã được đánh dấu để xóa.`);
                }
                setTeacherEmailToDeleteInput('');
            } else {
                alert("Không tìm thấy thông tin giáo viên với email này.");
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message;
            alert(errorMessage || "Không thể tìm thấy giáo viên với email này.");
        } finally {
            setRemovingTeacher(false);
        }
    };

    const handleCancelDeleteTeacher = (teacherId) => {
        const teacherToRestore = teachersToDelete.find(t => t.id === teacherId);
        if (teacherToRestore) {
            setTeachersToDelete(prev => prev.filter(t => t.id !== teacherId));
            const isAssignedOriginally = editingCourse?.assignedTeachers?.some(t =>
                t.name.toLowerCase() === teacherToRestore.name.toLowerCase()
            );
            if (!isAssignedOriginally) {
                setTeachersToAdd(prev => [...prev, teacherToRestore]);
            }
            alert(`Đã hủy xóa giáo viên ${teacherToRestore.name || teacherToRestore.id}.`);
        }
    };

    const handleRemoveAddedTeacher = (teacherId) => {
        const teacherToRemove = teachersToAdd.find(t => t.id === teacherId);
        if (teacherToRemove) {
            setTeachersToAdd(prev => prev.filter(t => t.id !== teacherId));
            alert(`Đã hủy thêm giáo viên ${teacherToRemove.name || teacherToRemove.id}.`);
        }
    };

    const handleUpdateCourse = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const courseName = formData.get('courseName');
        const maxStudents = parseInt(formData.get('maxStudents'));

        const teacherId = sessionStorage.getItem("userId");
        if (!teacherId) {
            alert("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            return;
        }

        const extraTeacherIds = teachersToAdd.map(t => t.id);
        const deletedTeacherIds = teachersToDelete.map(t => t.id);

        const updateData = {
            courseId: editingCourse.id,
            teacherUpdateId: teacherId,
            name: courseName,
            maxStudents: maxStudents,
            extraTeacherIds: extraTeacherIds.length > 0 ? extraTeacherIds : [],
            deletedTeacherIds: deletedTeacherIds.length > 0 ? deletedTeacherIds : [],
        };

        try {
            await updateCourse(updateData);
            alert(`Cập nhật khóa học "${courseName}" thành công!`);
            setEditModalOpen(false);
            setEditingCourse(null);
            setTeachersToAdd([]);
            setTeachersToDelete([]);
            await fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteCourse = async (courseId) => {
        const teacherId = sessionStorage.getItem("userId");
        if (!teacherId) {
            alert("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
            return;
        }

        try {
            await deleteCourse(courseId, teacherId);
            alert("Xóa khóa học thành công!");
            await fetchData();
        } catch (err) {
            alert(`Lỗi khi xóa khóa học: ${err.message}`);
            console.error(err);
        }
    };

    const handleNavigateToParts = (courseId, courseName, currentUserId, currentUserRole, course) => {
        const isTeacher = course.assignedTeacherIds?.some(teacherId => teacherId.id === currentUserId);

        sessionStorage.setItem("courseId", courseId);
        sessionStorage.setItem("courseName", courseName);
        sessionStorage.setItem("userId", currentUserId);
        sessionStorage.setItem("roles", currentUserRole);
        sessionStorage.setItem("isTeacher", isTeacher.toString());

        navigate(`/part_manage/${courseName}`);
    };

    // --- Memoized Data ---
    const filteredCourses = useMemo(() => {
        let coursesToShow = [];
        if (currentView === 'tools') return []; // No courses in tools view

        switch (currentView) {
            case 'all_courses':
                coursesToShow = courses;
                break;
            case 'my_courses':
                if (currentUserRole === 'USER') {
                    coursesToShow = courses.filter(course => course.isRegistered);
                } else if (currentUserRole === 'TEACHER' || currentUserRole === 'ADMIN') {
                    coursesToShow = courses.filter(course => course.isRegistered ||
                        userInfo?.name && (course.assignedTeacherIds || []).some(teacher =>
                            teacher.id && teacher.id.split(',').includes(currentUserId)
                        )
                    );
                }
                break;
            default:
                coursesToShow = courses;
        }

        if (searchQuery) {
            coursesToShow = coursesToShow.filter(course =>
                course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (course.assignedTeachers || []).some(teacher => (teacher.name).toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        return coursesToShow;
    }, [courses, currentView, currentUserRole, searchQuery, currentUserId, userInfo]);

    const paginatedCourses = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredCourses.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredCourses, currentPage, ITEMS_PER_PAGE]);

    const displayTotalPages = Math.ceil(filteredCourses.length / ITEMS_PER_PAGE);

    const allTeachersForDisplay = useMemo(() => {
        const initialAssignedTeachers = editingCourse?.assignedTeachers || [];
        const teacherMap = new Map();

        initialAssignedTeachers.forEach(teacher => {
            const isMarkedForDeletion = teachersToDelete.some(t => t.name.toLowerCase() === teacher.name.toLowerCase());
            if (!isMarkedForDeletion) {
                teacherMap.set(teacher.name.toLowerCase(), { ...teacher, status: 'Giáo viên hiện tại' });
            }
        });

        teachersToAdd.forEach(teacher => {
            teacherMap.set(teacher.name.toLowerCase(), { ...teacher, status: 'Thêm' });
        });

        teachersToDelete.forEach(teacher => {
            const nameToDisplay = teacher.name || teacher.id;
            teacherMap.set(teacher.name.toLowerCase(), { id: teacher.id, name: nameToDisplay, status: 'Xóa' });
        });

        return Array.from(teacherMap.values());
    }, [editingCourse, teachersToAdd, teachersToDelete]);

    if (userError) return <div className="text-center p-8 text-red-600">{userError}</div>;
    if (!currentUserRole && !userError) return <div className="text-center p-8"><FontAwesomeIcon icon={faSpinner} spin size="2x" /></div>;

    // Helper để lấy tiêu đề view
    const getViewTitle = () => {
        if (currentView === 'tools') return 'Công cụ';
        return currentView === 'all_courses' ? 'Tất cả Khóa học' : 'Khóa học của tôi';
    };

    return (
        <div className="bg-slate-200 text-gray-800 font-sans min-h-screen">
            <header className="bg-indigo-700 text-white p-4 flex justify-between items-center">
                <Link to="/home" className="flex items-center">
                    <IconWithText
                        icon={HomeIcon}
                        text="Home"
                        iconClass="w-6 h-6 text-black"
                        textClass="font-bold"
                    />
                </Link>
                <div className="flex items-center gap-4">
                    <span>Xin chào, {userInfo?.name || 'User'}</span>
                    <span className="bg-blue-500 px-2 py-1 rounded text-xs">
                        {currentUserRole || 'USER'}
                    </span>
                </div>
            </header>

            <div className="container mx-auto p-5 flex flex-col lg:flex-row gap-5">
                <aside className="w-full lg:w-64 bg-white p-5 rounded-lg shadow-md flex-shrink-0 h-fit">
                    <nav className="space-y-2">
                        <button
                            onClick={() => { setCurrentView('all_courses'); setCurrentPage(1); }}
                            className={`w-full text-left p-3 rounded-lg transition-colors ${
                                currentView === 'all_courses' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
                            }`}
                        >
                            <FontAwesomeIcon icon={faHome} className="mr-2" /> All courses
                        </button>

                        {currentUserRole !== 'ADMIN' && (
                            <button
                                onClick={() => { setCurrentView('my_courses'); setCurrentPage(1); }}
                                className={`w-full text-left p-3 rounded-lg transition-colors ${
                                    currentView === 'my_courses' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
                                }`}
                            >
                                <FontAwesomeIcon icon={faUserPlus} className="mr-2" /> My courses
                            </button>
                        )}

                        <button
                            onClick={() => { setCurrentView('tools'); }}
                            className={`w-full text-left p-3 rounded-lg transition-colors ${
                                currentView === 'tools' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
                            }`}
                        >
                            <FontAwesomeIcon icon={faTools} className="mr-2" /> Tools
                        </button>
                    </nav>
                </aside>

                <main className="flex-grow bg-white p-7 rounded-lg shadow-md">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <h2 className="text-3xl font-bold text-gray-800">
                            {getViewTitle()}
                        </h2>
                        {currentView !== 'tools' && (currentUserRole === 'TEACHER' || currentUserRole === 'ADMIN') && (
                            <button
                                onClick={() => setAddModalOpen(true)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                            >
                                <FontAwesomeIcon icon={faPlusCircle} /> Thêm Khóa học mới
                            </button>
                        )}
                    </div>

                    {/* Hiển thị công cụ nếu currentView là 'tools' */}
                    {currentView === 'tools' ? (
                        <ImageConverter />
                    ) : (
                        // Hiển thị danh sách khóa học nếu KHÔNG phải tools
                        <>
                            <div className="relative mb-6">
                                <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm khóa học hoặc tên giáo viên..."
                                    value={searchQuery}
                                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {isLoading ? (
                                <div className="text-center p-10">
                                    <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-blue-500" />
                                    <p className="mt-4 text-gray-600">Đang tải danh sách khóa học...</p>
                                </div>
                            ) : error ? (
                                <div className="text-center p-10 text-red-500 bg-red-50 rounded-lg">
                                    <p><strong>Lỗi:</strong> {error}</p>
                                    <button
                                        onClick={fetchData}
                                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                                    >
                                        Thử lại
                                    </button>
                                </div>
                            ) : paginatedCourses.length === 0 ? (
                                <div className="text-center p-10 text-gray-500">
                                    <p>Không tìm thấy khóa học nào.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                        {paginatedCourses.map(course => (
                                            <CourseCard
                                                key={course.id}
                                                course={course}
                                                role={currentUserRole}
                                                onRegister={handleRegisterCourse}
                                                onUnregister={handleUnregisterCourse}
                                                onEdit={handleEditCourse}
                                                onDelete={handleDeleteCourse}
                                                currentUserId={currentUserId}
                                                currentUserEmail={currentUserEmail}
                                                onNavigateToParts={(courseId, courseName, userId, userRole, courseData) => handleNavigateToParts(courseId, courseName, userId, userRole, courseData)}
                                            />
                                        ))}
                                    </div>

                                    {displayTotalPages > 1 && (
                                        <div className="flex justify-center items-center gap-4 mt-8">
                                            <button
                                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                                disabled={currentPage === 1}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <FontAwesomeIcon icon={faArrowLeft} /> Trang trước
                                            </button>
                                            <span className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg font-medium">
                                                Trang {currentPage} / {displayTotalPages}
                                            </span>
                                            <button
                                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, displayTotalPages))}
                                                disabled={currentPage === displayTotalPages}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Trang sau <FontAwesomeIcon icon={faArrowRight} />
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </main>
            </div>

            {/* Modals giữ nguyên */}
            <Modal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} title="Thêm khóa học mới">
                <form onSubmit={handleAddCourse} className="space-y-4">
                    <div>
                        <label htmlFor="new-course-name" className="block mb-2 text-sm font-medium text-gray-600">
                            Tên khóa học:
                        </label>
                        <input
                            type="text"
                            id="new-course-name"
                            name="courseName"
                            required
                            className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Lập trình Web"
                        />
                    </div>
                    <div>
                        <label htmlFor="new-course-max-students" className="block mb-2 text-sm font-medium text-gray-600">
                            Số học sinh tối đa:
                        </label>
                        <input
                            type="number"
                            id="new-course-max-students"
                            name="maxStudents"
                            required
                            min="1"
                            className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 50"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setAddModalOpen(false)}
                            className="px-5 py-2 bg-gray-400 text-white font-medium rounded-lg hover:bg-gray-500 transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="px-5 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                        >
                            Tạo khóa học
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isEditModalOpen} onClose={() => { setEditModalOpen(false); setEditingCourse(null); setTeachersToAdd([]); setTeachersToDelete([]); }} title="Cập nhật khóa học">
                <form onSubmit={handleUpdateCourse} className="space-y-4">
                    <div>
                        <label htmlFor="edit-course-name" className="block mb-2 text-sm font-medium text-gray-600">
                            Tên khóa học:
                        </label>
                        <input
                            type="text"
                            id="edit-course-name"
                            name="courseName"
                            required
                            defaultValue={editingCourse?.name || ''}
                            className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Lập trình Web"
                        />
                    </div>
                    <div>
                        <label htmlFor="edit-course-max-students" className="block mb-2 text-sm font-medium text-gray-600">
                            Số học sinh tối đa:
                        </label>
                        <input
                            type="number"
                            id="edit-course-max-students"
                            name="maxStudents"
                            required
                            min="1"
                            defaultValue={editingCourse?.maxStudents || ''}
                            className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 50"
                        />
                    </div>

                    <div className="mt-4">
                        <label className="block mb-2 text-sm font-medium text-gray-600">
                            Quản lý giáo viên:
                        </label>
                        <div className="flex gap-2 mb-3">
                            <input
                                type="email"
                                value={teacherEmailInput}
                                onChange={(e) => setTeacherEmailInput(e.target.value)}
                                className="flex-grow p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Email giáo viên cần thêm"
                            />
                            <button
                                type="button"
                                onClick={handleAddTeacherToList}
                                disabled={addingTeacher}
                                className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                            >
                                {addingTeacher ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faPlusCircle} />}
                                Thêm giáo viên
                            </button>
                        </div>

                        <div className="flex gap-2 mb-3">
                            <input
                                type="email"
                                value={teacherEmailToDeleteInput}
                                onChange={(e) => setTeacherEmailToDeleteInput(e.target.value)}
                                className="flex-grow p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Email giáo viên cần xóa"
                            />
                            <button
                                type="button"
                                onClick={handleAddTeacherToDeleteList}
                                disabled={removingTeacher}
                                className="flex items-center gap-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                {removingTeacher ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faTrashCan} />}
                                Xóa giáo viên
                            </button>
                        </div>

                        <div className="bg-gray-100 p-3 rounded-lg max-h-40 overflow-y-auto border border-gray-200">
                            {allTeachersForDisplay.length === 0 ? (
                                <p className="text-sm text-gray-500 italic">Chưa có giáo viên nào.</p>
                            ) : (
                                <table className="min-w-full text-sm text-left text-gray-700">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-200">
                                    <tr>
                                        <th scope="col" className="py-2 px-3">Họ tên</th>
                                        <th scope="col" className="py-2 px-3 text-right">Trạng thái</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {allTeachersForDisplay.map((teacher, index) => (
                                        <tr key={teacher.id || index} className="bg-white border-b hover:bg-gray-50">
                                            <td className="py-2 px-3">{teacher.name || teacher.id}</td>
                                            <td className="py-2 px-3 text-right">
                                                {teacher.status === 'Thêm' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveAddedTeacher(teacher.id)}
                                                        className="text-red-500 hover:text-red-700"
                                                    >
                                                        <FontAwesomeIcon icon={faTimesCircle} /> Hủy thêm
                                                    </button>
                                                )}
                                                {teacher.status === 'Xóa' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancelDeleteTeacher(teacher.id)}
                                                        className="text-orange-500 hover:text-orange-700"
                                                    >
                                                        <FontAwesomeIcon icon={faTimesCircle} /> Hủy xóa
                                                    </button>
                                                )}
                                                {teacher.status === 'Giáo viên hiện tại' && (
                                                    <span className="text-green-600">
                                                            Giáo viên hiện tại
                                                        </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => { setEditModalOpen(false); setEditingCourse(null); setTeachersToAdd([]); setTeachersToDelete([]); }}
                            className="px-5 py-2 bg-gray-400 text-white font-medium rounded-lg hover:bg-gray-500 transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Cập nhật khóa học
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default CourseManagementPage;