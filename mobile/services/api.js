import axios from "axios";
import * as SecureStore from "expo-secure-store";

const BASE_URL = "http://192.168.1.3:3000/api";

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
};

export const lessonsAPI = {
  getAll: () => api.get("/lessons"),
  getOne: (id) => api.get(`/lessons/${id}`),
  create: (data) => api.post("/lessons", data),
  delete: (id) => api.delete(`/lessons/${id}`),
  uploadPhoto: (id, formData) =>
    api.post(`/lessons/${id}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getQuiz: (id) => api.get(`/lessons/${id}/quiz`),
  submitQuiz: (id, data) => api.post(`/lessons/${id}/quiz/result`, data),
};

export const adminAPI = {
  getUsers: () => api.get("/admin/users"),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  getStats: () => api.get("/admin/stats"),
};

export default api;
