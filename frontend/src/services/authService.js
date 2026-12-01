import { apiRequest } from "./api";

export function iniciarSesion(correo, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    auth: false,
    body: { correo, password },
  });
}

export function registrarUsuario(nombre, correo, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    auth: false,
    body: { nombre, correo, password },
  });
}

export function obtenerUsuarioActual() {
  return apiRequest("/auth/me");
}
