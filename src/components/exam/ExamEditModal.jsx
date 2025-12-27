// src/components/exam/ExamEditModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { FaTimes, FaTrash, FaPlus, FaSave } from "react-icons/fa";
import { updateExam } from "../../services/Exam";
import { getUserId } from "../../utils/auth";

const QUESTION_TYPES = [
  { value: "SINGLE_CHOICE", label: "Trắc nghiệm đơn" },
  { value: "MULTIPLE_CHOICE", label: "Trắc nghiệm nhiều đáp án" },
  { value: "ESSAY", label: "Tự luận" },
  { value: "FILES", label: "Nộp file" },
];

const makeNewQuestion = () => ({
  $isNew: true,
  questionId: undefined,
  title: "",
  description: "",
  questionType: "SINGLE_CHOICE",
  score: 1,
  answers: [],
});

// Hàm check đáp án đã bị xóa
const isAnswerDeleted = (item) => {
  if (!item) return false;
  // { key, value: {...} }
  if (typeof item === "object" && "key" in item && "value" in item) {
    const v = item.value || {};
    return !!(v.isDeleted ?? v.is_deleted ?? v.deleted);
  }
  // { "<uuid>": {...} }
  if (typeof item === "object" && !("content" in item) && !("value" in item)) {
    const key = Object.keys(item)[0];
    const val = item[key] || {};
    return !!(val.isDeleted ?? val.is_deleted ?? val.deleted);
  }
  // phẳng
  return !!(item.isDeleted ?? item.is_deleted ?? item.deleted);
};

