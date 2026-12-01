package com.example.velvetiqueBE.velvetiqueBE.config;

import com.example.velvetiqueBE.velvetiqueBE.model.Rol;
import com.example.velvetiqueBE.velvetiqueBE.model.Usuario;
import com.example.velvetiqueBE.velvetiqueBE.repository.RolRepository;
import com.example.velvetiqueBE.velvetiqueBE.repository.UsuarioRepository;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class SecurityDataInitializer implements ApplicationRunner {

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public SecurityDataInitializer(
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.security.bootstrap-admin.email:}") String adminEmail,
            @Value("${app.security.bootstrap-admin.password:}") String adminPassword) {
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        ensureRole("CLIENTE", "Cliente de la tienda");
        Rol admin = ensureRole("ADMINISTRADOR", "Administrador de la tienda");
        if (adminEmail.isEmpty() && adminPassword.isEmpty()) {
            return;
        }
        if (adminEmail.isEmpty() || adminPassword.isEmpty()) {
            throw new IllegalStateException(
                    "ADMIN_BOOTSTRAP_EMAIL y ADMIN_BOOTSTRAP_PASSWORD deben configurarse juntos");
        }
        if (adminPassword.length() < 12 || adminPassword.length() > 72) {
            throw new IllegalStateException("La contraseña inicial del administrador debe tener 12 a 72 caracteres");
        }

        Usuario existing = usuarioRepository.findByCorreoIgnoreCase(adminEmail).orElse(null);
        if (existing != null) {
            if (!existing.getRol().getIdRol().equals(admin.getIdRol())) {
                throw new IllegalStateException("El correo de bootstrap ya existe y no tiene rol administrador");
            }
            return;
        }

        Usuario usuario = new Usuario();
        usuario.setNombre("Administrador");
        usuario.setCorreo(adminEmail);
        usuario.setPasswordHash(passwordEncoder.encode(adminPassword));
        usuario.setEstado(true);
        usuario.setRol(admin);
        usuarioRepository.save(usuario);
    }

    private Rol ensureRole(String name, String description) {
        return rolRepository.findByNombreRolIgnoreCase(name)
                .orElseGet(() -> {
                    Rol role = new Rol();
                    role.setNombreRol(name);
                    role.setDescripcion(description);
                    return rolRepository.save(role);
                });
    }
}
