import { useEffect, useState } from "react";

import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import "./global.css";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import {DetallePage} from "./pages/detalleProduct/DetallePage"

import { CarritoPage } from "./pages/Carrito/CarritoPage";
/* Login -Register -Contact */
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Contact from "./pages/contact/Contact";
import Admin from "./pages/admin/Admin";
import { useAuth } from "./services/useAuth";

import { obtenerCatalogo } from "./services/catalogService";

const AdminRoute = () => {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <p role="status">Verificando sesión…</p>;
  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (usuario.rol !== "ADMINISTRADOR") return <Navigate to="/" replace />;
  return <Admin />;
};

function App() {
  const [catalogo, setCatalogo] = useState({
    productos: [],
    categorias: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    let activo = true;

    obtenerCatalogo()
      .then(({ productos, categorias }) => {
        if (activo) {
          setCatalogo({ productos, categorias, loading: false, error: "" });
        }
      })
      .catch((error) => {
        if (activo) {
          setCatalogo((actual) => ({
            ...actual,
            loading: false,
            error: error.message,
          }));
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const [carrito, setCarrito] = useState(() => {
    const carritoGuardado = localStorage.getItem('velvetique_carrito');
    return carritoGuardado ? JSON.parse(carritoGuardado) : [];
  });

  useEffect(() => {
    localStorage.setItem('velvetique_carrito', JSON.stringify(carrito));
  }, [carrito]);

  const agregarAlCarrito = (producto, cantidadSeleccionada) => {
    setCarrito((prevCarrito) => {
      // Verificamos si el producto ya está en el carrito
      const productoExistente = prevCarrito.find((item) => item.id === producto.id);

      if (productoExistente) {
        return prevCarrito.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + Number(cantidadSeleccionada) }
            : item
        );
      } else {
        return [...prevCarrito, { ...producto, cantidad: Number(cantidadSeleccionada) }];
      }
    });
    alert('¡Producto añadido al carrito con éxito!');
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            productos={catalogo.productos.slice(0, 4)}
            categorias={catalogo.categorias}
            catalogLoading={catalogo.loading}
            catalogError={catalogo.error}
          />
        }
      />
      <Route
        path="/shop"
        element={
          <ShopPage
            todosLosProductos={catalogo.productos}
            catalogLoading={catalogo.loading}
            catalogError={catalogo.error}
          />
        }
      />
      <Route
        path= "/producto/:id"
        element = {<DetallePage 
          todosLosProductos={catalogo.productos}
          agregarAlCarrito={agregarAlCarrito}
          catalogLoading={catalogo.loading}
          catalogError={catalogo.error}/>}
      />
      <Route path ="/carrito" element= {<CarritoPage carrito={carrito} setCarrito={setCarrito}/>}/>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/admin" element={<AdminRoute />} />
    </Routes>
  );
}

export default App;
