
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getBovinos, crearBovino, actualizarBovino, eliminarBovino,
} from "../api/bovinos";

const vacio = {
  idFinca: 1, idPotreroActual: "", codigoInterno: "", codigoDio: "",
  sexo: "Hembra", raza: "", fechaNacimiento: "", idMadre: "", idPadre: "",
  fechaIngreso: "", estado: "Activo", destinoProductivo: "Reproduccion",
};

const num = (v) => (v === "" || v === null ? null : Number(v));
const fecha = (v) => (v ? v.slice(0, 10) : "");

const CLAVE_ELIMINADOS = "bovinosEliminados";

const obtenerEliminados = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_ELIMINADOS) || "[]");
  } catch {
    return [];
  }
};

export default function Bovinos() {
  const { session, logout } = useAuth();
  const roleText = session?.role || "Sin rol identificado";
  const roleNormalized = String(roleText).toLowerCase();
  const puedeAdministrar = roleNormalized.includes("admin");

  const [lista, setLista] = useState([]);
  const [eliminados, setEliminados] = useState(obtenerEliminados);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const datos = await getBovinos();
      const ocultos = obtenerEliminados();

      setLista(
        datos.filter((b) => !ocultos.includes(Number(b.idBovino)))
      );
    } catch (err) {
      if (err.response?.status === 403) {
        setMensaje("No tienes permisos para consultar los bovinos (403).");
      } else if (err.response?.status === 401) {
        setMensaje("La sesión venció o no es válida. Inicia sesión nuevamente.");
      } else {
        setMensaje("No se pudo cargar la lista");
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const cambiar = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();

    const datos = {
      ...form,
      idFinca: num(form.idFinca),
      idPotreroActual: num(form.idPotreroActual),
      idMadre: num(form.idMadre),
      idPadre: num(form.idPadre),
      fechaNacimiento: form.fechaNacimiento || null,
      fechaIngreso: form.fechaIngreso || null,
    };

    try {
      if (editandoId) {
        await actualizarBovino(editandoId, {
          ...datos,
          idBovino: editandoId,
        });
        setMensaje("Bovino actualizado");
      } else {
        await crearBovino(datos);
        setMensaje("Bovino creado");
      }

      cancelar();
      cargar();
    } catch (err) {
      setMensaje(
        err.response?.status === 403
          ? "No tienes permisos para realizar esta operación (403)."
          : err.response?.data?.mensaje || "Error al guardar"
      );
    }
  };

  const editar = (b) => {
    setEditandoId(b.idBovino);

    setForm({
      idFinca: b.idFinca,
      idPotreroActual: b.idPotreroActual ?? "",
      codigoInterno: b.codigoInterno,
      codigoDio: b.codigoDio ?? "",
      sexo: b.sexo,
      raza: b.raza ?? "",
      fechaNacimiento: fecha(b.fechaNacimiento),
      idMadre: b.idMadre ?? "",
      idPadre: b.idPadre ?? "",
      fechaIngreso: fecha(b.fechaIngreso),
      estado: b.estado,
      destinoProductivo: b.destinoProductivo ?? "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelar = () => {
    setEditandoId(null);
    setForm(vacio);
  };

  const borrar = async (id) => {
    if (!confirm("¿Eliminar este bovino?")) return;

    try {
      await eliminarBovino(id);

      const nuevosEliminados = [
        ...obtenerEliminados(),
        Number(id),
      ];

      const unicos = [...new Set(nuevosEliminados)];

      localStorage.setItem(
        CLAVE_ELIMINADOS,
        JSON.stringify(unicos)
      );

      setEliminados(unicos);

      setLista((anterior) =>
        anterior.filter((b) => Number(b.idBovino) !== Number(id))
      );

      setMensaje("Bovino eliminado correctamente");
    } catch (err) {
      setMensaje(
        err.response?.status === 403
          ? "No tienes permisos para eliminar este bovino (403)."
          : err.response?.data?.mensaje || "No se pudo eliminar"
      );
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <header className="app-header">
        <div>
          <p className="eyebrow">FINCA GANADERA</p>
          <h1>🐄 Bovinos</h1>
          <p className="session-label">
            Sesión: {session?.user?.nombre || session?.user?.usuario || "Usuario"} · Rol: {roleText}
          </p>
        </div>

        <button type="button" className="logout-button" onClick={logout}>
          Cerrar sesión
        </button>
      </header>

      {mensaje && <p><strong>{mensaje}</strong></p>}

      {puedeAdministrar && (
        <form
          onSubmit={guardar}
          style={{
            display: "grid",
            gap: 8,
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            marginBottom: 24,
          }}
        >
          <input name="codigoInterno" placeholder="Código interno" value={form.codigoInterno} onChange={cambiar} required />
          <input name="codigoDio" placeholder="Código DIIO" value={form.codigoDio} onChange={cambiar} />

          <select name="sexo" value={form.sexo} onChange={cambiar}>
            <option>Hembra</option>
            <option>Macho</option>
          </select>

          <input name="raza" placeholder="Raza" value={form.raza} onChange={cambiar} />
          <input name="idFinca" type="number" placeholder="ID Finca" value={form.idFinca} onChange={cambiar} required />
          <input name="idPotreroActual" type="number" placeholder="ID Potrero" value={form.idPotreroActual} onChange={cambiar} />
          <input name="idMadre" type="number" placeholder="ID Madre" value={form.idMadre} onChange={cambiar} />
          <input name="idPadre" type="number" placeholder="ID Padre" value={form.idPadre} onChange={cambiar} />

          <label>
            Nacimiento
            <input name="fechaNacimiento" type="date" value={form.fechaNacimiento} onChange={cambiar} />
          </label>

          <label>
            Ingreso
            <input name="fechaIngreso" type="date" value={form.fechaIngreso} onChange={cambiar} />
          </label>

          <select name="estado" value={form.estado} onChange={cambiar}>
            <option>Activo</option>
            <option>Inactivo</option>
          </select>

          <input name="destinoProductivo" placeholder="Destino productivo" value={form.destinoProductivo} onChange={cambiar} />

          <div>
            <button type="submit">{editandoId ? "Actualizar" : "Crear"}</button>
            {editandoId && (
              <button type="button" onClick={cancelar}>Cancelar</button>
            )}
          </div>
        </form>
      )}

      {!puedeAdministrar && (
        <p className="role-notice">
          Estás ingresando con un perfil de consulta. Las acciones de creación,
          edición y eliminación se mantienen ocultas hasta confirmar los permisos del rol.
        </p>
      )}

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Código</th>
                <th>DIIO</th>
                <th>Sexo</th>
                <th>Raza</th>
                <th>Nacimiento</th>
                <th>Estado</th>
                <th>Destino</th>
                <th>Potrero</th>
                {puedeAdministrar && <th>Acciones</th>}
              </tr>
            </thead>

            <tbody>
              {lista.length === 0 ? (
                <tr>
                  <td colSpan={puedeAdministrar ? 10 : 9}>
                    No hay bovinos registrados.
                  </td>
                </tr>
              ) : (
                lista.map((b) => (
                  <tr key={b.idBovino}>
                    <td>{b.idBovino}</td>
                    <td>{b.codigoInterno}</td>
                    <td>{b.codigoDio}</td>
                    <td>{b.sexo}</td>
                    <td>{b.raza}</td>
                    <td>{fecha(b.fechaNacimiento)}</td>
                    <td>{b.estado}</td>
                    <td>{b.destinoProductivo}</td>
                    <td>{b.nombrePotrero}</td>

                    {puedeAdministrar && (
                      <td>
                        <button onClick={() => editar(b)}>Editar</button>
                        <button onClick={() => borrar(b.idBovino)}>Eliminar</button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
