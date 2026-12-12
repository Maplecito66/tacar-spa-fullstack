package cl.duoc.tacar.backend.controller;

import cl.duoc.tacar.backend.model.Usuario;
import cl.duoc.tacar.backend.security.JwtUtils;
import cl.duoc.tacar.backend.service.UsuarioService;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class GoogleAuthController {

    private final UsuarioService usuarioService;
    private final JwtUtils jwtUtils;
    private final GoogleIdTokenVerifier verifier;

    public GoogleAuthController(
            UsuarioService usuarioService,
            JwtUtils jwtUtils,
            @Value("${GOOGLE_CLIENT_ID:}") String clientId) {

        this.usuarioService = usuarioService;
        this.jwtUtils = jwtUtils;

        this.verifier = clientId.isBlank()
                ? null
                : new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance())
                .setAudience(List.of(clientId))
                .build();
    }

    @PostMapping("/google")
    public ResponseEntity<?> loginGoogle(
            @RequestBody Map<String, String> datos) {

        if (verifier == null) {
            return ResponseEntity.status(503)
                    .body(Map.of(
                            "mensaje", "Google no está configurado"
                    ));
        }

        String credential = datos.get("credential");

        if (credential == null || credential.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "mensaje", "Falta el token de Google"
                    ));
        }

        GoogleIdToken idToken;

        try {
            idToken = verifier.verify(credential);
        } catch (GeneralSecurityException |
                 IOException |
                 IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "mensaje", "Token de Google inválido"
                    ));
        }

        if (idToken == null ||
                !Boolean.TRUE.equals(
                        idToken.getPayload().getEmailVerified())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "mensaje", "Identidad de Google inválida"
                    ));
        }

        GoogleIdToken.Payload payload = idToken.getPayload();

        String email = payload.getEmail();
        String nombre = (String) payload.get("name");
        String googleSub = payload.getSubject();

        if (email == null || email.isBlank() ||
                email.length() > 100 ||
                googleSub == null || googleSub.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "mensaje", "Datos de Google inválidos"
                    ));
        }

        if (nombre == null || nombre.isBlank()) {
            nombre = "Cliente TACAR";
        }

        if (nombre.length() > 100) {
            nombre = nombre.substring(0, 100);
        }

        Usuario usuario = usuarioService.loginGoogle(
                googleSub,
                email.trim().toLowerCase(),
                nombre
        );

        String rol = Boolean.TRUE.equals(usuario.getEsadmin())
                ? "ADMIN"
                : "CLIENTE";

        String token = jwtUtils.generateToken(
                usuario.getEmail(),
                rol
        );

        return ResponseEntity.ok(Map.of(
                "token", token,
                "usuario", usuario,
                "rol", rol
        ));
    }
}