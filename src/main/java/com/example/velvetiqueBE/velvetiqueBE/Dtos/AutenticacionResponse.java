package com.example.velvetiqueBE.velvetiqueBE.Dtos;

public record AutenticacionResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UsuarioSesionDto usuario) {
}
