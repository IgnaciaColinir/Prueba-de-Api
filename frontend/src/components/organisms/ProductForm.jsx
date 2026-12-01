import Input from "../atoms/TextInput";

const ProductForm = ({
  formProducto,
  cambiarProducto,
  guardarProducto,
  cancelarProducto,
  categorias,
  marcas,
  errorProducto,
}) => {
  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    cambiarProducto({ [name]: type === "checkbox" ? checked : value });
  };

  const manejarEnvio = (e) => {
    guardarProducto(e);
  };

  return (
    <form className="admin-form" onSubmit={manejarEnvio}>
      <input type="hidden" name="id" value={formProducto.id || ""} />

      <h3>{formProducto.id ? "Editar producto" : "Nuevo producto"}</h3>
      {errorProducto && <p className="form-alert" role="alert">{errorProducto}</p>}

      <div className="form-grid">
        <Input
          id="code"
          name="code"
          label="Código"
          placeholder="Ej: SKN001"
          value={formProducto.code || ""}
          onChange={manejarCambio}
          required
          minLength={3}
        />

        <Input
          id="name"
          name="name"
          label="Nombre del producto"
          placeholder="Nombre del producto"
          value={formProducto.name || ""}
          onChange={manejarCambio}
          required
        />

        <div className="campo wide">
          <label htmlFor="description">Descripción</label>
          <textarea
            id="description"
            name="description"
            placeholder="Descripción del producto"
            value={formProducto.description || ""}
            onChange={manejarCambio}
            maxLength={500}
            rows={3}
          />
        </div>

        <Input
          id="price"
          name="price"
          label="Precio"
          type="number"
          placeholder="Ej: 4990"
          value={formProducto.price ?? ""}
          onChange={manejarCambio}
          required
        />

        <Input
          id="stock"
          name="stock"
          label="Stock"
          type="number"
          placeholder="Cantidad disponible"
          value={formProducto.stock ?? ""}
          onChange={manejarCambio}
          required
        />

        <Input
          id="criticalStock"
          name="criticalStock"
          label="Stock crítico"
          type="number"
          placeholder="Ej: 3"
          value={formProducto.criticalStock ?? ""}
          onChange={manejarCambio}
        />

        <div className="form-field">
          <label htmlFor="categoryId">Categoría</label>
          <select
            id="categoryId"
            name="categoryId"
            value={formProducto.categoryId}
            onChange={manejarCambio}
            required
          >
            <option value="">Seleccionar categoría</option>
            {categorias.map((categoria) => (
              <option key={categoria.idCategoria} value={categoria.idCategoria}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="brandId">Marca</label>
          <select
            id="brandId"
            name="brandId"
            value={formProducto.brandId}
            onChange={manejarCambio}
            required
          >
            <option value="">Seleccionar marca</option>
            {marcas.map((marca) => (
              <option key={marca.idMarca} value={marca.idMarca}>
                {marca.nombre}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="image"
          name="image"
          label="Imagen del producto"
          placeholder="URL de la imagen"
          value={formProducto.image || ""}
          onChange={manejarCambio}
        />

        <div className="form-field">
          <label htmlFor="visible">Visibilidad</label>
          <select
            id="visible"
            name="visible"
            value={String(formProducto.visible)}
            onChange={(event) =>
              cambiarProducto({ visible: event.target.value === "true" })
            }
          >
            <option value="true">Visible en tienda</option>
            <option value="false">Oculto</option>
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="primary">
          {formProducto.id ? "Guardar cambios" : "Crear producto"}
        </button>

        <button type="button" className="secondary" onClick={cancelarProducto}>
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
