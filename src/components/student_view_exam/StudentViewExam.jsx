import React, { useState, useEffect, use } from 'react';
import { getExamResult } from '../../services/GetStudentExam';
import { useNavigate } from 'react-router-dom';

const questionTypeMap = {
  SINGLE_CHOICE: 'Chọn một câu trả lời',
  MULTIPLE_CHOICE: 'Chọn nhiều câu trả lời',
  ESSAY: 'Tự luận',
  FILES: 'Tải lên file bài làm',
};

const StudentViewExam = () => {
  const studentId = sessionStorage.getItem('studentId')
  const examId = sessionStorage.getItem('examId')
  const courseName = sessionStorage.getItem('courseName')
  // console.log("CourseName:", courseName)
  // const studentId = '43cbcc45-0961-445a-8161-1cd32f60362c';
  // const examId = 'bb0091a6-2e8a-4a2f-8375-784f3389d751';
  const [examData, setExamData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await getExamResult(studentId, examId);
        setExamData(response.data);
      } catch (err) {
        setError('Không thể tải kết quả bài thi.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleGoBack = () => {
    // window.history.back(); // This will navigate the user to the previous page
    navigate(`/part_manage/${courseName}`);
  };

  // Hàm phân tích kết quả câu trả lời trắc nghiệm
  const analyzeChoiceAnswers = (answers) => {
    const selectedAnswers = answers.filter(answer => answer.selected);
    const correctAnswers = answers.filter(answer => answer.correct);
    const selectedCorrectAnswers = answers.filter(answer => answer.selected && answer.correct);
    const selectedWrongAnswers = answers.filter(answer => answer.selected && !answer.correct);
    
    const hasCorrectSelection = selectedCorrectAnswers.length > 0;
    const hasWrongSelection = selectedWrongAnswers.length > 0;
    const allCorrectSelected = selectedCorrectAnswers.length === correctAnswers.length;
    const onlyCorrectSelected = hasCorrectSelection && !hasWrongSelection;
    
    let resultStatus = "";
    let resultClass = "";
    
    if (allCorrectSelected && onlyCorrectSelected) {
      resultStatus = "Chính xác";
      resultClass = "text-green-600 bg-green-50";
    } else if (hasCorrectSelection && !hasWrongSelection) {
      resultStatus = "Đúng một phần";
      resultClass = "text-yellow-600 bg-yellow-50";
    } else if (hasCorrectSelection && hasWrongSelection) {
      resultStatus = "Đúng một phần, có chọn sai";
      resultClass = "text-orange-600 bg-orange-50";
    } else {
      resultStatus = "Sai";
      resultClass = "text-red-600 bg-red-50";
    }
    
    return {
      selectedAnswers,
      correctAnswers,
      selectedCorrectAnswers,
      selectedWrongAnswers,
      resultStatus,
      resultClass,
      hasWrongAnswer: hasWrongSelection || !hasCorrectSelection
    };
  };

  if (isLoading) {
    return <div className="p-4 text-center text-lg">Đang tải kết quả bài thi...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-lg text-red-500">{error}</div>;
  }

  if (!examData) {
    return <div className="p-4 text-center text-lg">Không có dữ liệu bài thi.</div>;
  }

  const totalMaxScore = examData.questions.reduce((sum, q) => sum + q.score, 0);

  return (
    <div className="font-sans bg-[#f0f2f5] p-5 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-5">Kết quả bài thi</h1>

        {/* Thông tin chung về bài thi */}
        <div className="bg-[#e9ecef] p-4 rounded-lg mb-6">
          <h2 className="text-2xl font-semibold mb-2">{examData.title}</h2>
          <p className="text-gray-700">{examData.description}</p>
          <p className="mt-3 text-lg font-bold">
            Điểm tổng kết: {examData.finalScore !== null ? `${examData.finalScore} / ${totalMaxScore}` : 'Chưa chấm'}
          </p>
        </div>

        {/* Danh sách câu hỏi và bài làm */}
        {examData.questions.map((question, index) => {
          const questionTypeText = examData.questions[index].title
            ? examData.questions[index].title
            : questionTypeMap[question.questionType] || question.questionType;

          return (
            <div
              key={index}
              className="border border-gray-300 rounded-lg p-5 mb-5 bg-gray-50"
            >
              {/* Header câu hỏi */}
              <div className="flex justify-between items-center mb-4">
                <div className="text-xl font-bold text-blue-600 flex-grow">
                  Câu {index + 1}: {questionTypeText}
                </div>
                <div className="text-gray-500 font-semibold">
                  Điểm tối đa: {question.score}
                </div>
              </div>

              {/* Mô tả câu hỏi */}
              <p className="text-gray-700 mb-4">{question.description}</p>

              {/* Bài làm của học sinh */}
              <div className="bg-blue-100 border-l-4 border-blue-400 p-4 rounded-md mt-4">
                <h4 className="font-semibold text-lg mb-2">Bài làm của học sinh:</h4>
                {question.questionType === 'SINGLE_CHOICE' || question.questionType === 'MULTIPLE_CHOICE' ? (
                  <div>
                    {/* Phân tích kết quả */}
                    {(() => {
                      const analysis = analyzeChoiceAnswers(question.answers);
                      
                      return (
                        <div>
                          {/* Hiển thị từng lựa chọn */}
                          {question.answers.map((answer, answerIndex) => {
                            const isStudentChoice = answer.selected;
                            const isCorrect = answer.correct;
                            
                            let statusClass = "";
                            let statusIcon = "";
                            
                            if (isStudentChoice) {
                              if (isCorrect) {
                                statusClass = 'bg-green-200 border border-green-400';
                                statusIcon = '✅';
                              } else {
                                statusClass = 'bg-red-200 border border-red-400';
                                statusIcon = '❌';
                              }
                            } else if (isCorrect && analysis.hasWrongAnswer) {
                              // Hiển thị đáp án đúng khi học sinh chọn sai hoặc thiếu
                              statusClass = 'bg-green-50 border border-green-300 border-dashed';
                              statusIcon = '🔍';
                            }
                            
                            return (
                              <div
                                key={answerIndex}
                                className={`p-3 rounded mb-2 ${statusClass}`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className="flex-grow">{answer.content}</span>
                                  {statusIcon && (
                                    <span className="ml-2 text-sm font-medium">
                                      {statusIcon === '🔍' ? (
                                        <span className="text-green-600 font-semibold">
                                          Đáp án đúng
                                        </span>
                                      ) : (
                                        statusIcon
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          
                          {/* Hiển thị tóm tắt kết quả */}
                          <div className={`mt-4 p-3 rounded-lg border-l-4 ${
                            analysis.resultClass.includes('green') ? 'border-green-400' :
                            analysis.resultClass.includes('yellow') ? 'border-yellow-400' :
                            analysis.resultClass.includes('orange') ? 'border-orange-400' :
                            'border-red-400'
                          } ${analysis.resultClass}`}>
                            <div className="font-semibold mb-2">
                              Kết quả: <span className={analysis.resultClass.split(' ')[0]}>{analysis.resultStatus}</span>
                            </div>
                            
                            {/* Hiển thị chi tiết nếu có lỗi */}
                            {analysis.hasWrongAnswer && (
                              <div className="text-sm space-y-1">
                                {analysis.selectedWrongAnswers.length > 0 && (
                                  <div>
                                    <span className="font-medium text-red-600">❌ Đã chọn sai:</span>{' '}
                                    <span className="text-gray-700">
                                      {analysis.selectedWrongAnswers.map(a => a.content).join(', ')}
                                    </span>
                                  </div>
                                )}
                                
                                {analysis.correctAnswers.length !== analysis.selectedCorrectAnswers.length && (
                                  <div>
                                    <span className="font-medium text-green-600">✅ Đáp án đúng:</span>{' '}
                                    <span className="text-gray-700">
                                      {analysis.correctAnswers.map(a => a.content).join(', ')}
                                    </span>
                                  </div>
                                )}
                                
                                {analysis.selectedCorrectAnswers.length > 0 && analysis.selectedWrongAnswers.length === 0 && analysis.selectedCorrectAnswers.length < analysis.correctAnswers.length && (
                                  <div>
                                    <span className="font-medium text-yellow-600">⚠️ Còn thiếu:</span>{' '}
                                    <span className="text-gray-700">
                                      {analysis.correctAnswers
                                        .filter(correct => !analysis.selectedCorrectAnswers.some(selected => selected.content === correct.content))
                                        .map(a => a.content).join(', ')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : question.questionType === 'ESSAY' ? (
                  <p className="text-gray-700">{question.content}</p>
                ) : question.questionType === 'FILES' ? (
                  <p>
                    File bài làm:{' '}
                    <a
                      href={question.fileUrls[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline"
                    >
                      Xem file
                    </a>
                  </p>
                ) : null}
              </div>

              {/* Phần feedback của giáo viên */}
              {question.studentScore !== null && (
                <div className="mt-5 border-t border-dashed pt-4">
                  <div className="text-lg font-bold text-green-600 mb-2">
                    Điểm của bạn: {question.studentScore} / {question.score}
                  </div>
                  {question.teacherFeedback && question.teacherFeedback.trim() !== '' && (
                    <>
                      <label className="block font-semibold mb-1">Feedback của giáo viên:</label>
                      <div className="bg-gray-200 p-3 rounded-md whitespace-pre-wrap">
                        {question.teacherFeedback}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Bình luận chung của giáo viên */}
        {examData.teacherComment && examData.teacherComment.trim() !== '' && (
          <div className="bg-[#e9ecef] p-4 rounded-lg mt-6">
            <h3 className="text-lg font-semibold mb-2">Bình luận của giáo viên:</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{examData.teacherComment}</p>
          </div>
        )}
        
        {/* Nút "Hoàn thành xem điểm" được thêm vào đây */}
        <div className="flex justify-center mt-6">
          <button
            onClick={handleGoBack}
            className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
          >
            Hoàn thành xem điểm
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentViewExam;