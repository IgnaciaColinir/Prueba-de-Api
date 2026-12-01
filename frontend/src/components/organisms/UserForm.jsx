import TextInput from "../atoms/TextInput";

const UserForm = ({
  formUsuario,
  cambiarUsuario,
  guardarUsuario,
  cancelarUsuario,
  errorUsuario,
  roles,
  usuarioActual,
}) => {
  const esUsuarioActual =
    (formUsuario.id &&
      Number(formUsuario.id) === Number(usuarioActual?.idUsuario)) ||
    formUsuario.email.toLowerCase() === usuarioActual?.correo?.toLowerCase();

  return (
    <form className="admin-form" onSubmit={guardarUsuario}>
      <h3>{formUsuario.id ? "Editar usuario" : "Nuevo usuario"}</h3>

      {errorUsuario && <p className="form-alert" role="alert">{errorUsuario}</p>}

      <div className="form-grid">
        <TextInput
          id="run"
          name="run"
          label="RUN"
          placeholder="Ej: 19011022K"
          value={formUsuario.run}
          onChange={cambiarUsuario}
          maxLength={12}
        />

        <TextInput
          id="name"
          name="name"
          label="Nombre"
          placeholder="Nombre del usuario"
          value={formUsuario.name}
          onChange={cambiarUsuario}
          required
          maxLength={100}
        />

        <TextInput
          id="lastname"
          name="lastname"
          label="Apellidos"
          placeholder="Apellidos del usuario"
          value={formUsuario.lastname}
          onChange={cambiarUsuario}
        />

        <TextInput
          id="email"
          name="email"
          label="Correo electrónico"
          type="email"
          placeholder="usuario@gmail.com"
          value={formUsuario.email}
          onChange={cambiarUsuario}
          required
        />

        <TextInput
          id="password"
          name="password"
          label={formUsuario.id ? "Nueva contraseña (opcional)" : "Contraseña inicial"}
          type="password"
          autoComplete="new-password"
          value={formUsuario.password}
          onChange={cambiarUsuario}
          minLength={formUsuario.id ? undefined : 12}
          maxLength={72}
          required={!formUsuario.id}
        />

        <div className="form-field">
          <label htmlFor="roleId">Perfil</label>
          <select
            id="roleId"
            name="roleId"
            value={formUsuario.roleId}
            onChange={cambiarUsuario}
            required
            disabled={esUsuarioActual}
          >
            <option value="">Seleccionar perfil</option>
            {roles.map((rol) => (
              <option key={rol.idRol} value={rol.idRol}>
                {rol.nombreRol}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="estado">Estado de la cuenta</label>
          <select
            id="estado"
            name="estado"
            value={String(formUsuario.estado)}
            onChange={cambiarUsuario}
            disabled={esUsuarioActual}
          >
            <option value="true">Activa</option>
            <option value="false">Desactivada</option>
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="secondary" onClick={cancelarUsuario}>
          Cancelar
        </button>

        <button type="submit" className="primary">
          {formUsuario.id ? "Guardar cambios" : "Crear usuario"}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
