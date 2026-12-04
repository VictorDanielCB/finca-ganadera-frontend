import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://apifincaganadera.runasp.net/api",
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("finca_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si la API rechaza el token por falta de autenticación o expiración,
// se limpia la sesión y se avisa al contexto de React.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && sessionStorage.getItem("finca_token")) {
      sessionStorage.removeItem("finca_token");
      sessionStorage.removeItem("finca_user");
      window.dispatchEvent(new Event("finca:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