const normalizeViewAnswers = (raw = []) =>
  raw
    .filter((item) => !isAnswerDeleted(item))
    .map((item, i) => {
      // ✅ FIX: Xử lý format mới từ viewExam API
      if (
        item &&
        typeof item === "object" &&
        "key" in item &&
        "value" in item
      ) {
        const val = item.value || {};
        return {
          id: item.key,
          content: val.content ?? "",
          correct: !!val.correct,
        };
      }

      // Format cũ: { "<uuid>": { content, correct } }
      if (
        item &&
        typeof item === "object" &&
        !("content" in item) &&
        !("key" in item) &&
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

      // Format phẳng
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

const normalizeExam = (exam) => {
  const q = (exam.questions || []).map((it) => {
    const questionId = it.questionId || it.id;
    const rawAnswers = it.answers ?? it.choiceAnswers ?? [];
    const validAnswers = rawAnswers.filter((a) => !isAnswerDeleted(a));

    const answers = validAnswers.map((a) => {
      // { key, value }
      if (a && typeof a === "object" && "key" in a && "value" in a) {
        return {
          answerId: a.key,
          content: a.value?.content ?? "",
          correct: !!a.value?.correct,
        };
      }
      // { "<uuid>": {...} }
      if (a && typeof a === "object" && !("content" in a) && !("value" in a)) {
        const k = Object.keys(a)[0];
        const v = a[k] || {};
        return { answerId: k, content: v.content ?? "", correct: !!v.correct };
      }
      // phẳng
      return {
        answerId: a.answerId || a.id || a.key,
        content:
          a.content ??
          a?.value?.content ??
          a?.text ??
          a?.label ??
          a?.answer ??
          "",
        correct: !!(a.correct ?? a?.value?.correct),
      };
    });

    return {
      $isNew: !questionId,
      questionId,
      title: it.title || "",
      description: it.description || "",
      questionType: it.questionType || "SINGLE_CHOICE",
      score: it.score ?? 1,
      answers,
    };
  });

  return {
    examId: exam.examId || exam.id,
    title: exam.title || "",
    description: exam.description || "",
    beginDate: exam.beginDate || new Date().toISOString().slice(0, 10),
    endDate: exam.endDate || new Date().toISOString().slice(0, 10),
    timeLimit: exam.timeLimit ?? 0,
    totalScore:
      exam.totalScore ?? q.reduce((s, x) => s + Number(x.score || 0), 0),
    published: exam.published ?? true,
    questions: q,
  };
};

export default function ExamEditModal({ open, onClose, exam, onSaved }) {
  const teacherId = getUserId();
  const [state, setState] = useState(() => normalizeExam(exam || {}));
  const [originalAnswerIdsByQuestion, setOriginalAnswerIdsByQuestion] =
    useState({});

  // Track deletions
  const [deletedQuestionIds, setDeletedQuestionIds] = useState([]);
  const [deletedAnswerIdsByQuestion, setDeletedAnswerIdsByQuestion] = useState(
    {}
  );

  useEffect(() => {
    if (exam) {
      const normalized = normalizeExam(exam);
      setState(normalized);
      setDeletedQuestionIds([]);
      setDeletedAnswerIdsByQuestion({});

      // Snapshot original answer IDs (chỉ những cái chưa bị xóa)
      const map = {};
      (normalized.questions || []).forEach((q) => {
        if (q.questionId) {
          map[q.questionId] = (q.answers || [])
            .map((a) => a.answerId)
            .filter(Boolean);
        }
      });
      setOriginalAnswerIdsByQuestion(map);
    }
  }, [exam]);

  const totalScore = useMemo(
    () =>
      (state.questions || []).reduce(
        (sum, q) => sum + (Number.isFinite(+q.score) ? +q.score : 0),
        0
      ),
    [state.questions]
  );

  const addQuestion = () =>
    setState((prev) => ({
      ...prev,
      questions: [...(prev.questions || []), makeNewQuestion()],
    }));

  const removeQuestion = (idx) => {
    setState((prev) => {
      const q = prev.questions[idx];
      if (q.questionId) {
        setDeletedQuestionIds((d) =>
          d.includes(q.questionId) ? d : [...d, q.questionId]
        );
      }
      const next = [...prev.questions];
      next.splice(idx, 1);
      return { ...prev, questions: next };
    });
  };

  const patchQuestion = (idx, patch) =>
    setState((prev) => {
      const next = [...prev.questions];
      const q = { ...next[idx] };

      if (patch.questionType && patch.questionType !== q.questionType) {
        const notChoice = !["SINGLE_CHOICE", "MULTIPLE_CHOICE"].includes(
          patch.questionType
        );

        if (notChoice && q.questionId) {
          const ids = (q.answers || []).map((a) => a.answerId).filter(Boolean);
          setDeletedAnswerIdsByQuestion((map) => ({
            ...map,
            [q.questionId]: Array.from(
              new Set([...(map[q.questionId] || []), ...ids])
            ),
          }));
        }
        if (notChoice) q.answers = [];
      }

      next[idx] = { ...q, ...patch };
      return { ...prev, questions: next };
    });

  const addAnswer = (qIdx) =>
    setState((prev) => {
      const next = [...prev.questions];
      const q = { ...next[qIdx] };
      q.answers = [
        ...(q.answers || []),
        { answerId: undefined, content: "", correct: false },
      ];
      next[qIdx] = q;
      return { ...prev, questions: next };
    });

  // ✅ FIX: Cải thiện logic xóa đáp án
  const removeAnswer = (qIdx, aIdx) =>
    setState((prev) => {
      const next = [...prev.questions];
      const q = { ...next[qIdx] };
      const ans = q.answers[aIdx];

      // Nếu là đáp án có ID (từ DB), thêm vào danh sách xóa
      if (ans?.answerId && q.questionId) {
        setDeletedAnswerIdsByQuestion((map) => {
          const key = q.questionId;
          const old = map[key] || [];
          const arr = old.includes(ans.answerId) ? old : [...old, ans.answerId];
          return { ...map, [key]: arr };
        });
      }

      // ✅ Loại bỏ ngay khỏi UI
      q.answers = q.answers.filter((_, i) => i !== aIdx);
      next[qIdx] = q;
      return { ...prev, questions: next };
    });

  const patchAnswer = (qIdx, aIdx, patch) =>
    setState((prev) => {
      const next = [...prev.questions];
      const q = { ...next[qIdx] };
      const ans = { ...(q.answers[aIdx] || {}), ...patch };
      q.answers = q.answers.map((a, i) => (i === aIdx ? ans : a));
      next[qIdx] = q;
      return { ...prev, questions: next };
    });

  const setSingleCorrect = (qIdx, aIdx) =>
    setState((prev) => {
      const next = [...prev.questions];
      const q = { ...next[qIdx] };
      q.answers = (q.answers || []).map((a, i) => ({
        ...a,
        correct: i === aIdx,
      }));
      next[qIdx] = q;
      return { ...prev, questions: next };
    });

  const validate = () => {
    const errs = [];
    if (!state.title.trim()) errs.push("Thiếu tiêu đề bài kiểm tra.");
    if (new Date(state.beginDate) > new Date(state.endDate))
      errs.push("Ngày bắt đầu > ngày kết thúc.");
    (state.questions || []).forEach((q, i) => {
      if (!q.title.trim()) errs.push(`Câu hỏi #${i + 1} thiếu tiêu đề.`);
      if (!(+q.score > 0)) errs.push(`Câu hỏi #${i + 1} điểm phải > 0.`);
      if (
        q.questionType === "SINGLE_CHOICE" ||
        q.questionType === "MULTIPLE_CHOICE"
      ) {
        const choices = q.answers || [];
        if (choices.length < 2) errs.push(`Câu hỏi #${i + 1} cần ≥ 2 đáp án.`);
        const numCorrect = choices.filter((c) => !!c.correct).length;
        if (q.questionType === "SINGLE_CHOICE" && numCorrect !== 1)
          errs.push(`Câu hỏi #${i + 1} (đơn) phải có đúng 1 đáp án đúng.`);
        if (q.questionType === "MULTIPLE_CHOICE" && numCorrect < 1)
          errs.push(`Câu hỏi #${i + 1} (nhiều) cần ít nhất 1 đáp án đúng.`);
      }
    });
    if (!teacherId) errs.push("Thiếu teacherId.");
    return errs;
  };

  const buildPayload = () => {
    const addQuestions = [];
    const modifiedQuestions = [];

    // ✅ FIX: Lấy original answer IDs từ exam gốc, xử lý format mới
    const originalAnswerIdsMap = {};
    (exam?.questions ?? []).forEach((it) => {
      const qid = it.questionId || it.id;
      const rawAnswers = it.answers ?? it.choiceAnswers ?? [];
      const valid = rawAnswers.filter((a) => !isAnswerDeleted(a));
      originalAnswerIdsMap[qid] = valid
        .map((a) => {
          if (a && typeof a === "object" && "key" in a) return a.key; // { key, value }
          if (
            a &&
            typeof a === "object" &&
            !("content" in a) &&
            !("value" in a)
          ) {
            // { "<uuid>": {...} }
            return Object.keys(a)[0];
          }
          return a.answerId || a.id || a.key;
        })
        .filter(Boolean);
    });

    (state.questions || []).forEach((q) => {
      const base = {
        questionId: q.questionId,
        title: q.title.trim(),
        description: q.description?.trim() || "",
        questionType: q.questionType,
        score: Number(q.score) || 0,
      };

      const answers = (q.answers || []).map((a) => ({
        answerId: a.answerId,
        content: (a.content || "").trim(),
        correct: !!a.correct,
      }));

      if (q.$isNew) {
        const { questionId, ...baseNoId } = base;
        addQuestions.push({
          ...baseNoId,
          choiceAnswers: answers.map((a) => ({
            content: a.content,
            correct: a.correct,
          })),
        });
      } else {
        const currentIds = answers.map((a) => a.answerId).filter(Boolean);
        const origIds =
          originalAnswerIdsByQuestion[q.questionId] ||
          originalAnswerIdsMap[q.questionId] ||
          [];

        // ID có ở bản gốc nhưng không còn trong UI → phải xóa
        const missingIds = origIds.filter((id) => !currentIds.includes(id));

        const deletedAnswerIds = [
          ...(deletedAnswerIdsByQuestion[q.questionId] || []),
          ...missingIds,
        ];

        const addAnswers = answers
          .filter((a) => !a.answerId)
          .map((a) => ({ content: a.content, correct: a.correct }));

        const modifiedAnswers = answers
          .filter((a) => !!a.answerId)
          .map((a) => ({
            answerId: a.answerId,
            content: a.content,
            correct: a.correct,
          }));

        modifiedQuestions.push({
          ...base,
          deletedAnswerIds,
          addAnswers,
          modifiedAnswers,
        });
      }
    });

    return {
      examId: state.examId,
      teacherId,
      title: state.title.trim(),
      description: state.description?.trim() || "",
      beginDate: state.beginDate,
      endDate: state.endDate,
      timeLimit: Number(state.timeLimit) || 0,
      totalScore: Number(totalScore) || 0,
      deletedQuestionIds,
      addQuestions,
      modifiedQuestions,
      published: !!state.published,
    };
  };

  const onSubmit = async () => {
    const errs = validate();
    if (errs.length) {
      alert("Vui lòng kiểm tra lại:\n- " + errs.join("\n- "));
      return;
    }
    const payload = buildPayload();

    try {
      console.log("UPDATE PAYLOAD >>>", payload);
      const res = await updateExam(payload);
      console.log("[UPDATE_EXAM] response từ BE:", res.data);
      console.log(
        "[UPDATE_EXAM] response pretty:",
        JSON.stringify(res?.data ?? res, null, 2)
      );
      alert("Cập nhật bài kiểm tra thành công!");
      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error("Update exam error:", err?.response || err);
      const msg = err?.response?.data?.message || "Cập nhật thất bại.";
      alert(msg);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">Chỉnh sửa bài kiểm tra</h3>
            <p className="text-sm text-gray-500">Tổng điểm: {totalScore}</p>
          </div>
          <button className="p-2 rounded hover:bg-gray-100" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-6">
          {/* General */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Tiêu đề *</label>
              <input
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={state.title}
                onChange={(e) =>
                  setState((s) => ({ ...s, title: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Bắt đầu *</label>
                <input
                  type="date"
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  value={state.beginDate}
                  onChange={(e) =>
                    setState((s) => ({ ...s, beginDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Kết thúc *</label>
                <input
                  type="date"
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  value={state.endDate}
                  onChange={(e) =>
                    setState((s) => ({ ...s, endDate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Thời gian (phút)</label>
              <input
                type="number"
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={state.timeLimit}
                onChange={(e) =>
                  setState((s) => ({ ...s, timeLimit: e.target.value }))
                }
              />
            </div>
            <div className="flex items-center gap-2 mt-6">
              <input
                type="checkbox"
                id="pub"
                checked={!!state.published}
                onChange={(e) =>
                  setState((s) => ({ ...s, published: e.target.checked }))
                }
              />
              <label htmlFor="pub" className="text-sm">
                Công bố (Published)
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium">Mô tả</label>
              <textarea
                rows={3}
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={state.description}
                onChange={(e) =>
                  setState((s) => ({ ...s, description: e.target.value }))
                }
              />
            </div>
          </section>

          {/* Questions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-800">
                Câu hỏi ({state.questions?.length || 0})
              </h4>
              <button
                className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
                onClick={addQuestion}
              >
                <FaPlus className="inline mr-1" /> Thêm câu hỏi
              </button>
            </div>

            {(state.questions || []).map((q, idx) => {
              const isChoice =
                q.questionType === "SINGLE_CHOICE" ||
                q.questionType === "MULTIPLE_CHOICE";
              return (
                <div
                  key={idx}
                  className="border rounded-xl p-3 bg-gray-50 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Câu hỏi #{idx + 1} {!q.$isNew && "(cũ)"}
                    </div>
                    <button
                      className="text-red-600 text-sm hover:underline"
                      onClick={() => removeQuestion(idx)}
                    >
                      <FaTrash className="inline mr-1" /> Xóa
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-7">
                      <label className="text-sm font-medium">Tiêu đề *</label>
                      <input
                        className="mt-1 w-full border rounded-lg px-3 py-2"
                        value={q.title}
                        onChange={(e) =>
                          patchQuestion(idx, { title: e.target.value })
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-sm font-medium">Loại *</label>
                      <select
                        className="mt-1 w-full border rounded-lg px-3 py-2"
                        value={q.questionType}
                        onChange={(e) =>
                          patchQuestion(idx, {
                            questionType: e.target.value,
                            answers:
                              e.target.value === "SINGLE_CHOICE" ||
                              e.target.value === "MULTIPLE_CHOICE"
                                ? q.answers?.length
                                  ? q.answers
                                  : [
                                      {
                                        answerId: undefined,
                                        content: "",
                                        correct: false,
                                      },
                                      {
                                        answerId: undefined,
                                        content: "",
                                        correct: false,
                                      },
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
                        className="mt-1 w-full border rounded-lg px-3 py-2"
                        value={q.score}
                        onChange={(e) =>
                          patchQuestion(idx, { score: e.target.value })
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
                        patchQuestion(idx, { description: e.target.value })
                      }
                    />
                  </div>

                  {isChoice && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Đáp án</span>
                        <button
                          className="text-sm px-2 py-1 rounded bg-gray-200 hover:bg-gray-300"
                          onClick={() => addAnswer(idx)}
                        >
                          Thêm đáp án
                        </button>
                      </div>

                      {(q.answers || []).map((a, j) => (
                        <div
                          key={j}
                          className="grid grid-cols-12 gap-2 items-center"
                        >
                          <div className="col-span-9">
                            <input
                              className="w-full border rounded-lg px-3 py-2"
                              value={a.content}
                              onChange={(e) =>
                                patchAnswer(idx, j, { content: e.target.value })
                              }
                              placeholder={`Nội dung đáp án #${j + 1}`}
                            />
                          </div>
                          <div className="col-span-2 flex items-center gap-2">
                            {q.questionType === "SINGLE_CHOICE" ? (
                              <input
                                type="radio"
                                name={`q${idx}-single`}
                                checked={!!a.correct}
                                onChange={() => setSingleCorrect(idx, j)}
                              />
                            ) : (
                              <input
                                type="checkbox"
                                checked={!!a.correct}
                                onChange={(e) =>
                                  patchAnswer(idx, j, {
                                    correct: e.target.checked,
                                  })
                                }
                              />
                            )}
                            <span className="text-xs text-gray-600">Đúng</span>
                          </div>
                          <div className="col-span-1 flex justify-end">
                            <button
                              className="p-2 rounded hover:bg-gray-200"
                              onClick={() => removeAnswer(idx, j)}
                              title="Xóa đáp án"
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
        <div className="p-4 border-t flex items-center justify-end gap-2">
          <button className="px-4 py-2 rounded-md border" onClick={onClose}>
            Hủy
          </button>
          <button
            className="px-4 py-2 rounded-md bg-green-600 text-white hover:bg-green-700"
            onClick={onSubmit}
          >
            <FaSave className="inline mr-2" /> Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
}
