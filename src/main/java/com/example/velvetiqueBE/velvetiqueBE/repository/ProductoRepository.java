package com.example.velvetiqueBE.velvetiqueBE.repository;

import com.example.velvetiqueBE.velvetiqueBE.model.Producto;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select producto from Producto producto where producto.idProducto = :id")
    Optional<Producto> findByIdForUpdate(@Param("id") Long id);
}
