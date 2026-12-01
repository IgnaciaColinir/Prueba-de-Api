import SectionHeading from "../molecules/SectionHeading";
import UserForm from "./UserForm";

const UserManagement = ({
  usuarios,
  nuevoUsuario,
  editarUsuario,
  eliminarUsuario,
  formUsuario,
  roles = [],
  errorUsuario,
  usuarioActual,
  ...formProps
}) => {
  return (
    <section className="admin-view">
      <SectionHeading eyebrow="Accesos" title="Mantenedor de usuarios">
        <button className="primary" type="button" onClick={nuevoUsuario}>
          + Nuevo usuario
        </button>
      </SectionHeading>

      {errorUsuario && !formUsuario && (
        <p className="form-alert" role="alert">{errorUsuario}</p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>RUN</th>
              <th>Perfil</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id}>
                <td>{`${usuario.name} ${usuario.lastname}`.trim()}</td>
                <td>{usuario.email}</td>
                <td>{usuario.run || "—"}</td>
                <td>{usuario.role}</td>
                <td>{usuario.estado ? "Activa" : "Desactivada"}</td>
                <td>
                  <button type="button" onClick={() => editarUsuario(usuario)}>Editar</button>
                  {usuario.email.toLowerCase() !== usuarioActual?.correo?.toLowerCase() && (
                    <button type="button" onClick={() => eliminarUsuario(usuario)}>
                      Eliminar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formUsuario && (
        <UserForm
          formUsuario={formUsuario}
          roles={roles}
          usuarioActual={usuarioActual}
          errorUsuario={errorUsuario}
          {...formProps}
        />
      )}
    </section>
  );
};

export default UserManagement;
