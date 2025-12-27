import React, { useState, useEffect } from 'react';
import { getAllExamAssignments } from '../../services/GetAllExamAndMark';
import { useNavigate } from 'react-router-dom';

const ExamStatusDisplay = ({ status }) => {
    let statusText = '';
    let statusClass = '';

    switch (status) {
        case 'IN_PROGRESS':
            statusText = 'Đang làm';
            statusClass = 'bg-[#17a2b8] text-white';
            break;
        case 'SUBMITTED':
            statusText = 'Chưa chấm';
            statusClass = 'bg-[#ffc107] text-[#343a40]';
            break;
        case 'GRADED':
            statusText = 'Đã chấm';
            statusClass = 'bg-[#28a745] text-white';
            break;
        default:
            statusText = 'Không rõ';
            statusClass = 'bg-gray-400 text-white';
            break;
    }

    return (
        <span className={`font-bold px-2.5 py-1 rounded-full text-sm whitespace-nowrap ${statusClass}`}>
            {statusText}
        </span>
    );
};

const GradeExamContent = ({ assignments, onAssignmentClick }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredAssignments = assignments.filter(assignment =>
        assignment.studentName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <h1 className="text-3xl font-bold text-gray-800 text-center mb-5">Danh sách bài làm của học sinh</h1>
            <div className="mb-5">
                <input
                    type="text"
                    id="searchBox"
                    placeholder="Tìm kiếm theo tên học sinh..."
                    className="w-full p-2.5 text-base border border-gray-300 rounded-md box-border"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <div className="border border-gray-300 rounded-lg overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-[2fr_1fr_1fr] gap-2.5 bg-gray-200">
                    <div className="font-bold text-gray-700 p-4 flex items-center text-left">Tên học sinh</div>
                    <div className="font-bold text-gray-700 p-4 flex items-center justify-center">Trạng thái</div>
                    <div className="font-bold text-gray-700 p-4 flex items-center justify-end">Điểm</div>
                </div>
                
                {/* Body */}
                {filteredAssignments.map((assignment, index) => {
                    const isClickable = assignment.status === 'SUBMITTED' || assignment.status === 'GRADED';
                    const displayedScore = assignment.status === 'GRADED' && assignment.score !== null ? assignment.score : '_';
                    
                    const handleRowClick = () => {
                        if (isClickable) {
                            // console.log('Row clicked for:', assignment.studentName, 'with ID:', assignment.examAttemptId);
                            onAssignmentClick(assignment.examAttemptId, assignment.studentName);
                        }
                    };
                    
                    return (
                        <div
                            key={assignment.examAttemptId || `assignment-${index}`}
                            className={`grid grid-cols-[2fr_1fr_1fr] gap-2.5 border-t border-gray-200 transition-colors duration-200 ${
                                isClickable ? 'cursor-pointer hover:bg-blue-50' : 'cursor-default'
                            }`}
                            onClick={handleRowClick}
                        >
                            <div className="p-4 flex items-center font-bold">
                                {assignment.studentName}
                            </div>
                            <div className="p-4 flex items-center justify-center">
                                <ExamStatusDisplay status={assignment.status} />
                            </div>
                            <div className="p-4 flex items-center justify-end">
                                <span className="text-lg font-bold text-blue-600">
                                    {displayedScore}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

const StatisticsContent = ({ assignments }) => {
    const scores = assignments.filter(a => a.status === 'GRADED' && a.score !== null).map(a => a.score);
    const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
    const interval = maxScore > 0 ? maxScore / 4 : 0;

    const scoreDistribution = {
        '0 - <25%': scores.filter(s => s >= 0 && s < interval).length,
        '25% - <50%': scores.filter(s => s >= interval && s < interval * 2).length,
        '50% - <75%': scores.filter(s => s >= interval * 2 && s < interval * 3).length,
        '75% - 100%': scores.filter(s => s >= interval * 3 && s <= maxScore).length,
    };
    
    const totalMarked = scores.length;
    const avgScore = totalMarked > 0 ? (scores.reduce((sum, score) => sum + score, 0) / totalMarked).toFixed(2) : 0;
    const maxStudents = Math.max(...Object.values(scoreDistribution));
    const yAxisLabels = Array.from({ length: maxStudents + 1 }, (_, i) => i);
    
    // Tạo nhãn cho các khoảng điểm
    const getRangeLabels = () => {
        if (maxScore === 0) return ['0', '0', '0', '0'];
        const range1 = `0 tới ${(interval).toFixed(2)}`;
        const range2 = `${(interval).toFixed(2)} tới ${(interval * 2).toFixed(2)}`;
        const range3 = `${(interval * 2).toFixed(2)} tới ${(interval * 3).toFixed(2)}`;
        const range4 = `${(interval * 3).toFixed(2)} tới ${maxScore}`;
        return [range1, range2, range3, range4];
    };
    
    const rangeLabels = getRangeLabels();

    return (
        <>
            <h1 className="text-3xl font-bold text-gray-800 text-center mb-5">Thống kê kết quả bài thi</h1>
            <p className="mb-2">
                <strong className="font-semibold">Điểm trung bình của lớp:</strong> {avgScore}
            </p>
            <p className="mb-4">
                <strong className="font-semibold">Số bài đã chấm:</strong> {totalMarked}/{assignments.length}
            </p>
            <h3 className="text-xl font-semibold mb-2">Phân phối điểm số:</h3>
            <div className="space-y-1 mb-6">
                <p>Điểm {rangeLabels[0]}: {scoreDistribution['0 - <25%']} học sinh</p>
                <p>Điểm {rangeLabels[1]}: {scoreDistribution['25% - <50%']} học sinh</p>
                <p>Điểm {rangeLabels[2]}: {scoreDistribution['50% - <75%']} học sinh</p>
                <p>Điểm {rangeLabels[3]}: {scoreDistribution['75% - 100%']} học sinh</p>
            </div>
            
            <div className="flex items-end pt-5 relative">
                <div className="flex flex-col-reverse justify-between h-[250px] w-[30px] text-right border-r-2 border-gray-400 pr-1.5 text-sm text-gray-600">
                    {yAxisLabels.map(label => <span key={label}>{label}</span>)}
                </div>
                <div className="flex justify-between items-end h-[250px] flex-grow pl-2.5 relative">
                    {Object.entries(scoreDistribution).map(([range, count], index) => {
                        const height = maxStudents > 0 ? (count / maxStudents) * 100 : 0;
                        return (
                            <div
                                key={range}
                                className="w-[20%] bg-blue-600 mx-1 relative text-center text-white font-bold flex flex-col justify-end items-center rounded-t-md transition-all duration-500"
                                style={{ height: `${height}%` }}
                            >
                                <span className="absolute bottom-[-25px] text-sm text-gray-600 whitespace-nowrap">{rangeLabels[index]}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export const TeacherDashboard = () => {
    const [activeLink, setActiveLink] = useState('gradeExam');
    const [assignments, setAssignments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const teacherId = sessionStorage.getItem('teacherId');
    const examId = sessionStorage.getItem('examId');
    // const teacherId = 'ffa008c0-cb8f-445a-b3f9-896f5f3b1b89'
    // const examId = 'bb0091a6-2e8a-4a2f-8375-784f3389d751'

    const fetchAssignments = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getAllExamAssignments(teacherId, examId);
            // console.log('API Response:', response.data.studentAssignments);
            
            // Kiểm tra từng assignment có examAttemptId không
            // response.data.studentAssignments.forEach((assignment, index) => {
            //     console.log(`Assignment ${index}:`, {
            //         studentName: assignment.studentName,
            //         examAttemptId: assignment.examAttemptId,
            //         status: assignment.status
            //     });
            // });
            
            setAssignments(response.data.studentAssignments);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAssignmentClick = (examAttemptId, studentName) => {
        // console.log('handleAssignmentClick called with:', examAttemptId);
        if (!examAttemptId) {
            console.error('examAttemptId is undefined or null');
            return;
        }
        sessionStorage.setItem("examAttemptId", examAttemptId);
        sessionStorage.setItem("teacherId", teacherId);
        sessionStorage.setItem("studentName", studentName);
        // console.log('Navigating to /mark with examAttemptId:', examAttemptId);
        navigate(`/mark`);
    };

    useEffect(() => {
        fetchAssignments();
    }, []);

    const renderContent = () => {
        if (isLoading) {
            return <div className="text-center text-lg p-10">Đang tải dữ liệu...</div>;
        }
        if (error) {
            return <div className="text-center text-lg p-10 text-red-600">Đã xảy ra lỗi: {error}</div>;
        }
        switch (activeLink) {
            case 'gradeExam':
                return <GradeExamContent assignments={assignments} onAssignmentClick={handleAssignmentClick} />;
            case 'statistics':
                return <StatisticsContent assignments={assignments} />;
            default:
                return null;
        }
    };

    return (
        <div className="font-sans m-0 flex bg-[#f0f2f5] min-h-screen">
            <div className="w-[250px] bg-white text-gray-800 p-5 shadow-lg flex flex-col border-r border-gray-300">
                <ul className="list-none p-0 mt-5">
                    <li>
                        <a
                            href="#"
                            onClick={() => setActiveLink('gradeExam')}
                            className={`block p-3.5 rounded-md transition-all duration-200 text-lg relative ${
                                activeLink === 'gradeExam' ? 'bg-[#e2f4ff] text-blue-600 font-bold before:content-[""] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-blue-600 before:rounded-l-md' : 'text-gray-600 hover:bg-[#f0f2f5] hover:text-blue-600'
                            }`}
                        >
                            Chấm bài thi
                        </a>
                    </li>
                    <li className="mt-1.5">
                        <a
                            href="#"
                            onClick={() => setActiveLink('statistics')}
                            className={`block p-3.5 rounded-md transition-all duration-200 text-lg relative ${
                                activeLink === 'statistics' ? 'bg-[#e2f4ff] text-blue-600 font-bold before:content-[""] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:bg-blue-600 before:rounded-l-md' : 'text-gray-600 hover:bg-[#f0f2f5] hover:text-blue-600'
                            }`}
                        >
                            Thống kê
                        </a>
                    </li>
                </ul>
            </div>

            <div className="flex-grow p-5 overflow-y-auto">
                <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;