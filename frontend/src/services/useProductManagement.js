import { useState } from "react";
import { validarProducto } from "./validarProducto";

const productoVacio = {
  id: "",
  code: "",
  name: "",
  description: "",
  price: "",
  stock: "",
  criticalStock: "",
  categoryId: "",
  brandId: "",
  image: "",
  visible: true,
};

export const useProductManagement = (
  productos,
  guardarProductoApi,
  eliminarProductoApi,
) => {
  const [formProducto, setFormProducto] = useState(null);
  const [errorProducto, setErrorProducto] = useState("");

  const nuevoProducto = () => {
    setFormProducto({ ...productoVacio });
    setErrorProducto("");
  };

  const editarProducto = (producto) => {
    setFormProducto({ ...productoVacio, ...producto });
    setErrorProducto("");
  };

  const cancelarProducto = () => {
    setFormProducto(null);
    setErrorProducto("");
  };

  const cambiarProducto = (producto) => {
    setFormProducto((actual) => ({ ...actual, ...producto }));
    setErrorProducto("");
  };

  const guardarProducto = async (event) => {
    event.preventDefault();
    const mensaje = validarProducto(formProducto);
    if (mensaje) {
      setErrorProducto(mensaje);
      return;
    }

    try {
      await guardarProductoApi(formProducto);
      cancelarProducto();
    } catch (requestError) {
      setErrorProducto(requestError.message || "No se pudo guardar el producto.");
    }
  };

  const eliminarProducto = async (id) => {
    if (!window.confirm("¿Ocultar este producto de la tienda?")) return;
    try {
      await eliminarProductoApi(id);
    } catch (requestError) {
      setErrorProducto(requestError.message || "No se pudo ocultar el producto.");
    }
  };

  return {
    productos,
    formProducto,
    errorProducto,
    nuevoProducto,
    editarProducto,
    cancelarProducto,
    cambiarProducto,
    guardarProducto,
    eliminarProducto,
  };
};
