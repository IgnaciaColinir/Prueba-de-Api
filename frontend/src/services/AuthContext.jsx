import { useEffect, useMemo, useState } from "react";
import { obtenerUsuarioActual } from "./authService";
import { setBearerToken } from "./api";
import { AuthContext } from "./authContextValue";

const STORAGE_KEY = "velvetique_session";

const leerSesionGuardada = () => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(
    () => Boolean(leerSesionGuardada()?.accessToken),
  );

  useEffect(() => {
    let activo = true;
    const sesion = leerSesionGuardada();

    if (!sesion?.accessToken) {
      return () => {
        activo = false;
      };
    }

    setBearerToken(sesion.accessToken);
    obtenerUsuarioActual()
      .then((usuarioActual) => {
        if (activo) setUsuario(usuarioActual);
      })
      .catch((error) => {
        if (activo && error.status === 401) {
          setBearerToken(null);
          sessionStorage.removeItem(STORAGE_KEY);
        } else if (activo) {
          setUsuario(sesion.usuario);
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    const cerrarSesionExpirada = () => {
      setBearerToken(null);
      sessionStorage.removeItem(STORAGE_KEY);
      setUsuario(null);
    };
    window.addEventListener("velvetique:unauthorized", cerrarSesionExpirada);
    return () =>
      window.removeEventListener("velvetique:unauthorized", cerrarSesionExpirada);
  }, []);

  const iniciarSesion = (sesion) => {
    setBearerToken(sesion.accessToken);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sesion));
    setUsuario(sesion.usuario);
  };

  const cerrarSesion = () => {
    setBearerToken(null);
    sessionStorage.removeItem(STORAGE_KEY);
    setUsuario(null);
  };

  const value = useMemo(
    () => ({ usuario, cargando, iniciarSesion, cerrarSesion }),
    [usuario, cargando],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
