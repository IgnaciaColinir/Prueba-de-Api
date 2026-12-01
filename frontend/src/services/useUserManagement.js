import { useState } from "react";

const usuarioVacio = {
  id: "",
  run: "",
  name: "",
  lastname: "",
  email: "",
  birthdate: "",
  roleId: "",
  estado: true,
  password: "",
};

const validarUsuario = (usuario) => {
  if (!usuario.name.trim() || usuario.name.trim().length > 100) {
    return "El nombre es requerido y admite máximo 100 caracteres.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario.email.trim())) {
    return "Ingresa un correo electrónico válido.";
  }
  if (!usuario.roleId) return "Selecciona un perfil.";
  if (!usuario.id && usuario.password.length < 12) {
    return "La contraseña inicial debe tener al menos 12 caracteres.";
  }
  if (usuario.password && usuario.password.length > 72) {
    return "La contraseña admite máximo 72 caracteres.";
  }
  return "";
};

const useUserManagement = (
  guardarUsuarioApi,
  eliminarUsuarioApi,
  usuarioActual,
) => {
  const [formUsuario, setFormUsuario] = useState(null);
  const [errorUsuario, setErrorUsuario] = useState("");

  const nuevoUsuario = () => {
    setFormUsuario({ ...usuarioVacio });
    setErrorUsuario("");
  };

  const editarUsuario = (usuario) => {
    setFormUsuario({ ...usuarioVacio, ...usuario, password: "" });
    setErrorUsuario("");
  };

  const cancelarUsuario = () => {
    setFormUsuario(null);
    setErrorUsuario("");
  };

  const cambiarUsuario = (event) => {
    const { name, value, type, checked } = event.target;
    setFormUsuario((actual) => ({
      ...actual,
      [name]:
        type === "checkbox" || name === "estado"
          ? type === "checkbox"
            ? checked
            : value === "true"
          : value,
    }));
    setErrorUsuario("");
  };

  const guardarUsuario = async (event) => {
    event.preventDefault();
    const validationError = validarUsuario(formUsuario);
    if (validationError) {
      setErrorUsuario(validationError);
      return;
    }

    try {
      await guardarUsuarioApi(formUsuario);
      cancelarUsuario();
    } catch (requestError) {
      setErrorUsuario(requestError.message || "No se pudo guardar el usuario.");
    }
  };

  const eliminarUsuario = async (usuario) => {
    if (
      usuarioActual?.correo &&
      usuario.email.toLowerCase() === usuarioActual.correo.toLowerCase()
    ) {
      setErrorUsuario("No puedes eliminar tu propia cuenta.");
      return;
    }
    if (!window.confirm(`¿Eliminar la cuenta de ${usuario.name}?`)) return;

    try {
      await eliminarUsuarioApi(usuario.id);
      setErrorUsuario("");
    } catch (requestError) {
      setErrorUsuario(requestError.message || "No se pudo eliminar el usuario.");
    }
  };

  return {
    formUsuario,
    errorUsuario,
    nuevoUsuario,
    editarUsuario,
    cancelarUsuario,
    cambiarUsuario,
    guardarUsuario,
    eliminarUsuario,
  };
};

export default useUserManagement;
