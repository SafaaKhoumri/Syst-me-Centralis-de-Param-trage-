package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.config.JwtService;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/Portail")
@CrossOrigin(origins = "http://localhost:5173")
public class PortailController {
    @Autowired
    PortailService portailService;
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

    @JsonView(menu_portail_view.PortailView.class)
    @GetMapping("/getById/{id}")
    public Portail getPortailById(@PathVariable Long id) {
        return portailService.getPortail(id).get();
    }

    @GetMapping
    public List<Portail> getAllPortails() {
        return portailRepository.findAll();
    }

    @GetMapping("/u")
    public Optional<User> getUser() {

        return authenticationService.getCurrentUser();
    }

    @GetMapping("/getAll")
    public List<Map<Object, Object>> listPoratil() {
        List<Map<Object, Object>> data = new ArrayList<>();

        for (Portail p : portailService.getAllPortail()) {
            Map<Object, Object> portailMap = new HashMap<>();
            portailMap.put("id", p.getId());
            portailMap.put("name", p.getNom());
            portailMap.put("date", p.getDate_creation());
            portailMap.put("createdBy", p.getUtilisateur().getFullname());
            portailMap.put("menus", (long) p.getMenus().size());
            portailMap.put("roles", p.getRole());
            data.add(portailMap);
        }
        return data;
    }
}
