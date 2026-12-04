import api from "./axios";

const loginPath = import.meta.env.VITE_AUTH_LOGIN_PATH || "/Auth/login";
const userField = import.meta.env.VITE_AUTH_USER_FIELD || "correo";
const passwordField = import.meta.env.VITE_AUTH_PASSWORD_FIELD || "password";

export async function loginRequest(correo, password) {
  const body = { [userField]: correo, [passwordField]: password };
  const response = await api.post(loginPath, body);
  return response.data;
}
