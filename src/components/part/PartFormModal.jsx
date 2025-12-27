// src/components/part/PartFormModal.jsx
import React, { useState } from "react";

const PartFormModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = () => {
    if (name.trim().length === 0 || name.length > 50) {
      alert("Tên phần phải từ 1–50 ký tự");
      return;
    }
    if (desc.length > 500) {
      alert("Mô tả quá dài (tối đa 500 ký tự)");
      return;
    }

    onCreate({ name, description: desc });
    setName("");
    setDesc("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold text-center mb-4">
          Create new part
        </h2>
        <div className="mb-4">
          <label className="block font-medium">Name</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2 mt-1"
            placeholder="Nhập vào tên phần (từ 0-50 ký tự)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Description</label>
          <textarea
            className="w-full border rounded px-3 py-2 mt-1"
            placeholder="Nhập vào mô tả cho phần (từ 0-500 ký tự) (không bắt buộc)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={4}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="bg-red-400 text-white px-4 py-2 rounded"
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            className="bg-green-500 text-white px-4 py-2 rounded"
            onClick={handleSubmit}
          >
            Tạo mới
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartFormModal;
