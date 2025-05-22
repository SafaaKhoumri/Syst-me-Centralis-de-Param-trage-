package com.pfe.backend.Controllers;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Entities.Portail;
import com.pfe.backend.Entities.Role;
import com.pfe.backend.Repositories.PortailRepository;
import com.pfe.backend.Repositories.RoleRepository;
import com.pfe.backend.Service.PortailService;
import com.pfe.backend.auth.AuthenticationService;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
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

            // Retourner une réponse formatée cohérente avec getAll
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedPortail.getId());
            response.put("nom", savedPortail.getNom());
            response.put("name", savedPortail.getNom()); // Ajouter aussi 'name' pour la cohérence
            response.put("date_creation", savedPortail.getDate_creation());
            response.put("date", savedPortail.getDate_creation()); // Ajouter aussi 'date' pour la cohérence
            response.put("role", savedPortail.getRole());
            response.put("utilisateur", Map.of(
                    "id", savedPortail.getUtilisateur().getId(),
                    "fullname", savedPortail.getUtilisateur().getFullname()));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erreur lors de l'ajout du portail", e);
            return ResponseEntity.badRequest().body("Erreur lors de l'ajout du portail: " + e.getMessage());
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updatePortail(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            logger.info("Début de la modification du portail ID {}: {}", id, request);

            // Vérifier si l'utilisateur est authentifié
            Optional<User> currentUser = authenticationService.getCurrentUser();
            if (currentUser.isEmpty()) {
                logger.error("Erreur d'authentification: utilisateur non trouvé");
                return ResponseEntity.status(401).body("Utilisateur non authentifié");
            }

            // Vérifier si le portail existe
            Optional<Portail> existingPortailOpt = portailRepository.findById(id);
            if (existingPortailOpt.isEmpty()) {
                logger.error("Portail non trouvé avec l'ID: {}", id);
                return ResponseEntity.status(404).body("Portail non trouvé avec l'ID: " + id);
            }

            Portail existingPortail = existingPortailOpt.get();
            logger.info("Portail trouvé: {}", existingPortail.getNom());

            // Extraire le nom du portail
            String nom = (String) request.get("nom");
            if (nom == null || nom.trim().isEmpty()) {
                logger.error("Nom du portail manquant ou vide");
                return ResponseEntity.badRequest().body("Le nom du portail est requis");
            }

            // Vérifier si le nom existe déjà pour un autre portail
            if (portailService.existsByNomAndIdNot(nom.trim(), id)) {
                return ResponseEntity.badRequest().body("Un portail avec ce nom existe déjà");
            }

            // Créer un objet Portail pour la mise à jour
            Portail portailToUpdate = new Portail();
            portailToUpdate.setNom(nom.trim());

            // Extraire et traiter les rôles
            List<Role> roles = new ArrayList<>();
            try {
                Object roleObject = request.get("role");
                if (roleObject == null) {
                    logger.error("Liste des rôles manquante");
                    return ResponseEntity.badRequest().body("La liste des rôles est requise");
                }

                logger.info("Type de l'objet role pour update: {}", roleObject.getClass().getName());
                logger.info("Contenu de l'objet role pour update: {}", roleObject);

                List<Long> roleIds = new ArrayList<>();

                if (roleObject instanceof List) {
                    List<?> roleList = (List<?>) roleObject;
                    for (Object item : roleList) {
                        if (item instanceof Map) {
                            Map<?, ?> itemMap = (Map<?, ?>) item;
                            Object idObj = itemMap.get("id");
                            if (idObj != null) {
                                roleIds.add(Long.valueOf(idObj.toString()));
                            }
                        } else if (item instanceof Number) {
                            roleIds.add(((Number) item).longValue());
                        } else if (item instanceof String) {
                            try {
                                roleIds.add(Long.valueOf((String) item));
                            } catch (NumberFormatException e) {
                                logger.warn("ID de rôle invalide: {}", item);
                            }
                        }
                    }
                }

                // Récupérer les objets Role correspondants
                for (Long roleId : roleIds) {
                    Optional<Role> roleOpt = roleRepository.findById(roleId);
                    if (roleOpt.isPresent()) {
                        roles.add(roleOpt.get());
                        logger.info("Rôle ajouté pour mise à jour: ID {}, Nom {}", roleId, roleOpt.get().getNom_Role());
                    } else {
                        logger.warn("Rôle non trouvé avec l'ID: {}", roleId);
                    }
                }

                if (roles.isEmpty()) {
                    logger.error("Aucun rôle valide trouvé");
                    return ResponseEntity.badRequest().body("Aucun rôle valide n'a été fourni");
                }

            } catch (Exception e) {
                logger.error("Erreur lors du traitement des rôles", e);
                return ResponseEntity.badRequest().body("Erreur lors du traitement des rôles: " + e.getMessage());
            }

            // Affecter les rôles à l'objet de mise à jour
            portailToUpdate.setRole(roles);

            // Utiliser le service pour effectuer la mise à jour
            Portail updatedPortail = portailService.updatePortail(id, portailToUpdate);

            logger.info("Portail modifié avec succès: ID {}, Nom: {}, Nombre de rôles: {}",
                    updatedPortail.getId(), updatedPortail.getNom(), updatedPortail.getRole().size());

            // Retourner une réponse formatée cohérente
            Map<String, Object> response = new HashMap<>();
            response.put("id", updatedPortail.getId());
            response.put("nom", updatedPortail.getNom());
            response.put("name", updatedPortail.getNom());
            response.put("date_creation", updatedPortail.getDate_creation());
            response.put("date", updatedPortail.getDate_creation());
            response.put("role", updatedPortail.getRole());
            response.put("roles", updatedPortail.getRole());

            if (updatedPortail.getUtilisateur() != null) {
                response.put("utilisateur", Map.of(
                        "id", updatedPortail.getUtilisateur().getId(),
                        "fullname", updatedPortail.getUtilisateur().getFullname()));
                response.put("createdBy", updatedPortail.getUtilisateur().getFullname());
            }

            logger.info("Réponse de mise à jour envoyée: {}", response);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Erreur métier lors de la modification du portail ID {}: {}", id, e.getMessage());
            return ResponseEntity.status(400).body("Erreur lors de la modification: " + e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur technique lors de la modification du portail ID {}", id, e);
            return ResponseEntity.status(500)
                    .body("Erreur technique lors de la modification du portail: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePortail(@PathVariable Long id) {
        try {
            logger.info("Tentative de suppression du portail ID: {}", id);

            // Vérifier si l'utilisateur est authentifié
            Optional<User> currentUser = authenticationService.getCurrentUser();
            if (currentUser.isEmpty()) {
                logger.error("Erreur d'authentification: utilisateur non trouvé");
                return ResponseEntity.status(401).body("Utilisateur non authentifié");
            }

            // Vérifier si le portail existe
            Optional<Portail> existingPortailOpt = portailService.getPortail(id);
            if (existingPortailOpt.isEmpty()) {
                return ResponseEntity.status(404).body("Portail non trouvé avec l'ID: " + id);
            }

            // Supprimer le portail
            portailRepository.deleteById(id);
            logger.info("Portail supprimé avec succès: {}", id);

            return ResponseEntity.ok().body("Portail supprimé avec succès");
        } catch (Exception e) {
            logger.error("Erreur lors de la suppression du portail", e);
            return ResponseEntity.status(500).body("Erreur lors de la suppression du portail: " + e.getMessage());
        }
    }

    @JsonView(menu_portail_view.PortailView.class)
    @GetMapping("/getById/{id}")
    public ResponseEntity<?> getPortailById(@PathVariable Long id) {
        try {
            Optional<Portail> portailOpt = portailService.getPortail(id);
            if (portailOpt.isEmpty()) {
                return ResponseEntity.status(404).body("Portail non trouvé avec l'ID: " + id);
            }

            Portail portail = portailOpt.get();

            // Créer une réponse formatée pour être cohérente avec getAll
            Map<String, Object> response = new HashMap<>();
            response.put("id", portail.getId());
            response.put("nom", portail.getNom());
            response.put("name", portail.getNom()); // Pour la cohérence avec le frontend
            response.put("date_creation", portail.getDate_creation());
            response.put("date", portail.getDate_creation()); // Pour la cohérence avec le frontend
            response.put("role", portail.getRole());
            response.put("roles", portail.getRole()); // Pour la cohérence avec le frontend
            response.put("menus", portail.getMenus() != null ? portail.getMenus() : new ArrayList<>());

            if (portail.getUtilisateur() != null) {
                response.put("utilisateur", Map.of(
                        "id", portail.getUtilisateur().getId(),
                        "fullname", portail.getUtilisateur().getFullname()));
                response.put("createdBy", portail.getUtilisateur().getFullname());
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération du portail", e);
            return ResponseEntity.status(500).body("Erreur lors de la récupération du portail: " + e.getMessage());
        }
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
    public List<Map<Object, Object>> listPortail() {
        List<Map<Object, Object>> data = new ArrayList<>();

        for (Portail p : portailService.getAllPortail()) {
            Map<Object, Object> portailMap = new HashMap<>();
            portailMap.put("id", p.getId());
            portailMap.put("name", p.getNom());
            portailMap.put("nom", p.getNom()); // Ajouter aussi 'nom' pour la cohérence
            portailMap.put("date", p.getDate_creation());
            portailMap.put("date_creation", p.getDate_creation()); // Ajouter aussi 'date_creation' pour la cohérence
            portailMap.put("createdBy", p.getUtilisateur() != null ? p.getUtilisateur().getFullname() : "N/A");
            portailMap.put("menus", p.getMenus() != null ? (long) p.getMenus().size() : 0L);
            portailMap.put("roles", p.getRole());
            portailMap.put("role", p.getRole()); // Ajouter aussi 'role' pour la cohérence
            data.add(portailMap);
        }
        return data;
    }
}