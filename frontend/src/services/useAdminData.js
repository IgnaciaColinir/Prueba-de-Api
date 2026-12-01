import { useCallback, useEffect, useState } from "react";
import { apiRequest, getApiOrigin } from "./api";

const resolverImagen = (url) => new URL(url, `${getApiOrigin()}/`).href;

const productoParaApi = (producto, visible = producto.visible ?? true) => ({
  codigoSku: producto.code.trim(),
  nombre: producto.name.trim(),
  descripcion: producto.description.trim(),
  precio: Number(producto.price),
  stock: Number(producto.stock),
  stockCritico: Number(producto.criticalStock || 0),
  visible,
  idCategoria: Number(producto.categoryId),
  idMarca: Number(producto.brandId),
});

export const useAdminData = () => {
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productosApi, categoriasApi, marcasApi, imagenesApi, usuariosApi, rolesApi] =
        await Promise.all([
          apiRequest("/productos"),
          apiRequest("/categorias"),
          apiRequest("/marcas"),
          apiRequest("/imagenes-producto"),
          apiRequest("/usuarios"),
          apiRequest("/roles"),
        ]);
      const categoriaPorId = new Map(
        categoriasApi.map((categoria) => [categoria.idCategoria, categoria.nombre]),
      );
      const marcaPorId = new Map(
        marcasApi.map((marca) => [marca.idMarca, marca.nombre]),
      );
      const rolPorId = new Map(rolesApi.map((rol) => [rol.idRol, rol.nombreRol]));
      const imagenesPorProducto = new Map();

      imagenesApi.forEach((imagen) => {
        const lista = imagenesPorProducto.get(imagen.idProducto) || [];
        lista.push(imagen);
        imagenesPorProducto.set(imagen.idProducto, lista);
      });

      setProductos(
        productosApi.map((producto) => {
          const imagen = (imagenesPorProducto.get(producto.idProducto) || [])
            .sort(
              (a, b) =>
                Number(b.esPrincipal) - Number(a.esPrincipal) || a.orden - b.orden,
            )[0];
          return {
            id: producto.idProducto,
            code: producto.codigoSku,
            name: producto.nombre,
            description: producto.descripcion || "",
            price: producto.precio,
            stock: producto.stock,
            criticalStock: producto.stockCritico,
            categoryId: String(producto.idCategoria),
            category: categoriaPorId.get(producto.idCategoria) || "",
            brandId: String(producto.idMarca),
            brand: marcaPorId.get(producto.idMarca) || "",
            imageId: imagen?.idImagen,
            image: imagen ? resolverImagen(imagen.urlImagen) : "",
            visible: producto.visible,
          };
        }),
      );
      setCategorias(categoriasApi);
      setMarcas(marcasApi);
      setRoles(rolesApi);
      setUsuarios(
        usuariosApi.map((usuario) => ({
          id: usuario.idUsuario,
          run: usuario.run || "",
          name: usuario.nombre,
          lastname: usuario.apellido || "",
          email: usuario.correo,
          birthdate: usuario.fechaNacimiento || "",
          roleId: String(usuario.idRol),
          role: rolPorId.get(usuario.idRol) || "",
          estado: usuario.estado,
          password: "",
        })),
      );
    } catch (requestError) {
      setError(requestError.message || "No se pudieron cargar los datos.");
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = Promise.resolve().then(cargarDatos);
    task.catch((requestError) => {
      setError(requestError.message || "No se pudieron cargar los datos.");
    });
  }, [cargarDatos]);

  const guardarProducto = async (producto) => {
    const editing = Boolean(producto.id);
    const url = editing ? `/productos/${producto.id}` : "/productos";
    const saved = await apiRequest(url, {
      method: editing ? "PUT" : "POST",
      body: productoParaApi(producto),
    });

    if (producto.image?.trim()) {
      await apiRequest(
        producto.imageId ? `/imagenes-producto/${producto.imageId}` : "/imagenes-producto",
        {
          method: producto.imageId ? "PUT" : "POST",
          body: {
            idProducto: saved.idProducto,
            urlImagen: producto.image.trim(),
            esPrincipal: true,
            orden: 0,
          },
        },
      );
    } else if (producto.imageId) {
      await apiRequest(`/imagenes-producto/${producto.imageId}`, { method: "DELETE" });
    }

    await cargarDatos();
  };

  const eliminarProducto = async (id) => {
    const producto = productos.find((item) => item.id === id);
    if (!producto) return;
    await apiRequest(`/productos/${id}`, {
      method: "PUT",
      body: productoParaApi(producto, false),
    });
    await cargarDatos();
  };

  const guardarUsuario = async (usuario) => {
    const editing = Boolean(usuario.id);
    const body = {
      run: usuario.run.trim() || null,
      nombre: usuario.name.trim(),
      apellido: usuario.lastname.trim(),
      correo: usuario.email.trim().toLowerCase(),
      fechaNacimiento: usuario.birthdate || null,
      estado: usuario.estado,
      idRol: Number(usuario.roleId),
    };
    if (usuario.password) body.password = usuario.password;

    await apiRequest(editing ? `/usuarios/${usuario.id}` : "/usuarios", {
      method: editing ? "PUT" : "POST",
      body,
    });
    await cargarDatos();
  };

  const eliminarUsuario = async (id) => {
    await apiRequest(`/usuarios/${id}`, { method: "DELETE" });
    await cargarDatos();
  };

  return {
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
    recargar: cargarDatos,
  };
};
