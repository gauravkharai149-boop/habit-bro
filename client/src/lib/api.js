import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 15000
});

api.interceptors.request.use((config) => {
  let auth = null;
  try {
    const raw = localStorage.getItem("habit_buddy_auth");
    auth = raw ? JSON.parse(raw) : null;
  } catch {
    auth = null;
  }
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

export default api;
