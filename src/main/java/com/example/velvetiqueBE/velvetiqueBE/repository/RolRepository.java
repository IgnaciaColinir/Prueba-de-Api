package com.example.velvetiqueBE.velvetiqueBE.repository;

import com.example.velvetiqueBE.velvetiqueBE.model.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RolRepository extends JpaRepository<Rol, Long> {
    java.util.Optional<Rol> findByNombreRolIgnoreCase(String nombreRol);
}
