package com.pfe.backend.Service;

import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.UtilisateurRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UtilisateurService {
    @Autowired
    UtilisateurRepo utilisateurRepo;
    public Utilisateur getUtilisateur(Long id) {
        return utilisateurRepo.findById(id).get();
    }
}
