package com.example.velvetiqueBE.velvetiqueBE.Dtos;

public record UsuarioSesionDto(
        Long idUsuario,
        String nombre,
        String correo,
        String rol) {
}
