import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Register.scss";

import RegisterSection from "../../components/organisms/RegisterSection";
import { registrarUsuario } from "../../services/authService";
import { useAuth } from "../../services/useAuth";

const Register = () => {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [contrasenia1, setContrasenia1] = useState("");
  const [contrasenia2, setContrasenia2] = useState("");
  const [aceptarTerminos, setAceptarTerminos] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();

  const manejarRegistro = async (event) => {
    event.preventDefault();
    setError("");

    const correo = email.trim().toLowerCase();
    const nombreCompleto = nombre.trim();

    // Validar nombre
    if (!nombreCompleto) {
      setError("Debes ingresar tu nombre.");
      return;
    }

    // Validar contraseñas
    if (contrasenia1 !== contrasenia2) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    // Validar términos
    if (!aceptarTerminos) {
      setError("Debes aceptar los términos y condiciones.");
      return;
    }

    try {
      const sesion = await registrarUsuario(
        nombreCompleto,
        correo,
        contrasenia1,
      );
      iniciarSesion(sesion);
      navigate("/shop", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "No se pudo crear la cuenta.");
    }
  };

  return (
    <main className="register-page">
      <RegisterSection
        nombre={nombre}
        setNombre={setNombre}
        email={email}
        setEmail={setEmail}
        contrasenia1={contrasenia1}
        setContrasenia1={setContrasenia1}
        contrasenia2={contrasenia2}
        setContrasenia2={setContrasenia2}
        aceptarTerminos={aceptarTerminos}
        setAceptarTerminos={setAceptarTerminos}
        error={error}
        manejarRegistro={manejarRegistro}
      />
    </main>
  );
};

export default Register;
