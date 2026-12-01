package com.example.velvetiqueBE.velvetiqueBE.controller;

import com.example.velvetiqueBE.velvetiqueBE.Dtos.AutenticacionResponse;
import com.example.velvetiqueBE.velvetiqueBE.Dtos.LoginRequest;
import com.example.velvetiqueBE.velvetiqueBE.Dtos.RegistroRequest;
import com.example.velvetiqueBE.velvetiqueBE.Dtos.UsuarioSesionDto;
import com.example.velvetiqueBE.velvetiqueBE.service.AutenticacionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AutenticacionController {

    private final AutenticacionService autenticacionService;

    public AutenticacionController(AutenticacionService autenticacionService) {
        this.autenticacionService = autenticacionService;
    }

    @PostMapping("/login")
    public AutenticacionResponse login(@Valid @RequestBody LoginRequest request) {
        return autenticacionService.login(request.correo(), request.password());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AutenticacionResponse register(@Valid @RequestBody RegistroRequest request) {
        return autenticacionService.register(request);
    }

    @GetMapping("/me")
    public UsuarioSesionDto currentUser(@AuthenticationPrincipal Jwt jwt) {
        return autenticacionService.currentUser(jwt.getSubject());
    }
}
