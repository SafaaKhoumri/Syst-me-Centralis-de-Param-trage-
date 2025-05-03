package com.pfe.backend.Controllers;

import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.config.JwtService;
import com.pfe.backend.user.User;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/Portail")
public class PortailController {
    @Autowired
    PortailService portailService;
    @Autowired
    UtilisateurRepo utilisateurRepo;
    @Autowired
    JwtService jwtService;
    @Autowired
    AuthenticationService authenticationService;

    @Autowired
    private PortailRepository portailRepository;

    @PostMapping("/add")
    public Portail addPortail(@RequestBody Portail portail) {
        LocalDateTime currentDateTime = LocalDateTime.now();
        portail.setDate_creation(currentDateTime);
        portail.setUtilisateur(authenticationService.getCurrentUser().get());
        return portailService.savePortail(portail);
    }

    @GetMapping("/getById/{id}")
    public Portail getPortailById(@PathVariable Long id) {
        return portailService.getPortail(id).get();
    }

    @GetMapping("/getAll")
    public List<Map<Object, Object>> getAllPortail() {
        List<Map<Object, Object>> data = new ArrayList<>();
        for (Portail portail : portailService.getAllPortail()) {
            Map<Object, Object> portailMap = new HashMap<>();
            portailMap.put("id", portail.getId());
            portailMap.put("name", portail.getNom());
            portailMap.put("createdBy", portail.getUtilisateur().getFullname());
            portailMap.put("createdAt", portail.getDate_creation());
            data.add(portailMap);
        }

        return data;
    }

    @GetMapping
    public List<Portail> getAllPortails() {
        return portailRepository.findAll();
    }

    @GetMapping("/u")
    public Optional<User> getUser() {

        return authenticationService.getCurrentUser();
    }
}
