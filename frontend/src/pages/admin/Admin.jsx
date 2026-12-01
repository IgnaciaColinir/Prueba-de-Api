import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.scss";

import AdminTemplate from "../../components/Templates/AdminTemplate";

import { useAdminData } from "../../services/useAdminData";
import { useProductManagement } from "../../services/useProductManagement";
import useUserManagement from "../../services/useUserManagement";
import { useAuth } from "../../services/useAuth";

const Admin = () => {
  const navigate = useNavigate();
  const { usuario, cerrarSesion: salir } = useAuth();

  const [vista, setVista] = useState("inicio");

  const {
    productos,
    usuarios,
    categorias,
    marcas,
    roles,
    loading,
    error,
    guardarProducto,
    eliminarProducto,
    guardarUsuario,
    eliminarUsuario,
    recargar,
  } = useAdminData();

  const productProps = useProductManagement(
    productos,
    guardarProducto,
    eliminarProducto,
  );

  const userProps = useUserManagement(
    guardarUsuario,
    eliminarUsuario,
    usuario,
  );

  const cerrarSesion = () => {
    salir();
    navigate("/login");
  };

  const titulo = vista.charAt(0).toUpperCase() + vista.slice(1);

  return (
    <AdminTemplate
      vista={vista}
      setVista={setVista}
      cerrarSesion={cerrarSesion}
      titulo={titulo}
      sesion={usuario}
      productos={productos}
      usuarios={usuarios}
      categorias={categorias}
      marcas={marcas}
      roles={roles}
      usuarioActual={usuario}
      loading={loading}
      error={error}
      recargar={recargar}
      productProps={productProps}
      userProps={userProps}
    />
  );
};

export default Admin;
