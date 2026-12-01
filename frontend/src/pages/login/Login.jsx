import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "./Login.scss";

import LoginSection from "../../components/organisms/LoginSection";
import { iniciarSesion as iniciarSesionApi } from "../../services/authService";
import { useAuth } from "../../services/useAuth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion: guardarSesion } = useAuth();

  const manejarSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const sesion = await iniciarSesionApi(email.trim().toLowerCase(), password);
      guardarSesion(sesion);
      const destino = location.state?.from?.pathname || (
        sesion.usuario.rol === "ADMINISTRADOR" ? "/admin" : "/"
      );
      navigate(destino, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "No se pudo iniciar sesión.");
    }
  };

  return (
    <main className="login-page">
      <LoginSection
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={error}
        manejarSubmit={manejarSubmit}
      />
    </main>
  );
};

export default Login;
