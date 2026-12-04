import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (event) => {
    event.preventDefault();
    setError("");
    setCargando(true);
    try {
      await login(correo.trim(), password);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.mensaje || err.response?.data?.message;
      setError(message || (status === 404
        ? "No se encontró la ruta de login configurada. Hay que confirmar el endpoint de la API."
        : status === 401
          ? "Usuario o contraseña incorrectos, o formato de credenciales distinto al esperado."
          : err.message || "No fue posible iniciar sesión."));
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-icon" aria-hidden="true">🐄</div>
        <p className="eyebrow">FINCA GANADERA</p>
        <h1>Bienvenido</h1>
        <p className="login-subtitle">Ingresa con tu cuenta para continuar</p>
        <form onSubmit={enviar} className="login-form">
          <label htmlFor="correo">Correo electrónico</label>
          <input id="correo" type="email" autoComplete="username" value={correo}
            onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@ejemplo.com" required />
          <label htmlFor="password">Contraseña</label>
          <input id="password" type="password" autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña" required />
          {error && <div className="login-error" role="alert">{error}</div>}
          <button className="login-submit" type="submit" disabled={cargando}>
            {cargando ? "Verificando..." : "Iniciar sesión"}
          </button>
        </form>
        <p className="login-footnote">Acceso exclusivo para usuarios autorizados.</p>
      </section>
    </main>
  );
}
