import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest } from "../api/auth";

const AuthContext = createContext(null);
const ROLE_CLAIM = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

function decodeJwt(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = part.padEnd(Math.ceil(part.length / 4) * 4, "=");
    return JSON.parse(decodeURIComponent(
      atob(padded).split("").map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`).join("")
    ));
  } catch {
    return {};
  }
}

function roleFrom(user, claims) {
  return user?.rol || user?.role || claims.role || claims.rol || claims[ROLE_CLAIM] || "";
}

function readSession() {
  const token = sessionStorage.getItem("finca_token");
  if (!token) return null;
  const claims = decodeJwt(token);
  if (claims.exp && claims.exp * 1000 <= Date.now()) {
    sessionStorage.removeItem("finca_token");
    sessionStorage.removeItem("finca_user");
    return null;
  }
  let user = {};
  try { user = JSON.parse(sessionStorage.getItem("finca_user") || "{}"); } catch { user = {}; }
  return { token, claims, user, role: roleFrom(user, claims) };
}

function findToken(data) {
  const candidates = [
    data?.token, data?.accessToken, data?.access_token, data?.jwt,
    data?.valorRetorno?.token, data?.valorRetorno?.accessToken,
    data?.data?.token, data?.data?.accessToken,
  ];
  return candidates.find((value) => typeof value === "string" && value.length > 20) || "";
}

function findUser(data) {
  return data?.usuario || data?.user || data?.valorRetorno?.usuario ||
    data?.valorRetorno?.user || data?.data?.usuario || data?.data?.user || {};
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    const expireSession = () => setSession(null);
    window.addEventListener("finca:unauthorized", expireSession);
    return () => window.removeEventListener("finca:unauthorized", expireSession);
  }, []);

  const login = async (correo, password) => {
    const data = await loginRequest(correo, password);
    const token = findToken(data);
    if (!token) {
      throw new Error(data?.mensaje || data?.message ||
        "La API respondió, pero no encontramos el token en la respuesta. Hay que revisar su estructura.");
    }
    const claims = decodeJwt(token);
    if (claims.exp && claims.exp * 1000 <= Date.now()) {
      throw new Error("La API devolvió un token vencido. Contacta a quien administra el backend.");
    }
    const user = findUser(data);
    const next = { token, user, claims, role: roleFrom(user, claims) };
    sessionStorage.setItem("finca_token", token);
    sessionStorage.setItem("finca_user", JSON.stringify(user));
    setSession(next);
    return next;
  };

  const logout = () => {
    sessionStorage.removeItem("finca_token");
    sessionStorage.removeItem("finca_user");
    setSession(null);
  };

  const value = useMemo(() => ({ session, login, logout }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  return context;
}
