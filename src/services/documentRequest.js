import axios from "axios";
import { WEB_BASE_URL } from "../shared/constants/constants";

const documentRequest = axios.create({
  baseURL: WEB_BASE_URL,
});

// Gắn token nếu có
documentRequest.interceptors.request.use((config) => {
  const accessToken = sessionStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export default documentRequest;
