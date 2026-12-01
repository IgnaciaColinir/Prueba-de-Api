package com.example.velvetiqueBE.velvetiqueBE.service;

import com.example.velvetiqueBE.velvetiqueBE.Dtos.CarritoDto.ItemCompraDto;
import com.example.velvetiqueBE.velvetiqueBE.model.Carrito;
import com.example.velvetiqueBE.velvetiqueBE.model.DetalleCarrito;
import com.example.velvetiqueBE.velvetiqueBE.model.Producto;
import com.example.velvetiqueBE.velvetiqueBE.model.Usuario;
import com.example.velvetiqueBE.velvetiqueBE.repository.CarritoRepository;
import com.example.velvetiqueBE.velvetiqueBE.repository.DetalleCarritoRepository;
import com.example.velvetiqueBE.velvetiqueBE.repository.ProductoRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarritoService {

    private final CarritoRepository carritoRepository;
    private final DetalleCarritoRepository detalleCarritoRepository;
    private final ProductoRepository productoRepository;

    public CarritoService(
            CarritoRepository carritoRepository,
            DetalleCarritoRepository detalleCarritoRepository,
            ProductoRepository productoRepository) {
        this.carritoRepository = carritoRepository;
        this.detalleCarritoRepository = detalleCarritoRepository;
        this.productoRepository = productoRepository;
    }

    public List<Carrito> findAll() {
        return carritoRepository.findAll();
    }

    public Optional<Carrito> findById(Long id) {
        return carritoRepository.findById(id);
    }

    public Carrito save(Carrito carrito) {
        return carritoRepository.save(carrito);
    }

    public void deleteById(Long id) {
        carritoRepository.deleteById(id);
    }

    @Transactional
    public Carrito comprar(Usuario usuario, List<ItemCompraDto> items, String metodoPago) {
        if (items == null || items.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito no tiene productos para comprar");
        }

        Carrito carrito = new Carrito();
        carrito.setUsuario(usuario);
        carrito.setMetodoPago(metodoPago);
        carrito.setEstado(Carrito.Estado.PENDIENTE);
        carrito.setEstadoPago(Carrito.EstadoPago.PENDIENTE);
        carrito.setFechaCompra(LocalDateTime.now());
        BigDecimal total = BigDecimal.ZERO;
        Set<Long> productosIncluidos = new HashSet<>();
        List<DetalleCarrito> detalles = new ArrayList<>();

        for (ItemCompraDto item : items) {
            if (item.idProducto() == null || item.cantidad() == null || item.cantidad() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ítem de compra inválido");
            }
            if (!productosIncluidos.add(item.idProducto())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito contiene productos duplicados");
            }

            Producto producto = productoRepository.findByIdForUpdate(item.idProducto())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Producto no encontrado: " + item.idProducto()));

            int stockActual = producto.getStock() == null ? 0 : producto.getStock();
            if (!Boolean.TRUE.equals(producto.getVisible()) || stockActual < item.cantidad()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Producto no disponible o stock insuficiente para " + producto.getNombre()
                                + " (disponible: " + stockActual + ", solicitado: " + item.cantidad() + ")");
            }

            producto.setStock(stockActual - item.cantidad());
            productoRepository.save(producto);

            total = total.add(producto.getPrecio().multiply(BigDecimal.valueOf(item.cantidad())));
            DetalleCarrito detalle = new DetalleCarrito();
            detalle.setProducto(producto);
            detalle.setCantidad(item.cantidad());
            detalle.setPrecioUnitario(producto.getPrecio());
            detalles.add(detalle);
        }

        carrito.setTotal(total);
        Carrito carritoGuardado = carritoRepository.save(carrito);
        detalles.forEach(detalle -> detalle.setCarrito(carritoGuardado));
        detalleCarritoRepository.saveAll(detalles);
        carritoGuardado.setDetalles(detalles);

        return carritoGuardado;
    }
}