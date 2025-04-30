package com.pfe.backend;

import com.pfe.backend.Entities.Role_utilisateur;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repo.Role_utilisateurRepo;
import com.pfe.backend.Repositories.UtilisateurRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {
    @Autowired
    UtilisateurRepo utilisateurRepo;
    @Autowired
    Role_utilisateurRepo role_utilisateurRepo;

    @Override
    public void run(String... args) throws Exception {
        Utilisateur utilisateur = new Utilisateur();
        Role_utilisateur role_utilisateur = new Role_utilisateur();
        utilisateur.setFullname("Amine");
        utilisateur.setCin("BJ889900");
        utilisateur.setEmail("Amine@gmail.com");
        utilisateur.setMatricule("xxv567");
        utilisateur.setPassword("Amine");
        role_utilisateur.setNom("Admin");
        role_utilisateurRepo.save(role_utilisateur);
        utilisateur.setRole_utilisateur(role_utilisateur);
        utilisateurRepo.save(utilisateur);
    }
}
