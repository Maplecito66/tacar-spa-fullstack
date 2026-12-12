package cl.duoc.tacar.backend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import cl.duoc.tacar.backend.model.Usuario;
import cl.duoc.tacar.backend.repository.UsuarioRepository;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    CommandLineRunner initAdminUsers(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            Usuario admin1 = usuarioRepository.findByEmail("gestiondigital.tacar@gmail.com")
                    .orElseGet(Usuario::new);
            admin1.setNombre("Administrador Tacar SpA");
            admin1.setEmail("gestiondigital.tacar@gmail.com");
            admin1.setPassword(passwordEncoder.encode("Admin1234"));
            admin1.setDireccion("Taller Central TACAR SpA");
            admin1.setRegion("Región Metropolitana de Santiago");
            admin1.setComuna("Las Condes");
            admin1.setTelefono("+56932147684");
            admin1.setEsadmin(true);
            usuarioRepository.save(admin1);

            Usuario admin2 = usuarioRepository.findByEmail("admin@estructurastacar.cl")
                    .orElseGet(Usuario::new);
            admin2.setNombre("Admin Estructuras Tacar");
            admin2.setEmail("admin@estructurastacar.cl");
            admin2.setPassword(passwordEncoder.encode("Admin1234"));
            admin2.setDireccion("Taller Central TACAR SpA");
            admin2.setRegion("Región Metropolitana de Santiago");
            admin2.setComuna("Las Condes");
            admin2.setTelefono("+56932147684");
            admin2.setEsadmin(true);
            usuarioRepository.save(admin2);
        };
    }
}