package com.example.velvetiqueBE.velvetiqueBE.service;

import com.example.velvetiqueBE.velvetiqueBE.Dtos.CarritoDto.ItemCompraDto;
import com.example.velvetiqueBE.velvetiqueBE.model.Carrito;
import com.example.velvetiqueBE.velvetiqueBE.model.Producto;
import com.example.velvetiqueBE.velvetiqueBE.repository.CarritoRepository;
import com.example.velvetiqueBE.velvetiqueBE.repository.ProductoRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarritoService {

    private final CarritoRepository carritoRepository;
    private final ProductoRepository productoRepository;

    public CarritoService(CarritoRepository carritoRepository, ProductoRepository productoRepository) {
        this.carritoRepository = carritoRepository;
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
    public Carrito comprar(Carrito carrito, List<ItemCompraDto> items) {
        if (items == null || items.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito no tiene productos para comprar");
        }

        for (ItemCompraDto item : items) {
            if (item.idProducto() == null || item.cantidad() == null || item.cantidad() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ítem de compra inválido");
            }

            Producto producto = productoRepository.findById(item.idProducto())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Producto no encontrado: " + item.idProducto()));

            int stockActual = producto.getStock() == null ? 0 : producto.getStock();
            if (stockActual < item.cantidad()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Stock insuficiente para " + producto.getNombre()
                                + " (disponible: " + stockActual + ", solicitado: " + item.cantidad() + ")");
            }

            producto.setStock(stockActual - item.cantidad());
            productoRepository.save(producto);
        }

        if (carrito.getFechaCompra() == null) {
            carrito.setFechaCompra(LocalDateTime.now());
        }

        return carritoRepository.save(carrito);
    }
}