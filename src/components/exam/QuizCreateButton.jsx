// src/components/quiz/QuizCreateButton.jsx
import React, { useMemo, useState } from "react";
import { createExam } from "../../services/Exam";
import { getUserId, isTeacher } from "../../utils/auth";
import {
  FaPlus,
  FaTimes,
  FaTrash,
  FaCheck,
  FaExclamationTriangle,
} from "react-icons/fa";

const QUESTION_TYPES = [
  { value: "SINGLE_CHOICE", label: "Trắc nghiệm đơn" },
  { value: "MULTIPLE_CHOICE", label: "Trắc nghiệm nhiều đáp án" },
  { value: "ESSAY", label: "Tự luận" },
  { value: "FILES", label: "Nộp file" },
];

const emptyQuestion = () => ({
  title: "",
  description: "",
  questionType: "SINGLE_CHOICE",
  score: 1,
  choiceAnswers: [
    { content: "", correct: false },
    { content: "", correct: false },
  ],
});

function Guard({ show, children }) {
  if (!show) return null;
  return children;
}

export default function QuizCreateButton({
  partId,
  onCreated, // optional callback sau khi tạo thành công
  defaultOpen = false,
  buttonClassName = "bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-md text-sm flex items-center gap-2",
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const todayISO = new Date().toISOString().slice(0, 10);
  const [beginDate, setBeginDate] = useState(todayISO);
  const [endDate, setEndDate] = useState(todayISO);

  const [timeLimit, setTimeLimit] = useState(60); // phút
  const [published, setPublished] = useState(true);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [homework, setHomework] = useState(false);

  const totalScore = useMemo(
    () =>
      questions.reduce(
        (sum, q) => sum + (Number.isFinite(+q.score) ? +q.score : 0),
        0
      ),
    [questions]
  );

  const teacherId = getUserId();
  const canSee = isTeacher(); // chỉ GV thấy nút

  const addQuestion = () => setQuestions((prev) => [...prev, emptyQuestion()]);

  const removeQuestion = (idx) =>
    setQuestions((prev) => prev.filter((_, i) => i !== idx));

  const updateQuestion = (idx, patch) =>
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );

  const addChoice = (qIdx) =>
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              choiceAnswers: [
                ...(q.choiceAnswers || []),
                { content: "", correct: false },
              ],
            }
          : q
      )
    );

  const removeChoice = (qIdx, cIdx) =>
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              choiceAnswers: (q.choiceAnswers || []).filter(
                (_, j) => j !== cIdx
              ),
            }
          : q
      )
    );

  const updateChoice = (qIdx, cIdx, patch) =>
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              choiceAnswers: (q.choiceAnswers || []).map((c, j) =>
                j === cIdx ? { ...c, ...patch } : c
              ),
            }
          : q
      )
    );

  const setSingleCorrect = (qIdx, cIdx) =>
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              choiceAnswers: (q.choiceAnswers || []).map((c, j) => ({
                ...c,
                correct: j === cIdx,
              })),
            }
          : q
      )
    );

  // ——— Validation ———
  const errors = useMemo(() => {
    const errs = [];
    if (!title.trim()) errs.push("Tiêu đề bài kiểm tra là bắt buộc.");
    if (new Date(beginDate) > new Date(endDate))
      errs.push("Ngày bắt đầu không được sau ngày kết thúc.");
    if (!questions.length) errs.push("Cần ít nhất 1 câu hỏi.");

    questions.forEach((q, idx) => {
      if (!q.title.trim()) errs.push(`Câu hỏi #${idx + 1}: thiếu tiêu đề.`);
      if (!q.questionType)
        errs.push(`Câu hỏi #${idx + 1}: thiếu loại câu hỏi.`);
      if (!(+q.score > 0)) errs.push(`Câu hỏi #${idx + 1}: điểm phải > 0.`);

      if (
        q.questionType === "SINGLE_CHOICE" ||
        q.questionType === "MULTIPLE_CHOICE"
      ) {
        const choices = q.choiceAnswers || [];
        if (choices.length < 2)
          errs.push(`Câu hỏi #${idx + 1}: cần ít nhất 2 lựa chọn.`);
        const numCorrect = choices.filter((c) => !!c.correct).length;
        if (q.questionType === "SINGLE_CHOICE" && numCorrect !== 1)
          errs.push(
            `Câu hỏi #${
              idx + 1
            }: dạng trắc nghiệm đơn phải có đúng 1 đáp án đúng.`
          );
        if (q.questionType === "MULTIPLE_CHOICE" && numCorrect < 1)
          errs.push(
            `Câu hỏi #${idx + 1}: dạng nhiều đáp án cần ≥ 1 đáp án đúng.`
          );
        choices.forEach((c, j) => {
          if (!c.content.trim())
            errs.push(
              `Câu hỏi #${idx + 1} - Lựa chọn #${j + 1}: nội dung trống.`
            );
        });
      }
    });
    if (!teacherId) errs.push("Thiếu thông tin giáo viên (teacherId).");

    return errs;
  }, [title, beginDate, endDate, questions, teacherId]);

  const handleSubmit = async () => {
    if (errors.length) {
      alert("Vui lòng kiểm tra lại:\n- " + errors.join("\n- "));
      return;
    }

    const payload = {
      partId,
      teacherId,
      title: title.trim(),
      description: description.trim(),
      beginDate,
      endDate,
      timeLimit: Number(timeLimit) || 0,
      published: !!published,
      homework: !!homework,
      totalScore: Number(totalScore) || 0,
      questions: questions.map((q) => ({
        title: q.title.trim(),
        description: q.description?.trim() || "",
        questionType: q.questionType,
        score: Number(q.score) || 0,
        choiceAnswers:
          q.questionType === "SINGLE_CHOICE" ||
          q.questionType === "MULTIPLE_CHOICE"
            ? (q.choiceAnswers || []).map((c) => ({
                content: c.content.trim(),
                correct: !!c.correct,
              }))
            : [],
      })),
    };

    try {
      setSubmitting(true);
      await createExam(payload);
      alert("Tạo bài kiểm tra thành công!");
      setOpen(false);
      // reset form
      setTitle("");
      setDescription("");
      setBeginDate(todayISO);
      setEndDate(todayISO);
      setTimeLimit(60);
      setPublished(true);
      setHomework(false);
      setQuestions([emptyQuestion()]);

      onCreated && onCreated(payload);
    } catch (err) {
      console.error("Create quiz error:", err?.response || err);
      const msg =
        err?.response?.data?.message ||
        "Tạo bài kiểm tra thất bại. Vui lòng thử lại.";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!canSee) return null;

  return (
    <>
      <button className={buttonClassName} onClick={() => setOpen(true)}>
        <FaPlus /> Tạo bài kiểm tra
      </button>

      <Guard show={open}>
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Tạo bài kiểm tra cho phần học
                </h2>
                <p className="text-sm text-gray-500">
                  Tổng điểm hiện tại: <b>{totalScore}</b>
                </p>
              </div>
              <button
                className="p-2 rounded hover:bg-gray-100"
                onClick={() => setOpen(false)}
              >
                <FaTimes />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-6">
              {/* Thông tin chung */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tiêu đề *</label>
                  <input
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Bài kiểm tra giữa kỳ"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Bắt đầu *</label>
                    <input
                      type="date"
                      className="mt-1 w-full border rounded-lg px-3 py-2"
                      value={beginDate}
                      onChange={(e) => setBeginDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Kết thúc *</label>
                    <input
                      type="date"
                      className="mt-1 w-full border rounded-lg px-3 py-2"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">
                    Thời gian (phút)
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 mt-6">
                  <input
                    id="published"
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                  />
                  <label htmlFor="published" className="text-sm">
                    Công bố (Published)
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="homework" // <--- INPUT MỚI
                    type="checkbox"
                    checked={homework}
                    onChange={(e) => setHomework(e.target.checked)}
                  />
                  <label htmlFor="homework" className="text-sm">
                    Bài tập về nhà (Homework)
                  </label>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Mô tả</label>
                  <textarea
                    rows={3}
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả nội dung bài kiểm tra"
                  />
                </div>
              </section>

              {/* Cảnh báo/Errors */}
              {errors.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-lg text-sm flex gap-2">
                  <FaExclamationTriangle className="mt-1" />
                  <div>
                    <b>Lưu ý:</b>
                    <ul className="list-disc ml-6">
                      {errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Danh sách câu hỏi */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">
                    Câu hỏi ({questions.length})
                  </h3>
                  <button
                    className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
                    onClick={addQuestion}
                  >
                    Thêm câu hỏi
                  </button>
                </div>

                {questions.map((q, idx) => {
                  const isChoice =
                    q.questionType === "SINGLE_CHOICE" ||
                    q.questionType === "MULTIPLE_CHOICE";

                  return (
                    <div
                      key={idx}
                      className="border rounded-xl p-4 bg-gray-50 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          Câu hỏi #{idx + 1}
                        </div>
                        <button
                          className="text-red-600 text-sm hover:underline"
                          onClick={() => removeQuestion(idx)}
                        >
                          <FaTrash className="inline mr-1" />
                          Xóa
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="md:col-span-7">
                          <label className="text-sm font-medium">
                            Tiêu đề *
                          </label>
                          <input
                            className="mt-1 w-full border rounded-lg px-3 py-2"
                            value={q.title}
                            onChange={(e) =>
                              updateQuestion(idx, { title: e.target.value })
                            }
                            placeholder="VD: Các thuộc tính nào sau đây là của phương thức Waterfall"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="text-sm font-medium">
                            Loại câu hỏi *
                          </label>
                          <select
                            className="mt-1 w-full border rounded-lg px-3 py-2"
                            value={q.questionType}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                questionType: e.target.value,
                                // reset choices hợp lý khi đổi loại
                                choiceAnswers:
                                  e.target.value === "SINGLE_CHOICE" ||
                                  e.target.value === "MULTIPLE_CHOICE"
                                    ? q.choiceAnswers?.length
                                      ? q.choiceAnswers
                                      : [
                                          { content: "", correct: false },
                                          { content: "", correct: false },
                                        ]
                                    : [],
                              })
                            }
                          >
                            {QUESTION_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-sm font-medium">Điểm *</label>
                          <input
                            type="number"
                            min={0}
                            className="mt-1 w-full border rounded-lg px-3 py-2"
                            value={q.score}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                score: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Mô tả</label>
                        <textarea
                          rows={2}
                          className="mt-1 w-full border rounded-lg px-3 py-2"
                          value={q.description}
                          onChange={(e) =>
                            updateQuestion(idx, { description: e.target.value })
                          }
                          placeholder="Mô tả thêm cho câu hỏi (tuỳ chọn)"
                        />
                      </div>

                      {/* Lựa chọn cho câu hỏi trắc nghiệm */}
                      {isChoice && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              Lựa chọn
                            </span>
                            <button
                              className="text-sm px-2 py-1 rounded bg-gray-200 hover:bg-gray-300"
                              onClick={() => addChoice(idx)}
                            >
                              Thêm lựa chọn
                            </button>
                          </div>

                          {(q.choiceAnswers || []).map((c, j) => (
                            <div
                              key={j}
                              className="grid grid-cols-12 gap-2 items-center"
                            >
                              <div className="col-span-9">
                                <input
                                  className="w-full border rounded-lg px-3 py-2"
                                  value={c.content}
                                  onChange={(e) =>
                                    updateChoice(idx, j, {
                                      content: e.target.value,
                                    })
                                  }
                                  placeholder={`Nội dung lựa chọn #${j + 1}`}
                                />
                              </div>
                              <div className="col-span-2 flex items-center gap-2">
                                {q.questionType === "SINGLE_CHOICE" ? (
                                  <input
                                    type="radio"
                                    name={`q${idx}-single`}
                                    checked={!!c.correct}
                                    onChange={() => setSingleCorrect(idx, j)}
                                  />
                                ) : (
                                  <input
                                    type="checkbox"
                                    checked={!!c.correct}
                                    onChange={(e) =>
                                      updateChoice(idx, j, {
                                        correct: e.target.checked,
                                      })
                                    }
                                  />
                                )}
                                <span className="text-xs text-gray-600">
                                  Đúng
                                </span>
                              </div>
                              <div className="col-span-1 flex justify-end">
                                <button
                                  className="p-2 rounded hover:bg-gray-200"
                                  onClick={() => removeChoice(idx, j)}
                                  title="Xóa lựa chọn"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </div>

            {/* Footer */}
            <div className="p-5 border-t flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Tổng điểm: <b>{totalScore}</b>
              </div>
              <div className="flex gap-2">
                <button
                  className="px-4 py-2 rounded-md border"
                  onClick={() => setOpen(false)}
                  disabled={submitting}
                >
                  Hủy
                </button>
                <button
                  className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    "Đang lưu..."
                  ) : (
                    <>
                      <FaCheck className="inline mr-2" /> Lưu bài kiểm tra
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Guard>
    </>
  );
}
