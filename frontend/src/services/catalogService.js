import { mockCategorias } from "../mocks/categorias";
import fallbackImage from "../assets/images/productos.jpg";
import { apiRequest, getApiOrigin } from "./api";

const normalizar = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const resolveImageUrl = (url) => new URL(url, `${getApiOrigin()}/`).href;

export async function obtenerCatalogo() {
  const [productos, categorias, marcas, imagenes] = await Promise.all([
    apiRequest("/productos", { auth: false }),
    apiRequest("/categorias", { auth: false }),
    apiRequest("/marcas", { auth: false }),
    apiRequest("/imagenes-producto", { auth: false }),
  ]);

  const categoriaPorId = new Map(
    categorias.map((categoria) => [categoria.idCategoria, categoria]),
  );
  const marcaPorId = new Map(marcas.map((marca) => [marca.idMarca, marca]));
  const imagenesPorProducto = new Map();

  imagenes.forEach((imagen) => {
    const imagenesProducto = imagenesPorProducto.get(imagen.idProducto) || [];
    imagenesProducto.push(imagen);
    imagenesPorProducto.set(imagen.idProducto, imagenesProducto);
  });

  const catalogoProductos = productos
    .filter(
      (producto) =>
        producto.visible &&
        categoriaPorId.get(producto.idCategoria)?.estado,
    )
    .map((producto) => {
      const imagenesProducto = (imagenesPorProducto.get(producto.idProducto) || [])
        .filter((imagen) => imagen.urlImagen)
        .sort(
          (a, b) =>
            Number(b.esPrincipal) - Number(a.esPrincipal) || a.orden - b.orden,
        )
        .map((imagen) => resolveImageUrl(imagen.urlImagen));
      const categoria = categoriaPorId.get(producto.idCategoria);
      const marca = marcaPorId.get(producto.idMarca);
      const imagenProducto = imagenesProducto[0] || fallbackImage;

      return {
        id: producto.idProducto,
        category: categoria?.nombre?.toUpperCase() || "OTROS",
        titulo: producto.nombre,
        precio: producto.precio,
        image: imagenProducto,
        imagenes: imagenesProducto.length ? imagenesProducto : [imagenProducto],
        descripcion: producto.descripcion || "",
        marca: marca?.nombre || "VELVETIQUE",
        stock: producto.stock,
      };
    });

  const catalogoCategorias = categorias
    .filter((categoria) => categoria.estado)
    .map((categoria) => {
      const categoriaLocal = mockCategorias.find(
        (item) => normalizar(item.title) === normalizar(categoria.nombre),
      );

      return {
        id: categoria.idCategoria,
        title: categoria.nombre.toUpperCase(),
        image: categoriaLocal?.image || fallbackImage,
      };
    });

  return {
    productos: catalogoProductos,
    categorias: catalogoCategorias,
  };
}
