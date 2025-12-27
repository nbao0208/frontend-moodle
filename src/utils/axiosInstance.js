import axios from "axios";
import { WEB_BASE_URL } from "../shared/constants/constants";

// src/utils/axiosInstance.js - Thêm vào line 4-5
const instance = axios.create({
  baseURL: WEB_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

instance.interceptors.request.use((config) => {
  const accessToken = sessionStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  // Nếu là FormData => để axios tự set multipart/form-data + boundary
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          sessionStorage.getItem("refreshToken")
      ) {
        originalRequest._retry = true;

        const refreshToken = sessionStorage.getItem("refreshToken");
        const expiredToken = sessionStorage.getItem("accessToken");

        try {
          const res = await axios.post(`${WEB_BASE_URL}/auth/refresh`, {
            expiredToken,
            refreshToken,
          });

          const {
            accessToken: newToken,
            refreshToken: newRefresh,
            userId,
          } = res.data;

          sessionStorage.setItem("accessToken", newToken);
          sessionStorage.setItem("refreshToken", newRefresh);
          sessionStorage.setItem("userId", userId);

          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          sessionStorage.clear();
          window.location.href = "/login";
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
);

export default instance;
