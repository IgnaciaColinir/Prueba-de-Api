import SectionHeading from "../molecules/SectionHeading";
import ProductForm from "./ProductForm";

const ProductManagement = ({
  productos,
  nuevoProducto,
  editarProducto,
  eliminarProducto,
  formProducto,
  categorias = [],
  marcas = [],
  errorProducto,
  ...formProps
}) => {
  return (
    <section className="admin-view">
      <SectionHeading eyebrow="Catálogo" title="Mantenedor de productos">
        <button className="primary" type="button" onClick={nuevoProducto}>
          + Nuevo producto
        </button>
      </SectionHeading>

      {errorProducto && !formProducto && (
        <p className="form-alert" role="alert">{errorProducto}</p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>SKU</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto.id}>
                <td>{producto.name}</td>
                <td>{producto.code}</td>
                <td>${Number(producto.price).toLocaleString("es-CL")}</td>
                <td>{producto.stock}</td>
                <td>{producto.visible ? "Visible" : "Oculto"}</td>
                <td>
                  <button type="button" onClick={() => editarProducto(producto)}>Editar</button>
                  {producto.visible && (
                    <button type="button" onClick={() => eliminarProducto(producto.id)}>Ocultar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formProducto && (
        <ProductForm
          formProducto={formProducto}
          categorias={categorias}
          marcas={marcas}
          errorProducto={errorProducto}
          {...formProps}
        />
      )}
    </section>
  );
};

export default ProductManagement;
