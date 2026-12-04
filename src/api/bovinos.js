import api from "./axios";

export const getBovinos = async () => (await api.get("/Bovinos")).data.valorRetorno;
export const crearBovino = (data) => api.post("/Bovinos", data);
export const actualizarBovino = (id, data) => api.put(`/Bovinos/${id}`, data);
export const eliminarBovino = (id) => api.delete(`/Bovinos/${id}`);