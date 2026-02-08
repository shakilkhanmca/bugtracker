import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    console.log("Interceptor - User from localStorage:", user);
    if (user && user.token) {
      console.log("Interceptor - Attaching token:", user.token);
      config.headers["Authorization"] = "Bearer " + user.token;
    } else {
      console.log("Interceptor - No token found");
    }
    return config;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      console.log("Interceptor - 401 Unauthorized. Logging out...");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
