import AdminSidebar from "../molecules/AdminSidebar";
import AdminHeader from "../molecules/AdminHeader";

import Dashboard from "../organisms/Dashboard";
import ProductManagement from "../organisms/ProductManagement";
import UserManagement from "../organisms/UserManagement";

const AdminTemplate = ({
  vista,
  setVista,
  cerrarSesion,
  titulo,
  sesion,
  productos,
  usuarios,
  categorias,
  marcas,
  roles,
  usuarioActual,
  loading,
  error,
  recargar,
  productProps,
  userProps,
}) => {
  const reintentar = async () => {
    try {
      await recargar();
    } catch (requestError) {
      window.alert(requestError.message || "No se pudieron cargar los datos.");
    }
  };

  return (
    <div className="admin-shell">
      <AdminSidebar
        vista={vista}
        setVista={setVista}
        cerrarSesion={cerrarSesion}
      />

      <main className="admin-main">
        <AdminHeader titulo={titulo} sesion={sesion} />

        {loading && <p role="status">Cargando datos administrativos…</p>}
        {error && (
          <div className="form-alert" role="alert">
            <p>{error}</p>
            <button type="button" className="secondary" onClick={reintentar}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && vista === "inicio" && (
          <Dashboard productos={productos} usuarios={usuarios} />
        )}

        {!loading && !error && vista === "productos" && (
          <ProductManagement
            productos={productos}
            categorias={categorias}
            marcas={marcas}
            {...productProps}
          />
        )}

        {!loading && !error && vista === "usuarios" && (
          <UserManagement
            usuarios={usuarios}
            roles={roles}
            usuarioActual={usuarioActual}
            {...userProps}
          />
        )}
      </main>
    </div>
  );
};

export default AdminTemplate;
