// src/services/Document.js
import documentRequest from "../services/documentRequest";

const API_BASE = "http://localhost:8080/api/v1/document";

// Upload document
export const uploadDocument = async ({
  file,
  partId,
  teacherId,
  description,
}) => {
  const formData = new FormData();

  formData.append("file", file);
  const jsonString = JSON.stringify({ partId, teacherId, description });
  const jsonBlob = new Blob([jsonString], { type: "application/json" });
  formData.append("request", jsonBlob);

  console.log("(Document.js) FormData entries:", formData);
  for (let pair of formData.entries()) {
    console.log(pair[0], pair[1]);
  }

  console.log("file.type:", file.type);
  console.log("request.type:", jsonBlob.type);

  const res = await documentRequest.post(`${API_BASE}/upload`, formData);
  return res.data;
};

// Update document
export const updateDocument = async ({
  documentId,
  teacherId,
  description,
}) => {
  const res = await documentRequest.put(`${API_BASE}/update`, {
    documentId,
    teacherId,
    description,
  });
  return res.data;
};

// Delete document
export const deleteDocument = async (documentId, teacherId) => {
  console.log("Id của doc", documentId);
  console.log("Id teacher", teacherId);
  const res = await documentRequest.delete(
    `${API_BASE}/${documentId}/${teacherId}`
  );
  return res;
};
