package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Repositories.PortailRepository;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/portails")
@CrossOrigin(origins = "http://localhost:5173") // Important pour éviter le problème de CORS
public class PortailController {

    @Autowired
    private PortailRepository portailRepository;

    @PostMapping
    public Portail ajouterPortail(@RequestBody Portail portail) {
        portail.setDate_creation(new Date()); // mettre la date actuelle automatiquement
        return portailRepository.save(portail);
    }

    @GetMapping
    public List<Portail> getAllPortails() {
        return portailRepository.findAll();
    }

}
