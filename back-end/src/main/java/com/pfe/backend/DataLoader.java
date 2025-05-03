package com.pfe.backend;

import com.pfe.backend.Entities.Role_utilisateur;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.Role_utilisateurRepo;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.user.Role;
import com.pfe.backend.user.User;
import com.pfe.backend.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {
    @Autowired
    UserRepository utilisateurRepo;
    @Autowired
    PasswordEncoder passwordEncoder;


    @Override
    public void run(String... args) throws Exception {
        User utilisateur = new User();
        utilisateur.setFullname("Amine");
        utilisateur.setCin("BJ889900");
        utilisateur.setEmail("Amine@gmail.com");
        utilisateur.setMatricule("xxv567");
        utilisateur.setPassword(passwordEncoder.encode("Amine"));
        utilisateur.setRole(Role.ADMIN);
        utilisateurRepo.save(utilisateur);
    }
}
