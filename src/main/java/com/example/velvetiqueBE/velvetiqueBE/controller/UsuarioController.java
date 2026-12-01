package com.example.velvetiqueBE.velvetiqueBE.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.velvetiqueBE.velvetiqueBE.Dtos.UsuarioDto;
import com.example.velvetiqueBE.velvetiqueBE.Dtos.UsuarioRequestDto;
import com.example.velvetiqueBE.velvetiqueBE.model.Usuario;
import com.example.velvetiqueBE.velvetiqueBE.service.RolService;
import com.example.velvetiqueBE.velvetiqueBE.service.UsuarioService;

import jakarta.validation.Valid;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final RolService rolService;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(
            UsuarioService usuarioService,
            RolService rolService,
            PasswordEncoder passwordEncoder) {
        this.usuarioService = usuarioService;
        this.rolService = rolService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<UsuarioDto> findAll() {
        return usuarioService.findAll().stream().map(this::toDto).toList();
    }

    @GetMapping("/{id}")
    public UsuarioDto findById(@PathVariable Long id) {
        return toDto(usuarioService.findById(id)
                .orElseThrow(() -> notFound("Usuario", id)));
    }

    @PostMapping
    public ResponseEntity<UsuarioDto> create(@Valid @RequestBody UsuarioRequestDto dto) {
        if (dto.password() == null || dto.password().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es obligatoria");
        }
        if (usuarioService.existsByCorreoIgnoreCase(dto.correo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
        }
        Usuario usuario = toEntity(dto);
        usuario.setIdUsuario(null);
        usuario.setFechaRegistro(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(usuarioService.save(usuario)));
    }

    @PutMapping("/{id}")
    public UsuarioDto update(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioRequestDto dto,
            @AuthenticationPrincipal Jwt jwt) {
        Usuario usuario = usuarioService.findById(id)
                .orElseThrow(() -> notFound("Usuario", id));
        usuarioService.findByCorreoIgnoreCase(dto.correo()).ifPresent(otro -> {
            if (!otro.getIdUsuario().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado");
            }
        });
        if (jwt != null && usuario.getCorreo().equalsIgnoreCase(jwt.getSubject())
                && !dto.idRol().equals(usuario.getRol().getIdRol())) {
            String nuevoRol = rolService.findById(dto.idRol())
                    .orElseThrow(() -> notFound("Rol", dto.idRol()))
                    .getNombreRol();
            if (!"ADMINISTRADOR".equalsIgnoreCase(nuevoRol)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "No puedes quitarte el rol administrador de tu propia sesión");
            }
        }
        applyRequest(usuario, dto);
        return toDto(usuarioService.save(usuario));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {
        Usuario usuario = usuarioService.findById(id)
                .orElseThrow(() -> notFound("Usuario", id));
        if (usuario.getCorreo().equalsIgnoreCase(jwt.getSubject())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes eliminar tu propia cuenta");
        }
        if ("ADMINISTRADOR".equalsIgnoreCase(usuario.getRol().getNombreRol())) {
            long administradores = usuarioService.findAll().stream()
                    .filter(item -> "ADMINISTRADOR".equalsIgnoreCase(item.getRol().getNombreRol()))
                    .count();
            if (administradores <= 1) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Debe existir al menos un administrador");
            }
        }
        usuarioService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private UsuarioDto toDto(Usuario usuario) {
        return new UsuarioDto(usuario.getIdUsuario(), usuario.getRun(), usuario.getNombre(),
                usuario.getApellido(), usuario.getCorreo(), usuario.getFechaNacimiento(),
                usuario.getEstado(), usuario.getFechaRegistro(), usuario.getRol().getIdRol());
    }

    private Usuario toEntity(UsuarioRequestDto dto) {
        Usuario usuario = new Usuario();
        applyRequest(usuario, dto);
        return usuario;
    }

    private void applyRequest(Usuario usuario, UsuarioRequestDto dto) {
        usuario.setRun(dto.run());
        usuario.setNombre(dto.nombre());
        usuario.setApellido(dto.apellido());
        usuario.setCorreo(dto.correo());
        if (dto.password() != null && !dto.password().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(dto.password()));
        }
        usuario.setFechaNacimiento(dto.fechaNacimiento());
        usuario.setEstado(dto.estado());
        usuario.setRol(rolService.findById(dto.idRol())
                .orElseThrow(() -> notFound("Rol", dto.idRol())));
    }

    private ResponseStatusException notFound(String entity, Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, entity + " no encontrado: " + id);
    }
}
