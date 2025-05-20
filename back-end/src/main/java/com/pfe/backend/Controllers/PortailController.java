package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Entities.Role;
import com.pfe.backend.Entities.Utilisateur;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.RoleRepository;
import com.pfe.backend.Repositories.UtilisateurRepo;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.config.JwtService;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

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

    @Autowired
    private RoleRepository roleRepository;

    private static final Logger logger = LoggerFactory.getLogger(PortailController.class);

    @PostMapping("/add")
    public ResponseEntity<?> addPortail(@RequestBody Map<String, Object> request) {
        try {
            logger.info("Tentative d'ajout d'un portail: {}", request);

            // Vérifier si l'utilisateur est authentifié
            Optional<User> currentUser = authenticationService.getCurrentUser();
            if (currentUser.isEmpty()) {
                logger.error("Erreur d'authentification: utilisateur non trouvé");
                return ResponseEntity.status(401).body("Utilisateur non authentifié");
            }

            // Extraire le nom du portail
            String nom = (String) request.get("nom");
            if (nom == null || nom.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Le nom du portail est requis");
            }

            // Extraire les rôles
            List<Integer> roleIds;
            try {
                if (request.get("role") == null) {
                    return ResponseEntity.badRequest().body("La liste des rôles est requise");
                }

                Object roleObject = request.get("role");
                logger.info("Type de l'objet role: {}", roleObject.getClass().getName());
                logger.info("Contenu de l'objet role: {}", roleObject);

                if (roleObject instanceof List) {
                    List<?> roleList = (List<?>) roleObject;
                    roleIds = roleList.stream()
                            .map(item -> {
                                if (item instanceof Map) {
                                    Map<?, ?> itemMap = (Map<?, ?>) item;
                                    Object idObj = itemMap.get("id");
                                    return Integer.parseInt(idObj.toString());
                                } else {
                                    logger.warn("Élément de role inattendu: {}", item);
                                    return null;
                                }
                            })
                            .filter(Objects::nonNull)
                            .collect(Collectors.toList());
                } else {
                    return ResponseEntity.badRequest().body("Format des rôles invalide");
                }
            } catch (Exception e) {
                logger.error("Erreur lors du traitement des rôles", e);
                return ResponseEntity.badRequest().body("Erreur lors du traitement des rôles: " + e.getMessage());
            }

            // Récupérer les objets Role correspondants
            List<Role> roles = roleIds.stream()
                    .map(id -> {
                        Optional<Role> role = roleRepository.findById(Long.valueOf(id));
                        if (role.isEmpty()) {
                            logger.warn("Rôle non trouvé avec l'ID: {}", id);
                        }
                        return role.orElse(null);
                    })
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

            if (roles.isEmpty()) {
                return ResponseEntity.badRequest().body("Aucun rôle valide n'a été fourni");
            }

            // Créer le nouveau portail
            Portail portail = new Portail();
            portail.setNom(nom);
            portail.setDate_creation(LocalDateTime.now());
            portail.setUtilisateur(currentUser.get());
            portail.setRole(roles);

            // Sauvegarder le portail
            Portail savedPortail = portailService.savePortail(portail);
            logger.info("Portail créé avec succès: {}", savedPortail.getId());

            return ResponseEntity.ok(savedPortail);
        } catch (Exception e) {
            logger.error("Erreur lors de l'ajout du portail", e);
            return ResponseEntity.badRequest().body("Erreur lors de l'ajout du portail: " + e.getMessage());
        }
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
