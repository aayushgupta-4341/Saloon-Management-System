import axios from "axios";

// While developing this is "/api" (Vite sends it to the backend).
// After deploying, set VITE_API_URL to your backend link.
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

// Photos are saved by the backend, so their links need the backend address
const SERVER_URL = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

const api = axios.create({ baseURL: API_URL });

// Send the login token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

// Gets a message that can be shown to the user
export function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.response) return "Something went wrong";
  return "Mobile not connected to internet";
}

// Uploaded photos start with "/uploads", sample photos are full internet links
export function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("//") || path.startsWith("data:")) return path;
  // Files in Vite's public folder must be served by the frontend, not the API.
  if (path.startsWith("/images/")) return path;
  // User uploads are stored by Express and must use the backend origin.
  if (path.startsWith("/uploads/")) return SERVER_URL + path;
  return path.startsWith("/") ? path : "/" + path;
}

export default api;
