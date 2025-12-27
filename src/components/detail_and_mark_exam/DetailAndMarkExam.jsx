import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getDetailAssignment, markExam } from '../../services/GetAllExamAndMark';

const TeacherMarkExam = ({  }) => {
  const examAttemptId = sessionStorage.getItem("examAttemptId");
  const teacherId = sessionStorage.getItem("teacherId");
  const studentName = sessionStorage.getItem("studentName");

  const [examData, setExamData] = useState(null);
  const [teacherComment, setTeacherComment] = useState("");
  const [scores, setScores] = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [loading, setLoading] = useState(true);

  // Sử dụng hook useNavigate để điều hướng
  const navigate = useNavigate();

  const questionTypeMap = {
    SINGLE_CHOICE: "Chọn một câu trả lời",
    MULTIPLE_CHOICE: "Chọn nhiều câu trả lời",
    ESSAY: "Tự luận",
    FILES: "Tải lên file bài làm",
  };

  // Key để lưu dữ liệu tạm thời
  const storageKey = `marking_data_${examAttemptId}_${teacherId}`;

  // Lưu dữ liệu vào sessionStorage
  const saveToStorage = (newScores, newFeedbacks, newComment) => {
    const dataToSave = {
      scores: newScores,
      feedbacks: newFeedbacks,
      teacherComment: newComment,
      timestamp: new Date().getTime() 
    };
    sessionStorage.setItem(storageKey, JSON.stringify(dataToSave));
  };

  // Lấy dữ liệu từ sessionStorage
  const loadFromStorage = () => {
    try {
      const savedData = sessionStorage.getItem(storageKey);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error("Lỗi khi đọc dữ liệu đã lưu:", error);
    }
    return null;
  };

  // Xóa dữ liệu tạm thời
  const clearStorage = () => {
    sessionStorage.removeItem(storageKey);
  };

  // Lấy dữ liệu bài làm
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getDetailAssignment(examAttemptId, teacherId);
        setExamData(res.data);
        
        // Khởi tạo state điểm và feedback
        const initialScores = {};
        const initialFeedbacks = {};
        res.data.detailQuestionAssignments.forEach((q) => {
          initialScores[q.questionId] = q.userScore ?? 0;
          initialFeedbacks[q.questionId] = "";
        });

        // Kiểm tra xem có dữ liệu đã lưu không
        const savedData = loadFromStorage();
        if (savedData) {
          // Merge dữ liệu đã lưu với dữ liệu mặc định
          const mergedScores = { ...initialScores, ...savedData.scores };
          const mergedFeedbacks = { ...initialFeedbacks, ...savedData.feedbacks };
          
          setScores(mergedScores);
          setFeedbacks(mergedFeedbacks);
          setTeacherComment(savedData.teacherComment || "");
          
          console.log("Đã khôi phục dữ liệu đã lưu");
        } else {
          setScores(initialScores);
          setFeedbacks(initialFeedbacks);
        }
      } catch (err) {
        console.error("Lỗi lấy dữ liệu bài làm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [examAttemptId, teacherId]);

  // Xử lý thay đổi điểm số
  const handleScoreChange = (questionId, value, max) => {
    let val = parseFloat(value);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > max) val = max;
    
    const newScores = { ...scores, [questionId]: val };
    setScores(newScores);
    
    // Lưu vào storage
    saveToStorage(newScores, feedbacks, teacherComment);
  };

  // Xử lý thay đổi feedback
  const handleFeedbackChange = (questionId, value) => {
    const newFeedbacks = { ...feedbacks, [questionId]: value };
    setFeedbacks(newFeedbacks);
    
    // Lưu vào storage
    saveToStorage(scores, newFeedbacks, teacherComment);
  };

  // Xử lý thay đổi comment chung
  const handleCommentChange = (value) => {
    setTeacherComment(value);
    
    // Lưu vào storage
    saveToStorage(scores, feedbacks, value);
  };

  // Xử lý submit
  const handleSubmit = async () => {
    if (!examData) return;
    
    const payload = {
      teacherId: teacherId,
      studentId: examData.studentId,
      examId: examData.examId,
      markedQuestions: examData.detailQuestionAssignments.map((q) => ({
        questionId: q.questionId,
        score: parseFloat(scores[q.questionId]),
        teacherFeedback: feedbacks[q.questionId],
      })),
      teacherComment: teacherComment,
    };
    
    try {
      const res = await markExam(payload);
      
      // Xóa dữ liệu tạm thời sau khi lưu thành công
      clearStorage();
      
      // Chuyển hướng về trang danh sách bài làm sau khi chấm thành công
      navigate('/get_all_exam');
    } catch (err) {
      console.error("Lỗi chấm bài:", err);
    }
  };

  if (loading) {
    return <div className="p-4 text-center">Đang tải dữ liệu...</div>;
  }

  if (!examData) {
    return <div className="p-4 text-center text-red-500">Không có dữ liệu</div>;
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-center mb-6">Chấm bài thi của {studentName}</h1>
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <h2 className="text-xl font-semibold">{examData.examTitle}</h2>
        <p>{examData.examDescription}</p>
      </div>

      {examData.detailQuestionAssignments.map((question, index) => {
        const questionTypeText = examData.detailQuestionAssignments[index].questionTitle
          ? examData.detailQuestionAssignments[index].questionTitle
          : questionTypeMap[question.questionType] || question.questionType;

        let studentAnswerHtml = null;
        if (
          question.questionType === "SINGLE_CHOICE" ||
          question.questionType === "MULTIPLE_CHOICE"
        ) {
          // Tìm các câu trả lời đúng
          const correctChoices = question.choiceAnswers.filter(choice => choice.correct);
          const studentChoices = question.userChoicesAnswers || [];
          
          // Kiểm tra xem học sinh có trả lời sai không
          const hasIncorrectAnswer = studentChoices.some(sc => 
            !question.choiceAnswers.find(ca => ca.content === sc.content)?.correct
          );
          const hasCorrectAnswer = studentChoices.some(sc => 
            question.choiceAnswers.find(ca => ca.content === sc.content)?.correct
          );

          studentAnswerHtml = (
            <div>
              {question.choiceAnswers.map((choice, idx) => {
                const isStudentChoice = studentChoices.some(
                  (uc) => uc.content === choice.content
                );
                const isCorrect = choice.correct;
                
                let statusClass = "";
                let statusIcon = "";
                
                if (isStudentChoice) {
                  if (isCorrect) {
                    statusClass = "bg-green-100 border border-green-300";
                    statusIcon = "✅";
                  } else {
                    statusClass = "bg-red-100 border border-red-300";
                    statusIcon = "❌";
                  }
                } else if (isCorrect && hasIncorrectAnswer) {
                  // Hiển thị câu trả lời đúng khi học sinh chọn sai
                  statusClass = "bg-green-50 border border-green-200 border-dashed";
                  statusIcon = "Đáp án đúng";
                }

                return (
                  <div
                    key={`${question.questionId}-${idx}`}
                    className={`p-2 rounded mb-1 ${statusClass}`}
                  >
                    <div className="flex justify-between items-center">
                      <span>{choice.content}</span>
                      {statusIcon && (
                        <span className="text-sm font-medium">
                          {statusIcon}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {/* Hiển thị tóm tắt kết quả */}
              <div className="mt-3 p-3 bg-gray-50 rounded border-l-4 border-blue-400">
                <div className="text-sm text-gray-700">
                  <strong>Kết quả:</strong>
                  {hasCorrectAnswer && !hasIncorrectAnswer ? (
                    <span className="text-green-600 ml-2">Trả lời chính xác</span>
                  ) : hasCorrectAnswer && hasIncorrectAnswer ? (
                    <span className="text-yellow-600 ml-2">Trả lời đúng một phần</span>
                  ) : (
                    <span className="text-red-600 ml-2">Trả lời sai</span>
                  )}
                </div>
                {correctChoices.length > 0 && (hasIncorrectAnswer || !hasCorrectAnswer) && (
                  <div className="text-sm text-gray-700 mt-1">
                    <strong>Đáp án đúng:</strong> {correctChoices.map(c => c.content).join(', ')}
                  </div>
                )}
              </div>
            </div>
          );
        } else if (question.questionType === "ESSAY") {
          studentAnswerHtml = (
            <p className="text-gray-700">{question.questionAnswerContent}</p>
          );
        } else if (question.questionType === "FILES") {
          studentAnswerHtml = (
              <div className="mt-1">
                <p className="font-medium text-gray-700 mb-1">Danh sách file bài làm:</p>
                {question.answerFileUrls && question.answerFileUrls.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1">
                      {question.answerFileUrls.map((url, fileIndex) => (
                          <li key={fileIndex}>
                            <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 underline hover:text-blue-800 break-all"
                            >
                              {/* Hiển thị tên file hoặc số thứ tự */}
                              Xem file bài làm {fileIndex + 1}
                            </a>
                          </li>
                      ))}
                    </ul>
                ) : (
                    <span className="text-gray-500 italic">Học sinh không tải lên file nào.</span>
                )}
              </div>
          );
        }

        return (
          <div
            key={question.questionId}
            className="border border-gray-300 rounded-lg p-4 mb-6 bg-gray-50"
          >
            <div className="flex justify-between items-center mb-3">
              <div className="font-semibold text-lg text-blue-600">
                Câu {index + 1}: {questionTypeText}
              </div>
              <div className="text-gray-500">
                Điểm tối đa: {question.questionScore}
              </div>
            </div>
            <p className="mb-3">{question.questionDescription}</p>
            <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
              <h4 className="font-semibold mb-2">Bài làm của học sinh:</h4>
              {studentAnswerHtml}
            </div>
            <div className="mt-4 border-t border-dashed pt-3">
              <label className="block font-semibold mb-1">
                Điểm số:
              </label>
              <input
                type="number"
                min="0"
                max={question.questionScore}
                step="0.1"
                value={scores[question.questionId]}
                onChange={(e) =>
                  handleScoreChange(
                    question.questionId,
                    e.target.value,
                    question.questionScore
                  )
                }
                className="w-full p-2 border border-gray-300 rounded mb-3"
              />
              <label className="block font-semibold mb-1">Feedback:</label>
              <textarea
                rows="3"
                value={feedbacks[question.questionId]}
                onChange={(e) =>
                  handleFeedbackChange(question.questionId, e.target.value)
                }
                className="w-full p-2 border border-gray-300 rounded"
              />
            </div>
          </div>
        );
      })}

      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <label className="block font-semibold mb-2">
          Bình luận chung của giáo viên:
        </label>
        <textarea
          rows="4"
          value={teacherComment}
          onChange={(e) => handleCommentChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        />
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-3 bg-green-600 text-white rounded-lg text-lg font-semibold hover:bg-green-700"
      >
        Lưu điểm
      </button>
    </div>
  );
};

export default TeacherMarkExam;