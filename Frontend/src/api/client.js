import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("flashmart_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap { success, message, data } and normalize errors to a plain message string.
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.message ||
      "Something went wrong. Please try again.";
    return Promise.reject({ message, status: err.response?.status, details: err.response?.data?.details });
  }
);

export default api;
